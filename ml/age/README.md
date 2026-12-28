# IA comportementale — données de gestes

Modèle : **NGUETCHOU Ivana**. Collecte et données : **ONGUENE Tedy**.

Objectif : reconnaître qu'**un enfant**, et non le parent, essaie de modifier les règles de GUARDIAN, d'après sa façon de toucher l'écran. Le modèle déclenche une vérification supplémentaire et une alerte au parent. **Il ne décide jamais seul.**

## Comment les données sont collectées

L'appli GUARDIAN propose, en mode Parent, le bouton **Collecte des gestes (IA comportementale)**. Une séance se déroule ainsi :

1. Le membre de l'équipe vérifie que le [formulaire de consentement](../../docs/beta/consentement-gestes.md) est signé.
2. Il saisit l'identifiant du participant : `P01`–`P99` pour un parent, `E01`–`E99` pour un enfant. Il ajoute la tranche d'âge et la main utilisée. **Aucun nom.**
3. Le participant fait **20 exercices**. Chacun consiste à taper un code d'exercice au hasard, de 4 ou 6 chiffres en alternance, puis à glisser un curseur jusqu'au bout.
4. L'appli enregistre `Download/GUARDIAN-gestes/<identifiant>_<date-heure>.csv`. Le fichier se partage avec le bouton **Partager** ou se copie par câble USB.

Seuls les touchers sur l'écran d'exercice sont enregistrés. Jamais ce qui est tapé ailleurs, ni le vrai code parent.

## Format du fichier CSV

Une ligne par point de toucher ou par événement de tâche, triées par `t_ms`. Encodage UTF-8, séparateur virgule.

| Colonne | Sens |
|---|---|
| `session` | Date et heure de début (`AAAAMMJJ-HHMMSS`) |
| `participant` | `P07`, `E12`… |
| `role` | `parent` ou `child` |
| `age_band` | `6-9`, `10-12`, `13-15`, `16-17`, `18-29`, `30-44`, `45+` |
| `hand` | `right`, `left`, `both` |
| `device_model`, `android` | Fabricant et modèle, version d'API Android |
| `screen_w_px`, `screen_h_px`, `density` | Taille de l'écran en pixels, densité (1 dp = `density` px) |
| `app_version` | Version de GUARDIAN |
| `t_ms` | Millisecondes depuis le début de la séance |
| `task` | Numéro de l'exercice (0 à 19) |
| `task_type` | `code` (clavier) ou `swipe` (curseur) |
| `event` | Points de toucher : `down`, `move`, `up`, `pointer_down`, `pointer_up`, `cancel`. Événements de tâche : `key`, `code_ok`, `code_error`, `swipe_done` |
| `pointer` | Identifiant du doigt (0 = premier doigt) |
| `x_px`, `y_px` | Position en pixels dans la fenêtre |
| `x_norm`, `y_norm` | Position divisée par la largeur ou la hauteur de l'écran |
| `pressure`, `size` | Pression et taille du contact, telles que les donne Android (échelles propres à chaque téléphone) |
| `touch_major_px`, `touch_minor_px` | Grand et petit axe de l'ellipse de contact, en pixels |
| `tool_type` | 1 = doigt, 2 = stylet |
| `detail` | Pour `key` : la touche (`0`–`9`, `⌫`). Pour `code_ok` et `code_error` : la longueur du code |

Les colonnes de toucher sont vides sur les lignes d'événement de tâche, et inversement.

Un geste, du doigt posé (`down`) au doigt levé (`up`), porte le numéro de l'exercice où il a commencé. **Fichiers de l'ancienne version 0.4.0 de l'appli :** la fin de chaque glissement est notée dans l'exercice de code suivant, sans `down`. Pour les corriger, rattachez au glissement précédent tout point d'un exercice de code qui précède son premier `down`.

## Ce que montre la première séance d'essai (P01, Samsung A16)

Séance du 3 décembre 2026 : 20 exercices en 2 minutes, environ 5 600 lignes, 900 Ko.

- **Fréquence :** un point toutes les 6 ms environ. C'est assez fin pour mesurer la vitesse et l'accélération des glissements.
- **Pression :** toujours `1.0`. Ce téléphone ne mesure pas la pression : la colonne est inutile sur ce modèle.
- **Taille du contact :** `touch_major_px` va de 3 à 9, `size` de 0,010 à 0,028. Ce ne sont pas de vrais pixels mais une échelle propre à Samsung. La valeur reste utile pour comparer des personnes **sur le même modèle de téléphone**.
- **Ce qui marche :** les positions, les durées de toucher, le rythme entre les touches, les erreurs (`code_error`, `⌫`) et les glissements ratés (un `up` sans `swipe_done`).

Conséquence pour la collecte : faites passer parents et enfants **sur les mêmes téléphones**, et notez leur modèle.

## Caractéristiques suggérées

- **Par toucher** (`down` → `up`) : durée, pression et taille moyennes et maximales, déplacement pendant le contact, axes de contact convertis en dp (`touch_major_px / density`).
- **Par code** : temps entre deux touches, régularité du rythme, erreurs et corrections (`⌫`), distance entre le point touché et le centre de la touche.
- **Par glissement** : durée, vitesse moyenne et maximale, accélération, rectitude de la trajectoire.

`pressure` et `size` dépendent du téléphone. Il faut donc les normaliser par téléphone, ou évaluer le modèle sur des téléphones absents de l'entraînement.

## Évaluation et seuil de mise en service

- **Séparer par participant :** une même personne ne doit jamais être à la fois dans l'entraînement et dans le test.
- **Seuils** (voir le [protocole](../../docs/beta/protocole-mesure.md), §4.3) : **≥ 90 %** des tentatives d'enfants signalées, **< 5 %** de fausses alertes chez les parents.
- **Modèle final :** petit, converti en LiteRT et embarqué. Il ne s'exécute que sur les écrans de GUARDIAN (code, réglages, désinstallation).
