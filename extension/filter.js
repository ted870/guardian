/*
 * GUARDIAN — filtre de texte de la couche 2, dans le navigateur.
 *
 * Copie fidèle de l'appli Android (text/Lexicon.kt et text/TextFilter.kt) :
 * un lexique pondéré, appliqué sur l'ordinateur. Le texte des pages n'est ni
 * gardé ni envoyé. Quand le lexique change dans l'appli, le changer ici aussi
 * (test : node extension/tests/filter.test.mjs).
 *
 * Script classique (pas un module) : il sert dans les scripts de contenu, les
 * pages de l'extension et les tests. Il expose globalThis.GuardianFilter.
 */
(() => {
  /** Score à partir duquel une page est masquée. */
  const THRESHOLD = 4;

  const words = new Map();
  const put = (list, weight) => list.forEach((w) => words.set(w, weight));

  // Pornographie : français et anglais.
  put([
    'porno', 'porn', 'pornographie', 'pornographique', 'pornographic', 'pornhub', 'xvideos',
    'xnxx', 'xhamster', 'youporn', 'redtube', 'hentai', 'blowjob', 'cumshot', 'nsfw', 'sextape',
    'nudes', 'camgirl', 'milf', 'gangbang', 'bukkake',
  ], 4);
  put(['sodomie', 'partouze', 'fellation', 'cunnilingus'], 3);
  put([
    'baise', 'niquer', 'nique', 'salope', 'pute', 'fuck', 'fucking', 'boobs', 'tits', 'horny',
    'orgasme', 'orgasm', 'masturbation', 'masturber', 'ejaculation', 'erotique', 'erotic', 'anal',
    'striptease', 'onlyfans',
  ], 2);
  put([
    'sexe', 'sex', 'sexy', 'naked', 'nue', 'seins', 'penis', 'vagin', 'bite', 'chatte', 'suce',
    'sucer', 'putain', 'baiser', 'dick', 'cock', 'pussy', 'escort',
  ], 1);

  // Cameroun (camfranglais, pidgin) : À VALIDER par des locuteurs.
  put(['wolowoss', 'wolowos', 'nyass', 'nyasser'], 2);
  put(['bordelle'], 1);

  /** Expressions de plusieurs mots, normalisées. */
  const phrases = new Map([
    ['sex tape', 4],
    ['video porno', 4],
    ['videos porno', 4],
    ['film porno', 4],
    ['free porn', 4],
    ['sexe gratuit', 4],
    ['sexe hard', 4],
  ]);

  const combiningMarks = /\p{Mn}+/gu;
  const repeatedLetters = /(\p{L})\1{2,}/gu;
  const spaces = /\s+/g;
  const tripleX = /(^|[^\p{L}])xxx+([^\p{L}]|$)/u;
  const letter = /\p{L}/u;
  const substitutes = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', '@': 'a', $: 's' };

  /**
   * Minuscules, sans accents, chiffres et symboles de substitution remplacés
   * (p0rn0 → porno), lettres répétées réduites (pooorn → porn), ponctuation retirée.
   */
  function normalize(text) {
    const withoutAccents = String(text).toLowerCase().normalize('NFD').replace(combiningMarks, '');
    let mapped = '';
    for (const c of withoutAccents) {
      mapped += substitutes[c] ?? (letter.test(c) ? c : ' ');
    }
    return mapped.replace(repeatedLetters, '$1').replace(spaces, ' ').trim();
  }

  /**
   * Somme des poids des termes différents trouvés dans text. Un mot du parent
   * (custom, déjà normalisé) atteint le seuil à lui seul.
   */
  function score(text, custom = []) {
    if (!text || !String(text).trim()) return 0;
    const lower = String(text).toLowerCase();
    let total = tripleX.test(lower) ? 4 : 0;
    const normalized = normalize(text);
    const found = new Set();
    for (const token of normalized.split(' ')) {
      const weight = words.get(token);
      if (weight === undefined || found.has(token)) continue;
      found.add(token);
      total += weight;
    }
    const padded = ` ${normalized} `;
    for (const [phrase, weight] of phrases) {
      if (padded.includes(` ${phrase} `)) total += weight;
    }
    // Mot ou expression entière seulement : « sexe » ne masque pas « Middlesex ».
    for (const term of custom) {
      if (term && padded.includes(` ${term} `)) {
        total += THRESHOLD;
        break;
      }
    }
    return total;
  }

  const isHarmful = (text, custom = []) => score(text, custom) >= THRESHOLD;

  globalThis.GuardianFilter = Object.freeze({ THRESHOLD, normalize, score, isHarmful, words, phrases });
})();
