import type { Prisma } from "@prisma/client";
import { BANNED_CARD_NAMES } from "./banned-cards";
import { SET_EN_COURS } from "./tournament-order";
import { TOURNAMENTS } from "./tournament-flags";
import { DERNIER_BAN } from "./apres-ban";

export interface FiltresDecks {
  cat?: "bestof" | "guide" | "all";
  legend?: string;
  set?: string;
  tournament?: string;
  q: string;
  // Sans `sort`, on trie par placement : un visiteur qui arrive sur /decks veut
  // voir ce qui a gagné, pas ce qui vient d'être importé. « Récents » devient donc
  // une valeur explicite, sinon il n'y aurait plus moyen de la demander.
  sort?: "popular" | "placement" | "recent" | "accessible";
  owned: boolean;
  /** Écarte les listes qui jouent une carte interdite aujourd'hui. */
  legales?: boolean;
  /** Listes jouées depuis le dernier ban, avant lui, ou toutes. */
  ban: PeriodeBan;
  offset: number;
}

export type PeriodeBan = "apres" | "avant" | "tout";

/** Les tournois joués le jour du dernier ban ou après. */
export function tournoisDepuisBan(ban: string = DERNIER_BAN): string[] {
  return Object.entries(TOURNAMENTS).filter(([, t]) => t.date && t.date >= ban).map(([cle]) => cle);
}

/**
 * Un nom de tournoi qui n'est pas exactement une clé de `tournament-flags.ts`
 * (« Sydney RQ 2026 » contre « RQ Sydney 2026 ») : on retombe sur l'inclusion, comme
 * le corpus des stats. Sert à /meta et aux tier lists.
 */
export function joueDepuisBan(tournoi: string, depuis: string[] = tournoisDepuisBan()): boolean {
  const bas = tournoi.toLowerCase();
  return depuis.some((k) => bas.includes(k.toLowerCase()));
}

/**
 * Depuis le ban par défaut, sur le set en cours seulement, et seulement s'il a déjà
 * un tournoi d'après le ban : sinon /decks s'ouvrait sur une page vide au
 * lendemain de chaque ban. Même règle d'intention que `setParDefaut` : un lien venu
 * de /legendes demande les listes d'une Légende, pas celles d'une période.
 */
export function banParDefaut(params: Record<string, string | undefined>, ban: string = DERNIER_BAN): PeriodeBan {
  if (params.ban === "apres" || params.ban === "avant" || params.ban === "tout") return params.ban;
  if (setParDefaut(params) !== SET_EN_COURS || intentionDejaPosee(params)) return "tout";
  const setAJoueApres = Object.values(TOURNAMENTS).some((t) => t.set === SET_EN_COURS && t.date && t.date >= ban);
  return setAJoueApres ? "apres" : "tout";
}

export interface DeckListe {
  id: string;
  slug: string;
  title: string;
  legendName: string;
  legendId: string;
  playerName: string | null;
  authorName: string | null;
  placement: string | null;
  record: string | null;
  tournamentContext: string | null;
  tournamentTier: string | null;
  featured: boolean;
  setTag: string;
  sourceUrl: string | null;
  guide: string | null;
  createdAt: string;
  description: string | null;
  format: string;
  likes: number;
  sourceArticle: { slug: string; title: string } | null;
  coverage?: { owned: number; required: number; missing: number };
  /** Ce qu'il reste à faire pour jouer ce deck. Rempli par le tri « accessible ». */
  accessibilite?: { palier: number; manquantes: number; eur: number | null };
  /** Cartes de la liste interdites aujourd'hui. Vide : la liste se joue encore. */
  interdites: string[];
}

export interface LotDecks {
  decks: DeckListe[];
  total: number;
  suivant: number | null;
}

/**
 * Cinq paliers, du deck jouable ce soir à celui qui reste à acheter.
 *
 * L'ordre est celui de la dépense à consentir, pas celui du nombre de cartes :
 * un deck à trois cartes près se complète en une commande, même chère, alors
 * qu'un deck à quinze cartes à 8 EUR reste un projet. C'est le classement que
 * fait un joueur devant sa boîte.
 */
