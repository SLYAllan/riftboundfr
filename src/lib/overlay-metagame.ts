import { nomEtTitre, type LigneManuelle } from "./overlay";

/**
 * Le metagame d'un tournoi : combien de joueurs par Légende, leur part du champ et leur
 * conversion. Les règles de comptage vivent ici ; la relève elle-même (réseau, mémoire)
 * est dans `overlay-metagame-serveur.ts`.
 *
 * La source est l'API publique du logiciel officiel des tournois (UVS), celle que lit son
 * « locator ». Elle n'est pas documentée : les formes lues ici ont été relevées le
 * 28 novembre 2026 sur le RC Europe (event 1227032). Une forme qui change lève une erreur
 * au lieu de compter faux.
 */

export interface LigneMetagame {
  legende: string;
  joueurs: number;
  /** Part des joueurs dont la Légende est connue, de 0 à 1. */
  part: number;
  /** Part de ses joueurs entrés dans la coupe, de 0 à 1 ; `null` tant qu'on ne peut pas la dire. */
  conversion: number | null;
}

export interface Metagame {
  lignes: LigneMetagame[];
  /** Tous les joueurs du champ, Légende inconnue comprise. */
  total: number;
  inconnues: number;
}

/** Ce que rend `/api/overlay/<jeton>/metagame`, lu par l'écran et par le tableau de bord. */
export type ReponseMetagame = Omit<Metagame, "lignes"> & {
  titre: string;
  source: "uvs" | "manuel";
  /** `portrait` : l'icône de la Légende de l'overlay, cadrée sur le visage ; `image` : sa carte, en secours. */
  lignes: (LigneMetagame & { image: string | null; portrait: string | null })[];
  coupe: number;
  /** Heure du dernier relevé réussi du tournoi, en ISO ; `null` pour la saisie à la main. */
  releveLe: string | null;
  erreur: string | null;
};

const FORME = "Réponse du tournoi inattendue";

