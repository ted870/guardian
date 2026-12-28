/**
 * GUARDIAN — serveur d'approbation à distance (Cloudflare Worker + D1).
 *
 * L'enfant demande depuis son téléphone ou son ordinateur (ouvrir le mode Parent, débloquer un site) ;
 * le parent répond depuis son propre téléphone, dans l'espace parent web.
 * Le serveur ne reçoit jamais le contenu vu par l'enfant : seulement ses demandes
 * et l'état de la protection (VPN actif, lecture de l'écran active, coupure).
 * Dans l'autre sens, il transmet les réponses du parent et ses mots à bloquer.
 */
import {
  b64urlEncode,
  sha256,
  verifyAssertion,
  verifyRegistration,
  type AssertionInput,
  type RegistrationInput,
  type StoredPasskey,
} from './webauthn';

// --- Types minimaux de Cloudflare (évite une dépendance de types) ----------

interface Stmt {
  bind(...values: unknown[]): Stmt;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  run(): Promise<{ meta: { changes: number } }>;
}
interface D1 {
  prepare(query: string): Stmt;
  batch(statements: Stmt[]): Promise<unknown>;
}
interface Env {
  DB: D1;
  ASSETS: { fetch(request: Request): Promise<Response> };
}

// --- Règles ----------------------------------------------------------------

const MINUTE = 60_000;
const PAIRING_TTL = 10 * MINUTE; // code de liaison
const REQUEST_TTL = 15 * MINUTE; // une demande sans réponse expire
const PARENT_MODE_USABLE = 10 * MINUTE; // un accord « mode Parent » doit être utilisé vite
const CHALLENGE_TTL = 2 * MINUTE;
const HISTORY_KEPT = 30 * 24 * 60 * MINUTE;
const DEVICE_WINDOW = 24 * 60 * MINUTE; // demandes renvoyées au téléphone
const MAX_PENDING_PER_DEVICE = 5;
const THROTTLE_KEPT = 24 * 60 * MINUTE; // limites anti-abus (adresse IP)
const MAX_WORDS = 100; // mots à bloquer par espace parent
const WORD_MAX_LENGTH = 40;

/** Durées proposées au parent ; 0 = toujours (site). */
const DURATIONS: Record<string, { allowed: number[]; fallback: number }> = {
  parent_mode: { allowed: [5, 15, 30], fallback: 15 },
  site: { allowed: [60, 1440, 0], fallback: 60 },
};

// --- Outils ------------------------------------------------------------------

const encoder = new TextEncoder();

class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

async function body<T>(request: Request): Promise<T> {
  const text = await request.text();
  if (text.length > 8192) throw new HttpError(413, 'too_large', 'Requête trop grande.');
  if (!text) return {} as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new HttpError(400, 'bad_json', 'Format invalide.');
  }
}

function randomToken(): string {
  return b64urlEncode(crypto.getRandomValues(new Uint8Array(32)));
}

async function hashToken(token: string): Promise<string> {
  const digest = await sha256(encoder.encode(token));
  return Array.from(digest, (b) => b.toString(16).padStart(2, '0')).join('');
}

function bearer(request: Request): string | null {
  const header = request.headers.get('Authorization') ?? '';
  const match = /^Bearer ([A-Za-z0-9_-]{20,100})$/.exec(header);
  return match ? match[1] : null;
}

function clientIp(request: Request): string {
  return request.headers.get('CF-Connecting-IP') ?? 'local';
}

