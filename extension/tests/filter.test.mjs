// Mêmes cas que l'appli Android (android/app/src/test/.../TextFilterTest.kt) :
// le filtre du navigateur doit donner exactement les mêmes réponses.
// Lancer : node extension/tests/filter.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import '../filter.js';

const F = globalThis.GuardianFilter;

test('la normalisation retire accents, majuscules, ponctuation et substitutions', () => {
  assert.equal(F.normalize('Vidéo P0RN0 !!!'), 'video porno');
  assert.equal(F.normalize('pooorn'), 'porn');
  assert.equal(F.normalize('PORNOGRAPHIE.'), 'pornographie');
  assert.equal(F.normalize('coopération'), 'cooperation');
});

test("un terme pornographique suffit à masquer la page", () => {
  assert.ok(F.isHarmful('Regarde cette vidéo porno'));
  assert.ok(F.isHarmful('p0rn0 gratuit'));
  assert.ok(F.isHarmful('best XXX videos'));
  assert.ok(F.isHarmful('free porn here'));
});

test('plusieurs termes explicites ensemble masquent la page', () => {
  assert.ok(F.isHarmful('salope, je vais te niquer'));
  assert.ok(F.isHarmful('horny milf'));
});

test('un cours de biologie ou un texte ordinaire passe', () => {
  assert.ok(!F.isHarmful("Le sexe de l'enfant est déterminé par les chromosomes. Le pénis et le vagin sont des organes."));
  assert.ok(!F.isHarmful("Le baiser de Judas, chapitre 26 de l'évangile selon Matthieu"));
  assert.ok(!F.isHarmful('Mon chat et ma chatte dorment, il faut sucer le bonbon'));
  assert.ok(!F.isHarmful('Match Lions Indomptables : le Cameroun gagne 2-1 à Yaoundé'));
  assert.ok(!F.isHarmful('Taxi 2014, lot 33, bureau 145'));
  assert.ok(!F.isHarmful(''));
});

test("un terme répété ne compte qu'une fois", () => {
  assert.equal(F.score('sexe sexe sexe sexe'), 1);
});

test('un mot du parent masque la page à lui seul', () => {
  const custom = ['tiktok', 'free fire'].map(F.normalize);
  assert.ok(F.isHarmful('Regarde cette vidéo TikTok !', custom));
  assert.ok(F.isHarmful('On joue à FREE-FIRE ce soir ?', custom));
  assert.ok(!F.isHarmful('Regarde cette vidéo TikTok !'));
});

test('un mot du parent ne masque que le mot entier', () => {
  assert.ok(!F.isHarmful('Middlesex, Angleterre', [F.normalize('sexe')]));
  assert.ok(!F.isHarmful('Ma sœur joue au foot', [F.normalize('fire')]));
});

test("l'adresse d'une recherche compte comme du texte", () => {
  // Ce que le script de contenu lit pour google.com/search?q=video+porno
  assert.ok(F.isHarmful(decodeURIComponent('/search ?q=video+porno'.replace(/\+/g, ' '))));
});

test('le lexique est le même que sur Android', async () => {
  const { readFile } = await import('node:fs/promises');
  const kotlin = await readFile(new URL('../../android/app/src/main/java/cm/guardian/app/text/Lexicon.kt', import.meta.url), 'utf8');
  const quoted = [...kotlin.matchAll(/"([a-z ]+)"/g)].map((m) => m[1]);
  const known = new Set([...F.words.keys(), ...F.phrases.keys()]);
  const missing = quoted.filter((w) => !known.has(w));
  assert.deepEqual(missing, [], `termes d'Android absents de filter.js : ${missing.join(', ')}`);
  assert.equal(known.size, new Set(quoted).size);
});
