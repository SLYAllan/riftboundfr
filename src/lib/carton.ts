/**
 * Le carton glissé dans les colis de la boutique (chantier 6, décembre 2026) : la mise en
 * page, en millimètres, comptés depuis le coin haut gauche du format fini. Le fond déborde
 * dans le fond perdu. `scripts/gen-carton.mts` la dessine deux fois, en PDF CMJN pour
 * l'imprimeur et en PNG pour la relire : une seule mise en page, deux rendus qui ne peuvent
 * pas diverger.
 *
 * Aucun logo, aucune marque ni illustration de Riot : sa politique (« Legal Jibber Jabber »)
 * les interdit sans licence écrite. Les textes viennent du site : le déroulé du tour est
 * celui du guide Débuter, la phrase sur les réserves celle des CGV.
 */

export type Cmjn = readonly [number, number, number, number];
export interface Couleur {
  cmjn: Cmjn;
  rvb: string;
}

// Les couleurs « Nuit » en CMJN : approchées à la main, à valider sur le BAT de l'imprimeur.
// Le fond reste sous 220 % d'encrage, le plafond le plus bas relevé (Printoclock).
// Le QR code est en noir seul : Exaprint l'exige pour les codes, un noir à quatre couleurs
// bave au moindre décalage et le téléphone ne lit plus.
export const COULEURS = {
  fond: { cmjn: [75, 35, 40, 70], rvb: "#0b2227" },
  aqua: { cmjn: [45, 0, 18, 0], rvb: "#85ced1" },
  corail: { cmjn: [0, 45, 35, 0], rvb: "#f99f90" },
  blanc: { cmjn: [0, 0, 0, 0], rvb: "#ffffff" },
  noir: { cmjn: [0, 0, 0, 100], rvb: "#000000" },
} as const satisfies Record<string, Couleur>;

export interface Format {
  nom: string;
  cote: number;
  fondPerdu: number;
  securite: number;
}

// 150 mm : la demande d'Allan. 93 mm : le seul carton rigide vendu en catalogue (sous-bock
// Printoclock, HelloPrint), qui passe dans toute enveloppe. Fond perdu et zone de sécurité :
// les plus grands relevés chez les imprimeurs (recherche du 20 décembre 2026).
export const FORMATS = {
  carre150: { nom: "150 x 150 mm", cote: 150, fondPerdu: 3, securite: 5 },
  sousBock93: { nom: "93 x 93 mm", cote: 93, fondPerdu: 2, securite: 3 },
} as const satisfies Record<string, Format>;

export type Element =
  | { genre: "rect"; x: number; y: number; l: number; h: number; couleur: Couleur }
  | { genre: "texte"; x: number; y: number; texte: string; police: "titre" | "texte"; taille: number; couleur: Couleur; largeur: number; aligne?: "gauche" | "centre" }
  | { genre: "qr"; x: number; y: number; cote: number; url: string };

export interface Face {
  format: Format;
  elements: Element[];
}

/** 3 cm au moins pour un QR code lu par téléphone (guide MOO), et 4 modules de marge blanche. */
export const QR_MIN_MM = 30;
export const QR_MARGE_MODULES = 4;

export const SITE_CARTON = "https://riftboundfrance.fr";

/** L'adresse du QR code : la page d'arrivée, marquée pour le tableau de bord des ventes. */
export function urlCarton(campagne: string): string {
  const c = campagne.toLowerCase().replace(/[^a-z0-9-]/g, "-");
  return `${SITE_CARTON}/boutique/colis?utm_source=carton&utm_medium=print&utm_campaign=${c}`;
}

