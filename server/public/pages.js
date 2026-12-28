'use strict';

/*
 * Pages d'information (extension, retrait, confidentialité) : chaque page contient
 * le texte en français et en anglais ; on montre la langue choisie dans l'espace
 * parent, sinon celle du navigateur.
 */
(() => {
  const KEY = 'guardian.lang';
  const saved = localStorage.getItem(KEY);
  let lang = saved === 'fr' || saved === 'en'
    ? saved
    : (navigator.language || 'fr').toLowerCase().startsWith('en') ? 'en' : 'fr';

  const button = document.getElementById('lang');

  function show() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-lang]').forEach((el) => {
      el.hidden = el.dataset.lang !== lang;
    });
    const title = document.querySelector(`meta[name="title-${lang}"]`);
    if (title) document.title = title.content;
    if (button) {
      button.textContent = lang === 'fr' ? 'English' : 'Français';
      button.setAttribute('aria-label', lang === 'fr' ? 'Switch to English' : 'Passer en français');
    }
  }

  button?.addEventListener('click', () => {
    lang = lang === 'fr' ? 'en' : 'fr';
    localStorage.setItem(KEY, lang);
    show();
  });

  show();
})();
