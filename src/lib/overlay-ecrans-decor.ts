/**
 * Géométrie et dessin des écrans du stream (lower third des casters, decklist, metagame),
 * à côté de `overlay-decor.ts` qui garde ceux du match. Même règle : les cases que le code
 * remplit et le décor sortent d'ici, pour tomber au même pixel. `npm run gen:decor` en
 * tire les images de `public/stream/` et les gabarits Photoshop.
 *
 * La mise en page de la decklist et du metagame vient du stream officiel du Regional
 * Championship Europe (VOD de la chaîne Riftbound). Le dessin, lui, est celui de l'overlay
 * du match : ses couleurs, ses biseaux, ses filets d'or doublés, ses losanges et sa colonne
 * (retours d'Allan du 28 novembre 2026 : « en sombre comme la DA de base », et des écrans
 * qui ne fassent pas génériques).
 *
 * Le module ne fait que du calcul : le navigateur l'importe.
 */
import { BOUT_BANNIERE, COLONNE, COULEURS_DECOR, defs, fondColonne, HEX_PORTRAIT } from "./overlay-decor";
import { grilleDecklist } from "./overlay-decklist";

export type Case = { left: number; top: number; width: number; height: number };

/** Les couleurs des écrans : celles du décor du match, plus l'or de sa pastille de classement. */
export const COULEURS_ECRANS = {
  texte: "#ffffff",
  texteDoux: "#e6edf1",
  or: COULEURS_DECOR.or,
  /** L'or et l'encre de la pastille de classement du match. */
  orVif: "#d4a745",
  encreSurOrVif: "#3a3325",
  creux: "#0f1824",
  /** Le fond des anneaux de manche du match, repris pour les quantités. */
  anneau: "#0b121b",
  colonne: COULEURS_DECOR.fondBas,
} as const;

/**
 * Le logo rond de Riftbound. La decklist et le metagame le portent en haut de leur colonne,
 * à la place du logo du tournoi (choix d'Allan, 28 novembre 2026) ; le bandeau des casters
 * le prend quand aucun logo n'est réglé.
 */
export const EMBLEME_RIFTBOUND = "/stream/RB_riftbound_icon.svg";

type Point = readonly [number, number];
const points = (pts: readonly Point[]) => pts.map(([x, y]) => `${x},${y}`).join(" ");
const trace = (d: string, couleur: string, ep: number, opacite = 1) =>
  `<path d="${d}" fill="none" stroke="${couleur}" stroke-width="${ep}"${opacite < 1 ? ` opacity="${opacite}"` : ""}/>`;
const toile = (largeur: number, hauteur: number, contenu: string, origine = "0 0") =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${largeur}" height="${hauteur}" viewBox="${origine} ${largeur} ${hauteur}">${contenu}</svg>`;

/** Un losange de jonction, comme ceux du match : socle sombre, cœur doré. */
function losange(x: number, y: number, taille = 15.5): string {
  const { or, socle, coeurLosange } = COULEURS_DECOR;
  const d = taille / 2;
  const c = d * 0.65;
  return `<rect x="${x - d}" y="${y - d}" width="${taille}" height="${taille}" transform="rotate(45 ${x} ${y})" fill="${socle}" stroke="${or}" stroke-width="1.5"/>
  <rect x="${x - c}" y="${y - c}" width="${2 * c}" height="${2 * c}" transform="rotate(45 ${x} ${y})" fill="${coeurLosange}" stroke="${or}" stroke-width="1"/>`;
}

/** Un contour biseauté (coins coupés à 45°). */
function biseau({ left: x, top: y, width: l, height: h }: Case, coin: number): string {
  return `M${x + coin} ${y}H${x + l - coin}L${x + l} ${y + coin}V${y + h - coin}L${x + l - coin} ${y + h}H${x + coin}L${x} ${y + h - coin}V${y + coin}Z`;
}

const repere = (x: Case) => `<path d="${biseau(x, 0)}" fill="none" stroke="#e0218a" stroke-width="2" stroke-dasharray="8 6"/>`;

// ─── Lower third des casters ────────────────────────────────────────────────────
// Le panneau Légende de l'overlay du match (portrait hexagonal, bandeau terminé en flèche,
// losange de jonction), avec un bandeau plus long pour le nom. Dessiné dans les coordonnées
// de ce panneau, puis agrandi d'un bloc : les traits gardent leurs proportions.

