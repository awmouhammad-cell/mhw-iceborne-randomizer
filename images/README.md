# Images

| Dossier | Contenu | Nom des fichiers |
|---|---|---|
| `monsters/` | 71 rendus de monstres | identifiant anglais en minuscules avec des tirets : `barroth.webp`, `safi-jiiva.webp` |
| `weapons/` | 14 icônes de types d'armes | `hammer.webp`, `charge-blade.webp`… |
| `armor/` | 5 icônes de pièces | `head`, `chest`, `arms`, `waist`, `legs` |
| `misc/` | icône de talisman | `charm.webp` |
| `zones/` | captures des zones | `ancient-forest.webp`, `elder-s-recess.webp`… |

Ces fichiers sont générés par `download_images.py` à la racine du dépôt. Sources : `SOURCES.md`. Droits : `../NOTICE.md`.

**Pourquoi les images ne s'affichaient pas dans la v1** : aucune image n'avait été commitée (le dossier ne contenait que ce README et SOURCES.md). En plus, le script de la v1 devinait des noms de fichiers qui n'existent pas sur le wiki (`MHWI-Barroth Render.png` renvoie une erreur 404), ce qui l'empêchait de télécharger quoi que ce soit. La v2 utilise l'API du wiki et les noms exacts des fichiers.
