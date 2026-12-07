"""
Tuiles des Légendes taillées au format exact de chaque tuile du site (maquettes Nuit).

Une bannière de 700x300 posée dans une tuile verticale était agrandie 2,6 fois et
rognée sur les côtés : image floue, Légendes tronquées. Ici chaque format part de la
carte officielle (744x1039, la meilleure qualité publiée par Riot), cadrée sur le
visage relevé dans `data/legendes-visages.json` (le cadrage des icônes du site),
avec la règle des maquettes validées le 6 décembre 2026 (`cadrer` de nuit-base.js).

    python -X utf8 scripts/gen-images-legendes.py [dossier-cache]

Écrit `public/img/legendes/<icône>-<format>.webp`. Sort en 1 si une source manque.
"""
import json
import os
import sys
import urllib.request
from io import BytesIO

from PIL import Image

# Rapport largeur/hauteur et taille de sortie de chaque format de tuile.
FORMATS = {
    "portrait": (3 / 4, (480, 640)),  # /legendes rangs A à D, Top 8 d'un tournoi
    "carre": (1, (480, 480)),         # lignes de /tournois
    "paysage": (3 / 2, (600, 400)),   # tuiles de /decks, rang S de /legendes
}

# Bornes de l'illustration sur la carte, en fractions de la LARGEUR (nuit-base.js) :
# au-delà, le cadre doré et le bandeau du nom. Y1 vaut 0,885 et pas 0,86 : le bandeau
# commence à 0,90, et à 0,86 le visage de Vex, bas sur sa carte, était coupé.
X0, X1, Y0, Y1 = 0.07, 0.93, 0.075, 0.885
# Les icônes de domaine occupent le coin haut gauche : la fenêtre n'y entre pas.
IX, IY = 0.255, 0.42
AMPLEUR = 1.7


def fenetre(cx, cy, t, ratio):
    """Fenêtre (x0, y0, largeur, hauteur) en fractions de la largeur de carte."""
    ww = min(max(t * AMPLEUR, 0.32), X1 - X0)
    wh = ww / ratio
    if wh > Y1 - Y0:
        wh = Y1 - Y0
        ww = wh * ratio
    x0 = min(max(cx - ww / 2, X0), X1 - ww)
    y0 = min(max(cy - wh * 0.42, Y0), Y1 - wh)
    if x0 < IX and y0 < IY:
        # Les icônes de domaine n'entrent jamais dans la tuile : elles y faisaient une
        # tache dans le coin (Ahri, Lucian, LeBlanc). La fenêtre part à droite d'elles
        # et zoome pour garder le visage au milieu plutôt que collé au bord gauche.
        x0 = IX
        demi = cx - IX
        if demi < ww / 2:
            ww = max(2 * demi, t * 1.15, 0.32)
            wh = ww / ratio
        ww = min(ww, X1 - IX)
        wh = min(ww / ratio, Y1 - Y0)
        ww = wh * ratio
        y0 = min(max(cy - wh * 0.42, Y0), Y1 - wh)
    # Visage bas sur sa carte (Vex) : le bas de la tuile porte le nom de la Légende, qui
    # le cachait. La fenêtre se resserre pour remonter le visage au milieu.
    if (cy - y0) / wh > 0.5:
        # Jamais plus haute que l'illustration : au-delà, le filet doré du cadre (Teemo).
        wh = min(max((Y1 - cy) / 0.5, t * 1.1 / ratio, 0.32 / ratio), Y1 - Y0)
        ww = min(wh * ratio, X1 - X0)
        wh = ww / ratio
        y0 = Y1 - wh
        x0 = min(max(cx - ww / 2, max(X0, IX) if y0 < IY else X0), X1 - ww)
    return x0, y0, ww, wh


def source(url, cache):
    nom = os.path.join(cache, url.rsplit("/", 1)[1].replace(".", "_") + ".png")
    if not os.path.exists(nom):
        req = urllib.request.Request(url, headers={"User-Agent": "riftboundfrance-images"})
        with urllib.request.urlopen(req, timeout=30) as r:
            Image.open(BytesIO(r.read())).save(nom)
    return Image.open(nom).convert("RGB")


def main():
    cache = sys.argv[1] if len(sys.argv) > 1 else os.path.join("data", ".cache-cartes")
    os.makedirs(cache, exist_ok=True)
    os.makedirs("public/img/legendes", exist_ok=True)
    visages = json.load(open("data/legendes-visages.json", encoding="utf8"))
    manquants = []
    for cle, v in visages.items():
        try:
            img = source(v["url"], cache)
        except Exception as e:  # noqa: BLE001 - on liste, on ne s'arrête pas en route
            manquants.append(f"{cle} : {e}")
            continue
        larg = img.width
        x, y, w, h = v["visage"]
        cx, cy, t = (x + w / 2) / larg, (y + h / 2) / larg, w / larg
        for nom, (ratio, taille) in FORMATS.items():
            # Un cadre posé à la main (`cadres` du fichier de visages) passe devant la règle :
            # [x0, y0, largeur] en fractions de la largeur de carte, la hauteur suit le format.
            fixe = v.get("cadres", {}).get(nom)
            x0, y0, ww, wh = (fixe[0], fixe[1], fixe[2], fixe[2] / ratio) if fixe else fenetre(cx, cy, t, ratio)
            boite = tuple(round(n * larg) for n in (x0, y0, x0 + ww, y0 + wh))
            img.crop(boite).resize(taille, Image.LANCZOS).save(
                f"public/img/legendes/{cle}-{nom}.webp", quality=86, method=6
            )
    if manquants:
        print("Sources introuvables :\n  " + "\n  ".join(manquants))
        sys.exit(1)
    print(f"{len(visages)} Légendes x {len(FORMATS)} formats écrits dans public/img/legendes")


if __name__ == "__main__":
    main()
