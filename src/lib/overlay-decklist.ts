import { normalizeCardName } from "./card-printing";
import { parseDeckCode, type ParsedDeckEntry } from "./deck-code";

/** Une carte de l'écran decklist : son image peut manquer, jamais son nom. */
export interface CarteEcran {
  nom: string;
  image: string | null;
  quantite: number;
  energie: number | null;
  /** Le type en base (`Unit`, `Spell`, `Gear`…) : il range la grille. */
  type: string | null;
}

export interface Decklist {
  legende: CarteEcran | null;
  champion: CarteEcran | null;
  cartes: CarteEcran[];
  /** Les champs de bataille : l'officiel les montre dans la grille, après le deck. */
  terrains: CarteEcran[];
  runes: CarteEcran[];
  /** Les noms collés qu'aucune carte de la base ne porte. Montrés, jamais jetés. */
  manquantes: string[];
}

type Trouvee = { nom: string; image: string | null; energie: number | null; type: string | null };

// L'ordre du stream officiel : les unités, puis les sorts, puis les équipements.
const ORDRE_TYPES = ["Unit", "Spell", "Gear"];
const rangType = (type: string | null) => {
  const i = ORDRE_TYPES.indexOf(type ?? "");
  return i < 0 ? ORDRE_TYPES.length : i;
};

/**
 * Ce que l'écran decklist montre d'un deck collé, comme le stream officiel : la Légende et
 * le champion à part, le deck principal, les champs de bataille, les runes. La réserve n'y
 * est pas. Une carte introuvable garde sa case et son nom : la cacher, c'était montrer un
 * deck qui n'est pas celui du joueur.
 */
export function composerDecklist(entrees: ParsedDeckEntry[], trouver: (nom: string) => Trouvee | null): Decklist {
  const manquantes: string[] = [];
  const parSection = new Map<ParsedDeckEntry["section"], Map<string, CarteEcran>>();
  for (const e of entrees) {
    if (e.section === "side") continue;
    const t = trouver(e.name);
    if (!t && !manquantes.includes(e.name)) manquantes.push(e.name);
    const nom = t?.nom ?? e.name;
    const section = parSection.get(e.section) ?? new Map<string, CarteEcran>();
    parSection.set(e.section, section);
    const deja = section.get(nom);
    if (deja) deja.quantite += e.quantity;
    else section.set(nom, { nom, image: t?.image ?? null, quantite: e.quantity, energie: t?.energie ?? null, type: t?.type ?? null });
  }
  const liste = (s: ParsedDeckEntry["section"]) => [...(parSection.get(s)?.values() ?? [])];
  // Par type, puis énergie croissante ; une carte sans énergie connue en dernier.
  const cartes = liste("main").sort(
    (a, b) => rangType(a.type) - rangType(b.type) || (a.energie ?? 99) - (b.energie ?? 99) || a.nom.localeCompare(b.nom),
  );
  return { legende: liste("legend")[0] ?? null, champion: liste("champion")[0] ?? null, cartes, terrains: liste("battlefield"), runes: liste("rune"), manquantes };
}

/**
 * Colonnes et rangées de la grille (deck, champs de bataille et runes ensemble). Jusqu'à 24
 * cases, les 8 x 3 de l'officiel ; au-delà on élargit jusqu'à 12 colonnes, puis on ajoute
 * des rangées, et les cartes rapetissent pour tout faire tenir sans en couper aucune.
 */
export function grilleDecklist(n: number): { colonnes: number; rangees: number } {
  if (n <= 24) return { colonnes: 8, rangees: 3 };
  const colonnes = Math.min(12, Math.ceil(n / 3));
  return { colonnes, rangees: Math.ceil(n / colonnes) };
}

/**
 * Faux si le deck collé porte une autre Légende que le joueur : c'est le deck du match
 * d'avant, resté en place quand le compagnon a changé de joueur.
 */
export function deckColleAuJoueur(deck: string, legendName: string): boolean {
  const legende = parseDeckCode(deck).entries.find((e) => e.section === "legend")?.name;
  if (!legende || !legendName) return true;
  return normalizeCardName(legende) === normalizeCardName(legendName);
}
