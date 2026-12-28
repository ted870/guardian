# Pitch GUARDIAN — texte corrigé, diapositive par diapositive

Base : pitch d'octobre 2026, conservé hors du dépôt. Corrections tirées du [plan](../plan-80-pourcent.md) et de l'état réel du produit au **3 décembre 2026**.

Le texte des diapositives reste **en anglais**, comme le pitch. Les notes pour l'équipe sont en français.

**Règle :** chaque phrase doit pouvoir être **montrée sur un téléphone** ou **sourcée**. Une phrase qui n'est ni l'une ni l'autre est retirée.

## Ce qu'on peut montrer en direct aujourd'hui (ancienne version 0.3.0, Samsung A16)

| Démonstration | Durée |
|---|---|
| Un site pour adultes ne s'ouvre pas | 20 s |
| YouTube : les commentaires sont désactivés, donc le mode restreint est forcé | 20 s |
| Bouton « Vérifier la protection » : ✅ YouTube, ✅ Google | 10 s |
| Taper « film porno » dans une note : l'écran est masqué | 15 s |
| Appui long → Désinstaller : « Réglage protégé » | 15 s |
| Désactiver la protection : le code parent est demandé | 15 s |

**Pas encore démontrable :**

- l'approbation à distance par le parent ;
- le masquage des images (couche 3) ;
- l'IA comportementale (NGUETCHOU Ivana) : la collecte des gestes commence pendant la bêta ;
- le paiement.

Ces fonctions se présentent au futur, avec leur date.

---

## Slide 1 — Title

**GUARDIAN — Redefining Online Safety for Children**
An on-device parental control app, built and priced for Cameroonian families.
Presented by **ONGUENE Tedy, Project Lead** — UNITY GROUP, Software Engineering students at Polytechnique Douala.

*Note : « powered by AI » retiré du sous-titre. L'IA n'est que l'une des briques, et le filtre de texte actuel est un lexique, pas encore un modèle entraîné.*

## Slide 2 — A Story That Happens Every Night *(illustrative story)*

On garde l'histoire de Kevin, en ajoutant la mention **« Illustrative story »** en petit, sous le titre.

*Attention : l'histoire parle de **vidéos violentes**. Or GUARDIAN ne détecte pas encore la violence dans les vidéos : il n'existe pas de données utilisables avant 2027. Deux options :*

- *A (conseillée) : remplacer « a violent one » par « content no 12-year-old should see ». La fin de l'histoire est à adapter en conséquence.*
- *B : garder la violence, et dire clairement à l'oral que la violence vidéo est sur la feuille de route, pas dans le produit actuel.*

## Slide 3 — The Problem Is Bigger Than You Think

- **Harmful content hides inside apps.** TikTok, YouTube and Facebook show what no filter at the app icon can see. *(« Traditional parental controls stop at the app icon » devient « Most parental controls stop at the app icon » : Qustodio et Canopy vont plus loin.)*
- **Rules are bypassed in seconds.** A child can uninstall the app, turn off the VPN or use the parent's password.
- **Few tools are built for African families.** Prices in dollars, cards instead of mobile money, no local language or support.

## Slide 4 — How Guardian Solves It

| Avant | Après |
|---|---|
| Real-Time AI Content Filtering | **On-screen filtering:** harmful text and images are hidden inside apps, on the phone itself. Adult sites blocked; YouTube and Google forced into safe mode |
| Behavioral AI Authentication | **Behavioral AI + parent approval.** Our behavioral AI learns how a child and a parent touch the screen, and flags when a child tries to change the rules. The parent approves from their own phone, with a parent code as backup |
| Simple Parental Dashboard | **Simple parent dashboard:** requests, schedules, bypass alerts, weekly summary |

*À l'oral : « images » est vrai à partir de la bêta (couche 3, juin 2027). Avant cette date, dire « text today, images from the beta ».*

*IA comportementale : c'est **notre** brique, et on la garde au cœur du pitch. Elle est entraînée par NGUETCHOU Ivana sur les gestes collectés par ONGUENE Tedy auprès de 30 parents et 30 enfants. Jusqu'à la mesure de juin 2027, dire « in training, results from the beta ». Ensuite, dire « recognises children in X % of attempts », avec le chiffre mesuré, seulement si les seuils du [protocole](../beta/protocole-mesure.md) (§4.3) sont atteints.*

## Slide 5 — A Market Too Large to Ignore

| Avant | Après |
|---|---|
| ~10 million children | **14.6 million children in Cameroon** (UNICEF, 2025) — 14.3 million internet users, 6.1 million on social media (DataReportal) |
| $72B Global TAM | **Theoretical ceiling: $72B** (2B children × $3 × 12). **Today's parental control market: $1.4–1.7B, growing 11–13% a year** |
| $3B African SAM | Inchangé (120 M users reachable × $2/month) |
| $1M Cameroon SOM | Inchangé : 30,000 families ≈ 0.5% of social media users × 1,000–3,000 FCFA/month |

Phrase sur les écoles : « computer labs » devient **« school Wi-Fi and tablets »**.

## Slide 6 — A Business Model Built for Africa