/** Fin du bandeau droit, dans les coordonnées du panneau du match (320,5 dans le match). */
const FIN_BANDEAU = 600;
const DECALAGE = FIN_BANDEAU - 320.5;

/** Le bloc dessiné, en coordonnées du panneau : du losange de gauche au chevron de droite. */
export const LOWER_THIRD = { x: 0, y: 64, largeur: FIN_BANDEAU + 52, hauteur: 132 } as const;

/** Où le site pose le logo, le nom et la seconde ligne, en coordonnées du panneau. */
export const CASES_LOWER_THIRD = {
  portrait: { left: 14, top: 72, width: 118, height: 118 },
  nom: { left: 156, top: 80, width: FIN_BANDEAU - 150, height: 50 },
  detail: { left: 156, top: 137, width: FIN_BANDEAU - 150, height: 42 },
  /** Sans seconde ligne, le nom prend toute la hauteur du bandeau. */
  nomSeul: { left: 156, top: 80, width: FIN_BANDEAU - 150, height: 99 },
} as const satisfies Record<string, Case>;

/** Le séparateur du nom et de la seconde ligne, tracé par la page quand il y a une seconde ligne. */
export const SEPARATEUR_LOWER_THIRD = { left: 156, top: 131, width: FIN_BANDEAU - 124 } as const;

/** La découpe du portrait (l'hexagone du match), en pourcentages de sa case. */
export function decoupePortraitLowerThird(): string {
  const { left, top, width, height } = CASES_LOWER_THIRD.portrait;
  return `polygon(${HEX_PORTRAIT.map(([x, y]) => `${(((x - left) / width) * 100).toFixed(2)}% ${(((y - top) / height) * 100).toFixed(2)}%`).join(",")})`;
}

/** La rangée : à 80 px du bas, jamais à moins de 40 px du bord ; un seul caster à gauche. */
export const RANGEE_LOWER_THIRD = { bas: 80, marge: 40, gauche: 96, echelleMax: 1.2 } as const;

/**
 * Où poser `n` lower thirds, et à quelle échelle. Un seul : en bas à gauche, à sa place
 * habituelle. Plusieurs : un par part égale de l'écran, sous chaque caster d'une caméra
 * commune, réduits ensemble s'ils ne tiennent pas.
 */
export function positionsLowerThirds(n: number): { left: number; top: number; echelle: number }[] {
  if (n <= 0) return [];
  const { bas, marge, gauche, echelleMax } = RANGEE_LOWER_THIRD;
  const part = 1920 / n;
  const echelle = Math.min(echelleMax, (part - 2 * marge) / LOWER_THIRD.largeur);
  const largeur = LOWER_THIRD.largeur * echelle;
  const top = 1080 - bas - LOWER_THIRD.hauteur * echelle;
  return Array.from({ length: n }, (_, i) => ({ left: n === 1 ? gauche : i * part + (part - largeur) / 2, top, echelle }));
}

const bout = (d: number) => BOUT_BANNIERE.replace(/(\d+(?:\.\d+)?) (\d+(?:\.\d+)?)/g, (_, x: string, y: string) => `${Number(x) + d} ${y}`);

/** Le bandeau sans texte ni logo : l'image que le streamer peut remplacer. */
export function svgLowerThird(): string {
  const { or, dessusPanneau, chevron, separateur, socle, panneauSombre, panneauClair } = COULEURS_DECOR;
  const d = DECALAGE;
  return toile(
    LOWER_THIRD.largeur,
    LOWER_THIRD.hauteur,
    `${defs}<defs><linearGradient id="bandeau-lt" gradientUnits="userSpaceOnUse" x1="98" x2="${FIN_BANDEAU + 40}"><stop offset="0" stop-color="${panneauSombre}"/><stop offset="1" stop-color="${panneauClair}"/></linearGradient></defs>
  <path d="M98 74H${FIN_BANDEAU}${bout(d)}H98Z" fill="url(#bandeau-lt)"/>
  <polygon points="25,75 98,74 134,131 98,187 24.5,187 11,173 11,89" fill="${socle}"/>
  ${trace(`M98 73.5H${FIN_BANDEAU}`, dessusPanneau, 1)}
  ${trace(`M${FIN_BANDEAU} 74${bout(d)}`, or, 2.5)}
  ${trace(`M24.5 186H${FIN_BANDEAU + 0.5}`, or, 2.5)}
  ${trace("M98 74.5H25L11 89V117M11 144V173L24.5 187M98 74L134 131L98 187", or, 1.5)}
  <polygon points="${points(HEX_PORTRAIT)}" fill="none" stroke="${or}" stroke-width="1.5"/>
  ${trace(`M${327.5 + d} 83V90.5L${354.5 + d} 117.5M${327.5 + d} 179V171.5L${354.5 + d} 144.5`, separateur, 1)}
  ${trace(`M${361.5 + d} 124.5L${368 + d} 131L${359 + d} 139.5`, chevron, 1)}
  ${losange(15, 130.5)}`,
    `${LOWER_THIRD.x} ${LOWER_THIRD.y}`,
  );
}

