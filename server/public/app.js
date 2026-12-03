'use strict';

/*
 * GUARDIAN · Espace parent.
 * Le parent est reconnu par un jeton secret gardé dans ce navigateur (aucun e-mail,
 * aucun mot de passe). La page interroge le serveur toutes les 4 secondes.
 */

const TOKEN_KEY = 'guardian.parent';
const POLL_VISIBLE_MS = 4000;
const POLL_HIDDEN_MS = 15000;
const POLL_PAIRING_MS = 2000;
const ONLINE_MS = 10 * 60 * 1000;

const DURATIONS = {
  parent_mode: [
    { minutes: 5, label: '5 min' },
    { minutes: 15, label: '15 min' },
    { minutes: 30, label: '30 min' },
  ],
  site: [
    { minutes: 60, label: '1 heure' },
    { minutes: 1440, label: '1 jour' },
    { minutes: 0, label: 'Toujours' },
  ],
};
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
let pollTimer = null;
let countdownTimer = null;
let toastTimer = null;

// --- Icônes (SVG en ligne, sans dépendance) ------------------------------

const icon = (path) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
const ICONS = {
  settings: icon('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
  globe: icon('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
  phone: icon('<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>'),
  check: icon('<path d="m5 12 5 5 9-10"/>'),
  x: icon('<path d="M6 6l12 12M18 6 6 18"/>'),
  clock: icon('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  finger: icon('<path d="M12 11v4M8.5 7.5A5 5 0 0 1 17 11v2a12 12 0 0 1-1 5M7 11a5 5 0 0 1 .4-2M7 14v-3M10 21a12 12 0 0 1-2-5M12 3a8 8 0 0 1 8 8v1M4 11a8 8 0 0 1 3-6.3M15 19.5a16 16 0 0 0 .5-2"/>'),
  bell: icon('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0"/>'),
  link: icon('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
  shield: icon('<path d="M12 3 20 6v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z"/><path d="m9 12 2 2 4-4"/>'),
  plus: icon('<path d="M12 5v14M5 12h14"/>'),
  logout: icon('<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3"/>'),
};

// --- Outils ----------------------------------------------------------------

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function serverNow() {
  return state.data ? state.data.now + (Date.now() - state.data.fetchedAt) : Date.now();
}

const relative = new Intl.RelativeTimeFormat('fr', { numeric: 'auto' });
function ago(time) {
  const seconds = Math.round((time - serverNow()) / 1000);
  const abs = Math.abs(seconds);
  if (abs < 45) return "à l'instant";
  if (abs < 3600) return relative.format(Math.round(seconds / 60), 'minute');
  if (abs < 86400) return relative.format(Math.round(seconds / 3600), 'hour');
  return relative.format(Math.round(seconds / 86400), 'day');
}

const dateFormat = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const formatDate = (time) => dateFormat.format(new Date(time));

function durationText(kind, minutes) {
  if (kind === 'site' && minutes === 0) return 'pour toujours';
  if (minutes >= 1440) return `pour ${minutes / 1440} jour${minutes >= 2880 ? 's' : ''}`;
  if (minutes >= 60) return `pour ${minutes / 60} heure${minutes >= 120 ? 's' : ''}`;
  return `pour ${minutes} min`;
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
    const error = new Error('Pas de connexion Internet. Nouvel essai dans un instant.');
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
    const error = new Error(data.message || 'Le serveur ne répond pas. Réessayez.');
    error.status = response.status;
    error.code = data.error;
    throw error;
  }
  return data;
}

function connectionLink() {
  return `${location.origin}/#connexion=${state.token}`;
}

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
      toast('Espace parent introuvable sur ce navigateur.');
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

function setLive(online) {
  live.hidden = !state.token;
  live.classList.toggle('offline', !online);
  liveText.textContent = online ? 'En direct' : 'Hors ligne';
}

function pendingRequests() {
  return (state.data?.requests ?? []).filter((r) => r.status === 'pending');
}

/** Alerte (vibration, notification) quand une nouvelle demande arrive. */
function announceNewRequests(data) {
  const pending = data.requests.filter((r) => r.status === 'pending');
  const ids = new Set(pending.map((r) => r.id));
  if (state.knownPending) {
    const fresh = pending.filter((r) => !state.knownPending.has(r.id));
    if (fresh.length) {
      if (navigator.vibrate) navigator.vibrate([120, 80, 120]);
      if ('Notification' in window && Notification.permission === 'granted' && navigator.serviceWorker) {
        navigator.serviceWorker.ready
          .then((registration) => {
            for (const request of fresh) {
              registration.showNotification('Nouvelle demande · GUARDIAN', {
                body: `${request.deviceName} : ${requestTitle(request)}`,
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
  state.knownPending = ids;
  document.title = pending.length ? `(${pending.length}) GUARDIAN · Espace parent` : 'GUARDIAN · Espace parent';
}

function requestTitle(request) {
  return request.kind === 'site' ? `débloquer ${request.site}` : 'ouvrir les réglages de GUARDIAN';
}

// --- Affichage -----------------------------------------------------------

function render() {
  if (!state.token) {
    app.innerHTML = welcomeView();
    return;
  }
  if (!state.data) {
    app.innerHTML = state.error
      ? `<div class="banner error">${esc(state.error)}</div><button class="btn primary" data-action="retry">Réessayer</button>`
      : '<p class="loading">Chargement de votre espace…</p>';
    return;
  }
  app.innerHTML = dashboardView();
}

function welcomeView() {
  return `
    <section class="hero">
      <h1>Votre enfant demande.<br>Vous décidez, depuis votre téléphone.</h1>
      <p>GUARDIAN protège le téléphone de votre enfant. Quand il veut ouvrir les réglages ou débloquer un site, la demande arrive ici. Vous acceptez ou refusez : aucun code à taper sur son téléphone.</p>
      <div class="actions">
        <button class="btn primary" data-action="create">${ICONS.plus} Créer mon espace parent</button>
        <button class="btn ghost" data-action="have-account">J'ai déjà un espace</button>
      </div>
    </section>

    <section>
      <div class="section-head"><h2>Comment ça marche</h2></div>
      <ol class="steps">
        <li><span class="step-num">1</span><div><h3>Créez votre espace</h3><p>Sans e-mail ni mot de passe. Il reste sur ce téléphone.</p></div></li>
        <li><span class="step-num">2</span><div><h3>Reliez le téléphone de l'enfant</h3><p>Tapez dans l'appli GUARDIAN le code à 6 chiffres affiché ici.</p></div></li>
        <li><span class="step-num">3</span><div><h3>Répondez aux demandes</h3><p>Accepter ou refuser, confirmé par votre empreinte si vous le souhaitez.</p></div></li>
      </ol>
    </section>

    <section>
      <div class="privacy">${ICONS.shield}<p><strong>Ce qui arrive ici :</strong> les demandes de votre enfant et l'état de la protection de son téléphone. Jamais ce qu'il regarde, ni ses messages : le filtrage se fait sur son téléphone.</p></div>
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
        <h2>Demandes en attente${pending.length ? `<span class="count">${pending.length}</span>` : ''}</h2>
      </div>
      ${pending.length ? pending.map(requestCard).join('') : emptyPending(data)}
    </section>

    <section>
      <div class="section-head">
        <h2>Téléphones protégés</h2>
        <button class="btn ghost small" data-action="pair">${ICONS.plus} Relier un téléphone</button>
      </div>
      ${data.devices.length ? data.devices.map(deviceCard).join('') : `
        <div class="empty"><strong>Aucun téléphone relié</strong>Touchez « Relier un téléphone », puis tapez le code dans l'appli GUARDIAN de votre enfant.</div>`}
    </section>

    <section>
      <div class="section-head"><h2>Historique</h2></div>
      ${history.length ? `<div class="card"><ul class="history">${history.map(historyItem).join('')}</ul></div>` : '<div class="empty">Les réponses apparaîtront ici pendant 30 jours.</div>'}
    </section>

    <section>
      <div class="section-head"><h2>Sécurité et accès</h2></div>
      <div class="card">${settingsView(data)}</div>
    </section>`;
}

function emptyPending(data) {
  return data.devices.length
    ? `<div class="empty"><strong>Aucune demande en attente</strong>Quand votre enfant demande quelque chose, la demande apparaît ici en quelques secondes.</div>`
    : `<div class="empty"><strong>Commencez par relier le téléphone de votre enfant</strong>Ses demandes apparaîtront ensuite ici.</div>`;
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
          <h3>${isSite ? `Débloquer ${esc(request.site)}` : 'Ouvrir les réglages de GUARDIAN'}</h3>
          <p class="meta">${esc(request.deviceName)} · ${ago(request.createdAt)}</p>
        </div>
      </div>
      ${request.message ? `<p class="quote">« ${esc(request.message)} »</p>` : ''}
      <p class="duration-label">${isSite ? 'Autoriser ce site' : 'Ouvrir le mode Parent'} :</p>
      <div class="chips" role="group" aria-label="Durée">
        ${DURATIONS[request.kind]
          .map((d) => `<button class="chip" data-action="choose" data-id="${esc(request.id)}" data-minutes="${d.minutes}" aria-pressed="${d.minutes === choice}">${d.label}</button>`)
          .join('')}
      </div>
      <div class="decision">
        <button class="btn refuse" data-action="refuse" data-id="${esc(request.id)}" ${busy ? 'disabled' : ''}>${ICONS.x} Refuser</button>
        <button class="btn approve" data-action="approve" data-id="${esc(request.id)}" ${busy ? 'disabled' : ''}>${state.data.fingerprint ? ICONS.finger : ICONS.check} Accepter</button>
      </div>
      ${state.data.fingerprint ? `<p class="fingerprint-note">${ICONS.finger} Votre empreinte sera demandée pour accepter.</p>` : ''}
    </article>`;
}

function pill(value, on, off, unknown) {
  if (value == null) return `<span class="pill">${unknown}</span>`;
  return value ? `<span class="pill ok">${ICONS.check} ${on}</span>` : `<span class="pill bad">${ICONS.x} ${off}</span>`;
}

function deviceCard(device) {
  const online = device.lastSeen && serverNow() - device.lastSeen < ONLINE_MS;
  return `
    <article class="card device">
      <div class="device-top">
        <div class="device-icon">${ICONS.phone}</div>
        <div>
          <h3>${esc(device.name)}</h3>
          <p class="seen ${online ? 'online' : ''}"><span class="dot"></span>${online ? 'En ligne' : device.lastSeen ? `Vu ${ago(device.lastSeen)}` : 'Jamais vu'}${device.version ? ` · GUARDIAN ${esc(device.version)}` : ''}</p>
        </div>
      </div>
      <div class="pills">
        ${pill(device.vpn, 'Filtrage des sites actif', 'Filtrage des sites désactivé', 'Filtrage des sites : inconnu')}
        ${pill(device.screen, "Lecture de l'écran active", "Lecture de l'écran désactivée", "Lecture de l'écran : inconnue")}
      </div>
      ${device.lastCutAt ? `<p class="cut">⚠️ La protection a été coupée depuis les paramètres du téléphone le ${formatDate(device.lastCutAt)}.</p>` : ''}
      <div class="device-actions">
        <span>Relié ${ago(device.pairedAt)}</span>
        <button class="btn danger-link" data-action="unlink" data-id="${esc(device.id)}" data-name="${esc(device.name)}">Délier</button>
      </div>
    </article>`;
}

function historyItem(request) {
  const states = {
    approved: { icon: ICONS.check, label: 'Accepté' },
    refused: { icon: ICONS.x, label: 'Refusé' },
    expired: { icon: ICONS.clock, label: 'Sans réponse (expiré)' },
  };
  const s = states[request.status] ?? states.expired;
  const what = request.kind === 'site' ? `Débloquer ${esc(request.site)}` : 'Ouvrir les réglages';
  const details = [s.label];
  if (request.status === 'approved') {
    details.push(durationText(request.kind, request.minutes));
    if (request.verified) details.push('confirmé par empreinte');
    details.push(request.appliedAt ? 'appliqué sur le téléphone' : 'en attente du téléphone');
  }
  return `
    <li>
      <span class="state ${request.status}">${s.icon}</span>
      <div>
        <p class="what">${what} · ${esc(request.deviceName)}</p>
        <p class="when">${details.join(' · ')} · ${ago(request.decidedAt ?? request.createdAt)}</p>
      </div>
    </li>`;
}

function settingsView(data) {
  const notifications = 'Notification' in window;
  const permission = notifications ? Notification.permission : 'denied';
  return `
    <div class="setting">
      <div class="setting-icon">${ICONS.finger}</div>
      <div class="setting-text">
        <h3>Confirmer avec mon empreinte</h3>
        ${data.fingerprint
          ? `<p><span class="on">Activé.</span> Même si votre enfant prend votre téléphone, il ne peut pas accepter à votre place.</p>
             <button class="btn link" data-action="fingerprint-off">Désactiver</button>`
          : `<p>Chaque accord demandera votre empreinte ou votre visage. Activez-le sur le téléphone avec lequel vous répondrez.</p>
             <button class="btn ghost small" data-action="fingerprint-on">Activer l'empreinte</button>`}
      </div>
    </div>
    <div class="setting">
      <div class="setting-icon">${ICONS.bell}</div>
      <div class="setting-text">
        <h3>Alertes sur ce téléphone</h3>
        ${permission === 'granted'
          ? '<p><span class="on">Activées.</span> Une alerte s\'affiche à chaque nouvelle demande, tant que cette page reste ouverte.</p>'
          : permission === 'denied'
            ? '<p>Les alertes sont bloquées par le navigateur. Autorisez-les dans les réglages du site.</p>'
            : `<p>Recevez une alerte à chaque nouvelle demande, tant que cette page reste ouverte.</p>
               <button class="btn ghost small" data-action="alerts">Activer les alertes</button>`}
      </div>
    </div>
    <div class="setting">
      <div class="setting-icon">${ICONS.link}</div>
      <div class="setting-text">
        <h3>Ouvrir sur un autre appareil</h3>
        <p>Votre lien de connexion permet d'ouvrir cet espace sur un autre téléphone, ou pour l'autre parent.</p>
        <button class="btn ghost small" data-action="link">Voir mon lien de connexion</button>
      </div>
    </div>
    <div class="setting">
      <div class="setting-icon">${ICONS.logout}</div>
      <div class="setting-text">
        <h3>Quitter ce navigateur</h3>
        <p>Gardez d'abord votre lien de connexion : sans lui, impossible de revenir.</p>
        <button class="btn danger-link" data-action="logout">Se déconnecter</button>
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
      <h2 id="modal-title">Téléphone relié</h2>
      <p>« ${esc(p.device.name)} » est maintenant relié à votre espace. Ses demandes arriveront ici.</p>
      <div class="actions"><button class="btn primary block" data-action="modal-close">Terminé</button></div>`);
    return;
  }
  const code = `${p.code.slice(0, 3)} ${p.code.slice(3)}`;
  openModal(`
    <h2 id="modal-title">Relier le téléphone de l'enfant</h2>
    <p>Sur le téléphone de l'enfant :</p>
    <ol>
      <li>Ouvrez GUARDIAN, puis le <strong>mode Parent</strong>.</li>
      <li>Touchez <strong>« Relier au téléphone du parent »</strong>.</li>
      <li>Tapez ce code :</li>
    </ol>
    <p class="code" aria-label="Code ${esc(p.code.split('').join(' '))}">${code}</p>
    <p class="countdown" id="countdown"></p>
    <div class="actions"><button class="btn ghost block" data-action="modal-close">Fermer</button></div>`);
  updateCountdown();
  clearInterval(countdownTimer);
  countdownTimer = setInterval(updateCountdown, 1000);
}

function updateCountdown() {
  const el = document.getElementById('countdown');
  if (!el || !state.pairing) return;
  const left = Math.max(0, Math.round((state.pairing.expiresAt - serverNow()) / 1000));
  el.textContent = left > 0
    ? `En attente du téléphone… code valable ${Math.floor(left / 60)} min ${String(left % 60).padStart(2, '0')} s`
    : 'Code expiré. Fermez et demandez un nouveau code.';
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
  const link = connectionLink();
  openModal(`
    <h2 id="modal-title">Votre lien de connexion</h2>
    <p>Ce lien ouvre votre espace parent. <strong>Ne l'envoyez qu'à vous-même ou à l'autre parent</strong> : il donne accès aux réponses.</p>
    <div class="field"><textarea readonly id="link-field" aria-label="Lien de connexion">${esc(link)}</textarea></div>
    <div class="actions">
      ${navigator.share ? '<button class="btn primary block" data-action="share-link">Partager le lien</button>' : ''}
      <button class="btn ghost block" data-action="copy-link">Copier le lien</button>
      <button class="btn link" data-action="modal-close">Fermer</button>
    </div>`);
}

function haveAccountModal() {
  openModal(`
    <h2 id="modal-title">Ouvrir mon espace</h2>
    <p>Collez le lien de connexion obtenu dans « Sécurité et accès » sur votre autre appareil.</p>
    <form data-form="login">
      <div class="field"><input id="login-link" type="text" inputmode="url" autocomplete="off" placeholder="https://…/#connexion=…" aria-label="Lien de connexion" required></div>
      <div class="actions">
        <button class="btn primary block" type="submit">Ouvrir mon espace</button>
        <button class="btn link" type="button" data-action="modal-close">Annuler</button>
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
    toast('Votre espace parent est prêt.');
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
  if (!credential) throw new Error('Empreinte annulée.');
  return {
    id: credential.id,
    clientDataJSON: b64urlEncode(credential.response.clientDataJSON),
    authenticatorData: b64urlEncode(credential.response.authenticatorData),
    signature: b64urlEncode(credential.response.signature),
  };
}

function fingerprintError(error) {
  if (error && (error.name === 'NotAllowedError' || error.name === 'AbortError')) return 'Empreinte annulée.';
  return error?.message || 'Empreinte impossible sur ce téléphone.';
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
    toast(approve
      ? `Accepté ${durationText(request.kind, body.minutes)}. Le téléphone de ${request.deviceName} reçoit la réponse.`
      : 'Demande refusée.');
  } catch (error) {
    toast(error.status ? error.message : fingerprintError(error));
  } finally {
    state.busy.delete(id);
    await refresh();
  }
}

async function enableFingerprint(button) {
  if (!window.PublicKeyCredential || !navigator.credentials) {
    toast("Ce navigateur ne gère pas l'empreinte. Utilisez Chrome sur votre téléphone.");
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
      throw new Error('Ce navigateur est trop ancien pour l\'empreinte. Mettez Chrome à jour.');
    }
    await api('POST', '/api/passkey', {
      id: credential.id,
      publicKey: b64urlEncode(response.getPublicKey()),
      alg: response.getPublicKeyAlgorithm(),
      clientDataJSON: b64urlEncode(response.clientDataJSON),
    });
    toast('Empreinte activée : elle sera demandée à chaque accord.');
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
    toast('Empreinte désactivée.');
  } catch (error) {
    toast(error.status ? error.message : fingerprintError(error));
  } finally {
    button.disabled = false;
    await refresh();
  }
}

async function enableAlerts() {
  if (!('Notification' in window)) {
    toast('Ce navigateur ne gère pas les alertes.');
    return;
  }
  const permission = await Notification.requestPermission();
  toast(permission === 'granted' ? 'Alertes activées.' : 'Alertes refusées.');
  render();
}

async function unlink(button) {
  const { id, name } = button.dataset;
  if (!confirm(`Délier « ${name} » ? Ce téléphone ne pourra plus vous envoyer de demandes. La protection reste active sur le téléphone.`)) return;
  button.disabled = true;
  try {
    await api('DELETE', `/api/devices/${id}`);
    toast('Téléphone délié.');
  } catch (error) {
    toast(error.message);
  }
  await refresh();
}

async function copyLink() {
  const field = document.getElementById('link-field');
  try {
    await navigator.clipboard.writeText(connectionLink());
  } catch {
    field.select();
    document.execCommand('copy');
  }
  toast('Lien copié.');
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
    case 'fingerprint-on': return enableFingerprint(target);
    case 'fingerprint-off': return disableFingerprint(target);
    case 'alerts': return enableAlerts();
    case 'link': return linkModal();
    case 'copy-link': return copyLink();
    case 'share-link':
      return navigator.share({ title: 'GUARDIAN · Espace parent', url: connectionLink() }).catch(() => {});
    case 'modal-close': return closeModal();
    case 'logout':
      if (confirm('Se déconnecter ? Sans votre lien de connexion, vous ne pourrez plus revenir dans cet espace.')) forget();
      return;
  }
});

document.addEventListener('submit', async (event) => {
  const form = event.target.closest('[data-form="login"]');
  if (!form) return;
  event.preventDefault();
  const value = document.getElementById('login-link').value.trim();
  const match = /connexion=([A-Za-z0-9_-]{20,100})/.exec(value) || /^([A-Za-z0-9_-]{40,100})$/.exec(value);
  if (!match) {
    toast('Lien non reconnu. Copiez le lien complet.');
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