| Avant | Après |
|---|---|
| $2–$5 / month | **1,000–3,000 FCFA / month** per household, paid with **MTN MoMo or Orange Money** on our website |
| School License ~$100/year, covers computer labs | **School license: safe Wi-Fi for the whole school, plus GUARDIAN on school tablets** |
| Below the cost of a data bundle | **Less than a monthly data bundle** (Orange: 10,000 FCFA for 30 GB) |

*À l'oral : on encaisse sur le site web, pas dans l'appli, à cause de la règle de facturation de Google Play. On prévoit aussi des relances par SMS et WhatsApp et une offre trimestrielle, contre le désabonnement.*

## Slide 7 — Traction & Milestones

| Étape | Texte corrigé |
|---|---|
| Now | **Working prototype on real phones:** adult sites blocked, YouTube Restricted Mode forced, harmful text hidden, uninstall locked by a parent code *(shown live)* |
| April 19 | Android release: filtering (network + on-screen text) and parent approval |
| May 1 | Beta with 100 Cameroonian families: blocking rate, false blocks and battery measured |
| July 1 | Marketing launch, first school partnerships |
| September 15 | Public release, after Google Play approval; revenue starts |

## Slide 9 — Why Guardian Wins

**The competition**

| Avant | Après |
|---|---|
| Google Family Link / Qustodio: app-level controls only, cannot filter inside apps | **Family Link:** free, but app-level only. **Qustodio:** reads the screen on Android, priced for US and European families |
| Bark / Norton: monitoring after the fact | Inchangé (vrai pour le contenu des messages) |
| TikTok Kids / YouTube Kids: platform-limited | Inchangé |
| *(absent)* | **Canopy:** real-time in-app filtering, from $7.99/month, no mobile money, no local support |
| DNS / Manual filters: easily bypassed, zero AI | **DNS filters alone:** blind to what's shown inside apps |

**Guardian's advantages**

| Avant | Après |
|---|---|
| Filters content inside apps — not just at app level | **Filters what is shown inside apps, not just the app icon** |
| Behavioral AI identifies parent vs. child — no passwords | **Behavioral AI spots a child trying to change the rules; parents approve from their own phone — no password typed on the child's phone** |
| Real-time blocking — content never appears on screen | **Hides harmful content in under a second** *(chiffre à mesurer pendant la bêta)* |
| Fully on-device — no data leaves the phone | **Analysis runs on the phone: no message or image your child sees is ever uploaded** |
| No app blocking | Inchangé : **children keep their apps, safely** |
| Designed for African families | **Built, priced and supported for Cameroon:** FCFA, mobile money, French and English, local support |

## Slide 10 — The Team Behind Guardian

| Name | Role |
|---|---|
| **ONGUENE Tedy** | **Project Lead, Product & Data.** Leads Guardian end to end: product decisions, the beta with 100 families, data and measurement, partners and legal. |
| NOUPET Deric | Android Developer. Builds the Android app and the on-device filtering engine. |
| KANA Jason | AI Engineer, Content Filtering. Builds the on-device text and image filters. |
| NGUETCHOU Ivana | AI Engineer, Behavioral AI. Trains the model that tells a child from a parent by the way they touch the screen. |

*Note : quatre personnes, et Tedy en premier. C'est lui qui présente.*

## Slide 11 — Call to Action

| Avant | Après |
|---|---|
| Guardian is ready. The technology works. | **Guardian works on real phones today. From May 1, 100 Cameroonian families will prove it.** *(À partir de septembre : « Proven with 100 families » + chiffres mesurés)* |
| guardian@.googlecm *(adresse invalide)* | **[adresse électronique valide à créer]** |

Le montant demandé (50 000 $) et sa répartition restent inchangés.

## Slide 12 — Closing

Inchangée : « What your child sees shapes who they become. »

---

## Questions probables du jury, et réponses honnêtes

| Question | Réponse |
|---|---|
| « Canopy fait déjà ça. » | Oui, et c'est la preuve que c'est faisable. Canopy coûte environ 4 800 FCFA par mois, se paie par carte et n'a ni support local ni lexique camerounais. Nous coûtons 1 000 à 3 000 FCFA, payables par MoMo. |
| « L'enfant peut désinstaller l'appli. » | Non : sans le code parent, l'écran de désinstallation est bloqué. Démonstration. |
| « Vous lisez les messages des enfants ? » | Le texte est analysé sur le téléphone, puis oublié. Rien n'est enregistré ni envoyé. Seuls les noms de sites passent par le filtre familial de Cloudflare. |
| « Google Play va accepter ? » | Le contrôle parental fait partie des usages autorisés pour le VPN et l'accessibilité, avec des déclarations. Plan B pour la bêta : installation directe, avec l'accord des parents. |
| « Votre IA comportementale, elle marche vraiment ? » | La recherche montre 86 à 99 % de réussite chez les enfants de 3 à 12 ans, moins chez les adolescents. Nous l'entraînons sur des familles camerounaises, et elle ne décide jamais seule : elle déclenche une vérification et prévient le parent. Chiffres mesurés en juin. |
| « Et la loi sur les données ? » | Loi n° 2024/017 : un juriste est consulté avant la bêta, et l'analyse sur le téléphone limite fortement les données traitées. |