/** Nom de site : « https://www.exemple.cm/page » devient « exemple.cm ». */
export function normalizeSite(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  let site = input.trim().toLowerCase();
  site = site.replace(/^[a-z][a-z0-9+.-]*:\/\//, '');
  site = site.split(/[/?#:]/)[0].replace(/\.$/, '').replace(/^www\./, '');
  const valid = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{1,62}$/;
  return valid.test(site) ? site : null;
}

function cleanText(input: unknown, max: number): string | null {
  if (typeof input !== 'string') return null;
  const text = input.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
  return text || null;
}

/**
 * Mot à bloquer : espaces réduits, minuscules, 2 à 40 caractères, au moins deux
 * lettres ou chiffres. Le téléphone le compare au texte de l'écran, sous forme
 * normalisée (sans accents ni ponctuation).
 */
export function cleanWord(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  const word = input.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  if (word.length > WORD_MAX_LENGTH) return null;
  const letters = word.match(/[\p{L}\p{N}]/gu)?.length ?? 0;
  return letters >= 2 ? word : null;
}

async function familyWords(db: D1, familyId: string): Promise<string[]> {
  const rows = await db.prepare('SELECT word FROM blocked_words WHERE family_id = ? ORDER BY word')
    .bind(familyId)
    .all<{ word: string }>();
  return rows.results.map((r) => r.word);
}

function effectiveStatus(row: { status: string; created_at: number }, now: number): string {
  return row.status === 'pending' && now - row.created_at > REQUEST_TTL ? 'expired' : row.status;
}

/** Limite simple par clé (IP + action) : true si la limite est dépassée. */
async function throttled(db: D1, key: string, limit: number, window: number, now: number): Promise<boolean> {
  const row = await db
    .prepare('SELECT window_start, count FROM throttle WHERE key = ?')
    .bind(key)
    .first<{ window_start: number; count: number }>();
  return !!row && now - row.window_start < window && row.count >= limit;
}

async function countHit(db: D1, key: string, window: number, now: number): Promise<void> {
  await db.prepare('DELETE FROM throttle WHERE window_start < ?').bind(now - THROTTLE_KEPT).run();
  await db
    .prepare(
      `INSERT INTO throttle (key, window_start, count) VALUES (?1, ?2, 1)
       ON CONFLICT(key) DO UPDATE SET
         count = CASE WHEN ?2 - window_start >= ?3 THEN 1 ELSE count + 1 END,
         window_start = CASE WHEN ?2 - window_start >= ?3 THEN ?2 ELSE window_start END`,
    )
    .bind(key, now, window)
    .run();
}

// --- Identification ------------------------------------------------------

interface FamilyRow {
  id: string;
  passkey_id: string | null;
  passkey_public_key: string | null;
  passkey_alg: number | null;
  challenge: string | null;
  challenge_expires: number | null;
}

interface DeviceRow {
  id: string;
  family_id: string;
  name: string;
}

async function parent(request: Request, env: Env): Promise<FamilyRow> {
  const token = bearer(request);
  const family = token
    ? await env.DB.prepare(
        'SELECT id, passkey_id, passkey_public_key, passkey_alg, challenge, challenge_expires FROM families WHERE token_hash = ?',
      )
        .bind(await hashToken(token))
        .first<FamilyRow>()
    : null;
  if (!family) throw new HttpError(401, 'unknown_family', 'Espace parent introuvable. Reconnectez-vous.');
  return family;
}

async function device(request: Request, env: Env): Promise<DeviceRow> {
  const token = bearer(request);
  const row = token
    ? await env.DB.prepare('SELECT id, family_id, name FROM devices WHERE token_hash = ?')
        .bind(await hashToken(token))
        .first<DeviceRow>()
    : null;
  if (!row) throw new HttpError(401, 'unknown_device', 'Cet appareil n\'est plus relié au parent.');
  return row;
}

function passkeyOf(family: FamilyRow): StoredPasskey | null {
  return family.passkey_id && family.passkey_public_key && family.passkey_alg != null
    ? { id: family.passkey_id, publicKey: family.passkey_public_key, alg: family.passkey_alg }
    : null;
}

/** Consomme le défi WebAuthn en cours et vérifie la confirmation par empreinte. */
async function checkFingerprint(
  env: Env,
  request: Request,
  family: FamilyRow,
  assertion: AssertionInput | undefined,
  now: number,
): Promise<void> {
  const passkey = passkeyOf(family);
  if (!passkey) return;
  const challenge = family.challenge;
  const valid = !!challenge && (family.challenge_expires ?? 0) > now;
  await env.DB.prepare('UPDATE families SET challenge = NULL, challenge_expires = NULL WHERE id = ?')
    .bind(family.id)
    .run();
  const url = new URL(request.url);
  if (!valid || !assertion || !(await verifyAssertion(passkey, assertion, challenge!, url.origin, url.hostname))) {
    throw new HttpError(403, 'fingerprint_required', 'Confirmation par empreinte refusée. Réessayez.');
  }
}

// --- Routes parent -----------------------------------------------------------

async function createFamily(request: Request, env: Env, now: number): Promise<Response> {
  const key = `family:${clientIp(request)}`;
  if (await throttled(env.DB, key, 20, 24 * 60 * MINUTE, now)) {
    throw new HttpError(429, 'too_many', 'Trop d\'espaces créés depuis cette connexion. Réessayez demain.');
  }
  await countHit(env.DB, key, 24 * 60 * MINUTE, now);
  const token = randomToken();
  await env.DB.prepare('INSERT INTO families (id, token_hash, created_at) VALUES (?, ?, ?)')
    .bind(crypto.randomUUID(), await hashToken(token), now)
    .run();
  return json({ token }, 201);
}

async function familyOverview(request: Request, env: Env, now: number): Promise<Response> {
  const family = await parent(request, env);
  // Ménage : l'historique n'est gardé que 30 jours.
  await env.DB.batch([
    env.DB.prepare('DELETE FROM requests WHERE family_id = ? AND created_at < ?').bind(family.id, now - HISTORY_KEPT),
    env.DB.prepare('DELETE FROM pairing_codes WHERE expires_at < ?').bind(now),
    // Les adresses IP des limites anti-abus ne sont pas gardées plus de 24 heures.
    env.DB.prepare('DELETE FROM throttle WHERE window_start < ?').bind(now - THROTTLE_KEPT),
  ]);
  const devices = await env.DB.prepare(
    `SELECT id, name, created_at, last_seen, app_version, vpn_on, screen_on, last_cut_at
     FROM devices WHERE family_id = ? ORDER BY created_at`,
  )
    .bind(family.id)
    .all<Record<string, number | string | null>>();
  const requests = await env.DB.prepare(
    `SELECT r.id, r.device_id, d.name AS device_name, r.kind, r.site, r.message, r.status, r.minutes,
            r.verified, r.created_at, r.decided_at, r.applied_at
     FROM requests r JOIN devices d ON d.id = r.device_id
     WHERE r.family_id = ? ORDER BY r.created_at DESC LIMIT 100`,
  )
    .bind(family.id)
    .all<Record<string, unknown> & { status: string; created_at: number }>();
  return json({
    now,
    fingerprint: !!family.passkey_id,
    words: await familyWords(env.DB, family.id),
    devices: devices.results.map((d) => ({
      id: d.id,
      name: d.name,
      pairedAt: d.created_at,
      lastSeen: d.last_seen,
      version: d.app_version,
      vpn: d.vpn_on == null ? null : d.vpn_on === 1,
      screen: d.screen_on == null ? null : d.screen_on === 1,
      lastCutAt: d.last_cut_at,
    })),
    requests: requests.results.map((r) => ({
      id: r.id,
      deviceId: r.device_id,
      deviceName: r.device_name,
      kind: r.kind,
      site: r.site,
      message: r.message,
      status: effectiveStatus(r, now),
      minutes: r.minutes,
      verified: r.verified === 1,
      createdAt: r.created_at,
      decidedAt: r.decided_at,
      appliedAt: r.applied_at,
    })),
  });
}

async function createPairingCode(request: Request, env: Env, now: number): Promise<Response> {
  const family = await parent(request, env);
  await env.DB.prepare('DELETE FROM pairing_codes WHERE family_id = ? OR expires_at < ?').bind(family.id, now).run();
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, '0');
    const result = await env.DB.prepare('INSERT OR IGNORE INTO pairing_codes (code, family_id, expires_at) VALUES (?, ?, ?)')
      .bind(code, family.id, now + PAIRING_TTL)
      .run();
    if (result.meta.changes === 1) return json({ code, expiresAt: now + PAIRING_TTL }, 201);
  }
  throw new HttpError(503, 'busy', 'Réessayez dans un instant.');
}

async function removeDevice(request: Request, env: Env, id: string): Promise<Response> {
  const family = await parent(request, env);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM requests WHERE device_id = ? AND family_id = ?').bind(id, family.id),
    env.DB.prepare('DELETE FROM devices WHERE id = ? AND family_id = ?').bind(id, family.id),
  ]);
  return json({ ok: true });
}

