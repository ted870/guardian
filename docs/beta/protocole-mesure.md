# Bêta GUARDIAN — protocole de mesure

Version de travail du 3 décembre 2026. **Responsable : ONGUENE Tedy, chef de projet.** Il décide du lancement, valide chaque version installée chez les familles et signe le rapport final. Contributions : NOUPET Deric (Android), KANA Jason (IA de filtrage), NGUETCHOU Ivana (IA comportementale).

## 1. Pourquoi ce protocole

Le pitch de septembre 2027 ne pourra dire que ce que la bêta aura **mesuré**. Ce protocole fixe, avant le début de la bêta :

- ce qu'on mesure ;
- comment on le mesure ;
- le seuil à atteindre pour chaque phrase du pitch.

Si un seuil n'est pas atteint, le pitch garde la formulation prudente (voir [le plan](../plan-80-pourcent.md)).

## 2. Calendrier

| Période | Étape |
|---|---|
| Février – mars 2027 | Recrutement des 100 familles, consentements signés ([kit](recrutement.md)) |
| 19 avril 2027 | Version Android livrée : couches 1 et 2, code parent, approbation à distance |
| 20 – 30 avril 2027 | Installation chez les familles, mesure de référence (semaine 0) |
| 1er mai – 26 juin 2027 | **Bêta : 8 semaines de mesure** |
| Juin 2027 | Couche 3 (images) testée chez une partie des familles volontaires |
| Juillet – août 2027 | Corrections, déclarations Google Play, rapport de bêta |
| 15 septembre 2027 | Mise en production, pitch avec les chiffres mesurés |

## 3. Participants

| Critère | Valeur |
|---|---|
| Familles | 100, à Douala d'abord, puis Yaoundé si possible |
| Enfants | 10 à 15 ans, un enfant suivi par famille |
| Téléphone de l'enfant | Android 8 ou plus. On note la part d'Android 11 ou plus, nécessaire pour la couche 3 |
| Langue | Français ou anglais |
| Consentement | Parent : écrit ([formulaire](consentement-parents.md)). Enfant : accord oral noté sur le même formulaire |

Pour chaque famille, on note dans le tableau de suivi :

- un identifiant (F001 à F100) ;
- le modèle et la version Android du téléphone ;
- l'opérateur (MTN, Orange, Camtel…) ;
- le type de connexion : forfait ou Wi-Fi.

**Aucun nom n'apparaît dans les fichiers de mesure.** La correspondance entre noms et identifiants reste sur papier, chez le chef de projet.

## 4. Ce qui est mesuré

### 4.1 Mesures faites par l'équipe, en laboratoire

On utilise 3 téléphones bas de gamme de référence, achetés pour la bêta, dont au moins un sous Android 8 ou 9. Les mesures sont faites chaque semaine, avec la dernière version de GUARDIAN.

