"""
Écrit les visuels de la boutique : le gabarit Photoshop des photos produit, celui des
bannières, et les trois bannières fournies dans l'admin (`VISUELS_BANNIERE`, boutique.ts).

    python -X utf8 scripts/gen-visuels-boutique.py

Demande `pip install psd-tools pillow numpy`. Télécharge les images officielles des cartes
(CDN de Riot) dans `node_modules/.cache/visuels-boutique`, une fois.

Aucun texte dans les images : la tuile de la vitrine écrit déjà langue, extension et
précommande, et le titre d'une bannière est du HTML posé dessus. Écrits dans l'image, ils
seraient faux au premier changement.

Sort en 1 si un PSD relu s'écarte de l'image attendue : Allan partirait d'un gabarit qui
ne rend pas ce que montre l'aperçu.
"""
import sys
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from psd_tools import PSDImage

CACHE = Path("node_modules/.cache/visuels-boutique")
GABARITS = Path("public/img/boutique/gabarits")
BANNIERES = Path("public/img/boutique/bannieres")
RAYONS = Path("public/img/boutique/rayons")

# Jetons de la direction Nuit (globals.css).
CANVAS = (11, 34, 39)
SURFACE = (15, 45, 52)
SURFACE_RAISED = (21, 59, 67)
ARCANE = (133, 206, 209)

# Cartes réelles de la base, par leur riftboundId, et l'adresse officielle de leur image.
RIOT = "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data_live/"
CARTES = {
    "rad-177-167": "fb1dc5301c1dd9054e5da6d9735b8ad27ce200c4-744x1039.png",  # Ekko, Revolutionary (Overnumbered)
    "rad-180-167": "262da39c80211046e27a839c50d210d19592267c-744x1039.png",  # Ezreal, Dashing (Overnumbered)
    "rad-182-167": "df2fbb56c0d56c6c4e310edb17f0c2ae7a9d9e97-744x1039.png",  # Kayn, Unleashed (Overnumbered)
    "rad-171-167": "8530505c438f23877bede020d829c6a9cf5fce78-744x1039.png",  # Orianna, Lady of Clockwork (Overnumbered)
    "rad-176-167": "5eb1418a7485194f5249c4f4a5a247b21b7daf5b-744x1039.png",  # Jarvan IV, Exemplar of Demacia (Overnumbered)
    "rad-172-167": "9d0d05c7427684aae952f5b66d7e724374c14ccc-744x1039.png",  # K'Sante, Pride of Nazumah (Overnumbered)
    # Le deck Lillia premier de la S5 Hangzhou City Challenge (28 novembre 2026).
    "unl-189-219": "7e1554365120c5042947aef8bcac48a07445e9f3-744x1039.png",  # Lillia, Bashful Bloom
    "unl-082-219": "65d0af5361b335a7e65c7aa03a099fc0de3431e6-744x1039.png",  # Lillia, Fae Fawn
    "unl-078-219": "fcb3ea3e8f829b8dc845fbf49080552d635bb47b-744x1039.png",  # Sprite Fountain
    "ogn-103-298": "b98b1ff793b6eb263957258742cc83d50fda6537-744x1039.png",  # Ravenbloom Student
}

# Mêmes noms de fichier que VISUELS_BANNIERE (src/lib/boutique.ts). Cartes de l'arrière vers
# l'avant : la dernière passe devant.
BANNIERES_FOURNIES = {
    "cartes": ["rad-177-167", "rad-182-167", "rad-180-167"],
    "precommandes": ["rad-176-167", "rad-172-167", "rad-171-167"],
    "decks-montes": ["unl-078-219", "ogn-103-298", "unl-082-219", "unl-189-219"],
}


def carte(rid):
    chemin = CACHE / f"{rid}.png"
    if not chemin.exists():
        CACHE.mkdir(parents=True, exist_ok=True)
        req = urllib.request.Request(RIOT + CARTES[rid], headers={"User-Agent": "Mozilla/5.0"})
        chemin.write_bytes(urllib.request.urlopen(req, timeout=30).read())
    im = Image.open(chemin).convert("RGBA")
    if im.size != (744, 1039):
        sys.exit(f"{rid} : image de {im.size}, 744 x 1039 attendu. L'adresse a changé ?")
    return im


