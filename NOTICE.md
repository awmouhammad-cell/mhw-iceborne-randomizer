# Avis sur les droits

Projet de fan, non officiel et non commercial. Monster Hunter et tous les noms, monstres et visuels associés sont des marques et œuvres protégées de **Capcom Co., Ltd.** Ce projet n'est ni affilié à Capcom ni approuvé par elle.

## Images des monstres
- Le dépôt ne contient **aucune image** à l'origine : elles sont récupérées par `download_images.py` depuis le Monster Hunter Wiki (https://monsterhunterwiki.org). Chaque image téléchargée est listée dans `images/SOURCES.md`.
- Les rendus appartiennent à Capcom. Le wiki n'en détient pas les droits.
- La politique de Capcom (https://www.capcom.com/video-policy, mise à jour le 15 mars 2021) interdit l'usage commercial et de séparer des éléments du jeu (images, musiques…) pour les redistribuer tels quels. Aucune autorisation générale de réutilisation n'a pu être vérifiée pour ces rendus.
- Publier ces images dans un dépôt public relève donc de ta responsabilité et comporte un risque de demande de retrait (DMCA). Option plus prudente : ne pas versionner les images (décommente `images/*.webp` dans `.gitignore`) et laisser chacun lancer `download_images.py` en local. Le site affiche alors des emblèmes de remplacement.

## Code
Le code est sous licence MIT (voir `LICENSE`). Cette licence ne couvre pas les images ni les marques Capcom.
