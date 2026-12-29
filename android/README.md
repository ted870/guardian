# GUARDIAN — Appli Android

Responsable : NOUPET Deric. Projet Kotlin, sans bibliothèque externe. Il vise Android 8 et plus ; la couche 3 exigera Android 11.

## Où en est-on

| Brique | État |
|---|---|
| Couche 1 (DNS) | Faite, testée sur Samsung A16 (ancienne version 0.2.0) |
| Code parent, mode Parent, VPN toujours activé, alerte de coupure | Faits, testés (ancienne version 0.2.0) |
| Couche 2 (texte à l'écran) et protection contre la désinstallation | Écrite (ancienne version 0.3.0), à tester |

Le code est dans `app/src/main/java/cm/guardian/app/` :

| Fichier | Rôle |
|---|---|
| `vpn/GuardianVpnService.kt` | VPN local qui ne transporte que le DNS. Les autres connexions ne passent pas par lui. |
| `dns/FilterPolicy.kt` | Les règles : YouTube restreint, SafeSearch Google, Bing et DuckDuckGo, blocage des DNS chiffrés qui contourneraient le filtre. |
| `dns/Dns.kt`, `net/Ipv4.kt` | Lecture et fabrication des paquets et des messages DNS. |
| `parent/` | Code parent (empreinte PBKDF2), mode Parent de 5 minutes, journal des coupures. |
| `a11y/GuardianAccessibilityService.kt` | Couche 2 : lit le texte de l'écran, masque les contenus explicites, protège les réglages qui concernent GUARDIAN. |
| `text/TextFilter.kt`, `text/Lexicon.kt` | Classifieur de départ : lexique pondéré FR/EN, partie camerounaise à valider. |
| `MainActivity.kt` | Écran : activer ou désactiver, compteurs, vérification, mode Parent. |

Les sites pour adultes et les logiciels malveillants sont bloqués par le serveur amont **Cloudflare for Families** (`1.1.1.3`, `1.0.0.3`).

## Compiler sans rien installer

Chaque push qui touche `android/` lance la compilation sur GitHub (onglet **Actions**, flux « Android ») :

1. Les tests automatiques passent en premier.
2. Le fichier **`guardian-apk`** est ensuite disponible en bas de la page de l'exécution. C'est un zip qui contient `app-debug.apk`.
3. Sur le téléphone, ouvrir ce zip, installer l'APK et accepter « installer des applis inconnues » pour le navigateur ou le gestionnaire de fichiers.

Avec Android Studio ou les outils en ligne de commande, `gradle testDebugUnitTest assembleDebug` dans ce dossier fait la même chose.

## Tester la couche 1

1. Ouvrir GUARDIAN → **Activer la protection** → accepter la demande de VPN. Une clé apparaît dans la barre d'état.
2. **YouTube (appli)** : les commentaires sont masqués et une recherche sensible ne donne rien. Le mode restreint est alors actif. Il faut parfois fermer YouTube complètement et le rouvrir.
3. **Google (navigateur)** : une recherche d'images sensibles ne doit rien montrer d'explicite.
4. **Site pour adultes** : la page ne doit pas s'ouvrir.
5. Les compteurs de l'écran GUARDIAN augmentent.
6. **Désactiver la protection** : tout redevient normal.

Limites connues :

- Le **DNS privé** d'Android réglé sur un nom de serveur contourne le filtre. L'écran affiche alors une alerte.
- L'enfant peut encore couper le VPN. Le verrouillage (VPN toujours activé, mode Parent avec PIN) vient avec l'approbation parent.

## Périmètre du 19 avril 2027

1. **Couche 1 — DNS.** Un VPN local (`VpnService`) qui ne fait passer que les requêtes DNS :
   - blocage par catégories (adultes, jeux d'argent…) ;
   - YouTube restreint forcé : `www.youtube.com`, `m.youtube.com` et `youtubei.googleapis.com` redirigés vers `restrict.youtube.com`, à tester dans l'appli YouTube ;
   - SafeSearch forcé : Google vers `forcesafesearch.google.com`, Bing vers `strict.bing.com` ;
   - TikTok n'a pas d'équivalent DNS. L'appli guide le parent dans le réglage Family Pairing.
2. **Couche 2 — texte à l'écran.** Un `AccessibilityService` lit le texte affiché. Un classifieur embarqué (dossier [`ml/`](../ml/)) décide s'il faut masquer ou bloquer l'écran.
3. **Écran de blocage.** On bloque un écran précis (par exemple Shorts ou Live), pas toute l'appli.
4. **Parent ou enfant :**
   - l'enfant fait une demande (plus de temps, une appli, un site) ;
   - le parent approuve sur son propre téléphone avec `BiometricPrompt` ; la notification passe par FCM ;
   - un PIN parent de secours ouvre un mode Parent qui se referme seul.

## Plus tard (bêta du 1er mai)

- **Couche 3 — images.** Captures d'écran par `AccessibilityService.takeScreenshot` (Android 11 et plus) et modèle nudité LiteRT.
- **Détection d'âge.** Les gestes sont analysés uniquement sur les écrans de GUARDIAN (réglages, désinstallation, saisie du PIN). Le résultat sert seulement d'alerte, jamais de décision.

## Google Play

- Déclaration **Accessibilité** : avertissement visible dans l'appli, consentement actif de l'utilisateur, vidéo de démonstration.
- Déclaration **VpnService** : le contrôle parental fait partie des usages autorisés ; il faut une mention dans la fiche Play.
- Plan B : si la validation tarde, la bêta se fait par APK installé directement, avec l'accord des parents.
- Aucun prix ni lien de paiement dans l'appli. L'abonnement se prend sur le tableau de bord web.

## Mesures à faire sur 3 téléphones bas de gamme

- Délai entre l'affichage d'un contenu et son blocage.
- Batterie consommée sur une journée.
- Faux blocages.
