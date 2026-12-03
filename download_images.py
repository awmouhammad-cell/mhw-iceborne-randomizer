#!/usr/bin/env python3
"""
Prépare les images des 71 grands monstres de Monster Hunter World: Iceborne.

Usage (Windows 11) :   py download_images.py
Options :              --force (retélécharger)   --only "Rathalos"   --no-convert

Source : Monster Hunter Wiki (https://monsterhunterwiki.org), catégories de rendus
« MHWI Monster Renders » / « MHWorld Monster Renders ». Aucune URL d'image n'est
écrite en dur : pour chaque monstre, le script ouvre la page du fichier
(File:MHWI-<Nom> Render...) et lit le lien « Original file » qu'elle contient.

Sans dépendance obligatoire. Si Pillow est installé (py -m pip install pillow),
les images sont redimensionnées (900 px max) et converties en WebP transparent.
Les images appartiennent à Capcom : lis NOTICE.md avant de les publier.
"""
import json, re, sys, time, unicodedata, urllib.error, urllib.parse, urllib.request
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

BASE = "https://monsterhunterwiki.org"
UA = "mhw-iceborne-randomizer/1.0 (projet de fan ; preparation d'images)"
ROOT = Path(__file__).resolve().parent
OUT = ROOT / "images"
STATE = OUT / "_sources.json"
PAUSE = 0.4
RETRIES = 3

MONSTERS = [
 "Great Jagras",
 "Kulu-Ya-Ku",
 "Pukei-Pukei",
 "Barroth",
 "Jyuratodus",
 "Tobi-Kadachi",
 "Anjanath",
 "Rathian",
 "Tzitzi-Ya-Ku",
 "Paolumu",
 "Great Girros",
 "Radobaan",
 "Legiana",
 "Odogaron",
 "Rathalos",
 "Diablos",
 "Kirin",
 "Zorah Magdaros",
 "Pink Rathian",
 "Azure Rathalos",
 "Black Diablos",
 "Dodogama",
 "Lavasioth",
 "Uragaan",
 "Bazelgeuse",
 "Nergigante",
 "Teostra",
 "Kushala Daora",
 "Vaal Hazak",
 "Xeno'jiiva",
 "Deviljho",
 "Lunastra",
 "Behemoth",
 "Kulve Taroth",
 "Leshen",
 "Ancient Leshen",
 "Banbaro",
 "Beotodus",
 "Barioth",
 "Frostfang Barioth",
 "Nargacuga",
 "Glavenus",
 "Acidic Glavenus",
 "Tigrex",
 "Brute Tigrex",
 "Brachydios",
 "Raging Brachydios",
 "Zinogre",
 "Stygian Zinogre",
 "Rajang",
 "Furious Rajang",
 "Yian Garuga",
 "Scarred Yian Garuga",
 "Gold Rathian",
 "Silver Rathalos",
 "Savage Deviljho",
 "Coral Pukei-Pukei",
 "Fulgur Anjanath",
 "Ebony Odogaron",
 "Nightshade Paolumu",
 "Viper Tobi-Kadachi",
 "Shrieking Legiana",
 "Seething Bazelgeuse",
 "Blackveil Vaal Hazak",
 "Ruiner Nergigante",
 "Velkhana",
 "Namielle",
 "Shara Ishvalda",
 "Safi'jiiva",
 "Alatreon",
 "Fatalis"
]

try:
    from PIL import Image
except Exception:
    Image = None


def slug(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def get(url, binary=False):
    """Télécharge avec nouvelles tentatives. Renvoie None sur 404."""
    last = None
    for i in range(RETRIES):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=30) as r:
                data = r.read()
            return data if binary else data.decode("utf-8", "replace")
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return None
            last = e
        except Exception as e:
            last = e
        time.sleep(1.5 * (i + 1))
    raise RuntimeError(f"échec réseau : {last}")