export const PALIERS_ACCESSIBILITE = [
  "Jouable sans achat",
  "1 à 3 cartes à trouver",
  "Moins de 10 EUR à compléter",
  "Moins de 25 EUR à compléter",
  "Plus de 25 EUR à compléter",
] as const;

/** Le palier d'un deck : 0 = jouable tout de suite, 4 = le reste. */
export function palierAccessibilite(manquantes: number, eur: number | null): number {
  if (manquantes <= 0) return 0;
  if (manquantes <= 3) return 1;
  // Un prix inconnu n'est pas un prix bas : la carte n'est pas au catalogue, donc
  // on ne sait pas la trouver. Le deck part au dernier palier plutôt que de
  // passer devant ceux qu'on peut vraiment compléter.
  if (eur == null) return PALIERS_ACCESSIBILITE.length - 1;
  if (eur < 10) return 2;
  if (eur < 25) return 3;
  return PALIERS_ACCESSIBILITE.length - 1;
}

/**
 * Place affichée d'un deck. `placement` est du texte en base, écrit à l'anglaise
 * par les sources (« 9th », « 71st ») : la page française affichait « 9th ». On ne
 * touche qu'à l'affichage, jamais à la donnée ; une forme inconnue passe telle quelle.
 */
export function afficherPlacement(placement: string, langue: string): string {
  if (langue !== "fr") return placement;
  const m = /^(\d+)(?:st|nd|rd|th)$/i.exec(placement.trim());
  if (!m) return placement;
  return m[1] === "1" ? "1er" : `${m[1]}e`;
}

export function comparerPlacements(a: string | null, b: string | null): number {
  const rangA = a ? Number.parseInt(a, 10) : Number.POSITIVE_INFINITY;
  const rangB = b ? Number.parseInt(b, 10) : Number.POSITIVE_INFINITY;
  return rangA - rangB;
}

/**
 * Le set en cours par défaut, mais seulement sur la vue de départ. Un lien qui porte déjà
 * une intention (Légende, tournoi, best-of, recherche) ne doit pas se faire vider
 * par un set qu'il n'a pas demandé : aucun des 431 decks best-of n'est en Vendetta,
 * et « Best of » rendait « Aucun deck ». Même piège pour `/decks?legend=` venu de
 * `/legendes` et de la tier list.
 */
export function setParDefaut(params: Record<string, string | undefined>): string | undefined {
  if (params.set === "all") return undefined;
  if (params.set) return params.set;
  return intentionDejaPosee(params) ? undefined : SET_EN_COURS;
}

function intentionDejaPosee(params: Record<string, string | undefined>): boolean {
  return (
    params.cat === "community" ||
    params.cat === "bestof" ||
    Boolean(params.legend) ||
    Boolean(params.tournament) ||
    Boolean((params.q ?? "").trim())
  );
}

export function lireFiltresDecks(params: Record<string, string | undefined>): FiltresDecks {
  const offset = Number.parseInt(params.offset ?? "0", 10);
  return {
    cat: params.cat === "bestof" || params.cat === "guide" || params.cat === "all" ? params.cat : undefined,
    legend: params.legend || undefined,
    set: setParDefaut(params),
    tournament: params.tournament || undefined,
    q: (params.q ?? "").trim(),
    sort:
      params.sort === "popular" || params.sort === "placement" || params.sort === "recent" || params.sort === "accessible"
        ? params.sort
        : undefined,
    owned: params.owned === "1",
    legales: params.legales === "1",
    ban: banParDefaut(params),
    offset: Number.isFinite(offset) && offset > 0 ? offset : 0,
  };
}

