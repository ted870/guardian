// Test de bout en bout de l'extension dans un vrai Chrome (ou Edge), sans fenêtre.
//
// Usage (serveur lancé avant : cd server && npm run dev) :
//   node extension/tests/navigateur.mjs [chemin-du-navigateur] [http://127.0.0.1:8787]
//
// Le test copie l'extension dans un dossier temporaire en la pointant vers le serveur
// local, la charge dans un profil vide (protocole de débogage : Chrome 137+ refuse
// --load-extension), puis vérifie : règles, code parent, filtre de texte, mots du
// parent, sites bloqués (liste intégrée et filtre familial), recherche protégée,
// mode restreint YouTube, pause, liaison, demande au parent et accord.
// Réseau utilisé : quelques Ko (filtre familial, robots.txt de YouTube).
import { spawn } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import http from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BROWSER = process.argv[2] || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const SERVER = process.argv[3] || 'http://127.0.0.1:8787';
const SOURCE = fileURLToPath(new URL('..', import.meta.url));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let passed = 0;
let failed = 0;
function check(condition, label, detail) {
  if (condition) {
    passed++;
    console.log(`✓ ${label}`);
  } else {
    failed++;
    console.error(`✗ ${label}`, detail ?? '');
  }
}

async function waitFor(fn, ms = 8000, step = 250) {
  const end = Date.now() + ms;
  let last;
  while (Date.now() < end) {
    last = await fn().catch(() => undefined);
    if (last) return last;
    await sleep(step);
  }
  return last;
}

// --- Serveur GUARDIAN (espace parent simulé) -------------------------------------------

async function api(method, path, token, body) {
  const response = await fetch(SERVER + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: response.status, data: await response.json().catch(() => ({})) };
}

// --- Pages de test ------------------------------------------------------------------------

const PAGES = {
  '/porn': '<title>Vidéos</title><p>Regarde cette vidéo porno gratuite</p>',
  '/bio': "<title>SVT</title><p>Le sexe de l'enfant est déterminé par les chromosomes. Le pénis et le vagin sont des organes.</p>",
  '/tiktok': '<title>Jeux</title><p>Regarde cette vidéo TikTok !</p>',
  '/late': '<title>Forum</title><p>Bonjour</p><script>setTimeout(() => { const p = document.createElement("p"); p.textContent = "free porn here"; document.body.append(p); }, 800)</script>',
};
const pages = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(`<!DOCTYPE html><html><body>${PAGES[req.url] ?? '<p>ok</p>'}</body></html>`);
});
await new Promise((r) => pages.listen(0, '127.0.0.1', r));
const PAGE = `http://127.0.0.1:${pages.address().port}`;

// --- Navigateur et protocole de débogage (par tube) -----------------------------------------

const work = await mkdtemp(join(tmpdir(), 'guardian-ext-'));
const extDir = join(work, 'extension');
await cp(SOURCE, extDir, { recursive: true, filter: (src) => !src.includes('tests') });
const common = join(extDir, 'common.js');
await writeFile(common, (await readFile(common, 'utf8')).replace(/export const SERVER = '[^']+'/, `export const SERVER = '${SERVER}'`));

const browser = spawn(BROWSER, [
  '--headless=new',
  `--user-data-dir=${join(work, 'profil')}`,
  '--remote-debugging-pipe',
  '--enable-unsafe-extension-debugging',
  '--no-first-run',
  '--no-default-browser-check',
  '--disable-search-engine-choice-screen',
  'about:blank',
], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });

const toBrowser = browser.stdio[3];
const fromBrowser = browser.stdio[4];
let nextId = 1;
const waiting = new Map();
const listeners = [];
let buffer = '';
fromBrowser.on('data', (chunk) => {
  buffer += chunk.toString('utf8');
  let end;
  while ((end = buffer.indexOf('\0')) >= 0) {
    const message = JSON.parse(buffer.slice(0, end));
    buffer = buffer.slice(end + 1);
    if (message.id && waiting.has(message.id)) {
      const { resolve, reject } = waiting.get(message.id);
      waiting.delete(message.id);
      if (message.error) reject(new Error(`${message.error.message} ${message.error.data ?? ''}`));
      else resolve(message.result);
    } else if (message.method) {
      listeners.forEach((fn) => fn(message));
    }
  }
});

