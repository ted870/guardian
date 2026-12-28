// Test de bout en bout de l'API, contre un serveur local (wrangler dev) ou déployé.
// Usage : node scripts/smoke.mjs [http://127.0.0.1:8787]
// Simule le téléphone de l'enfant, l'espace parent et une empreinte (passkey ES256).

const BASE = process.argv[2] || 'http://127.0.0.1:8787';
const ORIGIN = new URL(BASE).origin;
const RP_ID = new URL(BASE).hostname;
const subtle = globalThis.crypto.subtle;
const encoder = new TextEncoder();
let passed = 0;

function check(condition, label, detail) {
  if (!condition) {
    console.error(`✗ ${label}`, detail ?? '');
    process.exit(1);
  }
  passed++;
  console.log(`✓ ${label}`);
}

async function call(method, path, token, body) {
  const response = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: response.status, data: await response.json().catch(() => ({})) };
}

const b64 = (bytes) => Buffer.from(bytes).toString('base64url');
const sha = async (bytes) => new Uint8Array(await subtle.digest('SHA-256', bytes));

function rawToDer(raw) {
  const part = (bytes) => {
    let i = 0;
    while (i < bytes.length - 1 && bytes[i] === 0) i++;
    let v = bytes.slice(i);
    if (v[0] & 0x80) v = Uint8Array.from([0, ...v]);
    return [0x02, v.length, ...v];
  };
  const body = [...part(raw.slice(0, 32)), ...part(raw.slice(32))];
  return Uint8Array.from([0x30, body.length, ...body]);
}

async function assertion(keys, credentialId, challenge, flags = 0x05) {
  const clientData = encoder.encode(JSON.stringify({ type: 'webauthn.get', challenge, origin: ORIGIN }));
  const authData = Uint8Array.from([...(await sha(encoder.encode(RP_ID))), flags, 0, 0, 0, 1]);
  const signed = Uint8Array.from([...authData, ...(await sha(clientData))]);
  const raw = new Uint8Array(await subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, keys.privateKey, signed));
  return { id: credentialId, clientDataJSON: b64(clientData), authenticatorData: b64(authData), signature: b64(rawToDer(raw)) };
}

// --- Espace parent et liaison -------------------------------------------------

check((await call('GET', '/api/health')).data.ok === true, 'serveur en ligne');
const home = await fetch(BASE + '/');
check(home.ok && (await home.text()).includes('Espace parent'), 'page d\'accueil servie');

const { data: fam } = await call('POST', '/api/families');
const P = fam.token;
check(typeof P === 'string' && P.length >= 40, 'espace parent créé');
check((await call('GET', '/api/family', 'x'.repeat(43))).status === 401, 'jeton inconnu refusé');

let family = (await call('GET', '/api/family', P)).data;
check(family.devices.length === 0 && family.fingerprint === false, 'espace vide');

const { data: pc } = await call('POST', '/api/pairing-codes', P);
check(/^\d{6}$/.test(pc.code), 'code de liaison à 6 chiffres');
const wrong = pc.code === '000000' ? '111111' : '000000';
check((await call('POST', '/api/devices/pair', null, { code: wrong, name: 'X' })).status === 404, 'mauvais code refusé');
const paired = await call('POST', '/api/devices/pair', null, { code: pc.code, name: 'Téléphone de Kemi' });
check(paired.status === 201 && paired.data.token, 'téléphone relié');
const D = paired.data.token;
check((await call('POST', '/api/devices/pair', null, { code: pc.code, name: 'Y' })).status === 404, 'code à usage unique');

let sync = await call('POST', '/api/device/sync', D, { version: '0.5.0', vpn: true, screen: false, applied: [] });
check(sync.status === 200 && sync.data.requests.length === 0 && sync.data.name === 'Téléphone de Kemi', 'premier contact du téléphone');

// --- Demandes ---------------------------------------------------------------

