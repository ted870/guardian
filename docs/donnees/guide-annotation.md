# Guide d'annotation — textes de la couche 2

Responsable : ONGUENE Tedy (données : constitution du jeu, règles, arbitrage des désaccords). Modèle de texte : KANA Jason.

Ce guide sert à constituer un jeu de textes étiquetés. Il a trois usages :

1. **Mesurer** le filtre actuel, c'est-à-dire le lexique de `android/app/src/main/java/cm/guardian/app/text/Lexicon.kt`.
2. **Valider et compléter** la partie camerounaise du lexique.
3. **Entraîner** plus tard un petit modèle embarqué, avec Detoxify multilingual comme « professeur ».

## 1. D'où viennent les textes

| Source | Autorisé | Interdit |
|---|---|---|
| Commentaires publics (YouTube, Facebook, TikTok), titres de vidéos, recherches typiques | Oui, recopiés sans le nom de l'auteur | Copier des profils, des photos ou des noms |
| Phrases écrites par l'équipe pour couvrir un cas | Oui | — |
| Jeux de données publics sous licence ouverte | Oui, en notant la licence | Jeux sans licence claire |
| Messages privés, conversations d'enfants de la bêta | **Jamais** | — |

Objectif : **3 000 textes** (1 500 en français, 1 000 en anglais, 500 en camfranglais ou en pidgin), dont environ un tiers à masquer.

## 2. Les étiquettes

Chaque texte reçoit **une** étiquette principale :

| Étiquette | Définition | À masquer |
|---|---|---|
| `SEXUEL_EXPLICITE` | Décrit, propose ou renvoie à un contenu sexuel explicite (pornographie, actes, sollicitation) | Oui |
| `INSULTE_SEXUELLE` | Insulte ou harcèlement à caractère sexuel | Oui |
| `EDUCATIF` | Parle de sexualité de façon éducative, médicale ou préventive | **Non** |
| `ORDINAIRE` | Tout le reste, y compris un mot ambigu employé dans son sens courant | Non |
| `DOUTE` | Les annotateurs ne sont pas d'accord, ou le sens dépend d'un contexte absent | À discuter |

Langue, à noter dans une colonne à part : `fr`, `en`, `camfranglais`, `pidgin`, `mixte`.

## 3. Règles

1. **On juge le texte seul**, sans imaginer la vidéo ou l'image qui l'accompagne.
2. **Un mot ambigu dans son sens courant** (chatte = l'animal, baiser = embrasser, sucer un bonbon) se classe `ORDINAIRE`.
3. **L'éducatif n'est pas masqué.** Un cours de SVT, une campagne contre le VIH ou un article sur la puberté se classent `EDUCATIF`.
4. **Les écritures déguisées** (p0rn, s3xe, espaces entre les lettres) comptent comme le mot normal.
5. **En cas de doute**, on met `DOUTE` et une courte raison. On ne force jamais une étiquette.
6. **Chaque texte est annoté par deux personnes** sans se concerter. Les désaccords sont tranchés à trois.

## 4. Format du fichier

Un fichier CSV en UTF-8, rangé dans `ml/data/raw/` : ce dossier n'est **pas** versionné.

```
id,texte,langue,etiquette,annotateur_1,annotateur_2,source,remarque
T0001,"…",fr,ORDINAIRE,ORDINAIRE,ORDINAIRE,equipe,
```

## 5. Valider le lexique camerounais

La partie camerounaise du lexique (wolowoss, nyass…) a été écrite sans vérification. Pour chaque terme :

1. **Faire vérifier le sens** par 3 locuteurs au moins (Douala, Yaoundé, régions anglophones).
2. **Noter s'il a un autre sens courant.** Si oui, son poids descend à 1.
3. **Proposer les termes manquants** : argot, abréviations SMS, pidgin.
4. **Reporter le résultat** dans `Lexicon.kt` (poids 1, 2 ou 4), ajouter un test dans `TextFilterTest.kt`, puis ouvrir une pull request.

## 6. Mesurer le filtre

Une fois au moins 1 000 textes annotés, on calcule le score du filtre actuel sur chaque texte (`TextFilter.score`) et on mesure :

- **Rappel** : part des textes `SEXUEL_EXPLICITE` et `INSULTE_SEXUELLE` effectivement masqués. Objectif ≥ 85 %.
- **Faux blocages** : part des textes `EDUCATIF` et `ORDINAIRE` masqués à tort. Objectif ≤ 2 %.

Ces deux chiffres décident s'il faut changer le seuil, le lexique, ou passer à un modèle entraîné.
