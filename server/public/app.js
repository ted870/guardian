'use strict';

/*
 * GUARDIAN · Espace parent (français et anglais, textes dans i18n.js).
 * Le parent est reconnu par un jeton secret gardé dans ce navigateur (aucun e-mail,
 * aucun mot de passe). La page interroge le serveur toutes les 4 secondes.
 */

const TOKEN_KEY = 'guardian.parent';
const POLL_VISIBLE_MS = 4000;
const POLL_HIDDEN_MS = 15000;
const POLL_PAIRING_MS = 2000;
const ONLINE_MS = 10 * 60 * 1000;

const DURATIONS = { parent_mode: [5, 15, 30], site: [60, 1440, 0] };
const DEFAULT_MINUTES = { parent_mode: 15, site: 60 };

const state = {
  token: localStorage.getItem(TOKEN_KEY),
  data: null,
  error: null,
  choice: {},
  busy: new Set(),
  knownPending: null,
  pairing: null,
};

const app = document.getElementById('app');
const modal = document.getElementById('modal');
const modalBody = document.getElementById('modal-body');
const live = document.getElementById('live');
const liveText = document.getElementById('live-text');
const langButton = document.getElementById('lang');
let pollTimer = null;
let countdownTimer = null;
let toastTimer = null;
let online = true;

// --- Icônes (SVG en ligne, sans dépendance) ------------------------------

const icon = (path) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
const ICONS = {
  settings: icon('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
  globe: icon('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
  phone: icon('<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>'),
  computer: icon('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'),
  check: icon('<path d="m5 12 5 5 9-10"/>'),
  x: icon('<path d="M6 6l12 12M18 6 6 18"/>'),
  clock: icon('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  finger: icon('<path d="M12 11v4M8.5 7.5A5 5 0 0 1 17 11v2a12 12 0 0 1-1 5M7 11a5 5 0 0 1 .4-2M7 14v-3M10 21a12 12 0 0 1-2-5M12 3a8 8 0 0 1 8 8v1M4 11a8 8 0 0 1 3-6.3M15 19.5a16 16 0 0 0 .5-2"/>'),
  bell: icon('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0"/>'),
  link: icon('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
  shield: icon('<path d="M12 3 20 6v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z"/><path d="m9 12 2 2 4-4"/>'),
  plus: icon('<path d="M12 5v14M5 12h14"/>'),
  block: icon('<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>'),
  logout: icon('<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3"/>'),
};

// --- Outils ----------------------------------------------------------------

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function serverNow() {
  return state.data ? state.data.now + (Date.now() - state.data.fetchedAt) : Date.now();
}

const locale = () => (lang === 'en' ? 'en-GB' : 'fr-FR');

function ago(time) {
  const seconds = Math.round((time - serverNow()) / 1000);
  const abs = Math.abs(seconds);
  if (abs < 45) return t('time.now');
  const relative = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });
  if (abs < 3600) return relative.format(Math.round(seconds / 60), 'minute');
  if (abs < 86400) return relative.format(Math.round(seconds / 3600), 'hour');
  return relative.format(Math.round(seconds / 86400), 'day');
}

function formatDate(time) {
  return new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(time));
}

function durationText(kind, minutes) {
  if (kind === 'site' && minutes === 0) return t('for.forever');
  if (minutes >= 1440) return t('for.days', minutes / 1440);
  if (minutes >= 60) return t('for.hours', minutes / 60);
  return t('for.minutes', minutes);
}

function toast(message) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3500);
}

function b64urlEncode(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlDecode(text) {
  const base64 = text.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4));
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}

