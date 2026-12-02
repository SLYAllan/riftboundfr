/** Ce que la popup, la page d'options et le script de page partagent. */

export interface LigneStock {
  idProduct: number | null;
  idArticle: string | null;
  nom: string;
  extension: string | null;
  numero: string | null;
  langue: "FR" | "EN" | "CN";
  etat: "MT" | "NM" | "EX" | "GD" | "LP" | "PL";
  foil: boolean;
  signe: boolean;
  prix: number;
  quantite: number;
  url: string | null;
}

export interface Reglages {
  site: string;
  jeton: string;
}

export async function lireReglages(): Promise<Reglages> {
  const r = await chrome.storage.local.get(["site", "jeton"]);
  return { site: (r.site as string) || "https://riftboundfrance.fr", jeton: (r.jeton as string) || "" };
}

/** Les lignes accumulées page après page, rangées par article : relire une page ne les double pas. */
export async function lireLignes(): Promise<LigneStock[]> {
  const r = await chrome.storage.local.get("lignes");
  return Array.isArray(r.lignes) ? (r.lignes as LigneStock[]) : [];
}

export function cleLigne(l: LigneStock): string {
  return l.idArticle ?? [l.idProduct, l.extension, l.numero, l.nom, l.langue, l.etat, l.foil, l.signe].join("|");
}

export async function ajouterLignes(nouvelles: LigneStock[]): Promise<number> {
  const parCle = new Map((await lireLignes()).map((l) => [cleLigne(l), l]));
  for (const l of nouvelles) parCle.set(cleLigne(l), l);
  await chrome.storage.local.set({ lignes: [...parCle.values()] });
  return parCle.size;
}

export async function viderLignes(): Promise<void> {
  await chrome.storage.local.set({ lignes: [] });
}

export type Reponse<T> = { ok: true; data: T } | { ok: false; erreur: string };

/**
 * Tout appel au site passe par le service worker : depuis la page Cardmarket, le
 * navigateur bloquerait la requête (autre origine), alors que l'extension a le droit
 * d'appeler riftboundfrance.fr.
 */
export function appelSite<T>(methode: "GET" | "POST", chemin: string, corps?: unknown): Promise<Reponse<T>> {
  return chrome.runtime.sendMessage({ type: "api", methode, chemin, corps });
}

/** « 1,50 € », « 1.234,56 € » → centimes. */
export function lirePrix(texte: string): number | null {
  const m = texte.replace(/\s/g, "").match(/(\d{1,3}(?:[. ]\d{3})*|\d+),(\d{2})/);
  if (m) return Number(m[1].replace(/[. ]/g, "")) * 100 + Number(m[2]);
  const n = texte.match(/(\d+)(?:\.(\d{2}))?/);
  return n ? Number(n[1]) * 100 + Number(n[2] ?? 0) : null;
}

export function csv(lignes: (string | number | null)[][]): string {
  const champ = (v: string | number | null) => {
    const s = v == null ? "" : String(v);
    return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return lignes.map((l) => l.map(champ).join(",")).join("\r\n") + "\r\n";
}
