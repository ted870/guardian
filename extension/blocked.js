import { activeSites, allowSite, checkPin, get, normalizeSite, send, siteMatches } from './common.js';

const { t, fill, loadLanguage } = globalThis.GuardianI18n;
const $ = (id) => document.getElementById(id);

/** Adresse bloquée, passée telle quelle après le « # » (déjà encodée). */
const target = location.hash.slice(1);
let host = '';
try {
  const url = new URL(target);
  // Page ouverte par n'importe quel site : seules les adresses web sont rouvertes.
  if (url.protocol === 'http:' || url.protocol === 'https:') host = url.hostname.toLowerCase();
} catch {
  host = '';
}
const domain = normalizeSite(host);

let askedId = null;
let reopening = false;

async function render() {
  const { remote, allowSites = {} } = await get(['remote', 'allowSites']);
  if (host && Object.keys(activeSites(allowSites)).some((d) => siteMatches(host, d))) {
    if (reopening) return;
    reopening = true;
    $('say').textContent = t('site.allowed');
    await send('rules').catch(() => {});
    location.replace(target);
    return;
  }
  $('ask').hidden = !remote?.token || !domain;
  $('parent').hidden = !domain || !$('allow-form').hidden;
}

$('back').addEventListener('click', () => {
  if (history.length > 1) history.back();
  else location.replace('about:blank');
});

$('parent').addEventListener('click', () => {
  $('parent').hidden = true;
  $('allow-form').hidden = false;
  $('pin').focus();
});

// Le parent présent autorise le site en tapant son code. Le mode Parent ne suffit pas :
// un enfant assis devant l'ordinateur juste après le parent ne doit rien pouvoir débloquer.
$('allow-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  $('allow').disabled = true;
  const result = await checkPin($('pin').value);
  $('pin').value = '';
  $('allow').disabled = false;
  if (!result.ok) {
    $('pin-error').textContent = result.waitS ? t('parent.pin.locked', result.waitS) : t('parent.pin.wrong');
    return;
  }
  $('pin-error').textContent = '';
  await allowSite(domain, 60); // l'autorisation arrive par chrome.storage et rouvre le site
});

$('send').addEventListener('click', async () => {
  $('send').disabled = true;
  $('say').textContent = t('ask.sending');
  try {
    askedId = (await send('ask', { kind: 'site', site: domain, message: $('message').value })).id;
    $('say').textContent = t('ask.pending');
    setTimeout(poll, 3000);
  } catch (error) {
    $('say').textContent = error.message;
    $('send').disabled = false;
  }
});

async function poll() {
  if (!askedId) return;
  const answer = await send('sync').catch(() => null);
  const request = answer?.requests?.find((r) => r.id === askedId);
  if (request && request.status !== 'pending') {
    $('say').textContent = t(`ask.${request.status}`);
    $('send').disabled = request.status === 'approved';
    askedId = null;
    return; // un accord arrive par chrome.storage et rouvre le site
  }
  setTimeout(poll, 3000);
}

chrome.storage.onChanged.addListener(() => render());

await loadLanguage();
fill();
$('site').textContent = host || target;
send('masked').catch(() => {});
render();
