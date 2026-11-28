/**
 * Géométrie et dessin des écrans du stream (casters, decklist, metagame), à côté de
 * `overlay-decor.ts` qui garde ceux du match. Même règle : les cases que le code remplit
 * et le décor sortent d'ici, pour tomber au même pixel. `npm run gen:decor` en tire les
 * images de `public/stream/` et les gabarits Photoshop.
 *
 * Mesures relevées sur la VOD du Regional Championship Europe (chaîne Riftbound), en
 * 1920x1080 : les plaques des casters au jour 1, vers 1268 s. La mise en page vient de
 * l'officiel ; les couleurs sont celles du décor du match (`COULEURS_DECOR`), fond bleu
 * nuit et filets d'or : l'officiel est blanc bleuté, Allan a voulu la direction
 * artistique de l'overlay (28 novembre 2026).
 *
 * Le module ne fait que du calcul : le navigateur l'importe.
 */
import { COULEURS_DECOR } from "./overlay-decor";
import { grilleDecklist } from "./overlay-decklist";

export type Case = { left: number; top: number; width: number; height: number };

/** Les couleurs des écrans, tirées du décor du match : une seule palette pour tout l'overlay. */
export const COULEURS_ECRANS = {
  texte: "#ffffff",
  texteDoux: "#e6edf1",
  /** L'encre posée sur l'or (celle du chrono). */
  encreSurOr: "#211a29",
  or: COULEURS_DECOR.or,
  /** L'or de la pastille de classement du match. */
  orVif: "#d4a745",
  encreSurOrVif: "#3a3325",
  plaqueHaut: COULEURS_DECOR.plaqueHaut,
  plaqueBas: COULEURS_DECOR.plaqueBas,
  bord: COULEURS_DECOR.bordPlaque,
  panneau: COULEURS_DECOR.panneauSombre,
  pastille: COULEURS_DECOR.panneauClair,
  creux: "#0f1824",
  embleme: "#142132",
  emblemeBord: "#d7c291",
} as const;

/** Une plaque : 524 x 124, coins de 12 px, comme celles de l'officiel. */
export const PLAQUE_CASTER = { largeur: 524, hauteur: 124, rayon: 12, marge: 28 } as const;

/**
 * L'emblème hexagonal du logo, posé à cheval sur la première plaque. Il dépasse de 78 px
 * à gauche de la plaque et la couvre sur 70 px.
 */
export const EMBLEME_CASTER = { largeur: 148, hauteur: 138, debord: 78 } as const;

/** La rangée : 92 px sous les plaques, 20 px entre elles, jamais à moins de 40 px du bord. */
export const RANGEE_CASTERS = { bas: 92, ecart: 20, marge: 40 } as const;

/**
 * Où poser `n` plaques, centrées en bas de l'écran. Jusqu'à trois, la largeur de
 * l'officiel ; à quatre, elle tombait hors de l'écran (2 156 px de rangée) : on resserre
 * toutes les plaques d'autant.
 */
export function positionsPlaques(n: number, avecEmbleme: boolean): (Case & { top: number })[] {
  if (n <= 0) return [];
  const { ecart, marge, bas } = RANGEE_CASTERS;
  const debord = avecEmbleme ? EMBLEME_CASTER.debord : 0;
  const place = (1920 - 2 * marge - debord - (n - 1) * ecart) / n;
  const width = Math.min(PLAQUE_CASTER.largeur, Math.floor(place));
  const rangee = debord + n * width + (n - 1) * ecart;
  const depart = Math.round((1920 - rangee) / 2) + debord;
  const top = 1080 - bas - PLAQUE_CASTER.hauteur;
  return Array.from({ length: n }, (_, i) => ({ left: depart + i * (width + ecart), top, width, height: PLAQUE_CASTER.hauteur }));
}

type Point = readonly [number, number];
const points = (pts: readonly Point[]) => pts.map(([x, y]) => `${x},${y}`).join(" ");

/** L'hexagone de l'emblème, pointes à gauche et à droite, dans sa boîte de 148 x 138. */
export const HEX_EMBLEME: readonly Point[] = [[2, 69], [33, 2], [115, 2], [146, 69], [115, 136], [33, 136]];
const HEX_EMBLEME_INTERIEUR: readonly Point[] = [[11, 69], [38, 10], [110, 10], [137, 69], [110, 128], [38, 128]];