export function parametresDecks(filtres: FiltresDecks): URLSearchParams {
  const params = new URLSearchParams();
  if (filtres.cat) params.set("cat", filtres.cat);
  if (filtres.legend) params.set("legend", filtres.legend);
  if (filtres.set) params.set("set", filtres.set);
  if (filtres.tournament) params.set("tournament", filtres.tournament);
  if (filtres.q) params.set("q", filtres.q);
  if (filtres.sort) params.set("sort", filtres.sort);
  if (filtres.owned) params.set("owned", "1");
  if (filtres.legales) params.set("legales", "1");
  // Toujours écrit, « tout » compris : absent, la page suivante retombait sur
  // le défaut « depuis le ban ».
  params.set("ban", filtres.ban);
  if (filtres.offset) params.set("offset", String(filtres.offset));
  return params;
}

export function modifierParametresDecks(
  courants: URLSearchParams,
  changements: Record<string, string | null>,
): URLSearchParams {
  const suivants = new URLSearchParams(courants);
  // Le set en cours est IMPLICITE tant que l'URL ne le porte pas (`setParDefaut`).
  // Choisir une Légende pose une « intention », et `setParDefaut` cesse alors de
  // l'appliquer : le menu affichait le set en cours, et il sautait sur « Tous les sets »
  // tout seul, en même temps que la Légende. On fige donc le set AFFICHÉ dans
  // l'URL dès qu'un autre filtre bouge. Les liens de catégorie posent `set`
  // eux-mêmes et gardent leur règle : « Best of » doit bien vider le set, aucun
  // des 431 decks best-of n'étant en Vendetta.
  if (!("set" in changements) && !courants.get("set")) {
    const affiche = setParDefaut(Object.fromEntries(courants));
    if (affiche) suivants.set("set", affiche);
  }
  // Même piège pour la période : choisir une Légende la faisait passer à « tout ».
  if (!("ban" in changements) && !courants.get("ban") && banParDefaut(Object.fromEntries(courants)) === "apres") {
    suivants.set("ban", "apres");
  }
  for (const [nom, valeur] of Object.entries(changements)) {
    if (valeur) suivants.set(nom, valeur);
    else suivants.delete(nom);
  }
  suivants.delete("offset");
  return suivants;
}

export function construireWhere(filtres: FiltresDecks): Prisma.DeckWhereInput {
  const where: Prisma.DeckWhereInput = { published: true };
  if (filtres.cat === "guide") where.guide = { not: null };
  else if (filtres.cat === "bestof") where.featured = true;
  // Hors du bloc ci-dessus : sinon `?cat=guide&tournament=X` perdait le tournoi.
  if (filtres.tournament) where.tournamentContext = filtres.tournament;
  if (filtres.legend) where.legendName = { contains: filtres.legend, mode: "insensitive" };
  if (filtres.set) where.setTag = filtres.set;
  // Hors de `AND` : la recherche y pose déjà son `cards: { some }`, les deux
  // conditions portent sur la même relation sans se gêner.
  if (filtres.legales) where.cards = { none: { card: { name: { in: [...BANNED_CARD_NAMES] } } } };
  if (filtres.ban !== "tout") {
    const depuis = tournoisDepuisBan();
    const jourDuBan = new Date(DERNIER_BAN);
    // Un deck sans tournoi se date à sa création. « Avant » s'écrit en clair plutôt
    // qu'en NOT : en SQL, `NULL IN (…)` vaut NULL, et le NOT écartait aussi ces decks.
    where.OR = filtres.ban === "apres"
      ? [{ tournamentContext: { in: depuis } }, { tournamentContext: null, createdAt: { gte: jourDuBan } }]
      : [{ tournamentContext: { not: null, notIn: depuis } }, { tournamentContext: null, createdAt: { lt: jourDuBan } }];
  }
  if (filtres.q) {
    const like = { contains: filtres.q, mode: "insensitive" as const };
    where.AND = [{ OR: [
      { title: like }, { legendName: like }, { playerName: like },
      { tournamentContext: like }, { cards: { some: { card: { name: like } } } },
    ] }];
  }
  return where;
}
