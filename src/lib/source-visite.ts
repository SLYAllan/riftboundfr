// Relatif : Vitest tourne sans configuration, donc sans l'alias « @/ ».
import { pagePrivee } from "./suivi-clics";

/**
 * D'où vient un visiteur : les paramètres UTM de son adresse d'arrivée, sinon le site qui
 * l'a envoyé. Relevé par le navigateur à l'arrivée (seulement après « Accepter » dans le
 * bandeau), puis écrit sur la commande au paiement (table OrderSource). Sans ça, on ne
 * savait pas si une vente venait de Google, d'un tweet ou du carton glissé dans le colis.
 */
export interface SourceVisite {
  source: string;
  medium: string | null;
  campaign: string | null;
  landing: string | null;
}

// Les sites connus, rangés sous un nom court ; un autre site garde son nom d'hôte.
const CONNUS: [RegExp, string, string][] = [
  [/(^|\.)google\.[a-z.]+$/, "google", "organic"],
  [/(^|\.)bing\.com$/, "bing", "organic"],
  [/(^|\.)duckduckgo\.com$/, "duckduckgo", "organic"],
  [/(^|\.)qwant\.com$/, "qwant", "organic"],
  [/(^|\.)ecosia\.org$/, "ecosia", "organic"],
  [/^(t\.co|(www\.|mobile\.)?(x|twitter)\.com)$/, "x", "social"],
  [/(^|\.)discord(app)?\.(com|gg)$/, "discord", "social"],
  [/(^|\.)youtube\.com$|^youtu\.be$/, "youtube", "social"],
  [/(^|\.)tiktok\.com$/, "tiktok", "social"],
  [/(^|\.)instagram\.com$/, "instagram", "social"],
  [/(^|\.)facebook\.com$/, "facebook", "social"],
  [/(^|\.)reddit\.com$/, "reddit", "social"],
  [/(^|\.)twitch\.tv$/, "twitch", "social"],
];

const MOT = /^[a-z0-9._-]{1,40}$/;

/** Une valeur UTM réduite à des lettres sûres : elle finit dans un tableau de l'admin. */
function propre(v: string | null): string | null {
  const n = v?.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9._-]/g, "").slice(0, 40);
  return n || null;
}

function cheminArrivee(url: URL): string | null {
  // Une page de commande porte une clé dans son adresse : on n'en garde rien.
  return pagePrivee(url.pathname) ? null : url.pathname.slice(0, 120);
}

/**
 * La source d'une arrivée sur le site, ou null si ce n'est pas une arrivée (on venait
 * déjà d'une page du site, sans UTM).
 */
export function sourceDeVisite(adresse: string, referent: string, origineSite: string): SourceVisite | null {
  let url: URL;
  try {
    url = new URL(adresse, origineSite);
  } catch {
    return null;
  }
  const landing = cheminArrivee(url);
  const utm = propre(url.searchParams.get("utm_source"));
  if (utm) {
    return { source: utm, medium: propre(url.searchParams.get("utm_medium")), campaign: propre(url.searchParams.get("utm_campaign")), landing };
  }
  if (!referent) return { source: "direct", medium: null, campaign: null, landing };
  let hote: string;
  try {
    const r = new URL(referent);
    if (r.origin === new URL(origineSite).origin) return null;
    hote = r.hostname.toLowerCase();
  } catch {
    return { source: "direct", medium: null, campaign: null, landing };
  }
  for (const [motif, nom, medium] of CONNUS) if (motif.test(hote)) return { source: nom, medium, campaign: null, landing };
  return { source: propre(hote.replace(/^www\./, "")) ?? "inconnue", medium: "referral", campaign: null, landing };
}

/** Relit une source envoyée par le navigateur : tout ce qui sort du format est refusé. */
export function lireSourceVisite(d: unknown): SourceVisite | null {
  if (!d || typeof d !== "object") return null;
  const o = d as Record<string, unknown>;
  const mot = (v: unknown) => (typeof v === "string" && MOT.test(v) ? v : null);
  const source = mot(o.source);
  if (!source) return null;
  const landing = typeof o.landing === "string" && /^\/[^?#\s]{0,119}$/.test(o.landing) && !pagePrivee(o.landing) ? o.landing : null;
  return { source, medium: mot(o.medium), campaign: mot(o.campaign), landing };
}
