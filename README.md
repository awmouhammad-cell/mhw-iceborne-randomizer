# Randomizer Monster Hunter World : Iceborne

Site statique (GitHub Pages) : https://awmouhammad-cell.github.io/mhw-iceborne-randomizer/

## Fonctions
- **Défi de chasse** : un des 71 grands monstres (chance d'être aguerri ou super-aguerri), arme, élément, armure (set complet ou mix & match, rang Alpha/Beta/Gamma), talisman, malus de difficulté. Chaque tirage est relançable.
- **Bingo versus en direct** : salle avec code, même carte, progression de l'adversaire en temps réel (WebRTC via PeerJS). Code de progression manuel en secours.

## Images des monstres
Aucun serveur n'est nécessaire une fois publié. Pour préparer les images (Windows 11, Python 3) :
```
py download_images.py
```
Option : `py -m pip install pillow` avant, pour obtenir des WebP légers. Le script saute les images déjà présentes, réessaie en cas d'échec, vérifie que ce sont de vraies images et liste les manquantes. Une image absente est remplacée par un emblème. **Lis `NOTICE.md` avant de publier les images.**

## Publier
Avec GitHub CLI : `./publish.sh mhw-iceborne-randomizer`. Ou dépose les fichiers sur GitHub, puis Settings → Pages → branche `main`, dossier `/ (root)`.