// Le déroulé du tour, repris de /guides/debuter (src/app/guides/debuter/page.tsx) et raccourci
// pour tenir sur le carton. Changer l'un oblige à relire l'autre.
export const TOUR_DE_JEU: readonly { phase: string; desc: string }[] = [
  { phase: "Éveil", desc: "Remettez toutes vos cartes épuisées en position verticale. Elles sont de nouveau utilisables." },
  { phase: "Début de tour", desc: "Si vous contrôlez un champ de bataille, vous marquez 1 point par champ tenu (c'est le Contrôle)." },
  { phase: "Canalisation", desc: "Ajoutez 2 runes de votre deck de runes sur le plateau. Au tout premier tour, le second joueur en reçoit 3 pour compenser." },
  { phase: "Pioche", desc: "Piochez 1 carte de votre deck." },
  { phase: "Phase principale", desc: "Jouez des unités et des sorts, équipez vos unités et déplacez-les vers les champs de bataille." },
  { phase: "Fin de tour", desc: "Tous les dégâts sur les unités sont soignés." },
];

// La phrase des CGV sur la remise du colis (src/lib/cgv.ts).
export const RESERVES = "À la remise, regarde l'état du colis. S'il est abîmé ou ouvert et qu'on te fait signer, écris des réserves précises.";

export interface Reglages {
  code: string;
  offre: string;
  campagne: string;
}

const fond = (f: Format): Element => ({ genre: "rect", x: -f.fondPerdu, y: -f.fondPerdu, l: f.cote + 2 * f.fondPerdu, h: f.cote + 2 * f.fondPerdu, couleur: COULEURS.fond });

/** Le panneau blanc du QR code, marge comprise, posé dans le coin bas droit de la zone sûre. */
function qrCoinBasDroit(f: Format, cote: number, url: string): Element[] {
  const x = f.cote - f.securite - cote;
  const y = f.cote - f.securite - cote;
  return [{ genre: "rect", x, y, l: cote, h: cote, couleur: COULEURS.blanc }, { genre: "qr", x, y, cote, url }];
}

export function recto(f: Format, r: Reglages): Face {
  const s = f.securite;
  const l = f.cote - 2 * s;
  if (f.cote >= 120) {
    const qr = 50;
    return {
      format: f,
      elements: [
        fond(f),
        { genre: "texte", x: s, y: s, texte: "RIFTBOUND FRANCE", police: "titre", taille: 9, couleur: COULEURS.aqua, largeur: l },
        { genre: "texte", x: s, y: s + 12, texte: "Merci pour ta commande", police: "titre", taille: 22, couleur: COULEURS.blanc, largeur: l },
        { genre: "texte", x: s, y: s + 34, texte: "UwUTCG, la boutique de Riftbound France", police: "texte", taille: 10, couleur: COULEURS.aqua, largeur: l },
        { genre: "texte", x: s, y: f.cote - s - qr, texte: "Ta prochaine commande", police: "texte", taille: 10, couleur: COULEURS.blanc, largeur: l - qr - 6 },
        { genre: "texte", x: s, y: f.cote - s - qr + 8, texte: r.offre, police: "titre", taille: 16, couleur: COULEURS.corail, largeur: l - qr - 6 },
        { genre: "texte", x: s, y: f.cote - s - qr + 28, texte: "avec le code", police: "texte", taille: 10, couleur: COULEURS.blanc, largeur: l - qr - 6 },
        { genre: "texte", x: s, y: f.cote - s - qr + 36, texte: r.code, police: "titre", taille: 20, couleur: COULEURS.blanc, largeur: l - qr - 6 },
        { genre: "texte", x: f.cote - s - qr, y: f.cote - s - qr - 12, texte: "Scanne : decks du moment et boutique", police: "texte", taille: 8, couleur: COULEURS.aqua, largeur: qr },
        ...qrCoinBasDroit(f, qr, urlCarton(r.campagne)),
      ],
    };
  }
  const qr = 34;
  return {
    format: f,
    elements: [
      fond(f),
      { genre: "texte", x: s, y: s, texte: "Merci !", police: "titre", taille: 18, couleur: COULEURS.blanc, largeur: l },
      { genre: "texte", x: s, y: s + 10, texte: "UwUTCG, la boutique de Riftbound France", police: "texte", taille: 7, couleur: COULEURS.aqua, largeur: l },
      { genre: "texte", x: s, y: f.cote - s - qr, texte: r.offre, police: "titre", taille: 11, couleur: COULEURS.corail, largeur: l - qr - 4 },
      { genre: "texte", x: s, y: f.cote - s - qr + 15, texte: "code", police: "texte", taille: 7, couleur: COULEURS.blanc, largeur: l - qr - 4 },
      { genre: "texte", x: s, y: f.cote - s - qr + 20, texte: r.code, police: "titre", taille: 12, couleur: COULEURS.blanc, largeur: l - qr - 4 },
      ...qrCoinBasDroit(f, qr, urlCarton(r.campagne)),
    ],
  };
}

