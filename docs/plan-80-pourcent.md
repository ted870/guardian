# GUARDIAN — Rendre vraies 80 % des promesses du pitch

30 novembre 2026 · ONGUENE Tedy

> **Mise à jour du 3 décembre 2026 :** NGUETCHOU Ivana rejoint l'équipe et entraîne le modèle d'IA comportementale (détection d'âge par les gestes). KANA Jason garde le filtrage du texte et des images.

## Synthèse

Sur les 17 promesses du pitch, 15 (88 %) peuvent être tenues d'ici au 15 septembre 2027. Il faut pour cela ajouter deux briques techniques qui existent déjà chez des concurrents, et retoucher la formulation de 8 promesses. Les 2 promesses restantes sont fausses telles qu'écrites et doivent être remplacées : « le contenu n'apparaît jamais à l'écran » et « les concurrents ne filtrent pas dans les applis ».

La recherche change le diagnostic de départ. Le filtrage dans les applications est faisable sur Android : Canopy et HarmBlock (SafeToNet) le font déjà en temps réel sur l'image affichée. Mais le VPN seul ne suffit pas. GUARDIAN doit ajouter :

1. Un service d'accessibilité Android, qui lit le texte affiché et prend des captures d'écran. Il est autorisé sur Google Play avec une déclaration et un consentement explicite.
2. Un petit modèle de détection de nudité sur l'appareil, sous licence commerciale (Apache 2.0).

La violence vidéo, elle, n'est pas réaliste avant 2027 : il n'existe pas de données utilisables.

Pour la promesse « parent ou enfant », le notebook de frappe clavier est à abandonner. La version tenable combine trois éléments :

- l'approbation des demandes depuis le téléphone du parent, avec son empreinte ;
- un code PIN de secours ;
- une détection d'âge par les gestes tactiles, utilisée seulement comme signal d'alerte.

La littérature donne 86 à 99 % de précision chez les 3–12 ans, moins chez les adolescents.

Les chiffres de marché du pitch doivent être corrigés :

- Le Cameroun compte 14,6 millions d'enfants, et non 10 millions.
- Le marché mondial réel du contrôle parental est d'environ 1,4 à 2,5 milliards $, et non 72 milliards $.
- Le paiement par mobile money doit passer par le tableau de bord web, à cause de la règle de facturation de Google Play.

**Règle de lecture :** une promesse « tenue » est une phrase du pitch qu'un jury pourra vérifier lors d'une démo, le 1er mai, sur un téléphone de test.

## Les 17 promesses, une par une

Verdicts :

- **Tenable** : vrai d'ici la date annoncée, moyennant le travail indiqué.
- **À retoucher** : vrai après une reformulation légère.
- **Faux** : à remplacer.

| # | Promesse du pitch (slide) | Verdict | Ce qu'il faut faire pour la rendre vraie |
|---|---|---|---|
| 1 | Filtrage IA en temps réel dans TikTok, YouTube, Facebook (4, 9) | À retoucher | Service d'accessibilité + modèle nudité sur l'appareil + classifieur de texte + mode restreint YouTube forcé par DNS. Annoncer « images et textes », pas encore « vidéos violentes » |
| 2 | Le contenu n'apparaît jamais à l'écran (9) | Faux | Même HarmBlock reconnaît qu'un contenu peut s'afficher un instant. Dire « bloqué en moins d'une seconde », chiffre mesuré en test |
| 3 | IA comportementale parent / enfant, sans mot de passe (3, 4, 9) | À retoucher | Approbation depuis le téléphone du parent (empreinte) + PIN de secours + détection d'âge tactile comme signal d'alerte |
| 4 | Tableau de bord parent simple (4) | Tenable | Appli parent : demandes, horaires, alertes de contournement, résumé hebdomadaire |
| 5 | 100 % sur l'appareil, aucune donnée ne quitte le téléphone (9) | À retoucher | Analyse locale obligatoire ; seuls des événements agrégés vont au serveur. Dire « aucune image ni aucun texte vu par l'enfant ne quitte le téléphone » |
| 6 | Pas de blocage d'applis, l'enfant garde ses applis (9) | Tenable | Grâce à la promesse 1 : flouter ou masquer un élément, bloquer un écran précis (par ex. Shorts, Live) plutôt que l'appli entière |
| 7 | Conçu pour les familles africaines : langue, prix, UX (9) | Tenable | Interface FR/EN, lexique camerounais pour le texte, prix en FCFA, tests avec des familles de Douala |
| 8 | Environ 10 millions d'enfants au Cameroun (5) | À retoucher | Chiffre UNICEF 2025 : 14,6 millions |
| 9 | TAM 72 Md USD, SAM 3 Md USD, SOM 1 M USD (5) | À retoucher | Présenter 72 Md USD comme un plafond théorique ; citer le marché réel de 1,4 à 2,5 Md USD |
| 10 | 2 à 5 USD/mois, payés par MTN MoMo / Orange Money (6) | À retoucher | Afficher environ 1 000 à 3 000 FCFA ; encaisser via le tableau de bord web, pas dans l'appli Play |
| 11 | Licence école ~100 USD/an pour les salles informatiques (6) | À retoucher | L'appli est Android : vendre aux écoles un filtre DNS pour leur Wi-Fi et leurs tablettes, pas pour des PC |
| 12 | Aujourd'hui : appli construite, IA et VPN opérationnels (7) | Tenable | À dire seulement si une démo sur téléphone le montre ; sinon « prototype VPN fonctionnel » |
| 13 | Déploiement Android le 19 avril (7) | Tenable | Si le périmètre du 19 avril se limite aux couches 1 et 2 (DNS + texte) |
| 14 | Bêta avec 100 parents le 1er mai (7) | Tenable | Recruter dès février ; consentement écrit des parents |
| 15 | Mise en production et revenus le 15 septembre (7) | Tenable | Après validation Play des déclarations Accessibilité et VPN |
| 16 | Family Link et Qustodio ne filtrent pas dans les applis (9) | Faux | Qustodio lit l'écran sur Android ; Canopy et HarmBlock filtrent dans les applis. Se différencier par le prix, la langue et le marché local |
| 17 | La technologie fonctionne (11) | Tenable | Après la bêta du 1er mai, avec des chiffres mesurés (taux de blocage, faux blocages, batterie) |

**Total :** 8 tenables + 7 à retoucher = 15 sur 17 (88 %). Les promesses 2 et 16 sont remplacées par des phrases vraies (voir [Formulations corrigées](#formulations-corrigées-pour-le-pitch-en-anglais)).

## Promesse 1 — Filtrer à l'intérieur des applications

Le filtrage des textes et des images dans les applis est faisable en 2027 ; celui des vidéos violentes ne l'est pas. Deux produits le prouvent déjà :

- **Canopy** analyse en temps réel les images, vidéos et textes de n'importe quelle page et retire le contenu nocif avant l'affichage. L'enfant garde Instagram ou YouTube.
- **HarmBlock** bloque la nudité dans toutes les applis, mais il est intégré au système d'exploitation du téléphone HMD Fuse.

GUARDIAN est une simple appli et doit donc suivre la voie de Canopy. Les couches 1 et 2 suffisent pour le déploiement du 19 avril. La couche 3 arrive pour la mise en production.

### Ce que fait chaque couche

**Couche 1 — DNS.**

- Google documente la redirection de `www.youtube.com`, `m.youtube.com` et `youtubei.googleapis.com` vers `restrict.youtube.com` pour imposer le mode restreint.
- L'en-tête HTTP, lui, ne marche pas dans les applis mobiles. Il faut tester ce réglage dans l'appli YouTube.
- Il en va de même pour Google (`forcesafesearch.google.com`) et Bing (`strict.bing.com`).
- TikTok n'a pas d'équivalent DNS. Son mode restreint se verrouille par un code parent via Family Pairing. GUARDIAN guide donc le parent dans ce réglage.

**Couche 2 — texte à l'écran.** Le service d'accessibilité permet de lire le contenu de l'écran et d'y réagir. Qustodio l'utilise ainsi pour bloquer du contenu sur Android.

- Modèle de départ : un lexique et un TF-IDF.
- Modèle de référence : Detoxify multilingual (XLM-R, licence Apache, français et anglais). Il est trop lourd pour un téléphone et sert donc de « professeur » pour entraîner un petit modèle embarqué.

**Couche 3 — images à l'écran.** Depuis l'API 30 (Android 11), un service d'accessibilité peut faire des captures d'écran, sans le consentement par session qu'exige MediaProjection. Deux modèles candidats :

- **Falconsai `nsfw_image_detection`** : licence Apache 2.0, utilisable commercialement, 98 % de précision sur son jeu d'évaluation. Mais c'est un ViT de 85,8 M paramètres, à distiller vers un modèle de type MobileNet.
- **GantMan `nsfw_model`** : MobileNetV2, 93 %, licence « other » à vérifier.

### Conditions Google Play

- **Accessibilité.** Une appli de contrôle parental n'est pas un « outil d'accessibilité ». Elle doit donc :
  - afficher dans l'appli un avertissement visible ;
  - obtenir un consentement actif ;
  - remplir une déclaration Play Console accompagnée d'une vidéo.

  Toute modification de l'usage impose une nouvelle déclaration.
- **VpnService.** Le contrôle parental figure parmi les usages autorisés, avec un formulaire de déclaration et une mention dans la fiche Play.
- **Plan B.** Si Google refuse ou tarde, la bêta du 1er mai se fait par APK installé directement, avec l'accord des parents.

### Limites à annoncer, puis à mesurer

- Un contenu peut s'afficher un instant avant d'être bloqué. Même HarmBlock le reconnaît. Mesurer ce délai sur 3 téléphones bas de gamme.
- La couche 3 exige Android 11 ou plus. Mesurer cette part parmi les téléphones du pilote.
- Les captures sont limitées en fréquence par le système, et les fenêtres protégées ne sont pas capturées. Comportement exact à vérifier en test.
- **À surveiller :** Android ajoute une API ContentSafetyManager et un rôle d'appli « content safety » (version 37.2). Le service exigé tourne dans le Private Compute Core, ce qui suggère qu'il est réservé aux applis préinstallées. Cela reste à confirmer.

## Promesse 2 — Savoir si c'est le parent ou l'enfant

La promesse devient vraie en déplaçant l'authentification sur le téléphone du parent. L'IA comportementale ne sert que de second signal. Le notebook de frappe clavier n'est pas réutilisable, pour trois raisons :

- il fonctionne sur PC Windows ;
- ses taux d'erreur vont de 15 à 45 % ;
- Android ne laisse pas une appli lire les touches ou les coordonnées de toucher dans les autres applis. Une surcouche ne reçoit que (0,0) quand le doigt touche une autre appli (Black Hat 2017).

### Le dispositif proposé

| Niveau | Comment | Ce que ça rend vrai |
|---|---|---|
| 1. Approbation à distance | L'enfant demande (plus de temps, une appli, un site) ; le parent approuve sur son téléphone avec son empreinte ou son visage (BiometricPrompt) | « Pas de mot de passe à taper sur le téléphone de l'enfant » |
| 2. PIN parent de secours | Pour un téléphone partagé ou un parent hors réseau ; mode Parent qui se referme seul après quelques minutes | Les règles ne se contournent pas « en quelques secondes » |
| 3. Détection d'âge tactile | Analyse des gestes uniquement sur les écrans de GUARDIAN (réglages, désinstallation, saisie du PIN). Profil « enfant probable » : vérification supplémentaire + alerte au parent | « Une IA repère quand un enfant tente de modifier les règles » |

Pourquoi ne pas utiliser l'empreinte sur le téléphone de l'enfant ? Android accepte toute empreinte enregistrée sur l'appareil. Si l'enfant a enregistré la sienne, elle passe.

### Ce que dit la recherche sur la détection d'âge

| Étude | Résultat | Échantillon |
|---|---|---|
| Vatavu et al., 2015 | 86,5 % sur une seule touche, jusqu'à 99 % sur 7 touches ou plus | 119 personnes, dont 89 enfants de 3 à 6 ans |
| Kid on the Phone, 2018 | 99 % après 8 gestes, ou 5 s de capteurs | 25 enfants de 3 à 12 ans et 25 adultes |
| Springer 2021 | 88 % pour séparer mineurs et adultes, en combinant défilements, balayages et zoom | non précisé |
| Frontiers 2025 | 98,66 % en conditions contrôlées, 91,93 % en conditions libres | non précisé |

**Limite à retenir :** la cible de GUARDIAN (10 à 15 ans) est la plus difficile, et ces scores viennent surtout d'enfants plus jeunes. Le signal reste donc une alerte, jamais une décision seule.

Les capteurs aussi ont une limite : depuis Android 9, une appli en arrière-plan ne reçoit plus l'accéléromètre ni le gyroscope. On mesure donc uniquement quand l'écran GUARDIAN est ouvert.

**Tâche pour Tedy (collecte) et Ivana (modèle) :**

- Collecter les gestes de 30 parents et 30 enfants sur l'écran PIN de GUARDIAN, avec consentement écrit.
- N'annoncer la fonction que si le rappel « enfant » dépasse 90 %, pour moins de 5 % de fausses alertes sur les parents.

## Marché, prix, paiement, écoles et loi

Le marché camerounais est plus grand que ne le dit le pitch, mais le marché mondial est 30 à 50 fois plus petit. Le paiement par mobile money impose aussi un détour par le web.

| Chiffre | Pitch | Donnée vérifiée | Source |
|---|---|---|---|
| Enfants au Cameroun | ~10 millions | 14,6 millions (49 % de la population) | UNICEF, juin 2025 |
| Internautes | — | 14,3 millions (46,3 %) | DataReportal, nov. 2026 |
| Utilisateurs de réseaux sociaux | — | 6,1 millions (19,8 %) | DataReportal, nov. 2026 |
| Marché mondial du contrôle parental | 72 Md USD (TAM) | 1,4 Md USD en 2024 ; 1,68 Md USD en 2025 | Fortune Business Insights, TechSci |

Le chiffre de 72 Md USD est un calcul théorique : 2 milliards d'enfants × 3 USD × 12 mois. Il peut rester sur la slide, à condition d'être présenté comme un plafond et accompagné du marché réel.

L'objectif de 30 000 familles payantes représente environ 0,5 % des utilisateurs de réseaux sociaux. À 2 à 5 USD par mois, cela donne 0,7 à 1,8 M USD par an. Le SOM de 1 M USD est donc cohérent, si le taux de conversion est démontré par la bêta.

### Prix

- 2 à 5 USD font environ 1 000 à 3 000 FCFA. C'est bien moins qu'un forfait data mensuel Orange de 10 000 FCFA pour 30 Go.
- En revanche, c'est plus qu'un forfait journalier de 1 Go à 500 FCFA. La phrase « moins cher qu'un forfait data » doit donc préciser « mensuel ».

### Paiement

- **Pas de mobile money dans l'appli Play.** Google Play impose son propre système de facturation pour tout achat numérique dans une appli distribuée par Play. Les exceptions ne concernent que certains pays, comme l'Espace économique européen.
- **Solution : passer par le tableau de bord web du parent.**
  - Le parent s'abonne sur le web, via MTN MoMo et Orange Money (API Collections de MTN Cameroun ou un agrégateur comme CamPay).
  - L'appli enfant ne présente ni prix ni lien de paiement.
  - Faire valider ce montage par une lecture attentive de la politique Play avant le lancement.
- **Risque d'abonnement.**
  - Avec le mobile money, chaque paiement doit souvent être validé par le client.
  - Un prestataire local estime le désabonnement involontaire à 20–35 % par mois sans relances (Kolonell, estimation non indépendante).
  - Prévoir des relances par SMS et WhatsApp, et une offre trimestrielle.

### Écoles

L'appli Android ne protège pas les PC d'une salle informatique. La licence école devient donc :

- un filtre DNS hébergé pour le Wi-Fi de l'école (adultes et jeux d'argent bloqués, SafeSearch et YouTube restreint forcés) ;
- plus GUARDIAN sur les tablettes Android.

C'est réalisable avec la couche 1, sans IA.

### Loi n° 2024/017 sur les données personnelles

- En vigueur depuis le 23 juin 2026, après un moratoire de 18 mois.
- Une Autorité de protection des données délivre les autorisations. Les amendes vont jusqu'à 1 milliard de FCFA.
- Le décret d'application n'était pas encore adopté selon DLA Piper.
- **Action :** consulter un juriste avant la bêta sur trois points :
  - les autorisations à demander ;
  - le consentement parental ;
  - l'hébergement des données.

  L'analyse sur l'appareil réduit fortement l'exposition.

## Concurrence : ce que la slide 9 peut garder

La slide 9 surestime le retard des concurrents. L'avantage tenable de GUARDIAN est le prix, la langue et le terrain local, pas une technologie unique. Un jury qui connaît Canopy relèvera l'erreur.

| Concurrent | Ce que dit le pitch | Ce qui est vérifié | Verdict |
|---|---|---|---|
| Google Family Link | Contrôle au niveau de l'appli seulement | Gratuit. Limites par appli, horaires, mode école, SafeSearch, filtres Chrome et YouTube. Ne filtre pas les images dans les applis tierces | Vrai pour les applis tierces |
| Qustodio | Ne filtre pas dans les applis | Utilise l'accessibilité pour lire l'écran et bloquer du contenu ; suit les vidéos et recherches YouTube | Faux |
| Bark | Surveillance après coup, pas de blocage en temps réel | Alertes sur messages, photos et 30+ plateformes ; blocage par catégories de sites | Vrai pour le contenu des messages |
| Canopy | Absent du pitch | Filtre en temps réel les images, vidéos et textes nocifs dans les sites et les applis ; à partir de 7,99 USD/mois | Concurrent direct |
| HarmBlock (SafeToNet) | Absent du pitch | Bloque la nudité dans toutes les applis, intégré au système de téléphones partenaires (HMD) | Référence technique |
| TikTok / YouTube | Limités à leur plateforme | Mode restreint verrouillable par code parent (TikTok Family Pairing), comptes YouTube supervisés | Vrai : rien entre les applis |

Ce que GUARDIAN peut revendiquer honnêtement :

- moins cher que Canopy (1 000 à 3 000 FCFA contre environ 4 800 FCFA) ;
- paiement par MTN MoMo et Orange Money ;
- interface en français et en anglais, avec un lexique camerounais ;
- un seul tableau de bord pour les réglages Google, TikTok et YouTube ;
- un support local.

## Plan d'exécution jusqu'au 15 septembre 2027

Les dates du pitch restent tenables si le 19 avril ne livre que le DNS, le texte et l'approbation parent. L'analyse d'image arrive pendant la bêta.

Chaque étape a un critère de passage. Si la bêta ne l'atteint pas, le pitch de septembre garde la formulation prudente.

| Qui | Rôle | Tâches clés jusqu'au 1er mai |
|---|---|---|
| NOUPET Deric | Android | VPN local et DNS, service d'accessibilité, écran de blocage, approbation à distance, parties techniques des déclarations Play |
| KANA Jason | IA de filtrage | Classifieur de texte FR/EN, distillation du modèle nudité vers LiteRT |
| NGUETCHOU Ivana | IA comportementale | Entraînement du modèle de détection d'âge par les gestes, à partir des données collectées par Tedy |
| ONGUENE Tedy | Données + chef de projet | Lexique camerounais, jeux d'annotation, protocole de mesure de la bêta, indicateurs (faux blocages, délai, batterie). Gestion de projet : recrutement des 100 familles et consentements, rendez-vous avec un juriste, compte marchand MoMo, contacts écoles, nouveau pitch |

## Formulations corrigées pour le pitch (en anglais)

Chaque phrase ci-dessous peut être démontrée sur un téléphone le jour de la présentation. Le pitch étant en anglais, les nouvelles formulations le sont aussi.

| Slide | Avant | Après |
|---|---|---|
| 4 | Real-Time AI Content Filtering | On-screen AI filtering: harmful images and text are blurred or hidden inside apps, on the phone itself |
| 4 | Behavioral AI Authentication | Parent approval from the parent's own phone, plus AI that flags when a child tries to change the rules |
| 5 | ~10 million children | 14.6 million children (UNICEF, 2025) |
| 5 | 72B USD global TAM | Theoretical ceiling 72B USD; today's parental control market 1.4–1.7B USD, growing 11–13% a year |
| 6 | 2–5 USD / month | 1,000–3,000 FCFA / month, paid with MTN MoMo or Orange Money; less than a monthly data bundle |
| 6 | School license covers computer labs | School license: safe Wi-Fi for the whole school plus GUARDIAN on school tablets |
| 7 | App built. Core AI and VPN engine operational | Working prototype: VPN filtering and forced YouTube Restricted Mode (shown live) |
| 9 | Filters content inside apps — not just at app level | Filters what is shown inside apps, not just the app icon |
| 9 | Real-time blocking — content never appears on screen | Blocks harmful images in under a second (measured in beta) |
| 9 | Fully on-device — no data leaves the phone | Analysis runs on the phone: no image or message your child sees is ever uploaded |
| 9 | Behavioral AI identifies parent vs. child — no passwords | No password typed on the child's phone: parents approve from their own phone |
| 9 | Family Link / Qustodio cannot filter inside apps | Others are priced for US and European families; GUARDIAN is built, priced and supported for Cameroon |
| 11 | The technology works | Beta with 100 Cameroonian parents from May 1 (from September: "proven with 100 families" plus the measured figures) |

Deux corrections hors tableau :

- La slide 2 (l'histoire de Kevin) peut rester, à condition d'ajouter la mention « illustrative story ».
- Le contact de la slide 11 (`guardian@.googlecm`) est une adresse invalide, à corriger.

## Sources

Consultées le 30 novembre 2026.

- **Android et Google Play :**
  - Google Play : usage de l'API AccessibilityService, politique VpnService, politique de paiement ;
  - Android : AccessibilityService.TakeScreenshotCallback (API 30), ContentSafetyAppService, biométrie ;
  - Google : restreindre YouTube par DNS.
- **Concurrents :**
  - Canopy, et le test de Canopy par SafeWise ;
  - HMD Fuse et HarmBlock, SafeToNet (HarmBlock) ;
  - Qustodio (usage de l'accessibilité), Bark (Android) ;
  - Life360 (Google Family Link), Common Sense Media (TikTok).
- **Modèles d'IA :** Falconsai nsfw_image_detection, GantMan nsfw_model, Detoxify.
- **Recherche sur la détection d'âge :** Vatavu et al. 2015, Kid on the Phone 2018, Springer 2021, Frontiers 2025, Black Hat 2017 (Cloak and Dagger).
- **Marché et Cameroun :**
  - UNICEF : situation des enfants au Cameroun ;
  - DataReportal : Digital 2027 Cameroon ;
  - Fortune Business Insights, TechSci Research ;
  - Ecomatin : prix de la data ;
  - Kolonell : paiement récurrent par mobile money.
- **Loi n° 2024/017 :** Droit Médias Finance (entrée en vigueur), Digital Business Africa (création de l'Autorité), DLA Piper (Cameroun).
