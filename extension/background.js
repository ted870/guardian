/*
 * GUARDIAN — service worker de l'extension.
 *
 * Couche 1 (sites), comme le VPN de l'appli Android :
 *  - recherche protégée forcée (Google, Bing, DuckDuckGo) et mode restreint strict de YouTube ;
 *  - sites pour adultes bloqués : une liste intégrée (blocage immédiat) et, pour chaque
 *    nouveau site, la réponse du filtre familial de Cloudflare (le même que sur Android) ;
 *  - sites débloqués par le parent.
 * Échange avec l'espace parent : liaison, demandes de l'enfant, accords, mots à bloquer.
 * Le contenu des pages ne quitte jamais l'ordinateur ; seul le nom d'un nouveau site est
 * demandé au filtre familial, comme le ferait un DNS.
 */
import './filter.js';
import './i18n.js';
import {
  REPORTED_VERSION,
  SERVER,
  activeSites,
  allowSite,
  closeParentSession,
  get,
  normalizeSite,
  openParentSession,
  parentUntil,
  set,
  siteMatches,
} from './common.js';

const { t } = globalThis.GuardianI18n;

// --- Couche 1 : règles du navigateur ------------------------------------------------

const BLOCKED_PAGE = chrome.runtime.getURL('blocked.html');

/**
 * Liste intégrée : bloquée tout de suite, sans attendre le filtre familial.
 * Les sous-domaines sont bloqués aussi. Les domaines .xxx, .porn, .sex et .adult en entier.
 */
const BLOCKED_DOMAINS = [
  'xxx', 'porn', 'sex', 'adult',
  'pornhub.com', 'xvideos.com', 'xnxx.com', 'xhamster.com', 'youporn.com', 'redtube.com',
  'tube8.com', 'spankbang.com', 'eporner.com', 'youjizz.com', 'tnaflix.com', 'beeg.com',
  'porn.com', 'brazzers.com', 'motherless.com', 'chaturbate.com', 'stripchat.com',
  'bongacams.com', 'livejasmin.com', 'cam4.com', 'myfreecams.com', 'onlyfans.com', 'fansly.com',
  'nhentai.net', 'e-hentai.org', 'hanime.tv', 'rule34.xxx',
];

const RULE = { GOOGLE: 1, BING: 2, DUCKDUCKGO: 3, YOUTUBE: 4, BLOCK_PAGE: 5, BLOCK_FRAME: 6 };
const ALLOW_RULE_FIRST = 100;
/** Priorités : modes protégés > sites autorisés par le parent > blocage. */
const PRIORITY = { SAFE: 3, ALLOW: 2, BLOCK: 1 };

const PAGES = ['main_frame', 'sub_frame'];
const ALL_TYPES = [
  'main_frame', 'sub_frame', 'stylesheet', 'script', 'image', 'font', 'object', 'xmlhttprequest',
  'ping', 'csp_report', 'media', 'websocket', 'webtransport', 'webbundle', 'other',
];

function safeSearch(id, regexFilter, key, value) {
  return {
    id,
    priority: PRIORITY.SAFE,
    condition: { regexFilter, resourceTypes: PAGES },
    action: { type: 'redirect', redirect: { transform: { queryTransform: { addOrReplaceParams: [{ key, value }] } } } },
  };
}

