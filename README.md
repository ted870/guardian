# GUARDIAN

Contrôle parental pour les familles camerounaises. Il filtre ce qui s'affiche dans les applis, l'analyse se fait sur le téléphone, le parent approuve depuis son propre téléphone, l'interface est en français et en anglais, et le paiement passe par mobile money.

Le plan de référence est [docs/plan-80-pourcent.md](docs/plan-80-pourcent.md). Il précise quelles promesses du pitch sont tenables, à quelles conditions et par qui.

## Organisation du dépôt

## Équipe

**ONGUENE Tedy — chef de projet, responsable produit et données.** Il pilote GUARDIAN de bout en bout : il fixe les priorités, valide chaque version avant qu'elle parte chez les familles, est garant des données et des consentements, et porte la relation avec le juriste, les écoles et les partenaires.

| Dossier | Contenu | Responsable |
|---|---|---|
| [android/](android/) | Appli Android de l'enfant et du parent (Kotlin) : VPN local et DNS, service d'accessibilité, écran de blocage, approbation à distance | NOUPET Deric |
| [ml/](ml/) | IA de filtrage : texte FR/EN, images (modèle nudité distillé vers LiteRT) | KANA Jason |
| [ml/](ml/) | IA comportementale : reconnaître un enfant d'un parent par sa façon de toucher l'écran | NGUETCHOU Ivana |
| [server/](server/) | Espace parent web et serveur d'approbation à distance (Cloudflare Workers + D1) : l'enfant demande, le parent accepte ou refuse depuis son téléphone, avec son empreinte | ONGUENE Tedy |
| [dashboard/](dashboard/), [supabase/](supabase/) | Ancien prototype Bolt du tableau de bord (écoles, paiement MoMo et Orange Money à reprendre) | ONGUENE Tedy |
| [docs/](docs/) | Plan, bêta, consentements, pitch, juriste, écoles, données | ONGUENE Tedy |

## Calendrier

| Date | Livraison |
|---|---|
| 19 avril 2027 | Déploiement Android : couche 1 (DNS) et couche 2 (texte à l'écran), approbation par le parent |
| 1er mai 2027 | Bêta avec 100 parents, couche 3 (images) en test |
| 15 septembre 2027 | Mise en production, après validation des déclarations Google Play |

## Numéros de version

Depuis le 28 décembre 2026, chaque partie de GUARDIAN repart de **1.0.0** : l'appli Android, l'extension du navigateur, la protection Windows et le serveur. Un numéro a trois parties, par exemple 1.2.3 :

| Partie | Quand elle augmente | Exemple |
|---|---|---|
| 1re (1.x.x) | Grand changement, que le parent doit réapprendre | 1.4.2 → 2.0.0 |
| 2e (x.2.x) | Nouvelle fonction | 1.0.3 → 1.1.0 |
| 3e (x.x.3) | Correction, sans nouvelle fonction | 1.1.0 → 1.1.1 |

Chaque partie de GUARDIAN garde son propre numéro : corriger l'extension ne change pas le numéro de l'appli Android.

Les versions d'avant, en 0.x (jusqu'à 0.6.0 pour Android et 0.2.1 pour l'extension), étaient des essais. Elles restent citées dans l'historique Git et dans certains documents.

Pour l'appli Android, le code interne `versionCode` (dans `android/app/build.gradle.kts`) continue d'augmenter de 1 à chaque version publiée. Sans cela, le téléphone refuse d'installer la nouvelle version par-dessus l'ancienne.

## État actuel

L'**approbation à distance** fonctionne de bout en bout : appli Android et espace parent dans `server/`. Le scénario de démonstration est dans [server/README.md](server/README.md).

Le contenu de `dashboard/` et `supabase/` est le **prototype généré avec Bolt**. Il sert de point de départ, mais il contient encore des éléments à retirer avant la bêta :

- les tables `hand_scans` et `behavioral_profiles` (biométrie abandonnée, voir le plan) ;
- des garanties affichées en dur qui ne sont pas encore vraies (« 0 octet biométrique », etc.) ;
- la fonction `supabase/functions/notifications`, qui accepte n'importe quel appelant ;
- la dépendance `react-webcam`, inutilisée.

## Lancer le tableau de bord en local

```sh
cd dashboard
npm install
npm run dev
```

Sans fichier `dashboard/.env`, l'appli utilise un projet Supabase de démonstration. Pour viser le vrai projet, créer `dashboard/.env` avec `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`. Ce fichier n'est jamais versionné.

## Règles du dépôt

- Aucun secret dans le dépôt : `.env`, clés de signature Android, `google-services.json` sont exclus par `.gitignore`.
- Les jeux de données (images, gestes, captures) restent hors du dépôt ; seuls les scripts et les descriptions y sont.
- Une branche par sujet, fusionnée par pull request sur `main`.