function svgReperesLowerThird(): string {
  const c = CASES_LOWER_THIRD;
  return toile(LOWER_THIRD.largeur, LOWER_THIRD.hauteur, [c.portrait, c.nom, c.detail].map(repere).join(""), `${LOWER_THIRD.x} ${LOWER_THIRD.y}`);
}

// ─── Écran decklist ─────────────────────────────────────────────────────────────
// Mise en page mesurée sur le Top 8 (VOD EcDd1nsTvSY, 2010 s) : huit cartes par rangée de
// 152 x 212, tous les 180 px, rangées tous les 255 px. La Légende et le champion vivent dans
// une colonne comme celle du match, le pseudo dans une plaque biseautée.

export const CARTE_DECKLIST = { largeur: 152, hauteur: 212, ecartX: 28, pasY: 255 } as const;
/** La quantité dans un anneau de manche, centré sur le bas de la carte : il en dépasse de moitié. */
export const PASTILLE_QUANTITE = { diametre: 36, debord: 18 } as const;

export const CASES_DECKLIST = {
  // La colonne de gauche : logo, Légende et champion côte à côte, puis les champs de
  // bataille (choix d'Allan, 28 novembre 2026 : sortis de la grille). Empilées l'une sur
  // l'autre, la Légende et le champion ne laissaient que des vignettes aux champs de bataille.
  logo: { left: 40, top: 22, width: 266, height: 76 },
  legende: { left: 12, top: 116, width: 150, height: 210 },
  champion: { left: 184, top: 116, width: 150, height: 210 },
  etiquette: { left: 1040, top: 26, width: 200, height: 30 },
  plaque: { left: 420, top: 62, width: 1440, height: 100 },
  titre: { left: 480, top: 70, width: 1320, height: 84 },
  classement: { left: 1060, top: 162, width: 160, height: 32 },
  cadreGrille: { left: 410, top: 214, width: 1460, height: 836 },
  grille: { left: 434, top: 238, width: 1412, height: 790 },
} as const satisfies Record<string, Case>;

/**
 * Les trois champs de bataille, sous la Légende et le champion : la carte en paysage
 * (88 x 63), sur presque toute la largeur de la colonne. C'est ce que fait la retransmission
 * officielle de Star Wars Unlimited pour sa Base, l'autre carte paysage du genre. Les
 * vignettes de 124 px avec leur nom à côté se lisaient mal à l'antenne.
 */
export const CASES_TERRAINS: Case[] = [0, 1, 2].map((i) => ({ left: 33, top: 372 + i * 224, width: 280, height: 200 }));
/** Le filet à losange entre la Légende et les champs de bataille, à mi-chemin. */
const SEPARATION_TERRAINS = (CASES_DECKLIST.legende.top + CASES_DECKLIST.legende.height + CASES_TERRAINS[0].top) / 2;

/**
 * Les cases de la grille, de gauche à droite puis de haut en bas, pour `n` cartes (deck,
 * champs de bataille, runes). À la taille de l'officiel tant qu'elles tiennent, sinon
 * réduites ensemble pour ne jamais sortir du cadre, anneau de quantité compris. La grille
 * est centrée dans son cadre : réduite et collée en haut, elle laissait un vide en bas.
 */