async function api(method, path, body) {
  let response;
  try {
    response = await fetch(path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    const error = new Error(t('error.offline'));
    error.offline = true;
    throw error;
  }
  let data = {};
  try {
    data = await response.json();
  } catch {
    /* réponse vide */
  }
  if (!response.ok) {
    const error = new Error(serverMessage(data.error, data.message || t('error.server')));
    error.status = response.status;
    error.code = data.error;
    throw error;
  }
  return data;
}

function connectionLink() {
  return `${location.origin}/#connexion=${state.token}`;
}

// --- Langue ----------------------------------------------------------------

/** Textes fixes de la page (en-tête, pied de page) et bouton de langue. */
function applyStaticTexts() {
  document.documentElement.lang = lang;
  document.title = t('page.title');
  for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
  langButton.textContent = t('lang.switch');
  langButton.setAttribute('aria-label', t('lang.switchLabel'));
  liveText.textContent = online ? t('live.on') : t('live.off');
}

langButton.addEventListener('click', () => {
  setLang(lang === 'fr' ? 'en' : 'fr');
  applyStaticTexts();
  if (state.data) updateTitleCount();
  render();
  if (modal.open) closeModal();
});

// --- Données -------------------------------------------------------------

async function refresh() {
  if (!state.token) return;
  try {
    const data = await api('GET', '/api/family');
    data.fetchedAt = Date.now();
    const before = state.data;
    state.data = data;
    state.error = null;
    setLive(true);
    announceNewRequests(data);
    watchPairing(before, data);
    render();
  } catch (error) {
    if (error.status === 401) {
      forget();
      toast(t('toast.unknownSpace'));
      return;
    }
    state.error = error.message;
    setLive(false);
    render();
  }
}

function schedule() {
  clearTimeout(pollTimer);
  if (!state.token) return;
  const delay = state.pairing ? POLL_PAIRING_MS : document.visibilityState === 'visible' ? POLL_VISIBLE_MS : POLL_HIDDEN_MS;
  pollTimer = setTimeout(async () => {
    await refresh();
    schedule();
  }, delay);
}

function setLive(isOnline) {
  online = isOnline;
  live.hidden = !state.token;
  live.classList.toggle('offline', !isOnline);
  liveText.textContent = isOnline ? t('live.on') : t('live.off');
}

function pendingRequests() {
  return (state.data?.requests ?? []).filter((r) => r.status === 'pending');
}

function updateTitleCount() {
  const count = pendingRequests().length;
  document.title = count ? `(${count}) ${t('page.title')}` : t('page.title');
}

/** Alerte (vibration, notification) quand une nouvelle demande arrive. */
function announceNewRequests(data) {
  const pending = data.requests.filter((r) => r.status === 'pending');
  if (state.knownPending) {
    const fresh = pending.filter((r) => !state.knownPending.has(r.id));
    if (fresh.length) {
      if (navigator.vibrate) navigator.vibrate([120, 80, 120]);
      if ('Notification' in window && Notification.permission === 'granted' && navigator.serviceWorker) {
        navigator.serviceWorker.ready
          .then((registration) => {
            for (const request of fresh) {
              registration.showNotification(t('notify.title'), {
                body: `${request.deviceName} : ${requestNotifyText(request)}`,
                tag: request.id,
                icon: '/icon.svg',
                badge: '/icon.svg',
              });
            }
          })
          .catch(() => {});
      }
    }
  }
  state.knownPending = new Set(pending.map((r) => r.id));
  updateTitleCount();
}

function requestNotifyText(request) {
  return request.kind === 'site' ? t('request.notifySite', request.site) : t('request.notifyParentMode');
}

// --- Affichage -----------------------------------------------------------

function render() {
  if (!state.token) {
    app.innerHTML = welcomeView();
    return;
  }
  if (!state.data) {
    app.innerHTML = state.error
      ? `<div class="banner error">${esc(state.error)}</div><button class="btn primary" data-action="retry">${t('retry')}</button>`
      : `<p class="loading">${t('loadingSpace')}</p>`;
    return;
  }
  const typing = document.activeElement?.id === 'word-input' ? document.activeElement.value : null;
  app.innerHTML = dashboardView();
  if (typing !== null) {
    const input = document.getElementById('word-input');
    input.value = typing;
    input.focus();
  }
}

function welcomeView() {
  return `
    <section class="hero">
      <h1>${t('welcome.title')}</h1>
      <p>${t('welcome.text')}</p>
      <div class="actions">
        <button class="btn primary" data-action="create">${ICONS.plus} ${t('welcome.create')}</button>
        <button class="btn ghost" data-action="have-account">${t('welcome.have')}</button>
      </div>
    </section>

    <section>
      <div class="section-head"><h2>${t('how.title')}</h2></div>
      <ol class="steps">
        <li><span class="step-num">1</span><div><h3>${t('how.1.title')}</h3><p>${t('how.1.text')}</p></div></li>
        <li><span class="step-num">2</span><div><h3>${t('how.2.title')}</h3><p>${t('how.2.text')}</p></div></li>
        <li><span class="step-num">3</span><div><h3>${t('how.3.title')}</h3><p>${t('how.3.text')}</p></div></li>
      </ol>
    </section>

    <section>
      <div class="privacy">${ICONS.shield}<p>${t('privacy')}</p></div>
    </section>`;
}

function dashboardView() {
  const data = state.data;
  const pending = pendingRequests();
  const history = data.requests.filter((r) => r.status !== 'pending').slice(0, 20);
  return `
    ${state.error ? `<div class="banner warn">${esc(state.error)}</div>` : ''}

    <section>
      <div class="section-head">
        <h2>${t('pending.title')}${pending.length ? `<span class="count">${pending.length}</span>` : ''}</h2>
      </div>
      ${pending.length ? pending.map(requestCard).join('') : emptyPending(data)}
    </section>

    <section>
      <div class="section-head">
        <h2>${t('devices.title')}</h2>
        <button class="btn ghost small" data-action="pair">${ICONS.plus} ${t('devices.link')}</button>
      </div>
      ${data.devices.length ? data.devices.map(deviceCard).join('') : `
        <div class="empty"><strong>${t('devices.empty.title')}</strong>${t('devices.empty.text')}</div>`}
      <p class="extension-link">${ICONS.computer} <a href="/extension.html">${t('devices.extension')}</a></p>
    </section>

    <section>
      <div class="section-head"><h2>${t('words.title')}</h2></div>
      <div class="card">${wordsView(data)}</div>
    </section>

    <section>
      <div class="section-head"><h2>${t('history.title')}</h2></div>
      ${history.length ? `<div class="card"><ul class="history">${history.map(historyItem).join('')}</ul></div>` : `<div class="empty">${t('history.empty')}</div>`}
    </section>

    <section>
      <div class="section-head"><h2>${t('settings.title')}</h2></div>
      <div class="card">${settingsView(data)}</div>
    </section>`;
}

function emptyPending(data) {
  return data.devices.length
    ? `<div class="empty"><strong>${t('pending.empty.title')}</strong>${t('pending.empty.text')}</div>`
    : `<div class="empty"><strong>${t('pending.first.title')}</strong>${t('pending.first.text')}</div>`;
}

function requestCard(request) {
  const choice = state.choice[request.id] ?? DEFAULT_MINUTES[request.kind];
  const busy = state.busy.has(request.id);
  const isSite = request.kind === 'site';
  return `
    <article class="card request">
      <div class="request-top">
        <div class="request-icon">${isSite ? ICONS.globe : ICONS.settings}</div>
        <div>
          <h3>${isSite ? esc(t('request.site', request.site)) : t('request.parentMode')}</h3>
          <p class="meta">${esc(request.deviceName)} · ${ago(request.createdAt)}</p>
        </div>
      </div>
      ${request.message ? `<p class="quote">${lang === 'en' ? `“${esc(request.message)}”` : `« ${esc(request.message)} »`}</p>` : ''}
      <p class="duration-label">${isSite ? t('request.allowSite') : t('request.openParentMode')}</p>
      <div class="chips" role="group" aria-label="${t('request.duration')}">
        ${DURATIONS[request.kind]
          .map((m) => `<button class="chip" data-action="choose" data-id="${esc(request.id)}" data-minutes="${m}" aria-pressed="${m === choice}">${t('duration.' + m)}</button>`)
          .join('')}
      </div>
      <div class="decision">
        <button class="btn refuse" data-action="refuse" data-id="${esc(request.id)}" ${busy ? 'disabled' : ''}>${ICONS.x} ${t('refuse')}</button>
        <button class="btn approve" data-action="approve" data-id="${esc(request.id)}" ${busy ? 'disabled' : ''}>${state.data.fingerprint ? ICONS.finger : ICONS.check} ${t('accept')}</button>
      </div>
      ${state.data.fingerprint ? `<p class="fingerprint-note">${ICONS.finger} ${t('fingerprint.asked')}</p>` : ''}
    </article>`;
}

function pill(value, base) {
  if (value == null) return `<span class="pill">${t(base + '.unknown')}</span>`;
  return value
    ? `<span class="pill ok">${ICONS.check} ${t(base + '.on')}</span>`
    : `<span class="pill bad">${ICONS.x} ${t(base + '.off')}</span>`;
}

/** Extension du navigateur : elle se présente avec une version « navigateur x.y.z ». */
const isBrowser = (device) => /^navigateur /.test(device.version ?? '');

function deviceCard(device) {
  const browser = isBrowser(device);
  // Extension retirée après son dernier contact : l'ordinateur n'est plus en ligne.
  const removed = browser && device.lastCutAt && device.lastCutAt >= (device.lastSeen ?? 0);
  const isOnline = !removed && device.lastSeen && serverNow() - device.lastSeen < ONLINE_MS;
  const seen = isOnline ? t('device.online') : device.lastSeen ? t('device.seen', ago(device.lastSeen)) : t('device.never');
  return `
    <article class="card device">
      <div class="device-top">
        <div class="device-icon">${browser ? ICONS.computer : ICONS.phone}</div>
        <div>
          <h3>${esc(device.name)}</h3>
          <p class="seen ${isOnline ? 'online' : ''}"><span class="dot"></span>${seen}${device.version ? ` · GUARDIAN ${esc(device.version)}` : ''}</p>
        </div>
      </div>
      <div class="pills">
        ${pill(device.vpn, 'device.vpn')}
        ${pill(device.screen, browser ? 'device.pages' : 'device.screen')}
      </div>
      ${device.lastCutAt ? `<p class="cut">${t(browser ? 'device.removed' : 'device.cut', formatDate(device.lastCutAt))}</p>` : ''}
      <div class="device-actions">
        <span>${t('device.paired', ago(device.pairedAt))}</span>
        <button class="btn danger-link" data-action="unlink" data-id="${esc(device.id)}" data-name="${esc(device.name)}">${t('device.unlink')}</button>
      </div>
    </article>`;
}

function wordsView(data) {
  const words = data.words ?? [];
  return `
    <p class="words-intro">${t('words.intro')}</p>
    ${words.length
      ? `<ul class="words">${words
          .map((w) => `<li class="word"><span>${esc(w)}</span><button type="button" class="word-remove" data-action="remove-word" data-word="${esc(w)}" aria-label="${esc(t('words.remove', w))}">${ICONS.x}</button></li>`)
          .join('')}</ul>`
      : `<p class="words-empty">${t('words.empty')}</p>`}
    <form class="word-form" data-form="word">
      <input id="word-input" type="text" maxlength="40" autocomplete="off" autocapitalize="none" placeholder="${esc(t('words.placeholder'))}" aria-label="${esc(t('words.placeholder'))}">
      <button class="btn primary small" type="submit">${ICONS.plus} ${t('words.add')}</button>
    </form>
    <p class="words-note">${t('words.note')}</p>`;
}

function historyItem(request) {
  const icons = { approved: ICONS.check, refused: ICONS.x, expired: ICONS.clock };
  const status = icons[request.status] ? request.status : 'expired';
  const what = request.kind === 'site' ? esc(t('history.site', request.site)) : t('history.parentMode');
  const details = [t('history.' + status)];
  if (status === 'approved') {
    details.push(durationText(request.kind, request.minutes));
    if (request.verified) details.push(t('history.verified'));
    details.push(request.appliedAt ? t('history.applied') : t('history.waiting'));
  }
  return `
    <li>
      <span class="state ${status}">${icons[status]}</span>
      <div>
        <p class="what">${what} · ${esc(request.deviceName)}</p>
        <p class="when">${details.join(' · ')} · ${ago(request.decidedAt ?? request.createdAt)}</p>
      </div>
    </li>`;
}

function settingsView(data) {
  const permission = 'Notification' in window ? Notification.permission : 'denied';
  return `
    <div class="setting">
      <div class="setting-icon">${ICONS.finger}</div>
      <div class="setting-text">
        <h3>${t('fp.title')}</h3>
        ${data.fingerprint
          ? `<p>${t('fp.on')}</p><button class="btn link" data-action="fingerprint-off">${t('fp.disable')}</button>`
          : `<p>${t('fp.off')}</p><button class="btn ghost small" data-action="fingerprint-on">${t('fp.enable')}</button>`}
      </div>
    </div>
    <div class="setting">
      <div class="setting-icon">${ICONS.bell}</div>
      <div class="setting-text">
        <h3>${t('alerts.title')}</h3>
        ${permission === 'granted'
          ? `<p>${t('alerts.on')}</p>`
          : permission === 'denied'
            ? `<p>${t('alerts.blocked')}</p>`
            : `<p>${t('alerts.off')}</p><button class="btn ghost small" data-action="alerts">${t('alerts.enable')}</button>`}
      </div>
    </div>
    <div class="setting">
      <div class="setting-icon">${ICONS.link}</div>
      <div class="setting-text">
        <h3>${t('link.title')}</h3>
        <p>${t('link.text')}</p>
        <button class="btn ghost small" data-action="link">${t('link.show')}</button>
      </div>
    </div>
    <div class="setting">
      <div class="setting-icon">${ICONS.logout}</div>
      <div class="setting-text">
        <h3>${t('logout.title')}</h3>
        <p>${t('logout.text')}</p>
        <button class="btn danger-link" data-action="logout">${t('logout.button')}</button>
      </div>
    </div>`;
}

// --- Fenêtres ------------------------------------------------------------

function openModal(html) {
  modalBody.innerHTML = `<div class="modal">${html}</div>`;
  if (!modal.open) modal.showModal();
}

function closeModal() {
  if (modal.open) modal.close();
}

modal.addEventListener('close', () => {
  state.pairing = null;
  clearInterval(countdownTimer);
  schedule();
});

function pairingModal() {
  const p = state.pairing;
  if (p.device) {
    openModal(`
      <div class="success">${ICONS.check}</div>
      <h2 id="modal-title">${t('pair.done.title')}</h2>
      <p>${esc(t('pair.done.text', p.device.name))}</p>
      <div class="actions"><button class="btn primary block" data-action="modal-close">${t('pair.finish')}</button></div>`);
    return;
  }
  const code = `${p.code.slice(0, 3)} ${p.code.slice(3)}`;
  openModal(`
    <h2 id="modal-title">${t('pair.title')}</h2>
    <p>${t('pair.intro')}</p>
    <ol>
      <li>${t('pair.step1')}</li>
      <li>${t('pair.step2')}</li>
      <li>${t('pair.step3')}</li>
    </ol>
    <p class="pair-pc">${t('pair.pc.intro')}</p>
    <ol>
      <li>${t('pair.pc.step1')}</li>
      <li>${t('pair.pc.step2')}</li>
    </ol>
    <p class="pair-pc">${t('pair.code')}</p>
    <p class="code" aria-label="${esc(t('pair.codeLabel', p.code.split('').join(' ')))}">${code}</p>
    <p class="countdown" id="countdown"></p>
    <div class="actions"><button class="btn ghost block" data-action="modal-close">${t('close')}</button></div>`);
  updateCountdown();
  clearInterval(countdownTimer);
  countdownTimer = setInterval(updateCountdown, 1000);
}

function updateCountdown() {
  const el = document.getElementById('countdown');
  if (!el || !state.pairing) return;
  const left = Math.max(0, Math.round((state.pairing.expiresAt - serverNow()) / 1000));
  el.textContent = left > 0 ? t('pair.waiting', Math.floor(left / 60), String(left % 60).padStart(2, '0')) : t('pair.expired');
}

function watchPairing(before, after) {
  const p = state.pairing;
  if (!p || p.device || !before) return;
  const known = new Set(before.devices.map((d) => d.id));
  const added = after.devices.find((d) => !known.has(d.id));
  if (added) {
    p.device = added;
    clearInterval(countdownTimer);
    if (navigator.vibrate) navigator.vibrate(150);
    pairingModal();
  }
}

function linkModal() {
  openModal(`
    <h2 id="modal-title">${t('linkModal.title')}</h2>
    <p>${t('linkModal.text')}</p>
    <div class="field"><textarea readonly id="link-field" aria-label="${t('linkModal.label')}">${esc(connectionLink())}</textarea></div>
    <div class="actions">
      ${navigator.share ? `<button class="btn primary block" data-action="share-link">${t('linkModal.share')}</button>` : ''}
      <button class="btn ghost block" data-action="copy-link">${t('linkModal.copy')}</button>
      <button class="btn link" data-action="modal-close">${t('close')}</button>
    </div>`);
}

function haveAccountModal() {
  openModal(`
    <h2 id="modal-title">${t('login.title')}</h2>
    <p>${t('login.text')}</p>
    <form data-form="login">
      <div class="field"><input id="login-link" type="text" inputmode="url" autocomplete="off" placeholder="https://…/#connexion=…" aria-label="${t('linkModal.label')}" required></div>
      <div class="actions">
        <button class="btn primary block" type="submit">${t('login.submit')}</button>
        <button class="btn link" type="button" data-action="modal-close">${t('cancel')}</button>
      </div>
    </form>`);
}

// --- Actions -------------------------------------------------------------

function remember(token) {
  state.token = token;
  localStorage.setItem(TOKEN_KEY, token);
  state.data = null;
  state.knownPending = null;
  setLive(true);
}

function forget() {
  state.token = null;
  state.data = null;
  state.knownPending = null;
  localStorage.removeItem(TOKEN_KEY);
  live.hidden = true;
  closeModal();
  render();
}

async function createSpace(button) {
  button.disabled = true;
  try {
    const { token } = await api('POST', '/api/families');
    remember(token);
    render();
    await refresh();
    schedule();
    toast(t('toast.created'));
  } catch (error) {
    toast(error.message);
    button.disabled = false;
  }
}

async function startPairing(button) {
  button.disabled = true;
  try {
    const { code, expiresAt } = await api('POST', '/api/pairing-codes');
    state.pairing = { code, expiresAt };
    pairingModal();
    schedule();
  } catch (error) {
    toast(error.message);
  } finally {
    button.disabled = false;
  }
}

async function fingerprintAssertion() {
  const options = await api('POST', '/api/passkey/challenge');
  const credential = await navigator.credentials.get({
    publicKey: {
      challenge: b64urlDecode(options.challenge),
      rpId: options.rpId,
      allowCredentials: [{ type: 'public-key', id: b64urlDecode(options.credentialId) }],
      userVerification: 'required',
      timeout: 60000,
    },
  });
  if (!credential) throw new Error(t('toast.fpCancelled'));
  return {
    id: credential.id,
    clientDataJSON: b64urlEncode(credential.response.clientDataJSON),
    authenticatorData: b64urlEncode(credential.response.authenticatorData),
    signature: b64urlEncode(credential.response.signature),
  };
}

function fingerprintError(error) {
  if (error && (error.name === 'NotAllowedError' || error.name === 'AbortError')) return t('toast.fpCancelled');
  return error?.message || t('toast.fpImpossible');
}

async function decide(id, approve) {
  const request = pendingRequests().find((r) => r.id === id);
  if (!request || state.busy.has(id)) return;
  state.busy.add(id);
  render();
  try {
    const body = { approve };
    if (approve) {
      body.minutes = state.choice[id] ?? DEFAULT_MINUTES[request.kind];
      if (state.data.fingerprint) body.assertion = await fingerprintAssertion();
    }
    await api('POST', `/api/requests/${id}/decision`, body);
    toast(approve ? t('toast.accepted', durationText(request.kind, body.minutes), request.deviceName) : t('toast.refused'));
  } catch (error) {
    toast(error.status ? error.message : fingerprintError(error));
  } finally {
    state.busy.delete(id);
    await refresh();
  }
}

async function enableFingerprint(button) {
  if (!window.PublicKeyCredential || !navigator.credentials) {
    toast(t('toast.fpUnsupported'));
    return;
  }
  button.disabled = true;
  try {
    const options = await api('POST', '/api/passkey/challenge');
    const credential = await navigator.credentials.create({
      publicKey: {
        challenge: b64urlDecode(options.challenge),
        rp: { name: 'GUARDIAN', id: options.rpId },
        user: { id: b64urlDecode(options.userId), name: 'Parent GUARDIAN', displayName: 'Parent GUARDIAN' },
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 },
          { type: 'public-key', alg: -257 },
        ],
        authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'preferred' },
        attestation: 'none',
        timeout: 60000,
      },
    });
    const response = credential.response;
    if (typeof response.getPublicKey !== 'function' || !response.getPublicKey()) {
      throw new Error(t('toast.fpOld'));
    }
    await api('POST', '/api/passkey', {
      id: credential.id,
      publicKey: b64urlEncode(response.getPublicKey()),
      alg: response.getPublicKeyAlgorithm(),
      clientDataJSON: b64urlEncode(response.clientDataJSON),
    });
    toast(t('toast.fpOn'));
  } catch (error) {
    toast(error.status ? error.message : fingerprintError(error));
  } finally {
    button.disabled = false;
    await refresh();
  }
}

