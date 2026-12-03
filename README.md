# GUARDIAN

Contrôle parental pour les familles camerounaises. Il filtre ce qui s'affiche dans les applis, l'analyse se fait sur le téléphone, le parent approuve depuis son propre téléphone, l'interface est en français et en anglais, et le paiement passe par mobile money.

Le plan de référence est [docs/plan-80-pourcent.md](docs/plan-80-pourcent.md). Il précise quelles promesses du pitch sont tenables, à quelles conditions et par qui.

## Organisation du dépôt

| Dossier | Contenu | Responsable |
|---|---|---|
| [android/](android/) | Appli Android de l'enfant et du parent (Kotlin) : VPN local et DNS, service d'accessibilité, écran de blocage, approbation à distance | NOUPET Deric |
| [ml/](ml/) | Modèles d'IA : classifieur de texte FR/EN, modèle nudité distillé vers LiteRT, détection d'âge par les gestes | KANA Jason |
| [dashboard/](dashboard/) | Tableau de bord web du parent et des écoles (React + Vite + Supabase). Le paiement MoMo et Orange Money passera par ici | à répartir |
| [supabase/](supabase/) | Serveur partagé par l'appli et le tableau de bord : migrations de la base, fonctions | à répartir |
| [docs/](docs/) | Plan, protocole de la bêta, consentements, pitch, documents de référence | ONGUENE Tedy |

## Calendrier

| Date | Livraison |
|---|---|
| 19 avril 2027 | Déploiement Android : couche 1 (DNS) et couche 2 (texte à l'écran), approbation par le parent |
| 1er mai 2027 | Bêta avec 100 parents, couche 3 (images) en test |
| 15 septembre 2027 | Mise en production, après validation des déclarations Google Play |

## État actuel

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
