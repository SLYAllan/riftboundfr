import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * « Riftbound Showdown Budapest (2026-11-28) » devient « Riftbound Showdown Budapest,
 * 28 nov. » : la tuile de deck de la maquette Nuit écrit le tournoi et sa date ainsi.
 */
export function tournoiEtDate(contexte: string): string {
  const m = contexte.match(/^(.*?)\s*\((\d{4})-(\d{2})-(\d{2})\)$/);
  if (!m) return contexte;
  const date = new Date(Date.UTC(Number(m[2]), Number(m[3]) - 1, Number(m[4])));
  return `${m[1]}, ${date.toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" })}`;
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/** Fait redimensionner une image de carte par le CDN de Riot, au double de la largeur affichée.
 *  L'original pèse 800 Ko (PNG 744x1039) : le deckbuilder en chargeait 136 à
 *  l'ouverture pour des vignettes de 180 px. */
export function resized(url: string, w: number): string {
  if (!url.includes("cmsassets.rgpub.io")) return url;
  return `${url}${url.includes("?") ? "&" : "?"}w=${Math.round(w * 2)}&q=80&auto=format`;
}

// Une seule taille par usage : la grille du deckbuilder et le panneau du deck
// demandent la même adresse, donc une carte ajoutée au deck sort du cache.
export const LARGEUR_VIGNETTE = 180;
// Aperçu au survol et fenêtre de détail (256 px de large).
export const LARGEUR_GRANDE = 256;

export function formatDate(date: Date | string, locale = "fr-FR"): string {
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

// Fond neutre, la couleur ne vit que sur le texte (pas d'empilement fond+texte).
export function getRarityBgColor(rarity: string): string {
  const map: Record<string, string> = {
    Common: "bg-surface-raised text-rarity-common",
    Uncommon: "bg-surface-raised text-rarity-uncommon",
    Rare: "bg-surface-raised text-rarity-rare",
    Epic: "bg-surface-raised text-rarity-epic",
    Champion: "bg-surface-raised text-rarity-champion",
    Showcase: "bg-surface-raised text-rarity-legend",
    Promo: "bg-surface-raised text-rarity-champion",
  };
  return map[rarity] ?? "bg-surface-raised text-ink-secondary";
}

export function displayLegendName(name: string): string {
  return name.replace(/\s*\([^)]+\)\s*$/, "");
}

export const CARD_TYPES = ["Unit", "Spell", "Gear", "Rune", "Battlefield", "Legend"] as const;
export const RARITIES = ["Common", "Uncommon", "Rare", "Epic", "Showcase", "Promo"] as const;