export function casesGrille(n: number): Case[] {
  const { colonnes, rangees } = grilleDecklist(n);
  const { largeur, hauteur, ecartX, pasY } = CARTE_DECKLIST;
  const z = CASES_DECKLIST.grille;
  const largeurPleine = colonnes * largeur + (colonnes - 1) * ecartX;
  const hauteurCartes = rangees * hauteur + (rangees - 1) * (pasY - hauteur);
  const e = Math.min(1, z.width / largeurPleine, (z.height - PASTILLE_QUANTITE.debord) / hauteurCartes);
  const x0 = z.left + (z.width - largeurPleine * e) / 2;
  const y0 = z.top + (z.height - (hauteurCartes + PASTILLE_QUANTITE.debord) * e) / 2;
  return Array.from({ length: n }, (_, i) => ({
    left: x0 + (i % colonnes) * (largeur + ecartX) * e,
    top: y0 + Math.floor(i / colonnes) * pasY * e,
    width: largeur * e,
    height: hauteur * e,
  }));
}

/** Le fond commun des écrans plein écran : le dégradé de la colonne du match, sa lueur en bas. */
const fondEcran = () => `<rect width="1920" height="1080" fill="url(#colonne)"/><rect y="1000" width="1920" height="80" fill="url(#lueur)"/>`;

/** La colonne du match à droite de l'écran, en miroir : filets d'or tournés vers le centre. */
const colonneDroite = () => `<g transform="translate(1920 0) scale(-1 1)">${fondColonne()}</g>`;

/** Un cadre de carte : filet d'or et filet pâle, comme le cadre de la caméra du match. */
function cadreCarte(c: Case): string {
  const { or, filetPale } = COULEURS_DECOR;
  return `<path d="${biseau({ left: c.left - 6, top: c.top - 6, width: c.width + 12, height: c.height + 12 }, 10)}" fill="none" stroke="${or}" stroke-width="1.5"/>
  <path d="${biseau({ left: c.left - 2, top: c.top - 2, width: c.width + 4, height: c.height + 4 }, 7)}" fill="none" stroke="${filetPale}" stroke-width="1" opacity=".6"/>`;
}

/** L'étiquette « DECKLIST » : deux filets d'or qui partent de ses losanges. */
function filetEtiquette(): string {
  const { or } = COULEURS_DECOR;
  const { left, top, width, height } = CASES_DECKLIST.etiquette;
  const y = top + height / 2;
  return `${trace(`M420 ${y}H${left - 14}`, or, 1.5)}${trace(`M${left + width + 14} ${y}H1860`, or, 1.5)}${losange(left - 8, y, 11)}${losange(left + width + 8, y, 11)}`;
}

/** La plaque du pseudo : celle du match, biseautée, plus longue. */
function plaquePseudo(): string {
  const { or, bordPlaque, plaqueHaut, plaqueBas, plaqueCentre } = COULEURS_DECOR;
  const { left: x, top: y, width: l, height: h } = CASES_DECKLIST.plaque;
  const contour = `${x},${y + 12} ${x + 12},${y} ${x + l - 12},${y} ${x + l},${y + 12} ${x + l - 10},${y + h} ${x + 10},${y + h}`;
  return `<defs>
    <linearGradient id="plaque-pseudo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${plaqueHaut}"/><stop offset="1" stop-color="${plaqueBas}"/></linearGradient>
    <linearGradient id="plaque-pseudo-centre" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${plaqueCentre}" stop-opacity="0"/><stop offset=".35" stop-color="${plaqueCentre}" stop-opacity=".35"/><stop offset=".65" stop-color="${plaqueCentre}" stop-opacity=".35"/><stop offset="1" stop-color="${plaqueCentre}" stop-opacity="0"/></linearGradient>
  </defs>
  <polygon points="${contour}" fill="url(#plaque-pseudo)"/><polygon points="${contour}" fill="url(#plaque-pseudo-centre)"/>
  ${trace(`M${x} ${y + 12}L${x + 12} ${y}H${x + l - 12}L${x + l} ${y + 12}`, bordPlaque, 1)}
  ${trace(`M${x} ${y + 12}L${x + 10} ${y + h}H${x + l - 10}L${x + l} ${y + 12}`, or, 2)}
  ${trace(`M${x + 24} ${y + 6}H${x + l - 24}`, or, 1, 0.5)}`;
}