def is_image(b):
    if len(b) < 1500:
        return None
    if b[:8] == b"\x89PNG\r\n\x1a\n":
        return "png"
    if b[:4] == b"RIFF" and b[8:12] == b"WEBP":
        return "webp"
    if b[:3] == b"\xff\xd8\xff":
        return "jpg"
    return None


def candidates(name):
    for prefix in ("MHWI", "MHW"):
        for suffix in (" Render", " Render 001", " Render 002"):
            for ext in (".png", ".webp"):
                yield f"{prefix}-{name}{suffix}{ext}"


def find_original(name):
    """Renvoie (nom_de_fichier, page, url_originale) ou None."""
    for fn in candidates(name):
        page = f"{BASE}/wiki/File:" + urllib.parse.quote(fn.replace(" ", "_"), safe="'()!,-._~")
        html = get(page)
        time.sleep(PAUSE)
        if not html:
            continue
        m = re.search(r'href="(/images/(?!thumb)[0-9a-f]/[0-9a-f]{2}/[^"?#]+)"', html)
        if m:
            return fn, page, BASE + m.group(1)
    return None


def existing(k):
    return any((OUT / f"{k}.{e}").exists() for e in ("webp", "png", "jpg"))


def save(k, data, kind, no_convert):
    if Image is not None and not no_convert:
        import io
        im = Image.open(io.BytesIO(data)).convert("RGBA")
        im.thumbnail((900, 900))
        im.save(OUT / f"{k}.webp", "WEBP", quality=85, method=6)
        return f"{k}.webp"
    (OUT / f"{k}.{kind}").write_bytes(data)
    return f"{k}.{kind}"


def write_sources(state):
    lines = ["# Sources des images", "",
             "Rendus des monstres issus du Monster Hunter Wiki (https://monsterhunterwiki.org).",
             "Les images sont © Capcom. Voir NOTICE.md.", "",
             "| Monstre | Fichier | Page source |", "|---|---|---|"]
    for n in MONSTERS:
        s = state.get(n)
        if s:
            lines.append(f"| {n} | {s['file']} | {s['page']} |")
    (OUT / "SOURCES.md").write_text("\n".join(lines) + "\n", encoding="utf-8")


def main():
    args = sys.argv[1:]
    force = "--force" in args
    no_convert = "--no-convert" in args
    only = args[args.index("--only") + 1] if "--only" in args else None
    names = [n for n in MONSTERS if not only or n.lower() == only.lower()]
    OUT.mkdir(exist_ok=True)
    state = json.loads(STATE.read_text("utf-8")) if STATE.exists() else {}
    if Image is None and not no_convert:
        print("Info : Pillow absent, images gardées au format d'origine (installe-le avec : py -m pip install pillow)")
    missing, ok, skipped = [], 0, 0
    for i, n in enumerate(names, 1):
        k = slug(n)
        tag = f"[{i:2}/{len(names)}] {n:<22}"
        if existing(k) and not force:
            print(tag, "déjà présent"); skipped += 1; continue
        try:
            found = find_original(n)
            if not found:
                print(tag, "INTROUVABLE"); missing.append(n); continue
            fn, page, url = found
            data = get(url, binary=True)
            kind = is_image(data) if data else None
            if not kind:
                print(tag, "fichier invalide"); missing.append(n); continue
            out = save(k, data, kind, no_convert)
            state[n] = {"file": out, "page": page, "original": url}
            ok += 1
            print(tag, f"OK  <- {fn}")
        except Exception as e:
            print(tag, "ERREUR :", e); missing.append(n)
    STATE.write_text(json.dumps(state, ensure_ascii=False, indent=1), "utf-8")
    write_sources(state)
    print(f"\nTerminé : {ok} téléchargées, {skipped} déjà présentes, {len(missing)} manquantes.")
    if missing:
        print("Images manquantes (un emblème de remplacement s'affichera) :")
        for n in missing:
            print("  -", n)
        print("Relance le script, ou ajoute à la main images/" + "<nom>.webp (ex. images/fatalis.webp).")
        sys.exit(1)


if __name__ == "__main__":
    main()