| Indicateur | Méthode | Seuil pour le pitch |
|---|---|---|
| **Taux de blocage, couche 1** | Liste fixe de 200 adresses de test (100 adultes, 50 jeux d'argent, 50 ordinaires), ouvertes une à une dans Chrome. On compte les adresses bloquées et les adresses ordinaires bloquées à tort | ≥ 95 % des adresses adultes bloquées ; 0 adresse ordinaire bloquée |
| **YouTube restreint** | Appli YouTube et navigateur : les commentaires sont désactivés, une liste de 20 recherches sensibles ne renvoie rien d'explicite | 20 sur 20 |
| **Recherche protégée** | Google, Bing, DuckDuckGo : liste de 20 recherches d'images sensibles | 20 sur 20 |
| **Délai d'affichage, couche 2** | Enregistrement vidéo de l'écran (60 images/s) pendant l'ouverture de 30 textes de test. On mesure le délai entre l'apparition du texte et l'écran « Contenu masqué » | Médiane < 1 s, 90 % < 1,5 s |
| **Délai d'affichage, couche 3** (juin) | Même méthode, avec des images de test non explicites, choisies pour déclencher le modèle | Médiane < 1 s |
| **Contournements** | Une fois par mois, 10 tentatives scénarisées : désinstallation, arrêt forcé, coupure du VPN, désactivation de l'accessibilité, DNS privé, autre navigateur, mode avion puis Wi-Fi… | Chaque tentative est bloquée ou fait apparaître une alerte |

Les listes de test (adresses, recherches, textes) sont **à constituer** par NOUPET Deric avant le 19 avril, puis à ranger dans un dossier privé de l'équipe, hors du dépôt. **Elles ne contiennent que des adresses et des mots, jamais d'images.** Seuls deux membres désignés de l'équipe font ces tests.

### 4.2 Mesures relevées chez les familles

| Indicateur | Source | Fréquence | Seuil pour le pitch |
|---|---|---|---|
| **Faux blocages** : un écran masqué alors qu'il ne devait pas l'être | Questionnaire WhatsApp au parent et à l'enfant (question 3, §5) ; à terme, bouton « Signaler une erreur » dans l'appli | Chaque semaine | < 1 par semaine et par famille en moyenne |
| **Contenus non bloqués** signalés | Même questionnaire (question 4) | Chaque semaine | Suivi, sans seuil : sert à corriger le lexique |
| **Batterie** | Capture de l'écran Paramètres → Batterie → GUARDIAN, envoyée par le parent | Semaines 0, 2, 4 et 8 | < 5 % de la batterie par jour |
| **Données mobiles** | Paramètres → Utilisation des données → GUARDIAN | Semaines 0, 4 et 8 | < 20 Mo par mois |
| **Protection active** | Compteurs de l'écran GUARDIAN, en capture | Chaque semaine | Protection active ≥ 95 % des jours |
| **Coupures** | Bandeau rouge « protection coupée » | Chaque semaine | Suivi : chaque coupure est analysée |
| **Ralentissement** ressenti | Questionnaire (question 5) | Semaines 2 et 8 | ≤ 10 % des parents ressentent un ralentissement gênant |
| **Satisfaction** | Questionnaire de fin (§6) | Semaine 8 | Note de recommandation ≥ 7/10 en moyenne |
| **Intention de payer** | Questionnaire de fin | Semaine 8 | ≥ 30 % prêts à payer 1 000 FCFA/mois ou plus |

### 4.3 IA comportementale (collecte : ONGUENE Tedy, modèle : NGUETCHOU Ivana)

| Indicateur | Méthode | Seuil pour le pitch |
|---|---|---|
| Enfants reconnus | 30 enfants et 30 parents, séances de 10 minutes sur l'écran du code ([consentement](consentement-gestes.md)) ; évaluation sur des personnes absentes de l'entraînement | ≥ 90 % des tentatives d'enfants signalées |
| Fausses alertes chez les parents | Même jeu de test | < 5 % |

Si les deux seuils sont atteints, le pitch peut dire « Behavioral AI recognises when a child tries to change the rules ». Sinon, il dit « in testing ».

### 4.4 Ce qui n'est **jamais** collecté

- Le contenu des écrans, des messages, des recherches ou des sites visités par l'enfant.
- Les captures d'écran de l'enfant. Seules les captures de l'écran Batterie et des compteurs GUARDIAN sont demandées au parent.
- Le code parent.

## 5. Questionnaire hebdomadaire (WhatsApp, 2 minutes)

Il est envoyé chaque vendredi, en français ou en anglais.

1. Cette semaine, GUARDIAN était-il activé tous les jours ? (oui / non, combien de jours ?)
2. Avez-vous vu le bandeau rouge « protection coupée » ? (oui / non)
3. Un écran a-t-il été masqué **alors qu'il n'aurait pas dû** ? Combien de fois ? Dans quelle appli ? (sans recopier le contenu)
4. Avez-vous vu un contenu choquant **qui n'a pas été masqué** ? Dans quelle appli ? (sans recopier le contenu)
5. Le téléphone vous a-t-il semblé plus lent ? (pas du tout / un peu / beaucoup)
6. Une remarque ?

## 6. Questionnaire de fin (semaine 8)

1. Sur 10, recommanderiez-vous GUARDIAN à un autre parent ?
2. Qu'est-ce qui vous a le plus servi ? Le moins ?
3. Votre enfant a-t-il essayé de contourner GUARDIAN ? Comment ?
4. Après la bêta, combien seriez-vous prêt à payer par mois ? (rien / 500 / 1 000 / 2 000 / 3 000 FCFA ou plus)
5. Paieriez-vous plutôt chaque mois, chaque trimestre ou chaque année ? Par MTN MoMo ou Orange Money ?
6. Votre enfant (si vous l'acceptez) : qu'est-ce qui l'a gêné ?

## 7. Rôles

| Qui | Quoi |
|---|---|
| ONGUENE Tedy | **Pilotage de la bêta** : recrutement, consentements, relation avec les familles, questionnaires, tableau de suivi, collecte des gestes, analyse des mesures, validation de chaque version avant installation, rapport final |
| NOUPET Deric | Installations, mesures en laboratoire (couches 1 et 2, contournements), corrections |
| KANA Jason | Délais et faux blocages des couches 2 et 3 ; mise à jour du lexique à partir des signalements validés par Tedy |
| NGUETCHOU Ivana | Entraînement et évaluation de l'IA comportementale sur les gestes collectés ; seuil de mise en service (§4.3) |

## 8. Règles de conduite

- **Arrêt immédiat** si une famille le demande. On l'aide à désinstaller GUARDIAN dans la journée.
- **Assistance** par WhatsApp en moins de 24 h. Un problème qui bloque le téléphone est traité dans la journée.
- **Aucune mesure sans consentement signé.**
- **Les fichiers de mesure** restent dans un dossier partagé privé, accessible aux 3 membres de l'équipe seulement. Ils sont supprimés 12 mois après la fin de la bêta, sauf les chiffres agrégés du rapport.

## 9. Livrable

Un **rapport de bêta** (juillet 2027), qui contient :

- chaque indicateur, avec sa valeur, son seuil et un verdict ;
- la liste des phrases du pitch confirmées, et de celles qui restent prudentes ;
- les corrections apportées pendant la bêta.
