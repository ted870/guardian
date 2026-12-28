/*
 * GUARDIAN — état partagé de l'extension (module ES : service worker et pages).
 * Tout est gardé dans chrome.storage.local, sur cet ordinateur.
 */

/** Serveur GUARDIAN (Cloudflare Workers), le même que l'appli Android. */
export const SERVER = 'https://guardian.mesdos.workers.dev';

export const VERSION = chrome.runtime.getManifest().version;
/** Version envoyée à l'espace parent (20 caractères au plus). */
export const REPORTED_VERSION = `navigateur ${VERSION}`;

export const PARENT_SESSION_MS = 5 * 60_000;
export const FOREVER = Number.MAX_SAFE_INTEGER;
export const MAX_WORDS = 100;
export const MAX_WORD_LENGTH = 40;
const MIN_WORD_LENGTH = 2;
const PIN_ITERATIONS = 60_000;
const PIN_MAX_FAILS = 5;
const PIN_LOCK_MS = 60_000;
const PIN_LOCK_MAX_MS = 60 * 60_000;

export const get = (keys) => chrome.storage.local.get(keys);
export const set = (values) => chrome.storage.local.set(values);

// --- Mode Parent ----------------------------------------------------------------

export async function parentUntil() {
  const { parentUntil: until = 0 } = await get('parentUntil');
  return until > Date.now() ? until : 0;
}

export const openParentSession = (ms = PARENT_SESSION_MS) => set({ parentUntil: Date.now() + ms });
export const closeParentSession = () => set({ parentUntil: 0 });

// --- Code parent (PBKDF2-HMAC-SHA256, comme sur Android) -------------------------

const b64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)));
const unb64 = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

export const isValidPin = (pin) => /^[0-9]{4,8}$/.test(pin);

async function pinHash(pin, salt, iterations) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
  return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256);
}

export async function hasPin() {
  const { pin } = await get('pin');
  return !!pin;
}

export async function savePin(pin) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await pinHash(pin, salt, PIN_ITERATIONS);
  await set({ pin: { salt: b64(salt), hash: b64(hash), iterations: PIN_ITERATIONS }, pinFails: null });
}

/**
 * Vérifie le code parent. Renvoie { ok } ou { ok: false, waitS } après trop d'essais.
 * Comparaison sur les empreintes, jamais sur le code.
 */
export async function checkPin(pin) {
  const { pin: saved, pinFails } = await get(['pin', 'pinFails']);
  if (!saved) return { ok: false };
  const now = Date.now();
  if (pinFails?.until > now) return { ok: false, waitS: Math.ceil((pinFails.until - now) / 1000) };
  const hash = new Uint8Array(await pinHash(pin, unb64(saved.salt), saved.iterations));
  const expected = unb64(saved.hash);
  let diff = hash.length ^ expected.length;
  for (let i = 0; i < hash.length; i++) diff |= hash[i] ^ (expected[i] ?? 0);
  if (diff === 0) {
    await set({ pinFails: null });
    return { ok: true };
  }
  // Après un blocage terminé, le compte repart de zéro, mais le blocage suivant dure deux
  // fois plus longtemps (1 min, 2, 4… jusqu'à 1 h) tant que le bon code n'a pas été tapé :
  // essayer les 10 000 codes à 4 chiffres prendrait des semaines.
  const locks = pinFails?.locks ?? 0;
  const count = (pinFails && !pinFails.until ? pinFails.count : 0) + 1;
  if (count < PIN_MAX_FAILS) {
    await set({ pinFails: { count, until: 0, locks } });
    return { ok: false, waitS: 0 };
  }
  const wait = Math.min(PIN_LOCK_MS * 2 ** locks, PIN_LOCK_MAX_MS);
  await set({ pinFails: { count: 0, until: now + wait, locks: locks + 1 } });
  return { ok: false, waitS: Math.ceil(wait / 1000) };
}

// --- Mots à bloquer -----------------------------------------------------------------

/** Espaces réduits, minuscules ; null si le mot est vide, trop court ou trop long. */
export function cleanWord(input) {
  const word = String(input).replace(/\s+/g, ' ').trim().toLowerCase();
  if (word.length > MAX_WORD_LENGTH) return null;
  return globalThis.GuardianFilter.normalize(word).length >= MIN_WORD_LENGTH ? word : null;
}

/** Ajoute un mot du parent. Renvoie 'added', 'invalid', 'already' ou 'full'. */
export async function addLocalWord(input) {
  const word = cleanWord(input);
  if (!word) return 'invalid';
  const { localWords = [], remoteWords = [] } = await get(['localWords', 'remoteWords']);
  const key = globalThis.GuardianFilter.normalize(word);
  if ([...localWords, ...remoteWords].some((w) => globalThis.GuardianFilter.normalize(w) === key)) return 'already';
  if (localWords.length >= MAX_WORDS) return 'full';
  await set({ localWords: [...localWords, word] });
  return 'added';
}

export async function removeLocalWord(word) {
  const { localWords = [] } = await get('localWords');
  await set({ localWords: localWords.filter((w) => w !== word) });
}

// --- Sites autorisés ------------------------------------------------------------------

/** « https://www.Exemple.cm/page » devient « exemple.cm » ; null si ce n'est pas un nom de site. */
export function normalizeSite(input) {
  let site = String(input ?? '').trim().toLowerCase();
  site = site.replace(/^[a-z][a-z0-9+.-]*:\/\//, '');
  site = site.split(/[/?#:]/)[0].replace(/\.+$/, '').replace(/^www\./, '');
  const valid = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{1,62}$/;
  return valid.test(site) ? site : null;
}

/** Le nom demandé est le site lui-même ou l'un de ses sous-domaines. */
export function siteMatches(host, domain) {
  const name = String(host).toLowerCase().replace(/\.+$/, '');
  return name === domain || name.endsWith(`.${domain}`);
}

/** Autorise site pendant minutes ; 0 = toujours. */
export async function allowSite(site, minutes) {
  const domain = normalizeSite(site);
  if (!domain) return;
  const { allowSites = {} } = await get('allowSites');
  allowSites[domain] = minutes > 0 ? Date.now() + minutes * 60_000 : FOREVER;
  await set({ allowSites });
}

export async function removeSite(domain) {
  const { allowSites = {} } = await get('allowSites');
  delete allowSites[domain];
  await set({ allowSites });
}

/** Sites encore autorisés : { domaine: fin }. */
export function activeSites(allowSites = {}, now = Date.now()) {
  return Object.fromEntries(Object.entries(allowSites).filter(([, until]) => until > now));
}

// --- Messages vers le service worker ----------------------------------------------------

export async function send(type, data = {}) {
  const answer = await chrome.runtime.sendMessage({ type, ...data });
  if (answer?.error) throw new Error(answer.error);
  return answer;
}

/** Date et heure courtes, dans la langue choisie. */
export function formatTime(ms) {
  const lang = globalThis.GuardianI18n?.lang === 'en' ? 'en-GB' : 'fr-FR';
  return new Date(ms).toLocaleString(lang, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}