const site = await call('POST', '/api/device/requests', D, { kind: 'site', site: 'https://www.Exemple.cm/page?x=1', message: 'Pour mon exposé' });
check(site.status === 201 && site.data.site === 'exemple.cm', 'demande de site, nom nettoyé');
check((await call('POST', '/api/device/requests', D, { kind: 'site', site: 'pas un site' })).status === 400, 'site invalide refusé');
const pm = await call('POST', '/api/device/requests', D, { kind: 'parent_mode' });
check(pm.status === 201, 'demande d\'ouverture du mode Parent');
const dup = await call('POST', '/api/device/requests', D, { kind: 'parent_mode' });
check(dup.data.duplicate === true && dup.data.id === pm.data.id, 'pas de doublon');

family = (await call('GET', '/api/family', P)).data;
check(family.requests.filter((r) => r.status === 'pending').length === 2, 'le parent voit 2 demandes');
check(family.devices[0].vpn === true && family.devices[0].screen === false && family.devices[0].version === '0.5.0', 'état de la protection remonté');

check((await call('POST', `/api/requests/${site.data.id}/decision`, P, { approve: false })).data.status === 'refused', 'refus du site');
const ok = await call('POST', `/api/requests/${pm.data.id}/decision`, P, { approve: true, minutes: 30 });
check(ok.data.status === 'approved' && ok.data.minutes === 30, 'accord du mode Parent pour 30 min');
check((await call('POST', `/api/requests/${pm.data.id}/decision`, P, { approve: false })).status === 409, 'pas de seconde réponse');

const { data: other } = await call('POST', '/api/families');
const stranger = await call('POST', `/api/requests/${site.data.id}/decision`, other.token, { approve: true });
check(stranger.status === 404, 'un autre parent ne peut pas répondre');

sync = await call('POST', '/api/device/sync', D, { applied: [] });
const got = sync.data.requests.find((r) => r.id === pm.data.id);
check(got.status === 'approved' && got.usable === true && got.minutes === 30, 'le téléphone reçoit l\'accord');
check(sync.data.requests.find((r) => r.id === site.data.id).status === 'refused', 'le téléphone reçoit le refus');
sync = await call('POST', '/api/device/sync', D, { applied: [pm.data.id], cutAt: Date.now() - 60000 });
check(sync.data.requests.find((r) => r.id === pm.data.id).usable === false, 'accord utilisé une seule fois');
family = (await call('GET', '/api/family', P)).data;
check(family.requests.find((r) => r.id === pm.data.id).appliedAt > 0, 'le parent voit « appliqué »');
check(family.devices[0].lastCutAt > 0, 'coupure de la protection signalée au parent');

// --- Empreinte (passkey) ---------------------------------------------------------

const keys = await subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
const spki = new Uint8Array(await subtle.exportKey('spki', keys.publicKey));
const credentialId = b64(crypto.getRandomValues(new Uint8Array(16)));
let ch = (await call('POST', '/api/passkey/challenge', P)).data;
const reg = await call('POST', '/api/passkey', P, {
  id: credentialId,
  publicKey: b64(spki),
  alg: -7,
  clientDataJSON: b64(encoder.encode(JSON.stringify({ type: 'webauthn.create', challenge: ch.challenge, origin: ORIGIN }))),
});
check(reg.status === 201, 'empreinte enregistrée');
check((await call('GET', '/api/family', P)).data.fingerprint === true, 'empreinte active');

const pm2 = await call('POST', '/api/device/requests', D, { kind: 'parent_mode' });
check((await call('POST', `/api/requests/${pm2.data.id}/decision`, P, { approve: true })).status === 403, 'accord sans empreinte refusé');

ch = (await call('POST', '/api/passkey/challenge', P)).data;
const forged = await assertion(keys, credentialId, ch.challenge, 0x01); // présence sans vérification
check((await call('POST', `/api/requests/${pm2.data.id}/decision`, P, { approve: true, assertion: forged })).status === 403, 'empreinte non vérifiée refusée');

