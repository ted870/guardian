import { checkPin, closeParentSession, get, hasPin, openParentSession, parentUntil, send } from './common.js';

const { t, fill, loadLanguage } = globalThis.GuardianI18n;
const $ = (id) => document.getElementById(id);

let askedId = null;

async function render() {
  const { paused = false, maskedCount = 0, remote } = await get(['paused', 'maskedCount', 'remote']);
  const configured = await hasPin();
  const until = await parentUntil();

  $('status').classList.toggle('off', paused || !configured);
  $('status-text').textContent = !configured ? t('status.nopin') : t(paused ? 'status.paused' : 'status.on');
  $('status-help').textContent = configured ? t(paused ? 'status.paused.help' : 'status.on.help') : '';
  $('masked').textContent = configured && maskedCount ? t('status.masked', maskedCount) : '';
  $('setup').hidden = configured;

  $('parent-open').hidden = !configured || !until;
  $('parent-closed').hidden = !configured || !!until;
  if (until) $('parent-left').textContent = t('parent.active', Math.max(1, Math.ceil((until - Date.now()) / 60_000)));
  $('remote').hidden = !remote?.token;
}

$('setup').addEventListener('click', () => chrome.runtime.openOptionsPage());
$('settings').addEventListener('click', () => chrome.runtime.openOptionsPage());
$('close-parent').addEventListener('click', async () => {
  await closeParentSession();
  render();
});

$('pin-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const result = await checkPin($('pin').value);
  $('pin').value = '';
  if (result.ok) {
    // Le mode Parent sert aux réglages : on les ouvre directement. Il se fermera avec eux.
    $('pin-error').textContent = '';
    await openParentSession();
    await chrome.runtime.openOptionsPage();
    window.close();
  } else {
    $('pin-error').textContent = result.waitS ? t('parent.pin.locked', result.waitS) : t('parent.pin.wrong');
  }
});

$('ask-parent').addEventListener('click', async () => {
  $('ask-parent').disabled = true;
  $('ask-status').textContent = t('ask.sending');
  try {
    askedId = (await send('ask', { kind: 'parent_mode' })).id;
    $('ask-status').textContent = t('ask.pending');
    poll();
  } catch (error) {
    $('ask-status').textContent = error.message;
    $('ask-parent').disabled = false;
  }
});

/** Pendant l'attente, demande au serveur toutes les 3 s (la fenêtre se ferme quand on clique ailleurs). */
async function poll() {
  if (!askedId) return;
  const answer = await send('sync').catch(() => null);
  const request = answer?.requests?.find((r) => r.id === askedId);
  if (request && request.status !== 'pending') {
    $('ask-status').textContent = t(`ask.${request.status}`);
    $('ask-parent').disabled = false;
    askedId = null;
    render();
    return;
  }
  setTimeout(poll, 3000);
}

chrome.storage.onChanged.addListener(() => render());

await loadLanguage();
fill();
render();