async function disableFingerprint(button) {
  button.disabled = true;
  try {
    const assertion = await fingerprintAssertion();
    await api('DELETE', '/api/passkey', { assertion });
    toast(t('toast.fpOff'));
  } catch (error) {
    toast(error.status ? error.message : fingerprintError(error));
  } finally {
    button.disabled = false;
    await refresh();
  }
}

async function enableAlerts() {
  if (!('Notification' in window)) {
    toast(t('toast.alertsUnsupported'));
    return;
  }
  const permission = await Notification.requestPermission();
  toast(permission === 'granted' ? t('toast.alertsOn') : t('toast.alertsOff'));
  render();
}

async function unlink(button) {
  const { id, name } = button.dataset;
  if (!confirm(t('device.unlinkConfirm', name))) return;
  button.disabled = true;
  try {
    await api('DELETE', `/api/devices/${id}`);
    toast(t('device.unlinked'));
  } catch (error) {
    toast(error.message);
  }
  await refresh();
}

async function addWord(form) {
  const input = form.querySelector('#word-input');
  const word = input.value.trim();
  if (!word) return;
  const button = form.querySelector('button');
  button.disabled = true;
  try {
    const result = await api('POST', '/api/words', { word });
    state.data.words = result.words;
    toast(t('words.added', result.word));
    render();
    document.getElementById('word-input')?.focus();
  } catch (error) {
    toast(error.message);
    button.disabled = false;
  }
}

