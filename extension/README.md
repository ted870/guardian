# GUARDIAN pour navigateur (Chrome, Edge)

Extension de contrôle parental pour les ordinateurs de la famille ou de l'école, avec les mêmes protections que l'appli Android et le même espace parent.

| | Appli Android | Extension navigateur |
|---|---|---|
| Sites pour adultes bloqués | VPN local, DNS Cloudflare for Families | Liste intégrée (blocage immédiat) et, pour chaque nouveau site, la réponse de Cloudflare for Families |
| Recherche protégée | Google, Bing, DuckDuckGo forcés | Pareil (paramètre ajouté à l'adresse) |
| YouTube mode restreint strict | Oui | Oui (en-tête `YouTube-Restrict: Strict`, documenté par Google) |
| Texte inadapté masqué | Écran masqué, toutes les applis | Page masquée, même lexique (`filter.js`, copie de `Lexicon.kt`/`TextFilter.kt`) |
| Mots à bloquer du parent | Oui | Oui (sur l'ordinateur et depuis l'espace parent) |
| Code parent, mode Parent, pause | Oui | Oui. Le mode Parent ne sert qu'aux réglages : il se ferme avec eux (5 min au plus) et ne lève ni le masquage ni le blocage. Autoriser un site sur place demande toujours le code. Mauvais codes : blocage de 1 min, puis 2, 4… jusqu'à 1 h. La pause est gardée après un redémarrage. |
| Demandes au parent, accords à distance | Oui | Oui : même serveur, même code de liaison à 6 chiffres |

Le texte des pages est analysé sur l'ordinateur, jamais envoyé. Seul le nom d'un nouveau site part vers le filtre familial de Cloudflare, comme une requête DNS.

## Installer

**Pour les familles** : la page https://guardian.mesdos.workers.dev/extension.html donne le ZIP et les étapes, en français et en anglais. Une fois l'extension publiée sur les boutiques (voir [store/fiche.md](store/fiche.md)), l'installation se fera en un clic.

**Pour essayer depuis le dépôt** :

1. Ouvrir `chrome://extensions` (ou `edge://extensions`).
2. Activer le **Mode développeur** (en haut à droite, ou à gauche dans Edge).
3. **Charger l'extension non empaquetée** et choisir le dossier `extension/` du dépôt.
4. La page « Réglages parent » s'ouvre : choisir le code parent.
5. Dans la page de l'extension, cocher **Autoriser en navigation privée** (InPrivate dans Edge). Sinon, l'enfant contourne la protection en ouvrant une fenêtre privée. Les réglages le signalent.
6. Facultatif : dans l'espace parent (https://guardian.mesdos.workers.dev), « Relier un appareil », puis taper le code dans les réglages de l'extension.

## Limites (à dire honnêtement aux parents et aux écoles)

- **L'extension ne protège que le navigateur où elle est installée.** Un autre navigateur sur le même ordinateur n'est pas filtré.
- **Un enfant qui connaît `chrome://extensions` peut la désactiver ou la retirer.** Aucune extension ne peut l'empêcher seule. Les vraies parades sont les règles d'administration de Windows (installation forcée, navigation privée interdite). L'installation forcée exige que l'extension soit publiée sur le Chrome Web Store (frais unique de 5 $) ou sur Edge Add-ons (gratuit) : c'est l'étape suivante.
- **Si l'extension est retirée**, le navigateur ouvre une adresse du serveur qui prévient le parent (alerte dans l'espace parent), puis affiche « GUARDIAN a été retiré ». **Si elle est seulement désactivée**, aucune alerte n'est possible : le parent le voit parce que l'ordinateur ne se manifeste plus (« vu il y a… »).
- Si le filtre familial ne répond pas (pas de réseau), un site inconnu passe. La liste intégrée et le filtre de texte continuent de fonctionner.
- Chrome sur téléphone n'accepte pas les extensions : sur Android, c'est l'appli qui protège.

## Tests

```bash
# Filtre de texte : mêmes cas que l'appli Android, et même lexique (vérifié)
node --test extension/tests/filter.test.mjs extension/tests/pin.test.mjs

# Bout en bout dans un vrai Chrome sans fenêtre, contre le serveur local
cd server && npm run dev            # dans un premier terminal
node extension/tests/navigateur.mjs # dans un second ; Edge : passer le chemin de msedge.exe
```

Le test de bout en bout charge l'extension dans un profil vide. Il vérifie 36 points : règles, code parent, liaison, mots du parent, masquage, sites bloqués (les deux chemins), recherche protégée Google et Bing, YouTube, demande et accord, code parent exigé pour autoriser un site même en mode Parent, fermeture du mode Parent avec les réglages, pause, déliaison, et retrait de l'extension avec l'alerte au parent. Il n'utilise que quelques Ko de données.

## Fabriquer le ZIP

```bash
node extension/scripts/pack.mjs   # extension/dist/guardian-extension-<version>.zip
```

Le serveur le refait tout seul avant `npm run dev` et `npm run deploy` (page de téléchargement). L'action GitHub « Extension » lance les tests et le fabrique aussi à chaque changement.

## Fichiers

- `manifest.json` : Manifest V3, Chrome et Edge 120 ou plus récents.
- `background.js` : règles du navigateur, filtre familial, échanges avec le serveur (toutes les minutes, toutes les 3 s pendant une demande).
- `content.js` : lecture du texte de la page et écran « Contenu masqué ».
- `filter.js` : lexique et filtre, copie fidèle de l'appli. **Si le lexique change dans l'appli, le changer ici aussi** (le test le vérifie).
- `common.js` : état partagé, code parent (PBKDF2, 60 000 tours, comme sur Android), mots, sites autorisés.
- `popup.*`, `options.*`, `blocked.*` : fenêtre de l'icône, réglages parent, page « Site bloqué ».
- `i18n.js`, `_locales/` : français et anglais.
- `scripts/pack.mjs` : fabrique le ZIP (sans dépendance).
- `store/` : fiche et captures pour Edge Add-ons et le Chrome Web Store.