async function decide(request: Request, env: Env, id: string, now: number): Promise<Response> {
  const family = await parent(request, env);
  const input = await body<{ approve?: boolean; minutes?: number; assertion?: AssertionInput }>(request);
  const row = await env.DB.prepare('SELECT kind, status, created_at FROM requests WHERE id = ? AND family_id = ?')
    .bind(id, family.id)
    .first<{ kind: string; status: string; created_at: number }>();
  if (!row) throw new HttpError(404, 'not_found', 'Demande introuvable.');
  const status = effectiveStatus(row, now);
  if (status !== 'pending') {
    throw new HttpError(409, 'already_' + status, status === 'expired' ? 'Cette demande a expiré.' : 'Déjà répondu.');
  }
  const approve = input.approve === true;
  let minutes: number | null = null;
  let verified = 0;
  if (approve) {
    const rule = DURATIONS[row.kind];
    minutes = typeof input.minutes === 'number' && rule.allowed.includes(input.minutes) ? input.minutes : rule.fallback;
    await checkFingerprint(env, request, family, input.assertion, now);
    verified = family.passkey_id ? 1 : 0;
  }
  const result = await env.DB.prepare(
    `UPDATE requests SET status = ?, minutes = ?, verified = ?, decided_at = ?
     WHERE id = ? AND family_id = ? AND status = 'pending'`,
  )
    .bind(approve ? 'approved' : 'refused', minutes, verified, now, id, family.id)
    .run();
  if (result.meta.changes !== 1) throw new HttpError(409, 'already_decided', 'Déjà répondu.');
  return json({ ok: true, status: approve ? 'approved' : 'refused', minutes });
}