async function removeWord(button) {
  const { word } = button.dataset;
  if (!confirm(t('words.removeConfirm', word))) return;
  button.disabled = true;
  try {
    const result = await api('DELETE', '/api/words', { word });
    state.data.words = result.words;
    toast(t('words.removed', word));
  } catch (error) {
    toast(error.message);
  }
  render();
}

async function copyLink() {
  const field = document.getElementById('link-field');
  try {
    await navigator.clipboard.writeText(connectionLink());
  } catch {
    field.select();
    document.execCommand('copy');
  }
  toast(t('linkModal.copied'));
}

document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const { action, id } = target.dataset;
  switch (action) {
    case 'create': return createSpace(target);
    case 'have-account': return haveAccountModal();
    case 'retry': return refresh();
    case 'pair': return startPairing(target);
    case 'choose':
      state.choice[id] = Number(target.dataset.minutes);
      return render();
    case 'approve': return decide(id, true);
    case 'refuse': return decide(id, false);
    case 'unlink': return unlink(target);
    case 'remove-word': return removeWord(target);
    case 'fingerprint-on': return enableFingerprint(target);
    case 'fingerprint-off': return disableFingerprint(target);
    case 'alerts': return enableAlerts();
    case 'link': return linkModal();
    case 'copy-link': return copyLink();
    case 'share-link':
      return navigator.share({ title: t('page.title'), url: connectionLink() }).catch(() => {});
    case 'modal-close': return closeModal();
    case 'logout':
      if (confirm(t('logout.confirm'))) forget();
      return;
  }
});