/** Le dessin de l'emblème, sans le logo : la page pose le logo du streamer au centre. */
export function svgEmblemeCaster(): string {
  const { embleme, emblemeBord } = COULEURS_ECRANS;
  const { largeur, hauteur } = EMBLEME_CASTER;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${largeur}" height="${hauteur}" viewBox="0 0 ${largeur} ${hauteur}">
  <polygon points="${points(HEX_EMBLEME)}" fill="${embleme}" stroke="${emblemeBord}" stroke-width="2"/>
  <polygon points="${points(HEX_EMBLEME_INTERIEUR)}" fill="none" stroke="${emblemeBord}" stroke-width="1" opacity=".55"/>
  <rect x="-1" y="64" width="9" height="9" transform="rotate(45 3.5 68.5)" fill="${embleme}" stroke="${emblemeBord}" stroke-width="1.2"/>
</svg>`;
}

/** Le logo dans l'emblème : un carré centré, assez petit pour ne pas toucher le bord. */
export const LOGO_EMBLEME: Case = { left: 34, top: 29, width: 80, height: 80 };

/** La plaque, comme celle du pseudo dans l'overlay du match : bleu nuit, centre assombri, filet d'or. */
export function svgPlaqueCaster(): string {
  const { plaqueHaut, plaqueBas, bord, or } = COULEURS_ECRANS;
  const { largeur, hauteur, rayon } = PLAQUE_CASTER;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${largeur}" height="${hauteur}" viewBox="0 0 ${largeur} ${hauteur}">
  <defs>
    <linearGradient id="haut-bas" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${plaqueHaut}"/><stop offset="1" stop-color="${plaqueBas}"/></linearGradient>
    <linearGradient id="centre" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${COULEURS_DECOR.plaqueCentre}" stop-opacity="0"/><stop offset=".35" stop-color="${COULEURS_DECOR.plaqueCentre}" stop-opacity=".35"/>
      <stop offset=".65" stop-color="${COULEURS_DECOR.plaqueCentre}" stop-opacity=".35"/><stop offset="1" stop-color="${COULEURS_DECOR.plaqueCentre}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="${largeur}" height="${hauteur}" rx="${rayon}" fill="url(#haut-bas)"/>
  <rect width="${largeur}" height="${hauteur}" rx="${rayon}" fill="url(#centre)"/>
  <rect x="1" y="1" width="${largeur - 2}" height="${hauteur - 2}" rx="${rayon - 1}" fill="none" stroke="${or}" stroke-width="2"/>
  <rect x="6.5" y="6.5" width="${largeur - 13}" height="${hauteur - 13}" rx="${rayon - 5}" fill="none" stroke="${bord}" stroke-width="1"/>
</svg>`;
}