async function addWord(request: Request, env: Env, now: number): Promise<Response> {
  const family = await parent(request, env);
  const input = await body<{ word?: string }>(request);
  const word = cleanWord(input.word);
  if (!word) throw new HttpError(400, 'bad_word', 'Écrivez un mot d\'au moins 2 lettres (40 caractères au plus).');
  const count = await env.DB.prepare('SELECT COUNT(*) AS n FROM blocked_words WHERE family_id = ?')
    .bind(family.id)
    .first<{ n: number }>();
  if ((count?.n ?? 0) >= MAX_WORDS) {
    throw new HttpError(409, 'too_many_words', `La liste est pleine (${MAX_WORDS} mots au plus).`);
  }
  // Ajouter un mot rend la protection plus stricte : l'empreinte n'est pas demandée.
  await env.DB.prepare('INSERT OR IGNORE INTO blocked_words (family_id, word, created_at) VALUES (?, ?, ?)')
    .bind(family.id, word, now)
    .run();
  return json({ ok: true, word, words: await familyWords(env.DB, family.id) }, 201);
}

async function removeWord(request: Request, env: Env): Promise<Response> {
  const family = await parent(request, env);
  const input = await body<{ word?: string }>(request);
  const word = cleanWord(input.word);
  if (word) {
    await env.DB.prepare('DELETE FROM blocked_words WHERE family_id = ? AND word = ?').bind(family.id, word).run();
  }
  return json({ ok: true, words: await familyWords(env.DB, family.id) });
}

async function newChallenge(request: Request, env: Env, now: number): Promise<Response> {
  const family = await parent(request, env);
  const challenge = randomToken();
  await env.DB.prepare('UPDATE families SET challenge = ?, challenge_expires = ? WHERE id = ?')
    .bind(challenge, now + CHALLENGE_TTL, family.id)
    .run();
  return json({
    challenge,
    rpId: new URL(request.url).hostname,
    userId: b64urlEncode(encoder.encode(family.id)),
    credentialId: family.passkey_id,
  });
}

async function registerPasskey(request: Request, env: Env, now: number): Promise<Response> {
  const family = await parent(request, env);
  const input = await body<RegistrationInput & { assertion?: AssertionInput }>(request);
  if (family.passkey_id) throw new HttpError(409, 'already_set', 'L\'empreinte est déjà activée.');
  const challenge = family.challenge;
  const fresh = !!challenge && (family.challenge_expires ?? 0) > now;
  const passkey = fresh ? await verifyRegistration(input, challenge!, new URL(request.url).origin) : null;
  await env.DB.prepare(
    `UPDATE families SET challenge = NULL, challenge_expires = NULL,
       passkey_id = ?, passkey_public_key = ?, passkey_alg = ? WHERE id = ?`,
  )
    .bind(passkey?.id ?? null, passkey?.publicKey ?? null, passkey?.alg ?? null, family.id)
    .run();
  if (!passkey) throw new HttpError(400, 'bad_passkey', 'Empreinte non enregistrée. Réessayez.');
  return json({ ok: true }, 201);
}

async function removePasskey(request: Request, env: Env, now: number): Promise<Response> {
  const family = await parent(request, env);
  const input = await body<{ assertion?: AssertionInput }>(request);
  // Désactiver l'empreinte exige l'empreinte : un enfant sur le téléphone du parent ne peut pas l'enlever.
  await checkFingerprint(env, request, family, input.assertion, now);
  await env.DB.prepare('UPDATE families SET passkey_id = NULL, passkey_public_key = NULL, passkey_alg = NULL WHERE id = ?')
    .bind(family.id)
    .run();
  return json({ ok: true });
}

