# GUARDIAN — Appli Android

Responsable : NOUPET Deric. Le projet Kotlin (Gradle) sera créé dans ce dossier.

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
