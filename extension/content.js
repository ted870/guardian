/*
 * GUARDIAN — couche 2 dans le navigateur : lit le texte de la page, sur l'ordinateur,
 * et masque la page entière quand son contenu n'est pas adapté (même règle que l'appli
 * Android : lexique pondéré + mots du parent). Le texte n'est ni gardé ni envoyé.
 */
(() => {
  if (globalThis.__guardianContent) return;
  globalThis.__guardianContent = true;

  const { t, loadLanguage } = globalThis.GuardianI18n;
  const filter = globalThis.GuardianFilter;

  const MAX_TEXT = 300_000;
  const SCAN_DELAY_MS = 1200;
  const POLL_MS = 3000;
  const POLL_LIMIT_MS = 15 * 60_000;
  /** Moteurs de recherche : on ne demande pas d'autoriser tout le site. */
  const SEARCH_ENGINE = /(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|yahoo\.com|qwant\.com|ecosia\.org)$/;

  // Le mode Parent ne lève pas le masque : sur un ordinateur partagé, l'enfant peut s'asseoir
  // juste après le parent. Pour naviguer sans filtre, le parent met la protection en pause.
  const state = { paused: false, allowSites: {}, terms: [], paired: false };
  let overlay = null;
  let scanTimer = 0;
  let savedOverflow = null;

  const host = () => location.hostname.toLowerCase();
  const siteAllowed = () =>
    Object.entries(state.allowSites).some(
      ([domain, until]) => until > Date.now() && (host() === domain || host().endsWith(`.${domain}`)),
    );
  const active = () => !state.paused && !siteAllowed();

  async function loadState() {
    const s = await chrome.storage.local.get(['paused', 'allowSites', 'localWords', 'remoteWords', 'remote']);
    state.paused = !!s.paused;
    state.allowSites = s.allowSites ?? {};
    state.paired = !!s.remote?.token;
    state.terms = [...new Set([...(s.localWords ?? []), ...(s.remoteWords ?? [])].map(filter.normalize))].filter(
      (w) => w.length >= 2,
    );
  }

  /** Texte lu : titre, description, adresse (la recherche tapée), texte visible, textes des images. */
  function pageText() {
    let address = '';
    try {
      address = decodeURIComponent(`${location.pathname} ${location.search}`.replace(/\+/g, ' '));
    } catch {
      address = `${location.pathname} ${location.search}`;
    }
    const description = document.querySelector('meta[name="description"]')?.content ?? '';
    const alts = Array.from(document.images, (img) => img.alt).slice(0, 300).join(' ');
    const body = document.body?.innerText ?? '';
    return `${document.title}\n${description}\n${address}\n${alts}\n${body.slice(0, MAX_TEXT)}`;
  }

  function scan() {
    scanTimer = 0;
    if (!active()) {
      unmask();
      return;
    }
    if (overlay) {
      if (!overlay.isConnected) document.documentElement.append(overlay);
      return;
    }
    if (filter.isHarmful(pageText(), state.terms)) mask();
  }

  function scheduleScan(delay = SCAN_DELAY_MS) {
    if (!scanTimer) scanTimer = setTimeout(scan, delay);
  }

  function pauseMedia() {
    document.querySelectorAll('video, audio').forEach((media) => {
      try {
        media.pause();
      } catch {
        // rien
      }
    });
  }

  function mask() {
    overlay = document.createElement('guardian-overlay');
    const root = overlay.attachShadow({ mode: 'closed' });
    const canAsk = state.paired && !SEARCH_ENGINE.test(host());
    root.innerHTML = `
      <style>
        :host { all: initial; position: fixed !important; inset: 0 !important; z-index: 2147483647 !important; }
        .wrap { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; padding: 24px;
          background: #14213d; color: #fff; font: 16px/1.5 system-ui, "Segoe UI", Roboto, Arial, sans-serif; }
        .card { max-width: 440px; text-align: center; }
        .shield { width: 72px; height: 72px; margin: 0 auto 18px; }
        h1 { font-size: 26px; margin: 0 0 10px; }
        p { margin: 0 0 22px; color: #c7d2fe; }
        button { display: block; width: 100%; margin: 10px 0 0; padding: 13px 18px; border-radius: 12px; border: 0;
          font: 600 16px system-ui, "Segoe UI", Roboto, Arial, sans-serif; cursor: pointer; }
        .primary { background: #2dc653; color: #0b2a14; }
        .secondary { background: #1f3260; color: #fff; }
        textarea { width: 100%; box-sizing: border-box; margin-top: 14px; padding: 10px; border-radius: 10px; border: 0;
          font: 15px system-ui, sans-serif; resize: none; }
        .status { margin-top: 14px; color: #fff; min-height: 24px; }
        [hidden] { display: none !important; }
      </style>
      <div class="wrap" role="alertdialog" aria-labelledby="g-title">
        <div class="card">
          <svg class="shield" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#1f3260"/>
            <path d="M32 10 49 16v13c0 11.5-7.3 20.4-17 24-9.7-3.6-17-12.5-17-24V16z" fill="#2dc653"/>
            <path d="m24 32 6 6 11-12" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <h1 id="g-title"></h1>
          <p class="msg"></p>
          <button class="primary back" type="button"></button>
          <div class="ask" ${canAsk ? '' : 'hidden'}>
            <textarea rows="2" maxlength="140"></textarea>
            <button class="secondary send" type="button"></button>
          </div>
          <div class="status" aria-live="polite"></div>
        </div>
      </div>`;
    root.querySelector('h1').textContent = t('block.title');
    root.querySelector('.msg').textContent = t('block.message');
    root.querySelector('.back').textContent = t('block.back');
    root.querySelector('textarea').placeholder = t('ask.message');
    root.querySelector('.send').textContent = t('ask.site');
    root.querySelector('.back').addEventListener('click', () => {
      if (history.length > 1) history.back();
      else location.replace('about:blank');
    });
    root.querySelector('.send').addEventListener('click', () => askParent(root));

    savedOverflow = document.documentElement.style.overflow;
    document.documentElement.style.setProperty('overflow', 'hidden', 'important');
    document.documentElement.append(overlay);
    pauseMedia();
    chrome.runtime.sendMessage({ type: 'masked' }).catch(() => {});
  }

  function unmask() {
    if (!overlay) return;
    overlay.remove();
    overlay = null;
    document.documentElement.style.overflow = savedOverflow ?? '';
  }

  async function askParent(root) {
    const status = root.querySelector('.status');
    const button = root.querySelector('.send');
    button.disabled = true;
    status.textContent = t('ask.sending');
    let id;
    try {
      const answer = await chrome.runtime.sendMessage({
        type: 'ask',
        kind: 'site',
        site: host(),
        message: root.querySelector('textarea').value,
      });
      if (answer?.error) throw new Error(answer.error);
      id = answer.id;
    } catch (error) {
      status.textContent = error.message;
      button.disabled = false;
      return;
    }
    status.textContent = t('ask.pending');
    const started = Date.now();
    const poll = async () => {
      if (!overlay) return; // déjà débloqué
      const answer = await chrome.runtime.sendMessage({ type: 'sync' }).catch(() => null);
      const request = answer?.requests?.find((r) => r.id === id);
      if (request?.status === 'refused' || request?.status === 'expired') {
        status.textContent = t(request.status === 'refused' ? 'ask.refused' : 'ask.expired');
        button.disabled = false;
        return;
      }
      if (request?.status === 'approved') {
        status.textContent = t('ask.approved');
        return; // l'accord arrive par chrome.storage et lève le masque
      }
      if (Date.now() - started < POLL_LIMIT_MS) setTimeout(poll, POLL_MS);
    };
    setTimeout(poll, POLL_MS);
  }

  chrome.storage.onChanged.addListener(async (changes, area) => {
    if (area !== 'local') return;
    const keys = ['paused', 'allowSites', 'localWords', 'remoteWords', 'remote'];
    if (!keys.some((key) => key in changes)) return;
    await loadState();
    if (!active()) unmask();
    else scheduleScan(50);
  });

  // La fin d'une autorisation (1 heure, 1 jour) remet le filtre en marche, sans attendre
  // un changement de la page.
  let allowedBefore = false;
  setInterval(() => {
    const allowed = siteAllowed();
    if (allowedBefore && !allowed) scheduleScan(50);
    allowedBefore = allowed;
  }, 30_000);

  new MutationObserver(() => scheduleScan()).observe(document.documentElement, {
    childList: true,
    subtree: true,
    characterData: true,
  });

  Promise.all([loadLanguage(), loadState()]).then(() => scheduleScan(0));
})();
