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
});
