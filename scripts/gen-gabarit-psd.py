"""
Écrit les deux gabarits Photoshop que le tableau de bord propose aux streamers, à partir
des calques posés par `gen-decor-overlay.mts`. Ne pas lancer seul : `npm run gen:decor`.

Demande `pip install psd-tools`.

Le calque de fond porte le masque des découpes : on peint dedans, ou on colle une image
au-dessus en masque d'écrêtage, et les trous restent au bon endroit. L'ancien gabarit
avait un objet dynamique dans un groupe masqué : psd-tools ne sait pas écrire le
premier, et un masque sur un groupe rend le fichier illisible (essayé, version 1.26).

Sort en 1 si le gabarit relu s'écarte du décor du site : un streamer partirait d'un
dessin faux, et ses découpes tomberaient à côté de ce que le code remplit.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from psd_tools import PSDImage

CALQUES = Path("node_modules/.cache/decor-overlay")
STREAM = Path("public/stream")


def calque(nom):
    return Image.open(CALQUES / f"{nom}.png").convert("RGBA")


def gabarit(suffixe, sortie, avec_chrono):
    # Noms de calques en anglais (demande d'Allan, 16 novembre 2026) : le gabarit sert à
    # des streamers de partout, et l'ancien `layout.psd` était déjà en anglais.
    decor = calque(f"decor{suffixe}")
    psd = PSDImage.frompil(decor)
    fond = psd.create_pixel_layer(calque(f"fond{suffixe}"), name="<- REPLACE THIS BACKGROUND (the mask keeps the cut-outs)")
    fond.create_mask(calque(f"masque{suffixe}").convert("L"))
    # Un calque par pièce dorée, de dessous en dessus : fondues en un seul, on ne pouvait
    # ni cacher ni refaire les icônes de Légende et de champion.
    for piece in json.loads((CALQUES / f"pieces{suffixe}.json").read_text(encoding="utf-8")):
        psd.create_pixel_layer(calque(piece["fichier"]), name=piece["nom"])
    # Ce que le site pose lui-même : caché, ça sert à se repérer. Le compact n'a pas de chrono.
    reperes = [
        # Posés par `gen-decor-overlay.mts` là où l'overlay les pose, pas à leur place
        # d'origine dans l'image : le compact les déplace, le complet les agrandit.
        ("Guide: cards on the right (keep hidden)", calque(f"cartes_droite{suffixe}")),
        ("Guide: cards on the left (keep hidden)", calque(f"cartes_gauche{suffixe}")),
    ]
    if avec_chrono:
        reperes.append(("Guide: timer (keep hidden)", calque("chrono")))
    for nom, img in reperes:
        psd.create_pixel_layer(img, name=nom).visible = False
    psd.save(STREAM / sortie)
    return decor


def gabarit_ecran(ecran):
    """Le gabarit d'un écran du stream : son fond à remplacer, et ses repères cachés."""
    fond = calque(ecran["nom"])
    psd = PSDImage.frompil(fond)
    psd.create_pixel_layer(fond, name=ecran["calqueFond"])
    psd.create_pixel_layer(calque(f"reperes_{ecran['nom']}"), name=ecran["calqueReperes"]).visible = False
    psd.save(STREAM / ecran["gabarit"])
    return fond


def ecart(chemin, attendu):
    """Relit le fichier écrit et compare, en prémultiplié : un pixel transparent n'a pas de couleur."""
    relu = PSDImage.open(chemin).composite(force=True, viewport=(0, 0, *attendu.size)).convert("RGBA")
    pre = lambda im: (lambda a: np.dstack([a[..., :3] * a[..., 3:4] / 255, a[..., 3]]))(np.asarray(im).astype(float))
    return np.abs(pre(relu) - pre(attendu)).max(axis=2)


echec = False
ecrans = json.loads((CALQUES / "ecrans.json").read_text(encoding="utf-8"))
a_relire = [(STREAM / "gabarit.psd", gabarit("", "gabarit.psd", True)), (STREAM / "gabarit_compact.psd", gabarit("_compact", "gabarit_compact.psd", False))]
a_relire += [(STREAM / e["gabarit"], gabarit_ecran(e)) for e in ecrans]
for chemin, attendu in a_relire:
    e = ecart(chemin, attendu)
    faux = int((e > 8).sum())
    print(f"{chemin} : {chemin.stat().st_size // 1024} Ko, {faux} pixels s'écartent du décor (écart max {e.max():.0f})")
    # Quelques pixels de bord changent à l'arrondi du masque ; au-delà, le dessin est faux.
    if faux > 200:
        echec = True

sys.exit(1 if echec else 0)