/** Repères du gabarit de la plaque : la zone du nom, et celle que l'emblème couvre sur la première. */
export function svgReperesPlaqueCaster(): string {
  const { largeur, hauteur, marge } = PLAQUE_CASTER;
  const couvert = EMBLEME_CASTER.largeur - EMBLEME_CASTER.debord;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${largeur}" height="${hauteur}" viewBox="0 0 ${largeur} ${hauteur}">
  <rect x="${marge}" y="18" width="${largeur - 2 * marge}" height="${hauteur - 36}" fill="none" stroke="#e0218a" stroke-width="2" stroke-dasharray="8 6"/>
  <rect x="0" y="0" width="${couvert}" height="${hauteur}" fill="#e0218a" fill-opacity=".25"/>
</svg>`;
}

// ─── Écran decklist ─────────────────────────────────────────────────────────────
// Mesuré sur le Top 8 (VOD EcDd1nsTvSY, 2010 s) : huit cartes par rangée, la Légende et le
// champion dans un panneau à gauche, le pseudo en grand titre.

export const CARTE_DECKLIST = { largeur: 152, hauteur: 212, ecartX: 28, pasY: 255 } as const;
/** La pastille de quantité, centrée sur le bas de la carte : elle en dépasse de moitié. */
export const PASTILLE_QUANTITE = { diametre: 36, debord: 18 } as const;

export const CASES_DECKLIST = {
  logo: { left: 60, top: 24, width: 225, height: 144 },
  etiquette: { left: 375, top: 87, width: 178, height: 36 },
  classement: { left: 375, top: 128, width: 178, height: 32 },
  titre: { left: 578, top: 70, width: 1230, height: 100 },
  panneauGauche: { left: 18, top: 188, width: 297, height: 772 },
  panneauGrille: { left: 345, top: 188, width: 1463, height: 772 },
  legende: { left: 50, top: 216, width: 235, height: 329 },
  champion: { left: 50, top: 609, width: 235, height: 329 },
  grille: { left: 372, top: 216, width: 1412, height: 740 },
} as const satisfies Record<string, Case>;

/**
 * Les cases de la grille, de gauche à droite puis de haut en bas, pour `n` cartes (deck,
 * champs de bataille, runes). À la taille de l'officiel tant qu'elles tiennent, sinon
 * réduites ensemble pour ne jamais sortir du panneau, pastille comprise.
 */
export function casesGrille(n: number): Case[] {
  const { colonnes, rangees } = grilleDecklist(n);
  const { largeur, hauteur, ecartX, pasY } = CARTE_DECKLIST;
  const z = CASES_DECKLIST.grille;
  const e = Math.min(
    1,
    z.width / (colonnes * largeur + (colonnes - 1) * ecartX),
    (z.height - PASTILLE_QUANTITE.debord) / (rangees * hauteur + (rangees - 1) * (pasY - hauteur)),
  );
  return Array.from({ length: n }, (_, i) => ({
    left: z.left + (i % colonnes) * (largeur + ecartX) * e,
    top: z.top + Math.floor(i / colonnes) * pasY * e,
    width: largeur * e,
    height: hauteur * e,
  }));
}

const rect = (c: Case, r: number, attributs: string) => `<rect x="${c.left}" y="${c.top}" width="${c.width}" height="${c.height}" rx="${r}" ${attributs}/>`;

/**
 * Fond des écrans plein écran, dans la direction artistique de l'overlay du match : bleu
 * nuit qui fonce vers le bas, lueur bleue en bas et en haut à droite, les arcs fins de la
 * colonne du match, un filet d'or en haut et en bas. Sans illustration : le décor doit
 * passer sous n'importe quelle Légende.
 */
function fondSombre(): string {
  const { fondHaut, fondBas, lueurBas, arc, or, filet } = COULEURS_DECOR;
  const courbe = (d: string, opacite = 0.8) => `<path d="${d}" fill="none" stroke="${arc}" stroke-width="1.5" opacity="${opacite}"/>`;
  return `<defs>
    <linearGradient id="fond-sombre" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${fondHaut}"/><stop offset="1" stop-color="${fondBas}"/></linearGradient>
    <radialGradient id="lueur-bas" cx=".18" cy="1.05" r=".55"><stop offset="0" stop-color="${lueurBas}" stop-opacity=".9"/><stop offset="1" stop-color="${lueurBas}" stop-opacity="0"/></radialGradient>
    <radialGradient id="lueur-haut" cx=".9" cy="-.05" r=".5"><stop offset="0" stop-color="${lueurBas}" stop-opacity=".7"/><stop offset="1" stop-color="${lueurBas}" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1920" height="1080" fill="url(#fond-sombre)"/>
  <rect width="1920" height="1080" fill="url(#lueur-bas)"/>
  <rect width="1920" height="1080" fill="url(#lueur-haut)"/>
  ${courbe("M-40 640C260 700 520 860 560 1120")}
  ${courbe("M300 -40C420 120 470 300 440 520", 0.6)}
  ${courbe("M1380 1120C1420 880 1600 720 1960 700")}
  ${courbe("M1560 -40C1600 120 1720 220 1960 250", 0.6)}
  <rect y="10" width="1920" height="2" fill="${or}"/><rect y="16" width="1920" height="1" fill="${filet}" opacity=".6"/>
  <rect y="1068" width="1920" height="2" fill="${or}"/><rect y="1063" width="1920" height="1" fill="${filet}" opacity=".6"/>`;
}

/** Un panneau du décor : bleu nuit à demi transparent, bordé d'or comme les cadres du match. */
const panneau = (x: Case, r = 14) =>
  rect(x, r, `fill="${COULEURS_ECRANS.panneau}" fill-opacity=".72" stroke="${COULEURS_ECRANS.or}" stroke-opacity=".85" stroke-width="2"`);

export function svgDecorDecklist(): string {
  const c = CASES_DECKLIST;
  const { or } = COULEURS_ECRANS;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">${fondSombre()}
  ${panneau(c.logo)}
  ${panneau(c.panneauGauche, 16)}${panneau(c.panneauGrille, 16)}
  <rect x="375" y="61.5" width="560" height="2" fill="${or}"/>
  <rect x="929" y="56.5" width="12" height="12" transform="rotate(45 935 62.5)" fill="none" stroke="${or}" stroke-width="2"/>
  <rect x="944" y="61.5" width="40" height="2" fill="${or}" opacity=".6"/>
</svg>`;
}

/** Repères du gabarit decklist : ce que le site pose sur le décor. */
export function svgReperesDecklist(): string {
  const c = CASES_DECKLIST;
  const trait = `fill="none" stroke="#e0218a" stroke-width="2" stroke-dasharray="8 6"`;
  const cartes = casesGrille(24).map((x) => rect(x, 8, trait)).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
  ${[c.logo, c.etiquette, c.classement, c.titre, c.legende, c.champion].map((x) => rect(x, 6, trait)).join("")}${cartes}
</svg>`;
}

// ─── Écran metagame ─────────────────────────────────────────────────────────────
// Mesuré sur le jour 2 (VOD zBmcMGjS910, 2380 s) : le titre en haut à droite, six colonnes
// de 222 px tous les 247 px, le total à droite. L'officiel y pose une illustration de Riot ;
// chez nous, le logo du streamer.

export const COLONNE_METAGAME = { largeur: 222, ecart: 25, max: 6 } as const;

export const CASES_METAGAME = {
  titre: { left: 117, top: 38, width: 1676, height: 112 },
  colonnes: { left: 117, top: 213, width: 1457, height: 726 },
  total: { left: 1627, top: 700, width: 241, height: 44 },
  inconnues: { left: 1627, top: 752, width: 241, height: 30 },
  logo: { left: 1627, top: 800, width: 241, height: 200 },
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

export function svgDecorMetagame(): string {
  const { or } = COULEURS_ECRANS;
  const c = CASES_METAGAME;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">${fondSombre()}
  <rect x="810" y="164" width="885" height="2" fill="${or}"/>
  <rect x="1689" y="159" width="12" height="12" transform="rotate(45 1695 165)" fill="none" stroke="${or}" stroke-width="2"/>
  ${panneau({ left: c.logo.left - 12, top: c.total.top - 24, width: c.logo.width + 24, height: c.logo.top + c.logo.height - c.total.top + 36 }, 16)}
</svg>`;
}

export function svgReperesMetagame(): string {
  const c = CASES_METAGAME;
  const trait = `fill="none" stroke="#e0218a" stroke-width="2" stroke-dasharray="8 6"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
  ${[c.titre, c.total, c.inconnues, c.logo, ...colonnesMetagame(6)].map((x) => rect(x, 8, trait)).join("")}
</svg>`;
}

/**
 * Les images que `npm run gen:decor` écrit dans `public/stream/`, chacune à sa taille,
 * avec son gabarit Photoshop et le nom de ses calques (en anglais, comme les gabarits du
 * match : ils servent à des streamers de partout). Le script et l'empreinte lisent la
 * même liste.
 */
export const sourcesDecorEcrans = () => ({
  plaque_caster: {
    svg: svgPlaqueCaster(),
    reperes: svgReperesPlaqueCaster(),
    largeur: PLAQUE_CASTER.largeur,
    hauteur: PLAQUE_CASTER.hauteur,
    gabarit: "gabarit_caster.psd",
    calqueFond: "<- REPLACE THIS PLATE (one plate per caster)",
    calqueReperes: "Guide: name area, and the part the logo emblem covers on the first plate (keep hidden)",
  },
  decor_decklist: {
    svg: svgDecorDecklist(),
    reperes: svgReperesDecklist(),
    largeur: 1920,
    hauteur: 1080,
    gabarit: "gabarit_decklist.psd",
    calqueFond: "<- REPLACE THIS BACKGROUND (cards, player name and logo are placed by the site)",
    calqueReperes: "Guide: logo, tags, player name, Legend, champion and card areas (keep hidden)",
  },
  decor_metagame: {
    svg: svgDecorMetagame(),
    reperes: svgReperesMetagame(),
    largeur: 1920,
    hauteur: 1080,
    gabarit: "gabarit_metagame.psd",
    calqueFond: "<- REPLACE THIS BACKGROUND (title, Legend columns, total and logo are placed by the site)",
    calqueReperes: "Guide: title, the six Legend columns, total and logo areas (keep hidden)",
  },
});
