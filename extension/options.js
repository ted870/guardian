import {
  FOREVER,
  SERVER,
  VERSION,
  activeSites,
  addLocalWord,
  checkPin,
  closeParentSession,
  formatTime,
  get,
  hasPin,
  isValidPin,
  openParentSession,
  parentUntil,
  removeLocalWord,
  removeSite,
  savePin,
  send,
  set,
} from './common.js';

const { t, fill, loadLanguage } = globalThis.GuardianI18n;
const $ = (id) => document.getElementById(id);

function chip(text, onRemove) {
  const el = document.createElement('span');
  el.className = onRemove ? 'chip' : 'chip fixed';
  el.append(text);
  if (onRemove) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = '×';
    button.title = t('words.remove');
    button.setAttribute('aria-label', `${t('words.remove')} ${text}`);
    button.addEventListener('click', onRemove);
    el.append(button);
  }
  return el;
}

async function render() {
  const configured = await hasPin();
  const until = await parentUntil();
  $('setup').hidden = configured;
  $('locked').hidden = !configured || !!until;
  $('settings').hidden = !configured || !until;
  $('footer').textContent = t('footer', VERSION);
  if (!configured || !until) return;

  const s = await get(['paused', 'remote', 'lastSync', 'lastSyncError', 'localWords', 'remoteWords', 'allowSites', 'lang']);

  $('parent-left').textContent = t('parent.active', Math.max(1, Math.ceil((until - Date.now()) / 60_000)));

  $('protect-status').classList.toggle('off', !!s.paused);
  $('protect-text').textContent = t(s.paused ? 'status.paused' : 'status.on');
  $('toggle-pause').textContent = t(s.paused ? 'protect.resume' : 'protect.pause');
  $('toggle-pause').className = s.paused ? 'green' : 'danger';

  const incognito = await chrome.extension.isAllowedIncognitoAccess();
  $('private-note').className = `note ${incognito ? 'ok' : 'warn'}`;
  $('private-note').textContent = t(incognito ? 'private.ok' : 'private.no');
  $('private-fix').hidden = incognito;
  $('private-open').hidden = incognito;

  const paired = !!s.remote?.token;
  $('unpaired').hidden = paired;
  $('paired').hidden = !paired;
  if (paired) {
    $('paired-name').textContent = t('pair.done', s.remote.name);
    $('last-sync').textContent = s.lastSyncError || (s.lastSync ? t('pair.lastsync', formatTime(s.lastSync)) : t('pair.never'));
  }

  const local = [...(s.localWords ?? [])].sort();
  $('local-words').replaceChildren(
    ...(local.length
      ? local.map((w) => chip(w, async () => { await removeLocalWord(w); }))
      : [Object.assign(document.createElement('p'), { className: 'small', textContent: t('words.none') })]),
  );
  const remote = [...(s.remoteWords ?? [])].sort();
  $('remote-words-wrap').hidden = !remote.length;
  $('remote-words').replaceChildren(...remote.map((w) => chip(w)));

  const sites = Object.entries(activeSites(s.allowSites)).sort(([a], [b]) => a.localeCompare(b));
  $('sites').replaceChildren(
    ...(sites.length
      ? sites.map(([domain, end]) => {
          const li = document.createElement('li');
          const label = document.createElement('span');
          label.textContent = `${domain} · ${end >= FOREVER ? t('sites.forever') : t('sites.until', formatTime(end))}`;
          const button = document.createElement('button');
          button.className = 'danger';
          button.textContent = t('words.remove');
          button.addEventListener('click', () => removeSite(domain));
          li.append(label, button);
          return li;
        })
      : [Object.assign(document.createElement('li'), { className: 'small', textContent: t('sites.none') })]),
  );

  $('lang').value = GuardianI18n.lang;
}

// --- Premier lancement ---------------------------------------------------------------

$('setup-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const pin = $('setup-pin').value;
  if (!isValidPin(pin)) return void ($('setup-error').textContent = t('setup.invalid'));
  if (pin !== $('setup-pin2').value) return void ($('setup-error').textContent = t('setup.mismatch'));
  if (await hasPin()) return render(); // déjà configuré dans un autre onglet
  await savePin(pin);
  await openParentSession();
  $('setup-done').hidden = false;
  render();
});

// --- Ouvrir / fermer ---------------------------------------------------------------

$('unlock-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const result = await checkPin($('unlock-pin').value);
  $('unlock-pin').value = '';
  if (!result.ok) {
    $('unlock-error').textContent = result.waitS ? t('parent.pin.locked', result.waitS) : t('parent.pin.wrong');
    return;
  }
  $('unlock-error').textContent = '';
  await openParentSession();
  render();
});

$('close-parent').addEventListener('click', async () => {
  await closeParentSession();
  render();
});

/** Toute action de réglage revérifie le mode Parent : il a pu expirer, onglet ouvert. */
async function asParent(action) {
  if (!(await parentUntil())) return render();
  return action();
}

// --- Réglages ------------------------------------------------------------------------

$('toggle-pause').addEventListener('click', () =>
  asParent(async () => {
    const { paused = false } = await get('paused');
    await set({ paused: !paused });
  }),
);

$('private-open').addEventListener('click', () => chrome.tabs.create({ url: `chrome://extensions/?id=${chrome.runtime.id}` }));

$('pair-form').addEventListener('submit', (event) => {
  event.preventDefault();
  asParent(async () => {
    $('pair-error').textContent = '';
    try {
      await send('pair', { code: $('pair-code').value, name: $('pair-name').value });
      $('pair-code').value = '';
    } catch (error) {
      $('pair-error').textContent = error.message;
    }
    render();
  });
});

$('unpair').addEventListener('click', () =>
  asParent(async () => {
    $('pair-error').textContent = '';
    try {
      await send('unpair');
    } catch (error) {
      $('pair-error').textContent = error.message;
    }
    render();
  }),
);

$('open-space').addEventListener('click', () => chrome.tabs.create({ url: SERVER }));

$('word-form').addEventListener('submit', (event) => {
  event.preventDefault();
  asParent(async () => {
    const result = await addLocalWord($('word').value);
    $('word-error').textContent = result === 'added' ? '' : t(`words.${result}`);
    if (result === 'added') $('word').value = '';
  });
});

$('pin-form').addEventListener('submit', (event) => {
  event.preventDefault();
  asParent(async () => {
    const pin = $('new-pin').value;
    if (!isValidPin(pin)) return void ($('pin-msg').textContent = t('setup.invalid'));
    await savePin(pin);
    $('new-pin').value = '';
    $('pin-msg').textContent = t('pin.changed');
  });
});

$('lang').addEventListener('change', () =>
  asParent(async () => {
    await set({ lang: $('lang').value });
    await loadLanguage();
    fill();
    render();
  }),
);

chrome.storage.onChanged.addListener(() => render());

// Le service de fond sait que cette page est ouverte : quand la dernière page des réglages
// se ferme, il ferme le mode Parent. Le message régulier le garde éveillé pendant ce temps.
// Si le service de fond redémarre (mise à jour), la page se signale de nouveau.
let settingsPort;
function connectSettings() {
  settingsPort = chrome.runtime.connect({ name: 'reglages' });
  settingsPort.onDisconnect.addListener(() => setTimeout(connectSettings, 500));
}
connectSettings();
setInterval(() => {
  render(); // compte à rebours du mode Parent, et sa fin
  try {
    settingsPort.postMessage('ouverte');
  } catch {
    // reconnexion en cours
  }
}, 20_000);

$('pair-name').value = '';
await loadLanguage();
fill();
$('pair-name').placeholder = t('pair.name.default');
render();
