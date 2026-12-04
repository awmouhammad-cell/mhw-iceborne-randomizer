#!/usr/bin/env python3
"""
Télécharge les illustrations utilisées par le randomizer (monstres, armes,
pièces d'armure, talisman, zones) depuis le Monster Hunter Wiki
(https://monsterhunterwiki.org), via l'API MediaWiki officielle du wiki.

Usage :   python3 download_images.py            (Windows : py download_images.py)
Options : --force (retélécharger)

Pourquoi l'API ? La version 1 devinait les adresses des fichiers
(« File:MHWI-Barroth Render.png ») : ces pages n'existent pas (404), d'où
l'absence totale d'images. Ici, chaque fichier est demandé par son nom exact
et le wiki renvoie directement une miniature redimensionnée.

Dépendance facultative : Pillow (pip install pillow) pour convertir en WebP.
Les images sont © Capcom : lis NOTICE.md.
"""
import io, json, re, sys, time, unicodedata, urllib.parse, urllib.request
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass
try:
    from PIL import Image
except Exception:
    Image = None

API = "https://monsterhunterwiki.org/api.php"
UA = "mhwi-randomizer-fan-project/2.0 (non-commercial fan site)"
ROOT = Path(__file__).resolve().parent / "images"


def slug(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


MONSTERS = {  # identifiant anglais -> fichier du wiki
 "Great Jagras": "MHWI-Great_Jagras_Render.png", "Kulu-Ya-Ku": "MHWI-Kulu-Ya-Ku_Render.png",
 "Pukei-Pukei": "MHWI-Pukei-Pukei_Render.png", "Barroth": "MHWI-Barroth_Render_001.webp",
 "Jyuratodus": "MHWI-Jyuratodus_Render_001.webp", "Tobi-Kadachi": "MHWI-Tobi-Kadachi_Render.png",
 "Anjanath": "MHWI-Anjanath_Render.webp", "Rathian": "MHWI-Rathian_Render_001.webp",
 "Tzitzi-Ya-Ku": "MHWI-Tzitzi-Ya-Ku_Render.png", "Paolumu": "MHWI-Paolumu_Render.png",
 "Great Girros": "MHWI-Great_Girros_Render.png", "Radobaan": "MHWI-Radobaan_Render.png",
 "Legiana": "MHWI-Legiana_Render.png", "Odogaron": "MHWI-Odogaron_Render.png",
 "Rathalos": "MHWI-Rathalos_Render.png", "Diablos": "MHWI-Diablos_Render.webp",
 "Kirin": "MHWI-Kirin_Render.png", "Zorah Magdaros": "MHWI-Zorah_Magdaros_Render.png",
 "Pink Rathian": "MHWI-Pink_Rathian_Render.png", "Azure Rathalos": "MHWI-Azure_Rathalos_Render.png",
 "Black Diablos": "MHWI-Black_Diablos_Render.png", "Dodogama": "MHWI-Dodogama_Render.png",
 "Lavasioth": "MHWI-Lavasioth_Render.png", "Uragaan": "MHWI-Uragaan_Render.png",
 "Bazelgeuse": "MHWI-Bazelgeuse_Render_001.webp", "Nergigante": "MHWI-Nergigante_Render.png",
 "Teostra": "MHWI-Teostra_Render.png", "Kushala Daora": "MHWI-Kushala_Daora_Render.png",
 "Vaal Hazak": "MHWI-Vaal_Hazak_Render.png", "Xeno'jiiva": "MHWI-Xeno'jiiva_Render.png",
 "Deviljho": "MHWI-Deviljho_Render.png", "Lunastra": "MHWI-Lunastra_Render.png",
 "Behemoth": "MHWI-Behemoth_Render_001.webp", "Kulve Taroth": "MHWI-Kulve_Taroth_Render.png",
 "Leshen": "MHWI-Leshen_Render.webp", "Ancient Leshen": "MHWI-Ancient_Leshen_Render.webp",
 "Banbaro": "MHWI-Banbaro_Render.png", "Beotodus": "MHWI-Beotodus_Render.png",
 "Barioth": "MHWI-Barioth_Render_001.webp", "Frostfang Barioth": "MHWI-Frostfang_Barioth_Render.png",
 "Nargacuga": "MHWI-Nargacuga_Render.png", "Glavenus": "MHWI-Glavenus_Render.png",
 "Acidic Glavenus": "MHWI-Acidic_Glavenus_Render.png", "Tigrex": "MHWI-Tigrex_Render.webp",
 "Brute Tigrex": "MHWI-Brute_Tigrex_Render.png", "Brachydios": "MHWI-Brachydios_Render.png",
 "Raging Brachydios": "MHWI-Raging_Brachydios_Render.png", "Zinogre": "MHWI-Zinogre_Render_001.webp",
 "Stygian Zinogre": "MHWI-Stygian_Zinogre_Render.png", "Rajang": "MHWI-Rajang_Render.png",
 "Furious Rajang": "MHWI-Furious_Rajang_Render_001.png", "Yian Garuga": "MHWI-Yian_Garuga_Render.png",
 "Scarred Yian Garuga": "MHWI-Scarred_Yian_Garuga_Render.png", "Gold Rathian": "MHWI-Gold_Rathian_Render_001.webp",
 "Silver Rathalos": "MHWI-Silver_Rathalos_Render_001.webp", "Savage Deviljho": "MHWI-Savage_Deviljho_Render.png",
 "Coral Pukei-Pukei": "MHWI-Coral_Pukei-Pukei_Render.png", "Fulgur Anjanath": "MHWI-Fulgur_Anjanath_Render.png",
 "Ebony Odogaron": "MHWI-Ebony_Odogaron_Render.png", "Nightshade Paolumu": "MHWI-Nightshade_Paolumu_Render.png",
 "Viper Tobi-Kadachi": "MHWI-Viper_Tobi-Kadachi_Render.png", "Shrieking Legiana": "MHWI-Shrieking_Legiana_Render.png",
 "Seething Bazelgeuse": "MHWI-Seething_Bazelgeuse_Render_001.webp", "Blackveil Vaal Hazak": "MHWI-Blackveil_Vaal_Hazak_Render.png",
 "Ruiner Nergigante": "MHWI-Ruiner_Nergigante_Render.png", "Velkhana": "MHWI-Velkhana_Render.png",
 "Namielle": "MHWI-Namielle_Render.webp", "Shara Ishvalda": "MHWI-Shara_Ishvalda_Render_001.png",
 "Safi'jiiva": "MHWI-Safi'jiiva_Render.png", "Alatreon": "MHWI-Alatreon_Render_001.png",
 "Fatalis": "MHWI-Fatalis_Render.png",
}
WEAPONS = ["Great Sword", "Long Sword", "Sword and Shield", "Dual Blades", "Hammer", "Hunting Horn", "Lance",
           "Gunlance", "Switch Axe", "Charge Blade", "Insect Glaive", "Bow", "Light Bowgun", "Heavy Bowgun"]
ARMOR = {"head": "MHWI-Helmet_Icon_Base.webp", "chest": "MHWI-Chestplate_Icon_Base.webp",
         "arms": "MHWI-Armguards_Icon_Base.webp", "waist": "MHWI-Waist_Icon_Base.webp",
         "legs": "MHWI-Leggings_Icon_Base.webp"}
ZONES = {  # identifiant anglais -> capture d'écran du wiki
 "Ancient Forest": "MHWI-Ancient_Forest-Area_17_Screenshot_001.webp",
 "Wildspire Waste": "MHWI-Wildspire_Waste-Central_Camp_Screenshot_001.webp",
 "Coral Highlands": "MHWI-Coral_Highlands-Southern_Camp_Screenshot_001.webp",
 "Rotten Vale": "MHWI-Rotten_Vale-Cental_Camp_Screenshot_001.webp",
 "Elder's Recess": "MHWorld-Elder's_Recess_Screenshot_001.webp",
 "Hoarfrost Reach": "MHWI-Hoarfrost_Reach_Screenshot_001.webp",
 "Guiding Lands": "MHWI-Guiding_Lands_Screenshot_001.webp",
 "Arena": "MHWI-Arena-Arena_Grounds_Screenshot_001.webp",
 "Special Arena": "MHWI-Special_Arena-Arena_Grounds_Screenshot_001.webp",
 "Secluded Valley": "MHWI-Secluded_Valley_Screenshot_001.webp",
 "Castle Schrade": "MHWI-Castle_Schrade-Phase_1_Screenshot_001.webp",
 "Caverns of El Dorado": "MHWI-Caverns_of_El_Dorado-Slope_Screenshot_001.webp",
 "Confluence of Fates": "MHWI-Confluence_of_Fates-Camp_Screenshot_001.webp",
 "Origin Isle": "MHWI-Origin_Isle_Screenshot_001.webp",
 "Everstream": "MHWI-Everstream-Dragonator_Ship_Screenshot_001.webp",
 "Seliana Supply Cache": "MHWI-Seliana_Supply_Cache_Screenshot_001.webp",
}


def jobs():
    for n, f in MONSTERS.items():
        yield "monsters", slug(n), f, 560
    for w in WEAPONS:
        yield "weapons", slug(w), f"MHWI-{w.replace(' ', '_')}_Icon_Base.webp", 160
    for k, f in ARMOR.items():
        yield "armor", k, f, 128
    yield "misc", "charm", "MHWI-Charm_Icon_Base.webp", 160
    for n, f in ZONES.items():
        yield "zones", slug(n), f, 900


def info(fname, width):
    q = {"action": "query", "format": "json", "prop": "imageinfo", "iiprop": "url",
         "iiurlwidth": width, "titles": "File:" + fname}
    req = urllib.request.Request(API + "?" + urllib.parse.urlencode(q), headers={"User-Agent": UA})
    data = json.load(urllib.request.urlopen(req, timeout=30))
    page = next(iter(data["query"]["pages"].values()))
    ii = (page.get("imageinfo") or [None])[0]
    if not ii:
        return None
    return ii.get("thumburl") or ii["url"], ii["descriptionurl"]


def fetch(url):
    for i in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            return urllib.request.urlopen(req, timeout=60).read()
        except Exception as e:
            last = e
            time.sleep(1.5 * (i + 1))
    raise RuntimeError(last)


def main():
    force = "--force" in sys.argv
    sources, missing = [], []
    for folder, key, fname, width in jobs():
        out = ROOT / folder / f"{key}.webp"
        out.parent.mkdir(parents=True, exist_ok=True)
        try:
            r = info(fname, width)
            if not r:
                print("INTROUVABLE", fname); missing.append(fname); continue
            url, page = r
            sources.append((f"{folder}/{key}.webp", fname, page))
            if out.exists() and not force:
                continue
            data = fetch(url)
            if Image is not None:
                im = Image.open(io.BytesIO(data)).convert("RGBA")
                im.thumbnail((width, width))
                q = 74 if folder == "zones" else 82
                im.save(out, "WEBP", quality=q, method=6)
            else:
                out.with_suffix(Path(url).suffix.lower()).write_bytes(data)
            print("OK", out.relative_to(ROOT.parent))
            time.sleep(0.3)
        except Exception as e:
            print("ERREUR", fname, e); missing.append(fname)
    lines = ["# Sources des images", "",
             "Toutes les images proviennent du Monster Hunter Wiki (https://monsterhunterwiki.org),",
             "récupérées par `download_images.py`. Elles sont © Capcom Co., Ltd. Voir `../NOTICE.md`.",
             "Les icônes d'éléments et les ornements sont des SVG originaux dessinés pour ce projet (dans `index.html`).", "",
             "| Fichier | Original sur le wiki | Page source |", "|---|---|---|"]
    lines += [f"| {a} | {b} | {c} |" for a, b, c in sources]
    (ROOT / "SOURCES.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"\n{len(sources)} images référencées, {len(missing)} manquantes.")
    sys.exit(1 if missing else 0)


if __name__ == "__main__":
    main()
