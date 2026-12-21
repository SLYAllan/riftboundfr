/**
 * Les sets de cartes tels que le visiteur les filtre : /cartes et la recherche du
 * deckbuilder. Un set qui sort s'ajoute ici, avant l'import : le filtre de /cartes ne
 * montre que les sets qui ont des cartes en base.
 *
 * À ne pas confondre avec `ORDRE_SETS` de `tournament-order.ts`, les sets joués en
 * tournoi : un set y entre à son premier tournoi, des semaines plus tard.
 */
export const SETS_CARTES: { cle: string; nom: string; codes: string[]; alias?: string[] }[] = [
  { cle: "origins", nom: "Origins", codes: ["OGN", "OGS"] },
  { cle: "spiritforged", nom: "Spiritforged", codes: ["SFD"] },
  { cle: "unleashed", nom: "Unleashed", codes: ["UNL"] },
  { cle: "vendetta", nom: "Vendetta", codes: ["VEN"] },
  { cle: "radiance", nom: "Radiance", codes: ["RAD"] },
  { cle: "legacy", nom: "Legacy", codes: ["LGC"], alias: ["heritage", "héritage"] },
];

export const CODES_PROMO = ["PR", "OPP", "JDG"];

/** Les codes d'un set d'après ce que tape ou choisit le visiteur ; à défaut, le mot lui-même en majuscules. */
export function codesDuSet(choix: string): string[] {
  const mot = choix.toLowerCase();
  if (mot === "promo") return CODES_PROMO;
  return SETS_CARTES.find((s) => s.cle === mot || s.alias?.includes(mot))?.codes ?? [choix.toUpperCase()];
}