function protectionRules(allowSites) {
  const rules = [
    // Le moteur Google sous tous ses pays : google.com, google.cm, google.co.uk…
    safeSearch(RULE.GOOGLE, '^https?://(www\\.)?google\\.(com|[a-z]{2}|com?\\.[a-z]{2})/search', 'safe', 'active'),
    safeSearch(RULE.BING, '^https?://(www\\.)?bing\\.com/(images/|videos/)?search', 'adlt', 'strict'),
    safeSearch(RULE.DUCKDUCKGO, '^https?://(www\\.|html\\.)?duckduckgo\\.com/.*[?&]q=', 'kp', '1'),
    {
      // En-tête documenté par Google pour le mode restreint strict.
      id: RULE.YOUTUBE,
      priority: PRIORITY.SAFE,
      condition: {
        requestDomains: ['youtube.com', 'youtube-nocookie.com', 'youtubei.googleapis.com', 'youtube.googleapis.com'],
        resourceTypes: ['main_frame', 'sub_frame', 'xmlhttprequest', 'other'],
      },
      action: {
        type: 'modifyHeaders',
        requestHeaders: [{ header: 'YouTube-Restrict', operation: 'set', value: 'Strict' }],
      },
    },
    {
      id: RULE.BLOCK_PAGE,
      priority: PRIORITY.BLOCK,
      condition: { requestDomains: BLOCKED_DOMAINS, regexFilter: '^.*$', resourceTypes: ['main_frame'] },
      action: { type: 'redirect', redirect: { regexSubstitution: `${BLOCKED_PAGE}#\\0` } },
    },
    {
      id: RULE.BLOCK_FRAME,
      priority: PRIORITY.BLOCK,
      condition: { requestDomains: BLOCKED_DOMAINS, resourceTypes: ['sub_frame', 'image', 'media'] },
      action: { type: 'block' },
    },
  ];
  Object.keys(activeSites(allowSites)).forEach((domain, i) => {
    rules.push({
      id: ALLOW_RULE_FIRST + i,
      priority: PRIORITY.ALLOW,
      // Sans liste de types, Chrome exclut la page principale : on la donne en entier.
      condition: { requestDomains: [domain], resourceTypes: ALL_TYPES },
      action: { type: 'allow' },
    });
  });
  return rules;
}

let applying = Promise.resolve();

/** Met les règles du navigateur en accord avec l'état (pause, sites autorisés), une mise à jour à la fois. */
function applyRules() {
  const next = applying.then(applyRulesNow, applyRulesNow);
  applying = next.catch(() => {});
  return next;
}

async function applyRulesNow() {
  const { paused = false, allowSites = {} } = await get(['paused', 'allowSites']);
  const wanted = paused ? [] : protectionRules(allowSites);
  const current = await chrome.declarativeNetRequest.getDynamicRules();
  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: current.map((r) => r.id),
    addRules: wanted,
  });
}

// --- Couche 1 : filtre familial de Cloudflare, pour les autres sites -----------------

const FAMILY_DNS = 'https://family.cloudflare-dns.com/dns-query';
const FAMILY_CACHE_MS = 60 * 60_000;
const familyCache = new Map();

/** Vrai si le filtre familial bloque ce nom (réponse 0.0.0.0). En cas de panne : non bloqué. */
async function familyBlocks(host) {
  const cached = familyCache.get(host);
  if (cached && Date.now() - cached.at < FAMILY_CACHE_MS) return cached.blocked;
  let blocked = false;
  try {
    const response = await fetch(`${FAMILY_DNS}?name=${encodeURIComponent(host)}&type=A`, {
      headers: { accept: 'application/dns-json' },
      signal: AbortSignal.timeout(4000),
    });
    const answer = await response.json();
    blocked = (answer.Answer ?? []).some((a) => a.data === '0.0.0.0');
  } catch {
    return false;
  }
  if (familyCache.size > 2000) familyCache.clear();
  familyCache.set(host, { blocked, at: Date.now() });
  return blocked;
}

const isIp = (host) => /^[0-9.]+$/.test(host) || host.includes(':');
const SERVER_HOST = new URL(SERVER).hostname;

