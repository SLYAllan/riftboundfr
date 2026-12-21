// Relatif : Vitest tourne sans configuration, donc sans l'alias « @/ ».
import type { Carte } from "./cardnexus";
import { buildOwnedByName, computeDeckCoverage } from "./collection";
import { contenuDeck, type DeckDeDepart } from "./decks-de-depart";
import { cartesInterdites } from "./banned-cards";
import { rangPlacement } from "./card-play";
import { RANG_MAX_PAS_CHER, type ListeClassee } from "./listes-classees";
import { normalizeCardName } from "./card-printing";

/**
 * Les kits : un ou deux préconstruits, plus les cartes qui manquent pour atteindre une
 * liste de tournoi réelle (chantier 5 de la mission « Référence », 21 décembre 2026).
 * Généralise `meilleureMontee` du guide des decks de départ : toutes les listes légales,
 * pas seulement celles de la même Légende, et deux préconstruits à la fois.
 *
 * Un kit vendu est la copie exacte de la liste visée (préconstruits + manquantes), jamais
 * une adaptation présentée comme une liste de tournoi : les cartes du préconstruit qui ne
 * servent pas sont rendues à part (`restantes`), à revendre à l'unité.
 */

/**
 * Un produit qu'on achète : un deck de champion contient un deck, une boîte « Showdown »
 * en contient deux. Prix public le plus bas relevé en France, pas le prix d'achat d'Allan
 * (recherche du 21 décembre 2026, docs/croissance/recherche/calendrier-et-preconstruits.md).
 */
export interface Preconstruit {
  nom: string;
  legendes: string[];
  prix: number;
  langue: "FR" | "EN";
  source: string;
}

export const PRECONSTRUITS: Preconstruit[] = [
  { nom: "Decks de confrontation Radiance (Seraphine contre Evelynn)", legendes: ["Seraphine, Starry-Eyed Songstress", "Evelynn, Agony's Embrace"], prix: 3495, langue: "FR", source: "philibertnet.com, 20-21 déc. 2026" },
  { nom: "Showdown Vendetta (Shen contre Zed)", legendes: ["Shen, Eye of Twilight", "Zed, Master of Shadows"], prix: 3990, langue: "EN", source: "play-in.com, 21 déc. 2026" },
  { nom: "Deck de champion Déchaînement Vi", legendes: ["Vi, Piltover Enforcer"], prix: 2290, langue: "FR", source: "philibertnet.com, 20-21 déc. 2026" },
  { nom: "Deck de champion Déchaînement Vex", legendes: ["Vex, Gloomist"], prix: 2290, langue: "FR", source: "philibertnet.com, 20-21 déc. 2026" },
  { nom: "Champion Deck Spiritforged Rumble", legendes: ["Rumble, Mechanized Menace"], prix: 2390, langue: "EN", source: "philibertnet.com, 20-21 déc. 2026" },
  { nom: "Champion Deck Spiritforged Fiora", legendes: ["Fiora, Grand Duelist"], prix: 2390, langue: "EN", source: "philibertnet.com, 20-21 déc. 2026" },
];

export interface Kit {
  produits: Preconstruit[];
  decks: DeckDeDepart[];
  contenu: Carte[];
  prix: number;
  /** Cartes que la liste officielle cite sans qu'on sache lesquelles : le contenu est incomplet. */
  inconnues: number;
}

/** Les kits possibles : chaque produit seul, puis chaque paire de produits. */
export function kitsPossibles(produits: Preconstruit[], decks: DeckDeDepart[]): Kit[] {
  const deckDe = (p: Preconstruit) => p.legendes.map((l) => decks.find((d) => d.legende.name === l)).filter((d): d is DeckDeDepart => !!d);
  const connus = produits.filter((p) => deckDe(p).length === p.legendes.length);
  const groupes = [...connus.map((p) => [p]), ...connus.flatMap((p, i) => connus.slice(i + 1).map((q) => [p, q]))];
  return groupes.map((g) => {
    const ds = g.flatMap(deckDe);
    return { produits: g, decks: ds, contenu: ds.flatMap(contenuDeck), prix: g.reduce((s, p) => s + p.prix, 0), inconnues: ds.reduce((s, d) => s + d.inconnues.reduce((t, x) => t + x.quantity, 0), 0) };
  });
}