def vide(taille):
    return Image.new("RGBA", taille, (0, 0, 0, 0))


def degrade_horizontal(taille, gauche, droite):
    w, h = taille
    t = np.linspace(0, 1, w)[None, :, None]
    rgb = (np.array(gauche) * (1 - t) + np.array(droite) * t).repeat(h, axis=0)
    return Image.fromarray(np.dstack([rgb, np.full((h, w), 255)]).astype(np.uint8), "RGBA")


def lueur(taille, centre, rayon, alpha, couleur=ARCANE, aplatir=1.0):
    """Halo doux : gaussien, `aplatir` < 1 l'étire en largeur."""
    w, h = taille
    y, x = np.mgrid[0:h, 0:w]
    d2 = ((x - centre[0]) * aplatir) ** 2 + (y - centre[1]) ** 2
    a = alpha * np.exp(-d2 / (2 * rayon**2))
    img = np.zeros((h, w, 4))
    img[..., :3] = couleur
    img[..., 3] = a * 255
    return Image.fromarray(img.astype(np.uint8), "RGBA")


def vignette(taille, force):
    w, h = taille
    y, x = np.mgrid[0:h, 0:w]
    d = np.sqrt(((x - w / 2) / (w / 2)) ** 2 + ((y - h / 2) / (h / 2)) ** 2) / np.sqrt(2)
    a = np.clip((d - 0.45) / 0.55, 0, 1) ** 1.6 * force
    img = np.zeros((h, w, 4))
    img[..., 3] = a * 255
    return Image.fromarray(img.astype(np.uint8), "RGBA")


def ombre_portee(im, flou, decalage, opacite):
    """L'image posée sur son ombre, dans un cadre agrandi pour que le flou ne soit pas rogné."""
    marge = flou * 3 + max(abs(decalage[0]), abs(decalage[1]))
    w, h = im.size
    out = vide((w + 2 * marge, h + 2 * marge))
    ombre = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ombre.putalpha(im.getchannel("A").point(lambda v: int(v * opacite)))
    out.alpha_composite(ombre, (marge + decalage[0], marge + decalage[1]))
    out = out.filter(ImageFilter.GaussianBlur(flou))
    out.alpha_composite(im, (marge, marge))
    return out, marge


def poser_carte(taille, im, hauteur, angle, centre):
    """Une carte réduite, tournée, avec son ombre, sur un calque de la taille du visuel."""
    largeur = round(hauteur * im.width / im.height)
    c = im.resize((largeur, hauteur), Image.LANCZOS).rotate(angle, resample=Image.BICUBIC, expand=True)
    c, _ = ombre_portee(c, flou=28, decalage=(0, 26), opacite=0.6)
    calque = vide(taille)
    calque.alpha_composite(c, (round(centre[0] - c.width / 2), round(centre[1] - c.height / 2)))
    return calque


def pointilles(draw, boite, couleur, epaisseur=4, trait=28, blanc=18):
    x0, y0, x1, y1 = boite
    for xa, ya, xb, yb in [(x0, y0, x1, y0), (x1, y0, x1, y1), (x1, y1, x0, y1), (x0, y1, x0, y0)]:
        longueur = max(abs(xb - xa), abs(yb - ya))
        for d in range(0, longueur, trait + blanc):
            f = min(d + trait, longueur)
            ax = xa + (xb - xa) * d / longueur
            ay = ya + (yb - ya) * d / longueur
            bx = xa + (xb - xa) * f / longueur
            by = ya + (yb - ya) * f / longueur
            draw.line([(ax, ay), (bx, by)], fill=couleur, width=epaisseur)


def ecrire_psd(chemin, calques):
    """`calques` : (nom, image, visible). Rend l'image attendue des calques visibles."""
    attendu = vide(calques[0][1].size)
    for _, img, visible in calques:
        if visible:
            attendu.alpha_composite(img)
    psd = PSDImage.frompil(attendu)
    for nom, img, visible in calques:
        psd.create_pixel_layer(img, name=nom).visible = visible
    psd.save(chemin)
    return attendu