// --- Routes appareil de l'enfant (téléphone ou extension du navigateur) ---------------------------------------------

async function pair(request: Request, env: Env, now: number): Promise<Response> {
  const key = `pair:${clientIp(request)}`;
  const window = 60 * MINUTE;
  if (await throttled(env.DB, key, 10, window, now)) {
    throw new HttpError(429, 'too_many', 'Trop d\'essais. Réessayez dans une heure.');
  }
  const input = await body<{ code?: string; name?: string }>(request);
  const code = typeof input.code === 'string' ? input.code.replace(/\D/g, '') : '';
  const row = code.length === 6
    ? await env.DB.prepare('SELECT family_id FROM pairing_codes WHERE code = ? AND expires_at > ?')
        .bind(code, now)
        .first<{ family_id: string }>()
    : null;
  if (!row) {
    await countHit(env.DB, key, window, now);
    throw new HttpError(404, 'bad_code', 'Code incorrect ou expiré. Demandez un nouveau code au parent.');
  }
  const token = randomToken();
  const id = crypto.randomUUID();
  const name = cleanText(input.name, 40) ?? 'Appareil';
  await env.DB.batch([
    env.DB.prepare('DELETE FROM pairing_codes WHERE code = ?').bind(code),
    env.DB.prepare('INSERT INTO devices (id, family_id, token_hash, name, created_at, last_seen) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(id, row.family_id, await hashToken(token), name, now, now),
  ]);
  return json({ token, deviceId: id, name }, 201);
}

async function unpair(request: Request, env: Env): Promise<Response> {
  const self = await device(request, env);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM requests WHERE device_id = ?').bind(self.id),
    env.DB.prepare('DELETE FROM devices WHERE id = ?').bind(self.id),
  ]);
  return json({ ok: true });
}

async function createRequest(request: Request, env: Env, now: number): Promise<Response> {
  const self = await device(request, env);
  const input = await body<{ kind?: string; site?: string; message?: string }>(request);
  const kind = input.kind === 'site' ? 'site' : input.kind === 'parent_mode' ? 'parent_mode' : null;
  if (!kind) throw new HttpError(400, 'bad_kind', 'Type de demande inconnu.');
  const site = kind === 'site' ? normalizeSite(input.site) : null;
  if (kind === 'site' && !site) throw new HttpError(400, 'bad_site', 'Nom de site invalide (exemple : wikipedia.org).');
  const message = cleanText(input.message, 140);

  const pending = await env.DB.prepare(
    `SELECT id, kind, site FROM requests WHERE device_id = ? AND status = 'pending' AND created_at > ?`,
  )
    .bind(self.id, now - REQUEST_TTL)
    .all<{ id: string; kind: string; site: string | null }>();
  const same = pending.results.find((r) => r.kind === kind && r.site === site);
  if (same) return json({ id: same.id, kind, site, status: 'pending', duplicate: true });
  if (pending.results.length >= MAX_PENDING_PER_DEVICE) {
    throw new HttpError(429, 'too_many', 'Attends la réponse à tes demandes avant d\'en envoyer d\'autres.');
  }
  const id = crypto.randomUUID();
  await env.DB.prepare(
    'INSERT INTO requests (id, family_id, device_id, kind, site, message, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
  )
    .bind(id, self.family_id, self.id, kind, site, message, now)
    .run();
  return json({ id, kind, site, status: 'pending' }, 201);
}

