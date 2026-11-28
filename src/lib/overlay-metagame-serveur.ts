import "server-only";
import { lireClassement, lireJoueursRonde, lireTournoiUvs, memoireReleves } from "./overlay-metagame";

/**
 * La relève d'un tournoi sur l'API publique d'UVS, côté serveur : l'API ne renvoie pas
 * `Access-Control-Allow-Origin` pour notre domaine, le navigateur ne peut pas l'appeler.
 * Vérifié le 28 novembre 2026 depuis un poste ordinaire, pas depuis le serveur de
 * production, que le pare-feu de Cloudflare peut traiter autrement.
 */

const BASE = "https://api.cloudflare.riftbound.uvsgames.com/hydraproxy/api/v2/";
const ENTETES = { "User-Agent": "riftboundfrance-overlay", Accept: "application/json" };
// 500 lignes par page, accepté par l'API : un tournoi tient d'ordinaire en une page. La
// borne de pages protège d'une API qui renverrait toujours une page suivante.
const PAR_PAGE = 500;
const PAGES_MAX = 20;
const FRAICHEUR = 60_000;
const ATTENTE_ECHEC = 30_000;
// « Actualiser » au tableau de bord : une relève forcée au plus toutes les 15 s par tournoi.
const RELANCE_MIN = 15_000;

export interface Releve {
  champ: { id: number; legende: string | null }[];
  classement: { id: number; rang: number }[] | null;
  coupe: number;
}

async function lire(chemin: string): Promise<unknown> {
  const r = await fetch(BASE + chemin, { headers: ENTETES, cache: "no-store", signal: AbortSignal.timeout(10_000) });
  if (!r.ok) throw new Error(`Le site du tournoi répond ${r.status}`);
  try {
    return await r.json();
  } catch {
    // Un défi Cloudflare rend une page HTML avec un 200 ou un 403 : on le dit tel quel.
    throw new Error("Le site du tournoi a rendu une page illisible");
  }
}

async function toutesLesPages(chemin: string): Promise<unknown[]> {
  const pages: unknown[] = [];
  let page = 1;
  for (let i = 0; i < PAGES_MAX && page; i++) {
    const p = await lire(`${chemin}?page=${page}&page_size=${PAR_PAGE}`);
    pages.push(p);
    const suivante = (p as { next?: unknown })?.next;
    page = typeof suivante === "number" ? suivante : 0;
  }
  return pages;
}

export async function releverTournoiUvs(id: number): Promise<Releve> {
  const { rondeChamp, rondeClassement, coupe } = lireTournoiUvs(await lire(`events/${id}/`));
  const champ = lireJoueursRonde(await toutesLesPages(`tournament-rounds/${rondeChamp}/matches/paginated/`));
  const classement = rondeClassement ? lireClassement(await toutesLesPages(`tournament-rounds/${rondeClassement}/standings/paginated/`)) : null;
  return { champ, classement, coupe };
}

/**
 * Le relevé d'un tournoi : gardé une minute (l'écran et le tableau de bord le demandent
 * toutes les 30 s), un échec retenté au plus toutes les 30 s, une seule relève en vol par
 * tournoi. Les règles sont dans `memoireReleves`, testée.
 */
// ponytail: mémoire du processus, une entrée par tournoi ; suffit pour un seul conteneur.
export const releveEnMemoire = memoireReleves(releverTournoiUvs, { fraicheur: FRAICHEUR, attenteEchec: ATTENTE_ECHEC, relanceMin: RELANCE_MIN });