def ecart(chemin, attendu):
    relu = PSDImage.open(chemin).composite(force=True, viewport=(0, 0, *attendu.size)).convert("RGBA")
    return np.abs(np.asarray(relu).astype(int) - np.asarray(attendu).astype(int)).max(axis=2)


# ─── Gabarit des photos produit ────────────────────────────────────────────────

def gabarit_produit():
    # Deux fois la tuile de la vitrine (aspect-[744/1039]) : l'image la remplit sans bande vide.
    taille = (1488, 2078)
    w, h = taille
    sol = 1700  # le produit repose ici

    fond = Image.new("RGBA", taille, CANVAS + (255,))
    # Le fond du studio : un sol un peu plus clair, qui se fond dans le mur.
    y = np.arange(h)[:, None, None]
    t = np.clip((y - (sol - 260)) / 520, 0, 1)
    rgb = np.array(CANVAS) * (1 - t) + np.array(SURFACE) * t
    fond = Image.fromarray(np.dstack([rgb.repeat(w, axis=1), np.full((h, w), 255)]).astype(np.uint8), "RGBA")

    halo = lueur(taille, (w / 2, 900), 520, 0.22, aplatir=0.85)

    ombre = vide(taille)
    ImageDraw.Draw(ombre).ellipse([w / 2 - 470, sol - 46, w / 2 + 470, sol + 46], fill=(0, 0, 0, 150))
    ombre = ombre.filter(ImageFilter.GaussianBlur(36))

    # À remplacer : une boîte de la taille d'un display, pour se donner l'échelle.
    produit = vide(taille)
    d = ImageDraw.Draw(produit)
    boite = (w / 2 - 380, sol - 990, w / 2 + 380, sol)
    d.rounded_rectangle(boite, radius=18, fill=SURFACE_RAISED + (235,))
    pointilles(d, [round(v) for v in boite], ARCANE + (170,))

    logo = Image.open("public/logorbfr.png").convert("RGBA")
    logo = logo.resize((300, round(300 * logo.height / logo.width)), Image.LANCZOS)
    logo.putalpha(logo.getchannel("A").point(lambda v: int(v * 0.8)))
    calque_logo = vide(taille)
    calque_logo.alpha_composite(logo, (round(w / 2 - logo.width / 2), 1930 - logo.height // 2))

    repere = vide(taille)
    pointilles(ImageDraw.Draw(repere), (150, 240, w - 150, sol), (249, 159, 144, 220), epaisseur=3)

    calques = [
        ("Fond", fond, True),
        ("Lueur", halo, True),
        ("Ombre au sol", ombre, True),
        ("REMPLACE-MOI : ta photo détourée, posée sur l'ombre", produit, True),
        ("Logo", calque_logo, True),
        ("Repère : zone du produit (à laisser masqué)", repere, False),
    ]
    psd = GABARITS / "gabarit-produit.psd"
    attendu = ecrire_psd(psd, calques)
    apercu = attendu.copy()
    apercu.alpha_composite(repere)
    apercu.convert("RGB").save(GABARITS / "gabarit-produit-apercu.webp", quality=85)
    return psd, attendu


# ─── Bannières ─────────────────────────────────────────────────────────────────

TAILLE_BANNIERE = (2560, 800)


def fond_banniere():
    taille = TAILLE_BANNIERE
    fond = degrade_horizontal(taille, CANVAS, SURFACE)
    halo = lueur(taille, (1900, 430), 330, 0.30, aplatir=0.55)
    halo.alpha_composite(vignette(taille, 0.55))
    return fond, halo


def eventail(rids):
    """Les cartes en éventail à droite : dans les 55 % de droite, ce que montre un téléphone."""
    n = len(rids)
    if n == 3:
        poses = [(-300, -9, 560, 30), (300, 9, 560, 30), (0, 0, 610, 0)]
    else:
        poses = [(-400, -12, 520, 46), (400, 12, 520, 46), (-135, -4, 560, 10), (135, 4, 580, 6)]
    calques = []
    for i, (rid, (dx, angle, hauteur, dy)) in enumerate(zip(rids, poses)):
        img = poser_carte(TAILLE_BANNIERE, carte(rid), hauteur, -angle, (1890 + dx, 410 + dy))
        calques.append((f"Carte {i + 1} (remplace-la)", img, True))
    return calques


def reperes_banniere():
    w, h = TAILLE_BANNIERE
    texte = vide(TAILLE_BANNIERE)
    # Le titre occupe au plus 52 % de la largeur sur ordinateur (banniere.tsx).
    pointilles(ImageDraw.Draw(texte), (60, 60, round(w * 0.52), h - 60), (249, 159, 144, 230), epaisseur=4)
    mobile = vide(TAILLE_BANNIERE)
    # Téléphone : recadrage en 16:9 calé à droite (object-right), soit la droite de l'image.
    x0 = round(w - h * 16 / 9)
    pointilles(ImageDraw.Draw(mobile), (x0, 6, w - 6, h - 6), ARCANE + (230,), epaisseur=6)
    return [
        ("Repère : zone du titre sur ordinateur (à laisser masqué)", texte, False),
        ("Repère : cadrage sur téléphone (à laisser masqué)", mobile, False),
    ]


def bannieres():
    BANNIERES.mkdir(parents=True, exist_ok=True)
    fond, halo = fond_banniere()
    a_relire = []
    for nom, rids in BANNIERES_FOURNIES.items():
        img = fond.copy()
        img.alpha_composite(halo)
        for _, c, _ in eventail(rids):
            img.alpha_composite(c)
        img.convert("RGB").save(BANNIERES / f"{nom}.webp", quality=86, method=6)

    calques = [("Fond", fond, True), ("Lueur", halo, True), *eventail(BANNIERES_FOURNIES["cartes"]), *reperes_banniere()]
    psd = GABARITS / "gabarit-banniere.psd"
    attendu = ecrire_psd(psd, calques)
    apercu = attendu.copy()
    for _, r, _ in reperes_banniere():
        apercu.alpha_composite(r)
    apercu.convert("RGB").save(GABARITS / "gabarit-banniere-apercu.webp", quality=85)
    a_relire.append((psd, attendu))
    return a_relire


# ─── Tuiles des rayons (accueil de la boutique) ────────────────────────────────

# Deux fois la tuile de bureau (4:3). Sur téléphone elle passe en 16:9, recadrée au centre :
# l'éventail tient dans la bande du milieu (de 112 à 787 px de haut).
TAILLE_RAYON = (1200, 900)


def rayons():
    """Le fond Nuit seul (Scellé, Précommandes : la photo du produit vient dessus, en page)
    et l'éventail du rayon Cartes, sur les cartes du set en cours (choix d'Allan, 7 décembre)."""
    RAYONS.mkdir(parents=True, exist_ok=True)
    w, h = TAILLE_RAYON
    fond = degrade_horizontal(TAILLE_RAYON, SURFACE, CANVAS)
    fond.alpha_composite(lueur(TAILLE_RAYON, (w * 0.6, h * 0.46), 250, 0.26, aplatir=0.8))
    fond.alpha_composite(vignette(TAILLE_RAYON, 0.45))
    fond.convert("RGB").save(RAYONS / "fond.webp", quality=86, method=6)
    cartes = fond.copy()
    for rid, (dx, angle, hauteur, dy) in zip(
        BANNIERES_FOURNIES["cartes"], [(-230, -10, 470, 24), (230, 10, 470, 24), (0, 0, 510, 0)]
    ):
        cartes.alpha_composite(poser_carte(TAILLE_RAYON, carte(rid), hauteur, -angle, (w * 0.6 + dx, h * 0.47 + dy)))
    cartes.convert("RGB").save(RAYONS / "cartes.webp", quality=86, method=6)


GABARITS.mkdir(parents=True, exist_ok=True)
rayons()
echec = False
for chemin, attendu in [gabarit_produit(), *bannieres()]:
    e = ecart(chemin, attendu)
    faux = int((e > 8).sum())
    print(f"{chemin} : {chemin.stat().st_size // 1024} Ko, {faux} pixels s'écartent de l'aperçu (écart max {e.max()})")
    if faux > 200:
        echec = True
for f in [*sorted(BANNIERES.glob("*.webp")), *sorted(RAYONS.glob("*.webp"))]:
    print(f"{f} : {f.stat().st_size // 1024} Ko")
sys.exit(1 if echec else 0)