export function svgDecorDecklist(): string {
  const c = CASES_DECKLIST;
  const { or, filetPale, socle } = COULEURS_DECOR;
  const g = c.cadreGrille;
  return toile(
    1920,
    1080,
    `${defs}${fondEcran()}${fondColonne()}
  ${filetEtiquette()}${plaquePseudo()}
  <path d="${biseau(g, 18)}" fill="${socle}" fill-opacity=".35" stroke="${or}" stroke-width="1.5"/>
  <path d="${biseau({ left: g.left + 6, top: g.top + 6, width: g.width - 12, height: g.height - 12 }, 14)}" fill="none" stroke="${filetPale}" stroke-width="1" opacity=".5"/>
  ${losange(g.left, g.top + g.height / 2)}${losange(g.left + g.width, g.top + g.height / 2)}
  ${cadreCarte(c.legende)}${cadreCarte(c.champion)}
  ${trace(`M30 ${SEPARATION_TERRAINS}H${COLONNE / 2 - 19}M${COLONNE / 2 + 9} ${SEPARATION_TERRAINS}H316`, or, 1.5)}${losange(COLONNE / 2 - 5, SEPARATION_TERRAINS, 11)}
  ${CASES_TERRAINS.map(cadreCarte).join("")}`,
  );
}

function svgReperesDecklist(): string {
  const c = CASES_DECKLIST;
  return toile(1920, 1080, [c.logo, c.etiquette, c.titre, c.classement, c.legende, c.champion, ...CASES_TERRAINS, ...casesGrille(24)].map(repere).join(""));
}

// ─── Écran metagame ─────────────────────────────────────────────────────────────
// Mise en page mesurée sur le jour 2 (VOD zBmcMGjS910, 2380 s) : six colonnes de 222 px
// tous les 247 px sous le titre. Chaque colonne est un pilier bordé d'or ; à droite, la
// colonne du match porte le logo, le total et le nom du tournoi.

export const COLONNE_METAGAME = { largeur: 222, ecart: 25, max: 6 } as const;

export const CASES_METAGAME = {
  titre: { left: 70, top: 34, width: 1457, height: 104 },
  colonnes: { left: 70, top: 190, width: 1457, height: 840 },
  // Regroupés sous le logo, comme le titre et la ronde sous le joueur dans la colonne du
  // match : éparpillés sur toute la hauteur, ils flottaient dans le vide.
  logo: { left: 1604, top: 36, width: 276, height: 150 },
  tournoi: { left: 1594, top: 206, width: 296, height: 96 },
  total: { left: 1638, top: 326, width: 208, height: 40 },
  inconnues: { left: 1594, top: 378, width: 296, height: 28 },
} as const satisfies Record<string, Case>;

/** Les cases d'une colonne, en coordonnées de la colonne (222 x 840). */
export const CASES_COLONNE = {
  nom: { left: 16, top: 14, width: 190, height: 40 },
  portrait: { left: 14, top: 66, width: 194, height: 470 },
  part: { left: 0, top: 556, width: 222, height: 72 },
  joueurs: { left: 0, top: 634, width: 222, height: 34 },
  conversion: { left: 0, top: 730, width: 222, height: 74 },
} as const satisfies Record<string, Case>;

/**
 * Les colonnes des Légendes, six au plus, centrées dans leur zone : avec moins de six
 * Légendes, elles se resserrent au milieu au lieu de laisser un trou à droite.
 */
export function colonnesMetagame(n: number): Case[] {
  const { largeur, ecart, max } = COLONNE_METAGAME;
  const z = CASES_METAGAME.colonnes;
  const k = Math.max(0, Math.min(max, n));
  const depart = z.left + Math.round((z.width - (k * largeur + (k - 1) * ecart)) / 2);
  return Array.from({ length: k }, (_, i) => ({ left: depart + i * (largeur + ecart), top: z.top, width: largeur, height: z.height }));
}

/**
 * Le pilier d'une Légende, sans texte ni portrait : posé par la page sous chaque colonne.
 * Bandeau du nom en dégradé bleu, cadre du portrait, losange de jonction, séparateur pâle
 * au-dessus de la conversion.
 */