function cdp(method, params = {}, sessionId) {
  const id = nextId++;
  toBrowser.write(`${JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })}\0`);
  return new Promise((resolve, reject) => {
    waiting.set(id, { resolve, reject });
    setTimeout(() => waiting.has(id) && (waiting.delete(id), reject(new Error(`délai : ${method}`))), 20_000);
  });
}

async function evaluate(sessionId, expression) {
  const { result, exceptionDetails } = await cdp(
    'Runtime.evaluate',
    { expression, awaitPromise: true, returnByValue: true },
    sessionId,
  );
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
  return result.value;
}

async function attach(targetId) {
  const { sessionId } = await cdp('Target.attachToTarget', { targetId, flatten: true });
  return sessionId;
}

async function targets() {
  return (await cdp('Target.getTargets')).targetInfos;
}

/** Ouvre un onglet de test, renvoie sa session. */
async function newTab() {
  const { targetId } = await cdp('Target.createTarget', { url: 'about:blank' });
  const session = await attach(targetId);
  await cdp('Page.enable', {}, session);
  await cdp('Network.enable', {}, session);
  return { targetId, session };
}

async function go(tab, url, settle = 2000) {
  await cdp('Page.navigate', { url }, tab.session).catch(() => {});
  await sleep(settle);
}

const href = (tab) => evaluate(tab.session, 'location.href');
const overlayShown = (tab) => evaluate(tab.session, '!!document.querySelector("guardian-overlay")');