document.addEventListener('submit', (event) => {
  const form = event.target.closest('[data-form="word"]');
  if (!form) return;
  event.preventDefault();
  addWord(form);
});

document.addEventListener('submit', async (event) => {
  const form = event.target.closest('[data-form="login"]');
  if (!form) return;
  event.preventDefault();
  const value = document.getElementById('login-link').value.trim();
  const match = /connexion=([A-Za-z0-9_-]{20,100})/.exec(value) || /^([A-Za-z0-9_-]{40,100})$/.exec(value);
  if (!match) {
    toast(t('login.invalid'));
    return;
  }
  closeModal();
  remember(match[1]);
  render();
  await refresh();
  schedule();
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && state.token) refresh();
  schedule();
});

// --- Démarrage ---------------------------------------------------------------

(async function start() {
  applyStaticTexts();
  // Lien de connexion : https://…/#connexion=JETON (le jeton ne part jamais dans l'adresse envoyée au serveur).
  const fromLink = /connexion=([A-Za-z0-9_-]{20,100})/.exec(location.hash);
  if (fromLink) {
    remember(fromLink[1]);
    history.replaceState(null, '', location.pathname);
  }
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
  render();
  if (state.token) {
    setLive(true);
    await refresh();
    schedule();
  }
  // Les durées relatives (« il y a 3 min ») restent à jour.
  setInterval(() => {
    if (state.data && !modal.open) render();
  }, 30000);
})();