export function svgColonneMetagame(): string {
  const { or, filetPale, panneauSombre, panneauClair, fondHaut, socle, separateur } = COULEURS_DECOR;
  const { largeur: l } = COLONNE_METAGAME;
  const h = CASES_METAGAME.colonnes.height;
  const p = CASES_COLONNE.portrait;
  return toile(
    l,
    h,
    `<defs>
    <linearGradient id="pilier" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${fondHaut}"/><stop offset="1" stop-color="${socle}"/></linearGradient>
    <linearGradient id="bandeau" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${panneauSombre}"/><stop offset=".5" stop-color="${panneauClair}"/><stop offset="1" stop-color="${panneauSombre}"/></linearGradient>
  </defs>
  <path d="${biseau({ left: 1, top: 1, width: l - 2, height: h - 2 }, 14)}" fill="url(#pilier)" stroke="${or}" stroke-width="1.5"/>
  <path d="${biseau({ left: 6, top: 6, width: l - 12, height: h - 12 }, 11)}" fill="none" stroke="${filetPale}" stroke-width="1" opacity=".5"/>
  <polygon points="10,10 ${l - 10},10 ${l - 10},52 ${l - 22},60 22,60 10,52" fill="url(#bandeau)"/>
  ${trace(`M10 52L22 60H${l - 22}L${l - 10} 52`, or, 2)}
  <path d="${biseau({ left: p.left - 1, top: p.top - 1, width: p.width + 2, height: p.height + 2 }, 8)}" fill="none" stroke="${or}" stroke-width="1.5"/>
  ${losange(l / 2, p.top + p.height + 1, 13)}
  ${trace(`M30 ${CASES_COLONNE.conversion.top - 14}H${l - 30}`, separateur, 1, 0.6)}`,
  );
}

/** La découpe du portrait d'une colonne : les coins de son cadre, en pourcentages. */
export const DECOUPE_PORTRAIT_COLONNE = "polygon(4% 0,96% 0,100% 1.7%,100% 98.3%,96% 100%,4% 100%,0 98.3%,0 1.7%)";

export function svgDecorMetagame(): string {
  const { or } = COULEURS_DECOR;
  const t = CASES_METAGAME.titre;
  const milieu = t.left + t.width / 2;
  const y = t.top + t.height + 14;
  return toile(
    1920,
    1080,
    `${defs}${fondEcran()}${colonneDroite()}
  ${trace(`M${milieu - 520} ${y}H${milieu - 14}M${milieu + 14} ${y}H${milieu + 520}`, or, 1.5)}${losange(milieu, y, 13)}`,
  );
}

function svgReperesMetagame(): string {
  const c = CASES_METAGAME;
  return toile(1920, 1080, [c.titre, c.logo, c.total, c.inconnues, c.tournoi, ...colonnesMetagame(6)].map(repere).join(""));
}

/**
 * Les images que `npm run gen:decor` écrit dans `public/stream/`, chacune à sa taille,
 * avec son gabarit Photoshop et le nom de ses calques (en anglais, comme les gabarits du
 * match : ils servent à des streamers de partout). Le script et l'empreinte lisent la
 * même liste.
 */
export const sourcesDecorEcrans = () => ({
  plaque_caster: {
    svg: svgLowerThird(),
    reperes: svgReperesLowerThird(),
    largeur: LOWER_THIRD.largeur,
    hauteur: LOWER_THIRD.hauteur,
    gabarit: "gabarit_caster.psd",
    calqueFond: "<- REPLACE THIS LOWER THIRD (logo, name and second line are placed by the site)",
    calqueReperes: "Guide: logo, name and second line areas (keep hidden)",
  },
  decor_decklist: {
    svg: svgDecorDecklist(),
    reperes: svgReperesDecklist(),
    largeur: 1920,
    hauteur: 1080,
    gabarit: "gabarit_decklist.psd",
    calqueFond: "<- REPLACE THIS BACKGROUND (cards, player name and logo are placed by the site)",
    calqueReperes: "Guide: logo, label, player name, ranking, Legend, champion, battlefield and card areas (keep hidden)",
  },
  decor_metagame: {
    svg: svgDecorMetagame(),
    reperes: svgReperesMetagame(),
    largeur: 1920,
    hauteur: 1080,
    gabarit: "gabarit_metagame.psd",
    calqueFond: "<- REPLACE THIS BACKGROUND (title, Legend columns, total and logo are placed by the site)",
    calqueReperes: "Guide: title, the six Legend columns, total, logo and tournament areas (keep hidden)",
  },
});
