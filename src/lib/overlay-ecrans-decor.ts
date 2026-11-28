/**
 * Géométrie et dessin des écrans du stream (casters, decklist, metagame), à côté de
 * `overlay-decor.ts` qui garde ceux du match. Même règle : les cases que le code remplit
 * et le décor sortent d'ici, pour tomber au même pixel. `npm run gen:decor` en tire les
 * images de `public/stream/` et les gabarits Photoshop.
 *
 * Mesures relevées sur la VOD du Regional Championship Europe (chaîne Riftbound), en
 * 1920x1080 : les plaques des casters au jour 1, vers 1268 s.
 *
 * Le module ne fait que du calcul : le navigateur l'importe.
 */
import { grilleDecklist } from "./overlay-decklist";

export type Case = { left: number; top: number; width: number; height: number };

export const COULEURS_ECRANS = {
  encre: "#092a4d",
  plaqueHaut: "#eef8fa",
  plaqueBas: "#dfe5ec",
  plaqueBord: "#cfe7ef",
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

/** La plaque blanc bleuté de l'officiel : un fond qui pâlit vers le bas, les bords plus bleus. */
export function svgPlaqueCaster(): string {
  const { plaqueHaut, plaqueBas, plaqueBord } = COULEURS_ECRANS;
  const { largeur, hauteur, rayon } = PLAQUE_CASTER;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${largeur}" height="${hauteur}" viewBox="0 0 ${largeur} ${hauteur}">
  <defs>
    <linearGradient id="haut-bas" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${plaqueHaut}"/><stop offset="1" stop-color="${plaqueBas}"/></linearGradient>
    <linearGradient id="bords" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${plaqueBord}" stop-opacity=".9"/><stop offset=".1" stop-color="#ffffff" stop-opacity=".35"/>
      <stop offset=".88" stop-color="#ffffff" stop-opacity=".35"/><stop offset="1" stop-color="${plaqueBord}" stop-opacity=".9"/>
    </linearGradient>
  </defs>
  <rect width="${largeur}" height="${hauteur}" rx="${rayon}" fill="url(#haut-bas)"/>
  <rect width="${largeur}" height="${hauteur}" rx="${rayon}" fill="url(#bords)"/>
  <rect x=".75" y=".75" width="${largeur - 1.5}" height="${hauteur - 1.5}" rx="${rayon - 0.75}" fill="none" stroke="#ffffff" stroke-opacity=".7" stroke-width="1.5"/>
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
  logo: { left: 60, top: 0, width: 225, height: 168 },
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
 * Fond clair des écrans plein écran, comme l'officiel : blanc bleuté, plus soutenu en bas
 * à droite, traversé de traînées de lumière. Sans illustration : celles de l'officiel
 * appartiennent à Riot, et le décor doit pouvoir passer sous n'importe quelle Légende.
 */
function fondClair(): string {
  const trainee = (d: string, largeur: number, opacite: number) => `<path d="${d}" fill="none" stroke="#ffffff" stroke-width="${largeur}" stroke-linecap="round" opacity="${opacite}"/>`;
  return `<defs>
    <linearGradient id="fond-clair" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#eef8fc"/><stop offset=".55" stop-color="#d9eef8"/><stop offset="1" stop-color="#bfe2f2"/>
    </linearGradient>
    <radialGradient id="halo" cx=".82" cy=".12" r=".5"><stop offset="0" stop-color="#ffffff" stop-opacity=".9"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1920" height="1080" fill="url(#fond-clair)"/>
  <rect width="1920" height="1080" fill="url(#halo)"/>
  ${trainee("M1180 -40C1420 160 1640 210 1980 160", 60, 0.35)}
  ${trainee("M1320 -60C1500 120 1700 160 1990 90", 18, 0.6)}
  ${trainee("M-60 1010C380 900 760 1010 1180 1120", 70, 0.3)}
  ${trainee("M1500 1120C1640 900 1800 840 1990 860", 34, 0.4)}
  ${trainee("M-40 140C120 60 220 40 360 -30", 26, 0.45)}`;
}

export function svgDecorDecklist(): string {
  const c = CASES_DECKLIST;
  const panneau = (x: Case) => rect(x, 16, `fill="#ffffff" fill-opacity=".32" stroke="#ffffff" stroke-opacity=".75" stroke-width="2"`);
  const or = "#c8a55c";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">${fondClair()}
  ${rect(c.logo, 14, `fill="#ffffff" fill-opacity=".55" stroke="#ffffff" stroke-opacity=".8" stroke-width="2"`)}
  ${panneau(c.panneauGauche)}${panneau(c.panneauGrille)}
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
  const or = "#c8a55c";
  const c = CASES_METAGAME;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">${fondClair()}
  <rect x="810" y="164" width="885" height="2" fill="${or}"/>
  <rect x="1689" y="159" width="12" height="12" transform="rotate(45 1695 165)" fill="none" stroke="${or}" stroke-width="2"/>
  ${rect({ left: c.logo.left - 12, top: c.total.top - 24, width: c.logo.width + 24, height: c.logo.top + c.logo.height - c.total.top + 36 }, 16, `fill="#ffffff" fill-opacity=".32" stroke="#ffffff" stroke-opacity=".75" stroke-width="2"`)}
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