chrome.webNavigation.onBeforeNavigate.addListener(async (details) => {
  if (details.frameId !== 0) return;
  let url;
  try {
    url = new URL(details.url);
  } catch {
    return;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  const host = url.hostname.toLowerCase();
  if (!host.includes('.') || isIp(host) || host === SERVER_HOST) return;
  const { paused = false, allowSites = {} } = await get(['paused', 'allowSites']);
  if (paused) return;
  if (Object.keys(activeSites(allowSites)).some((domain) => siteMatches(host, domain))) return;
  if (await familyBlocks(host)) {
    chrome.tabs.update(details.tabId, { url: `${BLOCKED_PAGE}#${details.url}` }).catch(() => {});
  }
});

// --- Espace parent : appels au serveur -------------------------------------------------

class ServerError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function api(method, path, token, body) {
  let response;
  try {
    response = await fetch(SERVER + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new ServerError(0, t('error.network'));
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new ServerError(response.status, data.message || `${t('error.network')} (${response.status})`);
  return data;
}

/**
 * Adresse que le navigateur ouvre si l'extension est retirée. Reliée, elle prévient le
 * parent : elle porte l'empreinte SHA-256 du jeton (comme le serveur la garde), jamais le jeton.
 */
async function updateUninstallUrl() {
  const { remote } = await get('remote');
  let url = `${SERVER}/retrait.html`;
  if (remote?.token) {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(remote.token));
    const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
    url = `${SERVER}/api/device/removed?h=${hex}`;
  }
  await chrome.runtime.setUninstallURL(url);
}

async function forgetPairing() {
  // Les mots de cet espace parent ne s'appliquent plus.
  await set({ remote: null, remoteWords: [], requests: [], toReport: [], applied: [] });
}

let syncing = Promise.resolve();

/** Une seule synchronisation à la fois. */
function sync() {
  const next = syncing.then(syncNow, syncNow);
  syncing = next.catch(() => {});
  return next;
}

async function syncNow() {
  const { remote, toReport = [], paused = false } = await get(['remote', 'toReport', 'paused']);
  if (!remote?.token) return { requests: [], applied: [] };
  let response;
  try {
    response = await api('POST', '/api/device/sync', remote.token, {
      version: REPORTED_VERSION,
      vpn: !paused,
      screen: !paused,
      cutAt: null,
      applied: toReport,
    });
  } catch (error) {
    // Le parent a délié cet ordinateur : on oublie la liaison.
    if (error.status === 401) await forgetPairing();
    else await set({ lastSyncError: error.message });
    throw error;
  }

  const state = await get(['toReport', 'applied']);
  const applied = state.applied ?? [];
  const pendingReport = (state.toReport ?? []).filter((id) => !toReport.includes(id));
  const words = Array.isArray(response.words)
    ? [...new Set(response.words.map((w) => String(w).replace(/\s+/g, ' ').trim().toLowerCase()).filter(Boolean))].slice(0, 100)
    : undefined;

  const requests = Array.isArray(response.requests) ? response.requests : [];
  const toApply = requests.filter((r) => r.status === 'approved' && r.usable && !applied.includes(r.id));
  for (const request of toApply) {
    if (request.kind === 'parent_mode') {
      await openParentSession(Math.min(Math.max(request.minutes ?? 5, 1), 30) * 60_000);
    } else if (request.kind === 'site' && request.site) {
      await allowSite(request.site, request.minutes ?? 60);
    }
    applied.push(request.id);
    pendingReport.push(request.id);
  }

  await set({
    requests,
    applied: applied.slice(-50),
    toReport: pendingReport,
    lastSync: Date.now(),
    lastSyncError: null,
    ...(response.name ? { remote: { ...remote, name: response.name } } : {}),
    ...(words ? { remoteWords: words } : {}),
  });
  return { requests, applied: toApply.map((r) => r.id) };
}

async function ask({ kind, site, message }) {
  const { remote } = await get('remote');
  if (!remote?.token) throw new ServerError(401, t('ask.notpaired'));
  if (kind !== 'site' && kind !== 'parent_mode') throw new ServerError(400, 'kind');
  const body = { kind };
  if (kind === 'site') {
    const domain = normalizeSite(site);
    if (!domain) throw new ServerError(400, 'site');
    body.site = domain;
  }
  if (message && String(message).trim()) body.message = String(message).trim().slice(0, 140);
  const created = await api('POST', '/api/device/requests', remote.token, body);
  sync().catch(() => {});
  return { id: created.id };
}

async function pair({ code, name }) {
  const response = await api('POST', '/api/devices/pair', null, {
    code: String(code ?? '').replace(/\D/g, ''),
    name: String(name ?? '').trim().slice(0, 40) || t('pair.name.default'),
  });
  await set({ remote: { token: response.token, name: response.name, deviceId: response.deviceId }, toReport: [], applied: [] });
  await sync().catch(() => {});
  return { name: response.name };
}

async function unpair() {
  const { remote } = await get('remote');
  if (remote?.token) {
    try {
      await api('DELETE', '/api/device', remote.token);
    } catch (error) {
      if (error.status !== 401) throw error;
    }
  }
  await forgetPairing();
  return { ok: true };
}

async function countMasked() {
  const { maskedCount = 0 } = await get('maskedCount');
  await set({ maskedCount: maskedCount + 1 });
  return { ok: true };
}

// --- Messages des pages et du script de contenu -------------------------------------------

const fromExtensionPage = (sender) => sender.url?.startsWith(chrome.runtime.getURL('')) && !sender.tab?.url?.startsWith('http');

const handlers = {
  sync: () => sync(),
  ask: (message) => ask(message),
  masked: () => countMasked(),
  // La page « Site bloqué » attend que l'autorisation soit en place avant de rouvrir le site.
  rules: () => applyRules().then(() => ({ ok: true })),
  // Réservés aux pages de l'extension, et au parent.
  pair: async (message, sender) => {
    if (!fromExtensionPage(sender) || !(await parentUntil())) throw new ServerError(403, 'parent');
    return pair(message);
  },
  unpair: async (message, sender) => {
    if (!fromExtensionPage(sender) || !(await parentUntil())) throw new ServerError(403, 'parent');
    return unpair();
  },
};

chrome.runtime.onMessage.addListener((message, sender, reply) => {
  const handler = handlers[message?.type];
  if (!handler) return false;
  Promise.resolve(handler(message, sender))
    .then((result) => reply(result ?? {}))
    .catch((error) => reply({ error: error.message || String(error) }));
  return true;
});

// --- Mode Parent : il ne dure que le temps des réglages -----------------------------------

let settingsPages = 0;

chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== 'reglages' || !fromExtensionPage(port.sender)) return;
  settingsPages++;
  port.onMessage.addListener(() => {}); // messages réguliers : la page est toujours ouverte
  port.onDisconnect.addListener(() => {
    settingsPages = Math.max(0, settingsPages - 1);
    if (settingsPages === 0) closeParentSession().catch(console.error);
  });
});

