# Publier GUARDIAN sur Edge Add-ons et le Chrome Web Store

Tout ce qu'il faut copier-coller dans les formulaires des boutiques. Le paquet à envoyer est le ZIP fabriqué par `node extension/scripts/pack.mjs` (dans `extension/dist/`), ou l'artefact « guardian-extension » de l'action GitHub « Extension ».

## Par où commencer

1. **Edge Add-ons, gratuit.** Créer un compte développeur sur Partner Center (https://partner.microsoft.com/dashboard/microsoftedge), « Créer une extension », envoyer le ZIP, remplir la fiche ci-dessous. Examen : souvent quelques jours.
2. **Chrome Web Store, 5 $ une seule fois.** Compte développeur sur https://chrome.google.com/webstore/devconsole, avec la validation en deux étapes du compte Google. Même ZIP, même fiche.

Une fois publiée, l'extension s'installe en un clic, sans le mode développeur. Une école peut alors l'imposer sur ses ordinateurs (règle Windows `ExtensionInstallForcelist`), et l'enfant ne peut plus la retirer.

Après publication, mettre l'adresse de la boutique dans `server/public/extension.html` (bouton « Télécharger »).

## Fiche

**Nom** : GUARDIAN – Contrôle parental (vient du manifeste)

**Résumé (132 caractères au plus)**
- FR : Bloque les sites pour adultes, force la recherche protégée et masque les pages inadaptées. Le parent répond aux demandes à distance.
- EN : Blocks adult websites, enforces safe search and hides unsuitable pages. Parents answer their child's requests from their phone.

**Catégorie** : Famille, ou à défaut Productivité / Outils de sécurité selon la liste proposée.

**Langues** : français (par défaut), anglais.

**Description (FR)**

> GUARDIAN protège les enfants sur l'ordinateur de la maison ou de l'école. Conçu au Cameroun, pour les familles et les écoles.
>
> • Sites pour adultes bloqués, grâce au filtre familial de Cloudflare.
> • Recherche protégée forcée sur Google, Bing et DuckDuckGo, et mode restreint strict sur YouTube.
> • Pages au contenu inadapté masquées, et pages qui contiennent les mots choisis par le parent.
> • Code parent : seul le parent peut changer les réglages, autoriser un site ou mettre la protection en pause.
> • Demandes à distance : l'enfant demande à débloquer un site, le parent accepte ou refuse depuis son téléphone, dans l'espace parent GUARDIAN.
> • Le parent est prévenu si l'extension est retirée.
>
> Le texte des pages est analysé sur l'ordinateur et n'est jamais envoyé. Pas de publicité, pas de revente de données.

**Description (EN)**

> GUARDIAN keeps children safe on the home or school computer. Built in Cameroon, for families and schools.
>
> • Adult websites blocked, using the Cloudflare family filter.
> • Safe search enforced on Google, Bing and DuckDuckGo, and strict restricted mode on YouTube.
> • Pages with unsuitable content hidden, and pages containing words chosen by the parent.
> • Parent code: only the parent can change settings, allow a website or pause the protection.
> • Requests from afar: the child asks to unblock a website, the parent accepts or refuses from their phone, in the GUARDIAN parent space.
> • The parent is told if the extension is removed.
>
> Page text is checked on the computer and never sent. No ads, no data resale.

**Captures (1280 × 800)** : `1-site-bloque.png`, `2-contenu-masque.png`, `3-reglages-parent.png` (dans ce dossier).

**Icône** : `extension/icons/icon-128.png`.

**Site web** : https://guardian.mesdos.workers.dev/extension.html

**Politique de confidentialité** : https://guardian.mesdos.workers.dev/confidentialite.html

## Onglet « Confidentialité » (Chrome Web Store)

**Objectif unique**
> Contrôle parental : empêcher un enfant d'accéder à des contenus pour adultes dans le navigateur, et permettre au parent d'autoriser des sites à distance.

**Justification des autorisations**

| Autorisation | Justification |
|---|---|
| `declarativeNetRequest` | Bloquer les sites pour adultes, forcer la recherche protégée (paramètre ajouté à l'adresse de recherche) et le mode restreint de YouTube (en-tête `YouTube-Restrict`), autoriser les sites acceptés par le parent. |
| `webNavigation` | Connaître le nom d'un site au moment où l'enfant l'ouvre, pour le vérifier auprès du filtre familial et afficher la page « Site bloqué ». |
| `storage` | Garder les réglages sur l'ordinateur : empreinte du code parent, mots à bloquer, sites autorisés, liaison à l'espace parent. |
| `alarms` | Recevoir chaque minute les réponses du parent et ses mots à bloquer. |
| `scripting` | À l'installation, protéger tout de suite les onglets déjà ouverts, sans les recharger. |
| Accès à tous les sites (`<all_urls>`) | Le filtre doit lire le texte de toutes les pages pour masquer celles qui sont inadaptées : un contrôle parental qui ne voit pas certains sites ne protège pas. Le texte est analysé sur l'ordinateur et jamais envoyé. |

**Code à distance** : Non. Tout le code est dans le paquet ; le serveur ne renvoie que des données (réponses du parent, mots à bloquer).

**Données collectées** (cocher seulement ce qui suit)
- **Historique de navigation** : oui, au sens strict. Le *nom* d'un site nouvellement ouvert (sans le reste de l'adresse) est envoyé au filtre familial de Cloudflare pour savoir s'il est pour adultes, comme une requête DNS. GUARDIAN ne le garde pas.
- **Communications de l'utilisateur** : oui, si l'appareil est relié. Les demandes de l'enfant au parent (nom du site, message facultatif de 140 caractères au plus) vont au serveur GUARDIAN et sont effacées après 30 jours.
- Tout le reste : non (pas de données personnelles, de santé, financières, d'authentification, de localisation, ni le contenu des pages).

**Certifications** : cocher les trois (pas de vente à des tiers, pas d'usage sans rapport avec l'objectif unique, pas d'usage pour le crédit).

## Note pour l'examinateur (champ « Notes » / « Instructions de test »)

> No account is needed. On first run, the "Parent settings" page opens: choose any 4-digit parent code (for example 1234). Then open any adult website to see the "Website blocked" page, or a page containing explicit words to see "Content hidden". Linking to a parent space is optional: create one at https://guardian.mesdos.workers.dev, tap "Link a device", and type the 6-digit code in Parent settings > Parent space.

## Avant chaque nouvelle version

1. Monter `version` dans `extension/manifest.json`.
2. `node --test extension/tests/filter.test.mjs extension/tests/pin.test.mjs` puis, serveur local lancé, `node extension/tests/navigateur.mjs` (Chrome et Edge).
3. `node extension/scripts/pack.mjs` et envoyer le ZIP dans les deux boutiques.
