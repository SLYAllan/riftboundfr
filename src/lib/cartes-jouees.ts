// Relatif : Vitest tourne sans configuration, donc sans l'alias « @/ ».
import { normalizeCardName } from "./card-printing";

/**
 * Les Légendes dont la fiche compte une carte (mission « Référence », 20 décembre 2026) :
 * la fiche produit d'une carte en boutique dit qui la joue et à quelle part des listes,
 * ce que les autres boutiques ne savent pas. Les chiffres viennent des fiches Légende
 * (`npm run maj:stats`), jamais d'un calcul ici. Une fiche qui tait ses cartes (pas de
 * `setDesChiffres`, voir AGENTS.md) ne compte pas : ses chiffres seraient d'un autre set.
 */
export interface FicheCartes {
  legendName: string;
  setDesChiffres?: string | null;
  keyCards?: { name: string; role: string; noyau?: boolean }[];
}

export interface Joueur {
  legende: string;
  role: string;
  noyau: boolean;
  part: number | null;
}

/** « Cœur du deck, 96 % des listes, 3 exemplaires » → 96. */
const partDuRole = (role: string) => {
  const m = role.match(/(\d+(?:[.,]\d+)?)\s*%/);
  return m ? Number(m[1].replace(",", ".")) : null;
};

export function legendesQuiJouent(nomCarte: string, fiches: FicheCartes[]): Joueur[] {
  const cle = normalizeCardName(nomCarte);
  const sortie: Joueur[] = [];
  for (const f of fiches) {
    if (!f.setDesChiffres) continue;
    const k = f.keyCards?.find((c) => normalizeCardName(c.name) === cle);
    if (k) sortie.push({ legende: f.legendName, role: k.role, noyau: !!k.noyau, part: partDuRole(k.role) });
  }
  return sortie.sort((a, b) => Number(b.noyau) - Number(a.noyau) || (b.part ?? 0) - (a.part ?? 0));
}
