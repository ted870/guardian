# GUARDIAN — approbation à distance et espace parent

Responsable : **ONGUENE Tedy**.

Avec ce serveur, l'enfant demande depuis son téléphone et le parent répond depuis le sien, **sans taper de code sur le téléphone de l'enfant**. Il héberge aussi l'espace parent web.

- **Côté enfant**, dans l'appli Android : « Demander à mon parent » permet de demander l'ouverture des réglages (mode Parent) ou le déblocage d'un site.
- **Côté parent**, dans l'espace parent web : il accepte ou refuse et choisit une durée (5 à 30 min pour le mode Parent ; 1 heure, 1 jour ou toujours pour un site). Il peut exiger son **empreinte** pour chaque accord.
- **L'accord s'applique sur le téléphone en quelques secondes.** Le mode Parent s'ouvre, ou le site est résolu sans filtrage familial pendant la durée choisie.
- **Mots à bloquer.** Le parent ajoute ses propres mots (100 au plus), depuis l'espace parent ou dans l'appli en mode Parent. Tout écran qui contient l'un d'eux est masqué sur le téléphone de l'enfant. Le téléphone reçoit la liste à chaque synchronisation.

- **Ordinateurs.** L'extension Chrome et Edge (`extension/`) se relie avec le même code et utilise les mêmes adresses. L'espace parent la reconnaît à sa version (« navigateur x.y.z »). Si elle est retirée, le navigateur ouvre `/api/device/removed?h=<empreinte du jeton>`, qui lève l'alerte « extension retirée » puis renvoie vers `/retrait.html`.
- **Pages publiques.** `/extension.html` (télécharger et installer l'extension ; le ZIP est refait avant `npm run dev` et `npm run deploy`) et `/confidentialite.html` (politique de confidentialité demandée par les boutiques).

## Ce que le serveur reçoit, et ce qu'il ne reçoit jamais

| Reçu | Jamais reçu |
|---|---|
| Les demandes de l'enfant (type, nom du site, motif facultatif) | Le contenu affiché à l'écran, les messages, l'historique de navigation |
| L'état de la protection : filtrage actif, lecture de l'écran active, coupure | Le nom de famille, l'adresse, l'e-mail du parent |
| Le nom donné au téléphone (par exemple « Téléphone de Kemi ») | Le code parent |
| Les mots à bloquer écrits par le parent dans l'espace parent | Les mots ajoutés dans l'appli : ils restent sur le téléphone |

Le parent n'a ni compte ni mot de passe. Un jeton secret reste dans son navigateur, et le serveur n'en garde que l'empreinte SHA-256. L'historique est effacé au bout de 30 jours.

## Sécurité

- **Liaison du téléphone.** Le code à 6 chiffres sert une seule fois et expire après 10 minutes. Au-delà de 10 essais faux par heure, la connexion est bloquée.
- **Délais des demandes.**
  - Une demande sans réponse expire après 15 minutes.
  - Un accord « mode Parent » doit être utilisé dans les 10 minutes et ne s'applique qu'une fois.
- **Empreinte (passkey WebAuthn, ES256 ou RS256).** Le serveur vérifie la signature de l'empreinte. Ainsi, même avec le téléphone du parent en main, un enfant ne peut ni accepter à sa place ni désactiver l'empreinte.
- **Site débloqué.** Il ne contourne jamais les règles fixes de la couche 1 : le DNS chiffré reste bloqué, et le mode restreint de YouTube et la recherche protégée restent forcés.

## Lancer en local

Il faut Node.js. La première fois, lancez `npm install` dans `server/`.

```bash
cd server
npm run db:local     # crée la base locale
npm run dev          # http://127.0.0.1:8787
npm run smoke        # 52 vérifications de bout en bout (dans un autre terminal)
```

## Déployer sur Cloudflare

La première fois seulement :

```bash
cd server
npx wrangler d1 create guardian     # copiez le database_id affiché dans wrangler.jsonc
npm run db:remote                   # crée les tables
```

Ensuite, à chaque mise à jour :

```bash
npm run deploy
```

L'adresse est `https://guardian.<sous-domaine>.workers.dev`. L'appli Android appelle `RemoteApi.BASE_URL`. Si l'adresse change, mettez cette constante à jour dans `android/app/src/main/java/cm/guardian/app/remote/RemoteApi.kt`.

## Scénario de démonstration (2 minutes)

1. Sur le téléphone du parent, ouvrez l'espace parent, puis touchez **Créer mon espace parent**.
2. Toujours sur le téléphone du parent, touchez **Relier un téléphone**. Un code à 6 chiffres s'affiche.
3. Sur le téléphone de l'enfant, ouvrez GUARDIAN, puis **Mode Parent** → **Relier au téléphone du parent**. Tapez le code. L'espace parent affiche « Téléphone relié ».
4. Fermez le mode Parent sur le téléphone de l'enfant. Touchez **Ouvrir les réglages (mode Parent)** et donnez un motif.
5. La demande apparaît en quelques secondes sur le téléphone du parent. Choisissez **15 min**, puis **Accepter** (avec l'empreinte si elle est activée).
6. Le mode Parent s'ouvre sur le téléphone de l'enfant : « Ton parent a accepté ». Aucun code n'a été tapé.
7. Refaites la même chose avec **Débloquer un site**, puis montrez un **refus**.

## Limites actuelles, prévues pour la suite

- **Pas encore de notifications push.** L'espace parent se met à jour toutes les 4 secondes tant qu'il est ouvert. Prochaine étape : Web Push ou Firebase Cloud Messaging.
- **Une demande sert à une seule fois.** Une demande faite pour arrêter la protection ouvre le mode Parent : l'enfant ou le parent touche ensuite le bouton voulu.
- **Le téléphone donne des nouvelles toutes les 5 minutes en arrière-plan,** et toutes les 3 secondes quand l'appli est ouverte et qu'une demande attend une réponse.