/** Verso « pratique » : la remise du colis, le service client, où nous suivre. */
export function versoInfos(f: Format): Face {
  const s = f.securite;
  const l = f.cote - 2 * s;
  const g = f.cote >= 120 ? 1 : 0.62;
  return {
    format: f,
    elements: [
      fond(f),
      { genre: "texte", x: s, y: s, texte: "Un souci avec ton colis ?", police: "titre", taille: 14 * g, couleur: COULEURS.blanc, largeur: l },
      { genre: "texte", x: s, y: s + 14 * g, texte: RESERVES, police: "texte", taille: 9 * g, couleur: COULEURS.blanc, largeur: l },
      { genre: "texte", x: s, y: s + 32 * g, texte: "Écris-nous : riftboundfrance.fr/service-client", police: "texte", taille: 9 * g, couleur: COULEURS.aqua, largeur: l },
      { genre: "texte", x: s, y: s + 56 * g, texte: "Les decks qui gagnent", police: "titre", taille: 14 * g, couleur: COULEURS.blanc, largeur: l },
      { genre: "texte", x: s, y: s + 70 * g, texte: "Tier list, fiches Légende, decks de tournoi et deckbuilder, en français : riftboundfrance.fr", police: "texte", taille: 9 * g, couleur: COULEURS.blanc, largeur: l },
      { genre: "texte", x: s, y: f.cote - s - 10 * g, texte: "X : @FRRiftbound", police: "titre", taille: 10 * g, couleur: COULEURS.aqua, largeur: l },
    ],
  };
}

/** Verso « aide de jeu », qu'on garde sur la table : le tour en six temps. */
export function versoTour(f: Format): Face {
  const s = f.securite;
  const l = f.cote - 2 * s;
  const elements: Element[] = [
    fond(f),
    { genre: "texte", x: s, y: s, texte: "Ton tour, en six temps", police: "titre", taille: 14, couleur: COULEURS.blanc, largeur: l },
  ];
  const pas = (f.cote - 2 * s - 26) / TOUR_DE_JEU.length;
  TOUR_DE_JEU.forEach((t, i) => {
    const y = s + 14 + i * pas;
    elements.push(
      { genre: "texte", x: s, y, texte: `${i + 1}. ${t.phase}`, police: "titre", taille: 9, couleur: COULEURS.aqua, largeur: l },
      { genre: "texte", x: s, y: y + 5, texte: t.desc, police: "texte", taille: 7.5, couleur: COULEURS.blanc, largeur: l },
    );
  });
  elements.push({ genre: "texte", x: s, y: f.cote - s - 5, texte: "Le guide complet : riftboundfrance.fr/guides/debuter", police: "texte", taille: 7.5, couleur: COULEURS.aqua, largeur: l });
  return { format: f, elements };
}

export const VARIANTES = {
  "merci-150": (r: Reglages) => [recto(FORMATS.carre150, r), versoInfos(FORMATS.carre150)],
  "aide-de-jeu-150": (r: Reglages) => [recto(FORMATS.carre150, r), versoTour(FORMATS.carre150)],
  "sous-bock-93": (r: Reglages) => [recto(FORMATS.sousBock93, r), versoInfos(FORMATS.sousBock93)],
} as const;