async function sync(request: Request, env: Env, now: number): Promise<Response> {
  const self = await device(request, env);
  const input = await body<{
    version?: string;
    vpn?: boolean;
    screen?: boolean;
    cutAt?: number | null;
    applied?: string[];
  }>(request);
  const statements = [
    env.DB.prepare(
      `UPDATE devices SET last_seen = ?, app_version = COALESCE(?, app_version),
         vpn_on = COALESCE(?, vpn_on), screen_on = COALESCE(?, screen_on),
         last_cut_at = MAX(COALESCE(last_cut_at, 0), COALESCE(?, 0))
       WHERE id = ?`,
    ).bind(
      now,
      cleanText(input.version, 20),
      typeof input.vpn === 'boolean' ? (input.vpn ? 1 : 0) : null,
      typeof input.screen === 'boolean' ? (input.screen ? 1 : 0) : null,
      typeof input.cutAt === 'number' && input.cutAt > 0 && input.cutAt <= now + MINUTE ? Math.floor(input.cutAt) : null,
      self.id,
    ),
  ];
  const applied = Array.isArray(input.applied) ? input.applied.filter((x) => typeof x === 'string').slice(0, 20) : [];
  for (const id of applied) {
    statements.push(
      env.DB.prepare(
        `UPDATE requests SET applied_at = ? WHERE id = ? AND device_id = ? AND status = 'approved' AND applied_at IS NULL`,
      ).bind(now, id, self.id),
    );
  }
  await env.DB.batch(statements);

  const rows = await env.DB.prepare(
    `SELECT id, kind, site, status, minutes, created_at, decided_at, applied_at
     FROM requests WHERE device_id = ? AND created_at > ? ORDER BY created_at DESC LIMIT 20`,
  )
    .bind(self.id, now - DEVICE_WINDOW)
    .all<{
      id: string;
      kind: string;
      site: string | null;
      status: string;
      minutes: number | null;
      created_at: number;
      decided_at: number | null;
      applied_at: number | null;
    }>();
  return json({
    name: self.name,
    words: await familyWords(env.DB, self.family_id),
    requests: rows.results.map((r) => {
      const status = effectiveStatus(r, now);
      // Un accord « mode Parent » ne vaut que quelques minutes après la réponse.
      const usable =
        status === 'approved' &&
        r.applied_at == null &&
        (r.kind === 'site' || now - (r.decided_at ?? 0) < PARENT_MODE_USABLE);
      return { id: r.id, kind: r.kind, site: r.site, status, minutes: r.minutes, usable, createdAgoMs: now - r.created_at };
    }),
  });
}

/**
 * Extension retirée d'un navigateur. Chrome et Edge ouvrent cette adresse juste après
 * la désinstallation (chrome.runtime.setUninstallURL). Elle porte l'empreinte du jeton
 * de l'appareil, jamais le jeton lui-même : elle ne permet que de lever cette alerte.
 * Le parent la voit comme une coupure de la protection.
 */
async function removed(request: Request, env: Env, now: number): Promise<Response> {
  const url = new URL(request.url);
  const h = url.searchParams.get('h') ?? '';
  if (/^[0-9a-f]{64}$/.test(h)) {
    await env.DB.prepare(
      'UPDATE devices SET last_cut_at = ?, vpn_on = 0, screen_on = 0 WHERE token_hash = ?',
    )
      .bind(now, h)
      .run();
  }
  return new Response(null, {
    status: 303,
    headers: { Location: `${url.origin}/retrait.html`, 'Cache-Control': 'no-store' },
  });
}

// --- Aiguillage -------------------------------------------------------------

async function route(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;
  const now = Date.now();
  let m: RegExpExecArray | null;

  if (path === '/api/health') return json({ ok: true });
  if (path === '/api/families' && method === 'POST') return createFamily(request, env, now);
  if (path === '/api/family' && method === 'GET') return familyOverview(request, env, now);
  if (path === '/api/pairing-codes' && method === 'POST') return createPairingCode(request, env, now);
  if ((m = /^\/api\/devices\/([0-9a-f-]{36})$/.exec(path)) && method === 'DELETE') return removeDevice(request, env, m[1]);
  if ((m = /^\/api\/requests\/([0-9a-f-]{36})\/decision$/.exec(path)) && method === 'POST') return decide(request, env, m[1], now);
  if (path === '/api/words' && method === 'POST') return addWord(request, env, now);
  if (path === '/api/words' && method === 'DELETE') return removeWord(request, env);
  if (path === '/api/passkey/challenge' && method === 'POST') return newChallenge(request, env, now);
  if (path === '/api/passkey' && method === 'POST') return registerPasskey(request, env, now);
  if (path === '/api/passkey' && method === 'DELETE') return removePasskey(request, env, now);

  if (path === '/api/devices/pair' && method === 'POST') return pair(request, env, now);
  if (path === '/api/device' && method === 'DELETE') return unpair(request, env);
  if (path === '/api/device/requests' && method === 'POST') return createRequest(request, env, now);
  if (path === '/api/device/sync' && method === 'POST') return sync(request, env, now);
  if (path === '/api/device/removed' && method === 'GET') return removed(request, env, now);

  throw new HttpError(404, 'not_found', 'Adresse inconnue.');
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    try {
      return await route(request, env);
    } catch (error) {
      if (error instanceof HttpError) return json({ error: error.code, message: error.message }, error.status);
      console.error(error);
      return json({ error: 'server', message: 'Erreur du serveur. Réessayez.' }, 500);
    }
  },
};