/** L'identifiant d'un tournoi, depuis l'adresse du locator UVS ou un nombre seul. */
export function idTournoiUvs(lien: string): number | null {
  const texte = lien.trim();
  if (/^\d+$/.test(texte)) return Number(texte);
  const m = texte.match(/^https:\/\/locator\.riftbound\.uvsgames\.com\/events\/(\d+)(?:[/?#].*)?$/);
  return m ? Number(m[1]) : null;
}

type Ronde = { id: number; round_number: number; status: string };

/**
 * Les rondes à lire. Le champ se compte sur la PREMIÈRE ronde suisse : tous ceux qui ont
 * commencé, abandons compris ; les rondes du Top n'ont que huit joueurs et fausseraient
 * tout. La conversion se lit sur le classement de la DERNIÈRE ronde suisse, une fois
 * finie.
 */
export function lireTournoiUvs(evenement: unknown): { rondeChamp: number; rondeClassement: number | null; coupe: number } {
  const e = evenement as { tournament_phases?: { round_type?: string; rounds?: Ronde[]; number_of_rounds?: number | null; rank_required_to_enter_phase?: number | null }[]; top_cut_size?: number | null };
  if (!Array.isArray(e?.tournament_phases)) throw new Error(FORME);
  const phasesSuisses = e.tournament_phases.filter((p) => p.round_type === "SWISS" && Array.isArray(p.rounds));
  // Une phase n'est finie que si toutes ses rondes prévues existent et sont finies : UVS ne
  // crée peut-être une ronde qu'en l'appariant, et entre deux rondes la dernière listée est
  // finie alors que la phase continue. Une conversion lue là serait fausse, à l'antenne.
  const finie = (p: (typeof phasesSuisses)[number]) =>
    (p.rounds as Ronde[]).every((r) => r.status === "COMPLETE") && (typeof p.number_of_rounds !== "number" || (p.rounds as Ronde[]).length >= p.number_of_rounds);
  const suisses = phasesSuisses
    .flatMap((p) => p.rounds as Ronde[])
    .filter((r) => typeof r.id === "number" && typeof r.round_number === "number")
    .sort((a, b) => a.round_number - b.round_number);
  if (phasesSuisses.length === 0) throw new Error(FORME);
  // Les phases existent avant la première ronde : ce n'est pas une réponse inattendue, et le
  // tableau de bord doit le dire autrement.
  if (suisses.length === 0) throw new Error("Le tournoi n’a pas encore commencé");
  const derniere = suisses[suisses.length - 1];
  // `top_cut_size` est vide sur le RC Europe : la coupe y est la place qu'il faut pour
  // entrer dans la phase d'élimination.
  const elimination = e.tournament_phases.find((p) => p.round_type !== "SWISS" && typeof p.rank_required_to_enter_phase === "number");
  return {
    rondeChamp: suisses[0].id,
    rondeClassement: phasesSuisses.every(finie) ? derniere.id : null,
    coupe: typeof e.top_cut_size === "number" ? e.top_cut_size : (elimination?.rank_required_to_enter_phase ?? 0),
  };
}

type Statut = { id: number; deck_defining_card?: { name?: string } | null };

function resultats(pages: unknown[]): unknown[] {
  return pages.flatMap((p) => {
    const r = (p as { results?: unknown })?.results;
    if (!Array.isArray(r)) throw new Error(FORME);
    return r;
  });
}

/** Les joueurs d'une ronde, une fois chacun, avec la Légende déposée (ou `null`). */
export function lireJoueursRonde(pages: unknown[]): { id: number; legende: string | null }[] {
  const vus = new Map<number, string | null>();
  for (const match of resultats(pages)) {
    const relations = (match as { player_match_relationships?: { user_event_status?: Statut }[] }).player_match_relationships;
    if (!Array.isArray(relations)) throw new Error(FORME);
    for (const r of relations) {
      const s = r.user_event_status;
      if (typeof s?.id !== "number" || vus.has(s.id)) continue;
      vus.set(s.id, s.deck_defining_card?.name?.trim() || null);
    }
  }
  return [...vus].map(([id, legende]) => ({ id, legende }));
}

/** Le rang de chaque joueur dans un classement. */
export function lireClassement(pages: unknown[]): { id: number; rang: number }[] {
  return resultats(pages).flatMap((l) => {
    const ligne = l as { rank?: number; user_event_status?: { id?: number } };
    return typeof ligne.rank === "number" && typeof ligne.user_event_status?.id === "number" ? [{ id: ligne.user_event_status.id, rang: ligne.rank }] : [];
  });
}

const trier = (lignes: LigneMetagame[]) => lignes.sort((a, b) => b.joueurs - a.joueurs || a.legende.localeCompare(b.legende));

/**
 * La part d'une Légende se calcule sur les joueurs dont la Légende est connue : en début de
 * tournoi, quand la moitié n'a pas déposé son deck, les parts additionnées tombaient sinon
 * bien sous 100 %. Les inconnues se comptent à part, jamais rangées dans une Légende.
 */
export function compterMetagame(champ: { id: number; legende: string | null }[], classement: { id: number; rang: number }[] | null, coupe: number): Metagame {
  const parLegende = new Map<string, number[]>();
  for (const j of champ) {
    if (!j.legende) continue;
    parLegende.set(j.legende, [...(parLegende.get(j.legende) ?? []), j.id]);
  }
  const connus = champ.length - champ.filter((j) => !j.legende).length;
  const rangs = classement && coupe > 0 ? new Map(classement.map((c) => [c.id, c.rang])) : null;
  const lignes = [...parLegende].map(([legende, ids]) => ({
    legende,
    joueurs: ids.length,
    part: ids.length / connus,
    conversion: rangs ? ids.filter((id) => (rangs.get(id) ?? Infinity) <= coupe).length / ids.length : null,
  }));
  return { lignes: trier(lignes), total: champ.length, inconnues: champ.length - connus };
}

/** La saisie à la main du tableau de bord, comptée comme un tournoi : ni inconnue ni conversion. */
export function metagameManuel(lignes: LigneManuelle[]): Metagame {
  const total = lignes.reduce((n, l) => n + l.joueurs, 0);
  return {
    lignes: trier(lignes.filter((l) => l.joueurs > 0).map((l) => ({ legende: l.legende, joueurs: l.joueurs, part: l.joueurs / total, conversion: null }))),
    total,
    inconnues: 0,
  };
}

/**
 * Une mémoire des relevés, par tournoi. Un relevé réussi sert `fraicheur` ms ; un échec
 * n'est retenté qu'après `attenteEchec` ms ; deux lectures en même temps partagent la même
 * relève. Sans ça, un lien de tournoi faux faisait partir une requête vers UVS à chaque
 * lecture de l'écran ou du tableau de bord, sans limite : de quoi faire bannir le serveur
 * par Cloudflare, pour tous les streamers. En panne, on rend le dernier relevé réussi avec
 * l'erreur.
 */
export function memoireReleves<T>(
  relever: (id: number) => Promise<T>,
  {
    fraicheur,
    attenteEchec,
    relanceMin = attenteEchec,
    maintenant = Date.now,
  }: { fraicheur: number; attenteEchec: number; /** Écart minimal entre deux relèves forcées (« Actualiser »). */ relanceMin?: number; maintenant?: () => number },
): (id: number, options?: { forcer?: boolean }) => Promise<{ releve: T | null; le: number | null; erreur: string | null }> {
  const reussis = new Map<number, { le: number; releve: T }>();
  const echecs = new Map<number, { le: number; erreur: string }>();
  const enVol = new Map<number, Promise<void>>();
  const lancees = new Map<number, number>();
  return async (id, { forcer = false } = {}) => {
    const t = maintenant();
    const ok = reussis.get(id);
    const ko = echecs.get(id);
    const perime = !(ok && t - ok.le < fraicheur) && !(ko && t - ko.le < attenteEchec);
    // « Actualiser » passe outre la fraîcheur, jamais l'écart minimal : la route est publique.
    const force = forcer && t - (lancees.get(id) ?? -Infinity) >= relanceMin;
    if (perime || force) {
      let vol = enVol.get(id);
      if (!vol) {
        lancees.set(id, t);
        vol = relever(id)
          .then(
            (releve) => {
              reussis.set(id, { le: maintenant(), releve });
              echecs.delete(id);
            },
            (e: unknown) => {
              echecs.set(id, { le: maintenant(), erreur: e instanceof Error ? e.message : "Relève du tournoi impossible" });
            },
          )
          .finally(() => enVol.delete(id));
        enVol.set(id, vol);
      }
      await vol;
    }
    const r = reussis.get(id);
    const k = echecs.get(id);
    return { releve: r?.releve ?? null, le: r?.le ?? null, erreur: k && (!r || k.le >= r.le) ? k.erreur : null };
  };
}

/**
 * Le nom à montrer sur la colonne de chaque Légende : le champion seul (« Riven »), sauf
 * quand deux Légendes affichées ont le même champion (les deux Master Yi) : on garde alors
 * leur titre, sans quoi les deux colonnes se ressemblaient trait pour trait.
 */
export function libellesLegendes(noms: string[]): string[] {
  const courts = noms.map((n) => nomEtTitre(n)[0]);
  return noms.map((n, i) => (courts.filter((c) => c === courts[i]).length > 1 ? n : courts[i]));
}