ch = (await call('POST', '/api/passkey/challenge', P)).data;
const good = await assertion(keys, credentialId, ch.challenge);
const signedOk = await call('POST', `/api/requests/${pm2.data.id}/decision`, P, { approve: true, minutes: 5, assertion: good });
check(signedOk.status === 200, 'accord confirmé par empreinte');
check((await call('POST', `/api/requests/${pm2.data.id}/decision`, P, { approve: true, assertion: good })).status === 409, 'pas de rejeu');
family = (await call('GET', '/api/family', P)).data;
check(family.requests.find((r) => r.id === pm2.data.id).verified === true, 'historique : confirmé par empreinte');

check((await call('DELETE', '/api/passkey', P, {})).status === 403, 'désactiver l\'empreinte exige l\'empreinte');
ch = (await call('POST', '/api/passkey/challenge', P)).data;
check((await call('DELETE', '/api/passkey', P, { assertion: await assertion(keys, credentialId, ch.challenge) })).status === 200, 'empreinte désactivée avec l\'empreinte');

// --- Mots à bloquer ----------------------------------------------------------

check((await call('GET', '/api/family', P)).data.words.length === 0, 'aucun mot à bloquer au départ');
const added = await call('POST', '/api/words', P, { word: '  Free   FIRE ' });
check(added.status === 201 && added.data.word === 'free fire', 'mot ajouté, nettoyé');
await call('POST', '/api/words', P, { word: 'tiktok' });
check((await call('POST', '/api/words', P, { word: 'TikTok' })).data.words.length === 2, 'pas de doublon de mot');
check((await call('POST', '/api/words', P, { word: '!' })).status === 400, 'mot invalide refusé');
check((await call('POST', '/api/words', P, { word: 'x'.repeat(41) })).status === 400, 'mot trop long refusé');
check((await call('POST', '/api/words', other.token, { word: 'autre' })).status === 201, 'un autre parent a sa propre liste');
sync = await call('POST', '/api/device/sync', D, {});
check(JSON.stringify(sync.data.words) === JSON.stringify(['free fire', 'tiktok']), 'le téléphone reçoit les mots du parent');
check((await call('DELETE', '/api/words', P, { word: 'TIKTOK' })).data.words.join() === 'free fire', 'mot retiré');
check((await call('POST', '/api/words', null, { word: 'test' })).status === 401, 'mots réservés au parent');
sync = await call('POST', '/api/device/sync', D, {});
check(sync.data.words.join() === 'free fire', 'le téléphone voit le retrait');

// --- Extension retirée d'un navigateur ------------------------------------------

const tokenHash = Buffer.from(await subtle.digest('SHA-256', encoder.encode(D))).toString('hex');
const gone = await fetch(`${BASE}/api/device/removed?h=${tokenHash}`, { redirect: 'manual' });
check(gone.status === 303 && new URL(gone.headers.get('location')).pathname === '/retrait.html', 'retrait : page d\'explication');
family = (await call('GET', '/api/family', P)).data;
const goneDevice = family.devices.find((d) => d.name === 'Téléphone de Kemi');
check(goneDevice.lastCutAt >= Date.now() - 60_000 && goneDevice.vpn === false && goneDevice.screen === false,
  'retrait : le parent voit la protection coupée');
const bogus = await fetch(`${BASE}/api/device/removed?h=${'0'.repeat(64)}`, { redirect: 'manual' });
check(bogus.status === 303, 'retrait : empreinte inconnue sans effet ni erreur');
check((await fetch(`${BASE}/retrait.html`)).status === 200, 'page de retrait servie');
check((await fetch(`${BASE}/confidentialite.html`)).status === 200, 'politique de confidentialité servie');
check((await fetch(`${BASE}/extension.html`)).status === 200, 'page de l\'extension servie');

// --- Déliaison -------------------------------------------------------------

check((await call('DELETE', `/api/devices/${family.devices[0].id}`, P)).status === 200, 'téléphone délié par le parent');
check((await call('POST', '/api/device/sync', D, {})).status === 401, 'le téléphone délié n\'a plus accès');

console.log(`\n${passed} vérifications réussies sur ${BASE}`);