// --- Démarrage, minuterie --------------------------------------------------------------

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local') return;
  if ('paused' in changes || 'allowSites' in changes) applyRules().catch(console.error);
  if ('paused' in changes) sync().catch(() => {});
  if ('remote' in changes) updateUninstallUrl().catch(console.error);
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name !== 'sync') return;
  applyRules().catch(console.error); // les sites autorisés pour un temps expirent
  sync().catch(() => {});
});

async function start() {
  await chrome.alarms.create('sync', { periodInMinutes: 1 });
  await applyRules();
  await updateUninstallUrl().catch(console.error);
  sync().catch(() => {});
}

chrome.runtime.onStartup.addListener(() => start().catch(console.error));

chrome.runtime.onInstalled.addListener(async (details) => {
  await start().catch(console.error);
  const { pin } = await get('pin');
  if (details.reason === 'install' || !pin) chrome.tabs.create({ url: chrome.runtime.getURL('options.html') });
  // Les onglets déjà ouverts reçoivent le filtre de texte sans être rechargés.
  const tabs = await chrome.tabs.query({ url: ['http://*/*', 'https://*/*'] });
  for (const tab of tabs) {
    chrome.scripting
      .executeScript({ target: { tabId: tab.id }, files: ['filter.js', 'i18n.js', 'content.js'] })
      .catch(() => {});
  }
});