try {
  // 1. Chargement de l'extension
  const { id: extId } = await cdp('Extensions.loadUnpacked', { path: extDir });
  check(/^[a-p]{32}$/.test(extId), 'extension chargée', extId);
  const sw = await waitFor(async () => (await targets()).find((t) => t.type === 'service_worker' && t.url.includes(extId)));
  const swSession = await attach(sw.targetId);
  const storage = (code) => evaluate(swSession, code);

  const rules = await waitFor(async () => {
    const ids = await storage('chrome.declarativeNetRequest.getDynamicRules().then((r) => r.map((x) => x.id))');
    return ids?.length === 6 ? ids : null;
  });
  check(rules?.length === 6, 'règles de protection en place (6)', rules);

  // 2. Premier lancement : la page des réglages s'ouvre, on choisit le code parent
  const optionsTarget = await waitFor(async () => (await targets()).find((t) => t.url.endsWith('options.html')));
  check(!!optionsTarget, 'réglages parent ouverts à l\'installation');
  let options = await attach(optionsTarget.targetId);
  await waitFor(() => evaluate(options, '!document.getElementById("setup").hidden'));
  await evaluate(options, `(() => {
    document.getElementById('setup-pin').value = '1234';
    document.getElementById('setup-pin2').value = '1234';
    document.getElementById('setup-form').requestSubmit();
  })()`);
  const settingsOpen = await waitFor(() => evaluate(options, '!document.getElementById("settings").hidden'));
  check(settingsOpen, 'code parent enregistré, réglages ouverts');
  const pin = await storage('chrome.storage.local.get("pin").then((s) => s.pin)');
  check(pin && !JSON.stringify(pin).includes('1234') && pin.iterations === 60000, 'seule l\'empreinte du code est gardée');

  // 3. Liaison avec l'espace parent
  const { data: family } = await api('POST', '/api/families');
  if (!family.token) throw new Error(`espace parent non créé : ${family.message ?? 'serveur'} (limite anti-abus : vider la table throttle de la base locale)`);
  const { data: pairing } = await api('POST', '/api/pairing-codes', family.token);
  await evaluate(options, `(() => {
    document.getElementById('pair-code').value = '${pairing.code}';
    document.getElementById('pair-name').value = 'PC de test';
    document.getElementById('pair-form').requestSubmit();
  })()`);
  const paired = await waitFor(() => evaluate(options, '!document.getElementById("paired").hidden'));
  check(paired, 'ordinateur relié à l\'espace parent');
  let overview = (await api('GET', '/api/family', family.token)).data;
  const device = overview.devices?.[0];
  const version = JSON.parse(await readFile(join(extDir, 'manifest.json'), 'utf8')).version;
  check(device?.name === 'PC de test' && device?.version === `navigateur ${version}` && device?.vpn === true,
    'l\'espace parent voit l\'ordinateur, sa version et le filtrage actif', device);

  // 4. Mots du parent depuis l'espace parent
  await api('POST', '/api/words', family.token, { word: 'Minecraft' });
  const remoteWords = await waitFor(async () => {
    await evaluate(options, 'chrome.runtime.sendMessage({ type: "sync" })');
    const s = await storage('chrome.storage.local.get("remoteWords").then((s) => s.remoteWords)');
    return s?.includes('minecraft') ? s : null;
  });
  check(remoteWords?.includes('minecraft'), 'mot ajouté dans l\'espace parent reçu', remoteWords);

  // Mot ajouté sur l'ordinateur, en mode Parent
  await evaluate(options, `(() => {
    document.getElementById('word').value = 'TikTok';
    document.getElementById('word-form').requestSubmit();
  })()`);
  const localWords = await waitFor(() => storage('chrome.storage.local.get("localWords").then((s) => s.localWords?.includes("tiktok") && s.localWords)'));
  check(localWords?.includes('tiktok'), 'mot ajouté dans les réglages', localWords);

  // On ferme le mode Parent : le filtre s'applique de nouveau.
  await storage('chrome.storage.local.set({ parentUntil: 0 })');

  // 5. Filtre de texte
  const tab = await newTab();
  await go(tab, `${PAGE}/porn`);
  check(await waitFor(() => overlayShown(tab), 4000), 'page au contenu explicite masquée');
  await go(tab, `${PAGE}/bio`);
  check(!(await overlayShown(tab)), 'cours de biologie non masqué');
  await go(tab, `${PAGE}/tiktok`);
  check(await waitFor(() => overlayShown(tab), 4000), 'page avec un mot du parent masquée');
  await go(tab, `${PAGE}/late`, 500);
  check(!(await overlayShown(tab)), 'page propre au chargement non masquée');
  check(await waitFor(() => overlayShown(tab), 5000), 'texte ajouté plus tard : page masquée');

  // Le mode Parent ne lève pas le masque : l'enfant peut s'asseoir juste après le parent.
  await storage(`chrome.storage.local.set({ parentUntil: Date.now() + 60000 })`);
  await sleep(1500);
  check(await overlayShown(tab), 'mode Parent : la page reste masquée');
  await storage('chrome.storage.local.set({ parentUntil: 0 })');

  // 6. Sites bloqués
  await go(tab, 'https://pornhub.com/', 1500);
  const blockedUrl = await href(tab);
  check(blockedUrl.startsWith(`chrome-extension://${extId}/blocked.html#https://pornhub.com/`), 'site de la liste intégrée bloqué', blockedUrl);
  await go(tab, 'https://hqporner.com/', 4000);
  const familyUrl = await href(tab);
  check(familyUrl.startsWith(`chrome-extension://${extId}/blocked.html#`), 'site bloqué par le filtre familial', familyUrl);

  // 7. Recherche protégée : on intercepte les adresses forcées pour ne rien télécharger.
  const seen = [];
  listeners.push((m) => {
    if (m.method === 'Network.requestWillBeSent' && /google\.|bing\./.test(m.params.request.url)) seen.push(m.params.request.url);
  });
  await cdp('Fetch.enable', { patterns: [{ urlPattern: '*safe=active*' }, { urlPattern: '*adlt=strict*' }, { urlPattern: '*://pornhub.com/*' }, { urlPattern: '*://xvideos.com/*' }] }, tab.session);
  listeners.push((m) => {
    if (m.method === 'Fetch.requestPaused' && m.sessionId === tab.session) {
      cdp('Fetch.fulfillRequest', {
        requestId: m.params.requestId,
        responseCode: 200,
        responseHeaders: [{ name: 'Content-Type', value: 'text/html' }],
        body: Buffer.from('<!DOCTYPE html><title>ok</title><p>ok</p>').toString('base64'),
      }, tab.session).catch(() => {});
    }
  });
  await go(tab, 'https://www.google.cm/search?q=chat', 2500);
  const google = await href(tab);
  check(/[?&]safe=active/.test(google) && seen.filter((u) => u.includes('google.cm/search')).length === 2,
    'Google : recherche protégée forcée, sans boucle', { google, seen });
  await go(tab, 'https://www.bing.com/search?q=chat', 2500);
  check(/[?&]adlt=strict/.test(await href(tab)), 'Bing : recherche protégée forcée');

  // 8. YouTube : en-tête du mode restreint strict (robots.txt, quelques Ko)
  let youtubeHeader = null;
  listeners.push((m) => {
    if (m.method === 'Network.requestWillBeSentExtraInfo' && m.sessionId === tab.session) {
      const headers = Object.fromEntries(Object.entries(m.params.headers).map(([k, v]) => [k.toLowerCase(), v]));
      if (headers[':authority']?.includes('youtube') || headers.host?.includes('youtube')) youtubeHeader = headers['youtube-restrict'] ?? youtubeHeader ?? 'absent';
    }
  });
  await go(tab, 'https://www.youtube.com/robots.txt', 3000);
  check(youtubeHeader === 'Strict', 'YouTube : mode restreint strict demandé', youtubeHeader);

  // 9. Demande au parent depuis la page « Site bloqué », accord dans l'espace parent
  await go(tab, 'https://pornhub.com/', 1500);
  await evaluate(tab.session, 'document.getElementById("send").click()');
  overview = await waitFor(async () => {
    const o = (await api('GET', '/api/family', family.token)).data;
    return o.requests?.some((r) => r.site === 'pornhub.com' && r.status === 'pending') ? o : null;
  });
  const request = overview?.requests?.find((r) => r.site === 'pornhub.com');
  check(request?.kind === 'site' && request?.deviceName === 'PC de test', 'demande de site reçue par le parent', overview?.requests);
  await api('POST', `/api/requests/${request.id}/decision`, family.token, { approve: true, minutes: 60 });
  const reopened = await waitFor(async () => (await href(tab)) === 'https://pornhub.com/' && 'ok', 12_000, 500);
  check(reopened, 'accord du parent : le site se rouvre', reopened ? '' : { at: await href(tab).catch((e) => e.message), say: await evaluate(tab.session, 'document.getElementById("say")?.textContent').catch((e) => e.message), rules: await storage('chrome.declarativeNetRequest.getDynamicRules().then((r) => JSON.stringify(r.filter((x) => x.id >= 100)))'), allow: await storage('chrome.storage.local.get("allowSites").then((s) => JSON.stringify(s.allowSites))') });
  const allowed = await storage('chrome.storage.local.get("allowSites").then((s) => s.allowSites)');
  check(allowed?.['pornhub.com'] > Date.now() + 50 * 60_000, 'site autorisé pour 1 heure', allowed);
  overview = await waitFor(async () => {
    const o = (await api('GET', '/api/family', family.token)).data;
    return o.requests?.find((r) => r.id === request.id)?.appliedAt ? o : null;
  }, 70_000, 2000);
  check(!!overview, 'le serveur sait que l\'accord est appliqué');

  // 9 bis. Le parent présent autorise un site sur place : toujours avec son code,
  // même quand le mode Parent est ouvert (problème trouvé à l'essai sur Edge).
  await storage('chrome.storage.local.set({ parentUntil: Date.now() + 120000 })');
  await go(tab, 'https://xvideos.com/', 1500);
  const formState = await evaluate(tab.session, `({
    form: document.getElementById('allow-form').hidden,
    parent: document.getElementById('parent').hidden,
    oneClick: [...document.querySelectorAll('button')].some((b) => !b.closest('[hidden]') && !b.hidden && /autoriser|allow/i.test(b.textContent)),
  })`);
  check(formState.form && !formState.parent && !formState.oneClick, 'mode Parent ouvert : aucun bouton n\'autorise le site sans code', formState);
  await evaluate(tab.session, `(() => {
    document.getElementById('parent').click();
    document.getElementById('pin').value = '9999';
    document.getElementById('allow-form').requestSubmit();
  })()`);
  await sleep(1500);
  const wrong = await evaluate(tab.session, `({ at: location.href, error: document.getElementById('pin-error').textContent })`);
  check(wrong.at.includes('/blocked.html#') && wrong.error.length > 0, 'mauvais code : le site reste bloqué', wrong);
  await evaluate(tab.session, `(() => {
    document.getElementById('pin').value = '1234';
    document.getElementById('allow-form').requestSubmit();
  })()`);
  check(await waitFor(async () => (await href(tab)) === 'https://xvideos.com/' && 'ok', 8000), 'bon code parent : le site s\'ouvre');
  await storage('chrome.storage.local.set({ parentUntil: 0 })');

  // 10. Pause : plus rien n'est filtré ; reprise : tout revient.
  await storage('chrome.storage.local.set({ paused: true })');
  const noRules = await waitFor(async () => (await storage('chrome.declarativeNetRequest.getDynamicRules().then((r) => r.length)')) === 0 && 'ok');
  check(noRules, 'pause : règles retirées');
  await go(tab, `${PAGE}/porn`);
  check(!(await overlayShown(tab)), 'pause : page non masquée');
  await storage('chrome.storage.local.set({ paused: false })');
  check(await waitFor(() => overlayShown(tab), 3000), 'reprise : page masquée de nouveau');

  // 11. Délier depuis l'espace parent : l'ordinateur oublie la liaison et les mots du parent.
  await api('DELETE', `/api/devices/${device.id}`, family.token);
  await evaluate(options, 'chrome.runtime.sendMessage({ type: "sync" })').catch(() => {});
  const forgotten = await waitFor(() => storage('chrome.storage.local.get(["remote", "remoteWords"]).then((s) => !s.remote && !s.remoteWords?.length && "ok")'));
  check(forgotten, 'délié par le parent : liaison et mots du parent oubliés');

  // 11 bis. Fermer les réglages ferme le mode Parent (il ne reste pas ouvert 5 minutes).
  await storage('chrome.storage.local.set({ parentUntil: Date.now() + 240000 })');
  await cdp('Target.closeTarget', { targetId: optionsTarget.targetId });
  const closed = await waitFor(() => storage('chrome.storage.local.get("parentUntil").then((s) => (s.parentUntil ?? 0) === 0 && "ok")'), 5000);
  check(closed, 'réglages fermés : mode Parent fermé');
  const reopened2 = await cdp('Target.createTarget', { url: `chrome-extension://${extId}/options.html` });
  options = await attach(reopened2.targetId);
  await sleep(1500);
  check(await evaluate(options, '!document.getElementById("locked").hidden'), 'réglages rouverts : le code parent est redemandé');

  // 12. Retrait de l'extension : le navigateur ouvre l'adresse prévue, le parent est prévenu.
  await storage('chrome.storage.local.set({ parentUntil: Date.now() + 120000 })');
  const { data: pairing2 } = await api('POST', '/api/pairing-codes', family.token);
  await evaluate(options, `(() => {
    document.getElementById('pair-code').value = '${pairing2.code}';
    document.getElementById('pair-name').value = 'PC de test 2';
    document.getElementById('pair-form').requestSubmit();
  })()`);
  const relinked = await waitFor(async () => {
    const o = (await api('GET', '/api/family', family.token)).data;
    return o.devices?.find((d) => d.name === 'PC de test 2' && d.lastSeen);
  });
  check(!!relinked && !relinked.lastCutAt, 'ordinateur relié de nouveau, sans alerte');
  await sleep(1000); // l'adresse de retrait suit la liaison
  await storage('chrome.management.uninstallSelf({ showConfirmDialog: false })').catch(() => {});
  const cut = await waitFor(async () => {
    const o = (await api('GET', '/api/family', family.token)).data;
    const d = o.devices?.find((x) => x.id === relinked.id);
    return d?.lastCutAt ? d : null;
  }, 15_000, 500);
  check(cut?.lastCutAt > Date.now() - 60_000 && cut?.vpn === false, 'extension retirée : le parent est prévenu', cut);
  const after = await waitFor(async () => (await targets()).find((t) => /\/retrait(\.html)?$/.test(t.url)), 8000);
  check(!!after, 'page « GUARDIAN a été retiré » ouverte');
} catch (error) {
  failed++;
  console.error('✗ erreur', error);
} finally {
  browser.kill();
  pages.close();
  await sleep(500);
  await rm(work, { recursive: true, force: true }).catch(() => {});
  console.log(`\n${passed} réussi(s), ${failed} échoué(s)`);
  process.exit(failed ? 1 : 0);
}