export interface Ecart {
  communes: number;
  manquantes: Carte[];
  restantes: Carte[];
}

/** Ce que le kit fournit à la liste, ce qui manque, et ce qui reste du kit. Une carte se compte à son nom. */
export function comparer(contenu: Carte[], liste: Carte[]): Ecart {
  const possedees = buildOwnedByName(contenu.map((c) => ({ card: { cleanName: null, name: c.name }, quantity: c.quantity })));
  const { entries } = computeDeckCoverage(
    possedees,
    liste.map((c) => ({ cardId: c.riftboundId, name: c.name, section: "main", cleanName: null, quantity: c.quantity })),
  );
  const utilise = new Map<string, number>();
  let communes = 0;
  for (const e of entries) {
    const pris = e.required - e.missing;
    communes += pris;
    const k = normalizeCardName(e.name);
    utilise.set(k, (utilise.get(k) ?? 0) + pris);
  }
  const restantes: Carte[] = [];
  const parNom = new Map<string, Carte>();
  for (const c of contenu) {
    const k = normalizeCardName(c.name);
    const d = parNom.get(k);
    parNom.set(k, d ? { ...d, quantity: d.quantity + c.quantity } : { ...c });
  }
  for (const [k, c] of parNom) {
    const reste = c.quantity - (utilise.get(k) ?? 0);
    if (reste > 0) restantes.push({ ...c, quantity: reste });
  }
  return {
    communes,
    manquantes: entries.filter((e) => e.missing > 0).map((e) => ({ riftboundId: e.cardId, name: e.name, quantity: e.missing })),
    restantes,
  };
}

export interface Montee<T extends ListeClassee> {
  liste: T;
  ecart: Ecart;
  prixManquantes: number;
  enStock: number;
  aAjouter: number;
  total: number;
}

/**
 * Les listes qu'un kit atteint avec le moins de cartes à ajouter : classées dans les 16 premiers, sans carte
 * interdite (annoncée comprise), toutes les cartes manquantes ayant un prix. `stock` donne,
 * par nom normalisé, les exemplaires en vente directe chez UwUTCG.
 */
export function meilleuresMontees<T extends ListeClassee>(
  kit: Kit,
  listes: T[],
  chiffrer: (cartes: Carte[]) => { total: number; exemplairesSansPrix: number },
  stock: Map<string, number>,
  n = 5,
): Montee<T>[] {
  const sortie: Montee<T>[] = [];
  for (const l of listes) {
    if (rangPlacement(l.placement) > RANG_MAX_PAS_CHER) continue;
    if (cartesInterdites(l.noms).length > 0) continue;
    const ecart = comparer(kit.contenu, l.cartes);
    const { total, exemplairesSansPrix } = chiffrer(ecart.manquantes);
    if (exemplairesSansPrix > 0) continue;
    const aAjouter = ecart.manquantes.reduce((s, c) => s + c.quantity, 0);
    const enStock = ecart.manquantes.reduce((s, c) => s + Math.min(c.quantity, stock.get(normalizeCardName(c.name)) ?? 0), 0);
    sortie.push({ liste: l, ecart, prixManquantes: total, enStock, aAjouter, total: kit.prix / 100 + total });
  }
  // Le moins de cartes à ajouter d'abord : des decks de cartes courantes, vendues 0,02 € pièce
  // sur CardNexus (prix réels, vérifiés le 21 décembre 2026), passaient en tête d'un classement
  // au prix alors que le kit ne leur apportait rien. Le prix ne départage qu'à nombre égal.
  return sortie.sort((a, b) => a.aAjouter - b.aAjouter || a.total - b.total).slice(0, n);
}
