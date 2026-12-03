# GUARDIAN — Modèles d'IA

Pilotage et données : ONGUENE Tedy. Filtrage du texte et des images : KANA Jason. IA comportementale : NGUETCHOU Ivana. Tous les modèles tournent **sur le téléphone**. Aucune image ni aucun texte vu par l'enfant n'est envoyé au serveur.

## Les trois modèles

| Modèle | Point de départ | Cible sur le téléphone | Échéance |
|---|---|---|---|
| Texte FR/EN (couche 2) | Lexique + TF-IDF, avec lexique camerounais ; Detoxify multilingual (XLM-R, Apache 2.0) comme « professeur » | Petit modèle LiteRT ou règles + TF-IDF | 19 avril 2027 |
| Nudité (couche 3) | Falconsai `nsfw_image_detection` (ViT 85,8 M, Apache 2.0) ; GantMan `nsfw_model` (MobileNetV2, licence à vérifier) | Modèle de type MobileNet distillé, LiteRT | 1er mai 2027 |
| **IA comportementale** : âge par les gestes (NGUETCHOU Ivana) | Gestes de 30 parents et 30 enfants sur l'écran du code de GUARDIAN, avec consentement écrit (collecte : ONGUENE Tedy) | Petit classifieur embarqué : vérification supplémentaire et alerte au parent | Collecte pendant la bêta, modèle en juin 2027 |

## Critère de mise en service

L'IA comportementale n'est annoncée comme « opérationnelle » que si elle repère plus de 90 % des enfants, avec moins de 5 % de fausses alertes chez les parents.

## Organisation prévue

```
ml/
  text/      scripts du classifieur de texte et lexique
  nsfw/      distillation et conversion LiteRT
  age/       analyse des gestes
  models/    modèles produits (non versionnés, sauf ce README)
  data/raw/  données brutes (non versionnées)
```

Les jeux de données restent hors du dépôt. On ne versionne que les scripts, les descriptions des données et les métriques.

**Abandonné :** le notebook de frappe clavier. Android ne permet pas de lire les touches dans les autres applis, et ses taux d'erreur allaient de 15 à 45 %.
