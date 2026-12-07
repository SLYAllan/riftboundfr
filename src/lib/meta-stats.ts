export interface TrancheMeta {
  legendName: string;
  tournament: string;
  set: string;
  count: number;
  /** Joueurs de la Légende finis dans les 10 % de tête du tournoi (`meta-parts.json`). */
  coupe?: number;
  /** Tournoi joué depuis le dernier ban. */
  apresBan: boolean;
}

export interface FiltresMeta {
  tournoi: string;
  set: string;
  periode: "apres" | "avant" | "tout";
}

export function calculerMeta(tranches: TrancheMeta[], filtres: FiltresMeta) {
  const selection = tranches.filter((tranche) => {
    if (filtres.tournoi !== "all" && tranche.tournament !== filtres.tournoi) return false;
    if (filtres.set !== "all" && tranche.set !== filtres.set) return false;
    if (filtres.periode !== "tout" && tranche.apresBan !== (filtres.periode === "apres")) return false;
    return true;
  });

  const totalDecks = selection.reduce((total, tranche) => total + tranche.count, 0);
  const totalCoupe = selection.reduce((total, tranche) => total + (tranche.coupe ?? 0), 0);
  const parLegende = new Map<string, { joueurs: number; coupe: number }>();
  for (const tranche of selection) {
    const e = parLegende.get(tranche.legendName) ?? { joueurs: 0, coupe: 0 };
    e.joueurs += tranche.count;
    e.coupe += tranche.coupe ?? 0;
    parLegende.set(tranche.legendName, e);
  }

  const arrondi = (n: number) => Math.round(n * 10) / 10;
  const legendes = [...parLegende].map(([legendName, { joueurs, coupe }]) => ({
    legendName,
    deckCount: joueurs,
    popularity: totalDecks ? arrondi((joueurs / totalDecks) * 100) : 0,
    /** Part de ses joueurs finis dans les 10 % de tête, en %. */
    conversion: joueurs ? arrondi((coupe / joueurs) * 100) : 0,
  }));
  legendes.sort((a, b) => b.deckCount - a.deckCount || a.legendName.localeCompare(b.legendName));

  // La moyenne du format sert de repère : une Légende au-dessus fait mieux que le champ.
  const conversionMoyenne = totalDecks ? arrondi((totalCoupe / totalDecks) * 100) : 0;
  return { totalDecks, legendes, conversionMoyenne };
}
