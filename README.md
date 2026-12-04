# Randomizer Monster Hunter World : Iceborne (v2)

Site statique hébergé sur GitHub Pages : https://awmouhammad-cell.github.io/mhw-iceborne-randomizer/

Projet de fan, non officiel et non commercial. Entièrement en français, avec les noms officiels du jeu (vérifiés sur la base de données Kiranico).

## Défi de chasse
- **Tirage** : un des 71 grands monstres (version alpha ou alpha suprême possible), une zone où il peut être chassé, un type d'arme, un élément ou une affliction, une armure (série complète ou mixte, rang inférieur, supérieur ou maître), un talisman, des malus et une estimation de difficulté.
- **Arme** : seul le type est imposé (par exemple un marteau). Tu choisis librement ton arme de ce type, tant qu'elle respecte l'élément ou l'affliction tiré.
- **Malus** : uniquement des règles que le joueur respecte lui-même, sans modifier le jeu (aucun soin, aucun piège, aucune cape, aucun amplificateur, pas de retour au camp, aucune bombe…). Ceux qui n'ont pas de sens pour la chasse tirée sont écartés : pas de « aucun piège » contre un monstre impossible à piéger, pas de « sans talisman » si un talisman est imposé.
- **Préréglages** : enregistre plusieurs configurations sous un nom, puis charge-les, mets-les à jour, renomme-les ou supprime-les. Ils sont stockés dans le navigateur (localStorage) et restent après sa fermeture.
- **Graine** (options avancées) : la même graine avec les mêmes réglages donne exactement le même tirage.
- Chaque élément de la fiche peut être relancé séparément, et le résumé se copie en un clic.

## Bingo versus
- Grille 4 × 4 de 16 monstres différents, sans case libre. Chaque case correspond à l'épreuve « Vaincre <monstre> ».
- **Salles en ligne** : le joueur A clique sur « Créer une salle » et transmet le code à 5 caractères. Le joueur B clique sur « Rejoindre une salle » et saisit ce code. Les deux joueurs ont la même grille, chacun avec sa propre progression, et voient celle de l'autre en direct. Le premier à compléter une ligne, une colonne ou une diagonale gagne. La salle affiche les joueurs présents et leur statut de connexion, et propose « Recommencer une partie » et « Quitter la salle ». Elle accueille jusqu'à 4 joueurs.
- **Technique** : connexion directe entre navigateurs (WebRTC) avec [PeerJS](https://peerjs.com) (licence MIT, fichier `js/vendor/peerjs.min.js`). Le serveur public gratuit de PeerJS sert seulement à mettre les navigateurs en relation, et ses relais TURN prennent le relais si une connexion directe est impossible. Il n'y a ni compte à créer ni serveur à installer. Ce service gratuit n'offre aucune garantie de disponibilité.

## Images
Les images sont dans `images/` (monstres, icônes d'armes et de pièces d'armure, talisman, zones). Elles proviennent du Monster Hunter Wiki et appartiennent à Capcom : voir `NOTICE.md` et `images/SOURCES.md`. Les icônes d'éléments et d'afflictions sont des SVG originaux.

Pour les télécharger à nouveau : `python3 download_images.py` (sous Windows : `py download_images.py`), avec Pillow installé (`pip install pillow`).

## Structure
```
index.html          page unique
css/style.css       styles
js/data.js          données (monstres, zones, armes, malus…)
js/app.js           réglages, préréglages, tirage et fiche de chasse
js/bingo.js         bingo et salles multijoueur
js/vendor/          PeerJS 1.5.4
images/             illustrations
```

## Publication
Chaque push sur la branche `main` redéploie le site automatiquement avec GitHub Pages (Settings → Pages → branche `main`, dossier `/ (root)`).
