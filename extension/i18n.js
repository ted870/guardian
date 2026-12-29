/*
 * GUARDIAN — textes de l'extension, en français et en anglais.
 * Script classique : il sert dans les pages de l'extension et dans le script de contenu.
 * La langue suit le réglage du parent (clé « lang »), sinon celle du navigateur.
 */
(() => {
  const fr = {
    'app.tagline': 'Protection des enfants sur Internet',
    'status.on': 'Protection active',
    'status.paused': 'Protection en pause',
    'status.paused.help': 'Le parent a mis la protection en pause. Les sites ne sont plus filtrés.',
    'status.on.help': 'Sites pour adultes bloqués, recherche protégée, pages au contenu inadapté masquées.',
    'status.masked': (n) => `${n} page(s) masquée(s) ou bloquée(s) sur cet ordinateur`,
    'status.nopin': 'GUARDIAN n\'est pas encore configuré.',
    'status.setup': 'Configurer GUARDIAN',

    'parent.open': 'Ouvrir le mode Parent',
    'parent.pin': 'Code parent',
    'parent.pin.wrong': 'Code incorrect.',
    'parent.pin.locked': (s) => `Trop d'essais. Réessayez dans ${s < 120 ? `${s} s` : `${Math.ceil(s / 60)} min`}.`,
    'parent.active': (m) => `Mode Parent ouvert · encore ${m} min`,
    'parent.closeNote': 'Le mode Parent se ferme dès que vous fermez cette page.',
    'parent.close': 'Fermer le mode Parent',
    'parent.settings': 'Réglages parent',
    'parent.remote': 'Demander au parent à distance',
    'parent.remote.help': 'Ton parent reçoit la demande sur son téléphone.',

    'ask.sending': 'Envoi de la demande…',
    'ask.pending': 'Demande envoyée. En attente de la réponse du parent…',
    'ask.approved': 'Le parent a accepté.',
    'ask.refused': 'Le parent a refusé.',
    'ask.expired': 'Pas de réponse à temps. Tu peux redemander.',
    'ask.notpaired': 'Cet ordinateur n\'est pas relié à l\'espace parent.',
    'ask.message': 'Message pour ton parent (facultatif)',
    'ask.site': 'Demander au parent',

    'block.title': 'Contenu masqué',
    'block.message': 'GUARDIAN a masqué cette page car son contenu n\'est pas adapté.',
    'block.back': 'Revenir en arrière',
    'site.title': 'Site bloqué',
    'site.message': 'Ce site est bloqué par GUARDIAN car il n\'est pas adapté aux enfants.',
    'site.allow': 'Autoriser ce site pendant 1 heure',
    'site.parent': 'Je suis le parent',
    'site.parent.help': 'Tapez le code parent pour autoriser ce site pendant 1 heure sur cet ordinateur.',
    'site.allowed': 'Site autorisé. Ouverture…',

    'setup.title': 'Bienvenue dans GUARDIAN',
    'setup.intro': 'Choisissez un code parent de 4 à 8 chiffres. Il sert à ouvrir le mode Parent pour changer les réglages, autoriser un site ou mettre la protection en pause. Ne le donnez pas à l\'enfant.',
    'setup.pin2': 'Confirmer le code',
    'setup.save': 'Enregistrer le code',
    'setup.invalid': 'Le code doit faire 4 à 8 chiffres.',
    'setup.mismatch': 'Les deux codes ne sont pas les mêmes.',
    'setup.done': 'Code enregistré. La protection est active.',

    'locked.title': 'Réglages protégés',
    'locked.message': 'Ces réglages sont réservés au parent. Tapez le code parent.',

    'protect.title': 'Protection',
    'protect.pause': 'Mettre la protection en pause',
    'protect.resume': 'Réactiver la protection',
    'protect.pause.help': 'En pause, plus aucun site n\'est filtré ni masqué, même après un redémarrage, jusqu\'à ce que vous la réactiviez.',

    'private.title': 'Navigation privée',
    'private.ok': '✅ GUARDIAN fonctionne aussi en navigation privée.',
    'private.no': '⚠️ GUARDIAN ne fonctionne pas en navigation privée. L\'enfant peut contourner la protection en ouvrant une fenêtre privée.',
    'private.fix': 'Ouvrez la page de l\'extension et cochez « Autoriser en navigation privée ».',
    'private.open': 'Ouvrir la page de l\'extension',

    'pair.title': 'Espace parent',
    'pair.intro': 'Reliez cet ordinateur à votre espace parent pour répondre aux demandes de l\'enfant depuis votre téléphone.',
    'pair.code': 'Code à 6 chiffres affiché dans l\'espace parent',
    'pair.name': 'Nom de cet ordinateur',
    'pair.name.default': 'Ordinateur',
    'pair.go': 'Relier',
    'pair.done': (name) => `Relié à l'espace parent sous le nom « ${name} ».`,
    'pair.unpair': 'Délier cet ordinateur',
    'pair.open': 'Ouvrir l\'espace parent',
    'pair.lastsync': (t) => `Dernier échange avec le serveur : ${t}`,
    'pair.never': 'Pas encore d\'échange avec le serveur.',

    'words.title': 'Mots à bloquer',
    'words.intro': 'Une page qui contient l\'un de ces mots est masquée. Seul le mot entier compte : « fire » ne masque pas « firefox ».',
    'words.add': 'Ajouter',
    'words.placeholder': 'Mot ou expression',
    'words.remote': 'Mots ajoutés dans l\'espace parent (à retirer depuis l\'espace parent) :',
    'words.none': 'Aucun mot pour l\'instant.',
    'words.invalid': 'Mot trop court ou trop long (2 à 40 lettres).',
    'words.already': 'Ce mot est déjà dans la liste.',
    'words.full': 'La liste est pleine (100 mots).',
    'words.remove': 'Retirer',

    'sites.title': 'Sites autorisés',
    'sites.none': 'Aucun site autorisé.',
    'sites.forever': 'toujours',
    'sites.until': (t) => `jusqu'à ${t}`,

    'pin.title': 'Code parent',
    'pin.change': 'Changer le code parent',
    'pin.new': 'Nouveau code',
    'pin.changed': 'Code parent changé.',

    'lang.title': 'Langue',
    'error.network': 'Le serveur ne répond pas. Vérifiez la connexion Internet.',
    'footer': (v) => `GUARDIAN pour navigateur ${v} · le texte des pages est analysé sur cet ordinateur, jamais envoyé.`,
    'privacy.link': 'Politique de confidentialité',
  };

  const en = {
    'app.tagline': 'Keeping children safe online',
    'status.on': 'Protection on',
    'status.paused': 'Protection paused',
    'status.paused.help': 'The parent paused the protection. Websites are no longer filtered.',
    'status.on.help': 'Adult websites blocked, safe search enforced, unsuitable pages hidden.',
    'status.masked': (n) => `${n} page(s) hidden or blocked on this computer`,
    'status.nopin': 'GUARDIAN is not set up yet.',
    'status.setup': 'Set up GUARDIAN',

    'parent.open': 'Open parent mode',
    'parent.pin': 'Parent code',
    'parent.pin.wrong': 'Wrong code.',
    'parent.pin.locked': (s) => `Too many tries. Try again in ${s < 120 ? `${s} s` : `${Math.ceil(s / 60)} min`}.`,
    'parent.active': (m) => `Parent mode open · ${m} min left`,
    'parent.closeNote': 'Parent mode closes as soon as you close this page.',
    'parent.close': 'Close parent mode',
    'parent.settings': 'Parent settings',
    'parent.remote': 'Ask my parent remotely',
    'parent.remote.help': 'Your parent gets the request on their phone.',

    'ask.sending': 'Sending the request…',
    'ask.pending': 'Request sent. Waiting for your parent\'s answer…',
    'ask.approved': 'Your parent said yes.',
    'ask.refused': 'Your parent said no.',
    'ask.expired': 'No answer in time. You can ask again.',
    'ask.notpaired': 'This computer is not linked to the parent space.',
    'ask.message': 'Message for your parent (optional)',
    'ask.site': 'Ask my parent',

    'block.title': 'Content hidden',
    'block.message': 'GUARDIAN hid this page because its content is not suitable.',
    'block.back': 'Go back',
    'site.title': 'Website blocked',
    'site.message': 'GUARDIAN blocks this website because it is not suitable for children.',
    'site.allow': 'Allow this website for 1 hour',
    'site.parent': 'I am the parent',
    'site.parent.help': 'Type the parent code to allow this website for 1 hour on this computer.',
    'site.allowed': 'Website allowed. Opening…',

    'setup.title': 'Welcome to GUARDIAN',
    'setup.intro': 'Choose a parent code of 4 to 8 digits. It opens parent mode to change settings, allow a website or pause the protection. Do not give it to the child.',
    'setup.pin2': 'Confirm the code',
    'setup.save': 'Save the code',
    'setup.invalid': 'The code must be 4 to 8 digits.',
    'setup.mismatch': 'The two codes do not match.',
    'setup.done': 'Code saved. Protection is on.',

    'locked.title': 'Protected settings',
    'locked.message': 'These settings are for the parent. Enter the parent code.',

    'protect.title': 'Protection',
    'protect.pause': 'Pause the protection',
    'protect.resume': 'Turn the protection back on',
    'protect.pause.help': 'While paused, no website is filtered or hidden, even after a restart, until you turn it back on.',

    'private.title': 'Private browsing',
    'private.ok': '✅ GUARDIAN also works in private windows.',
    'private.no': '⚠️ GUARDIAN does not work in private windows. The child can get around the protection by opening one.',
    'private.fix': 'Open the extension page and tick “Allow in Incognito” (InPrivate on Edge).',
    'private.open': 'Open the extension page',

    'pair.title': 'Parent space',
    'pair.intro': 'Link this computer to your parent space to answer your child\'s requests from your phone.',
    'pair.code': '6-digit code shown in the parent space',
    'pair.name': 'Name of this computer',
    'pair.name.default': 'Computer',
    'pair.go': 'Link',
    'pair.done': (name) => `Linked to the parent space as “${name}”.`,
    'pair.unpair': 'Unlink this computer',
    'pair.open': 'Open the parent space',
    'pair.lastsync': (t) => `Last contact with the server: ${t}`,
    'pair.never': 'No contact with the server yet.',

    'words.title': 'Words to block',
    'words.intro': 'A page containing one of these words is hidden. Only whole words count: “fire” does not hide “firefox”.',
    'words.add': 'Add',
    'words.placeholder': 'Word or phrase',
    'words.remote': 'Words added in the parent space (remove them there):',
    'words.none': 'No words yet.',
    'words.invalid': 'Word too short or too long (2 to 40 letters).',
    'words.already': 'This word is already in the list.',
    'words.full': 'The list is full (100 words).',
    'words.remove': 'Remove',

    'sites.title': 'Allowed websites',
    'sites.none': 'No allowed website.',
    'sites.forever': 'always',
    'sites.until': (t) => `until ${t}`,

    'pin.title': 'Parent code',
    'pin.change': 'Change the parent code',
    'pin.new': 'New code',
    'pin.changed': 'Parent code changed.',

    'lang.title': 'Language',
    'error.network': 'The server does not answer. Check the Internet connection.',
    'footer': (v) => `GUARDIAN for browsers ${v} · page text is checked on this computer, never sent.`,
    'privacy.link': 'Privacy policy',
  };

  const dictionaries = { fr, en };
  let lang = (globalThis.navigator?.language || 'fr').toLowerCase().startsWith('en') ? 'en' : 'fr';

  function t(key, ...args) {
    const value = dictionaries[lang][key] ?? fr[key] ?? key;
    return typeof value === 'function' ? value(...args) : value;
  }

  /** Charge la langue choisie par le parent. */
  async function loadLanguage() {
    try {
      const { lang: saved } = await chrome.storage.local.get('lang');
      if (saved === 'fr' || saved === 'en') lang = saved;
    } catch {
      // Hors extension (tests) : langue du navigateur.
    }
    if (globalThis.document?.documentElement) document.documentElement.lang = lang;
    return lang;
  }

  /** Remplit les éléments marqués data-t="clé" (et data-t-placeholder). */
  function fill(root = document) {
    root.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
    root.querySelectorAll('[data-t-placeholder]').forEach((el) => { el.placeholder = t(el.dataset.tPlaceholder); });
  }

  globalThis.GuardianI18n = Object.freeze({ t, loadLanguage, fill, get lang() { return lang; } });
})();
