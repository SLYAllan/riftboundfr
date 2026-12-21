import { describe, expect, it } from "vitest";
import { comparer, kitsPossibles, meilleuresMontees, type Preconstruit } from "./kits-preconstruits";
import type { DeckDeDepart } from "./decks-de-depart";
import type { ListeClassee } from "./listes-classees";

const c = (name: string, quantity: number) => ({ riftboundId: name.toLowerCase(), name, quantity });
const deck = (legende: string, principal: ReturnType<typeof c>[]): DeckDeDepart => ({
  set: "X", produit: "Deck", source: "", legende: { riftboundId: legende.toLowerCase(), name: legende }, principal, champsDeBataille: [], runes: [], inconnues: [],
});
const A = deck("Alpha, Un", [c("Bolt", 3), c("Shield", 2)]);
const B = deck("Beta, Deux", [c("Bolt", 1), c("Wall", 3)]);
const produits: Preconstruit[] = [
  { nom: "Deck A", legendes: ["Alpha, Un"], prix: 2000, langue: "FR", source: "" },
  { nom: "Deck B", legendes: ["Beta, Deux"], prix: 2500, langue: "FR", source: "" },
  { nom: "Deck C inconnu", legendes: ["Gamma, Trois"], prix: 1000, langue: "FR", source: "" },
];
const liste = (slug: string, cartes: ReturnType<typeof c>[], placement = "1st"): ListeClassee => ({
  slug, legende: "Alpha, Un", joueur: "J", placement, tournoi: "T", date: "2026-12-01", joueurs: 100, noms: cartes.map((x) => x.name), cartes,
});

describe("kitsPossibles", () => {
  it("chaque produit seul puis chaque paire, sans produit dont le contenu manque", () => {
    const kits = kitsPossibles(produits, [A, B]);
    expect(kits.map((k) => k.produits.map((p) => p.nom).join("+"))).toEqual(["Deck A", "Deck B", "Deck A+Deck B"]);
    expect(kits[2].prix).toBe(4500);
  });
});

describe("comparer", () => {
  it("compte les communes, les manquantes et ce qui reste du kit", () => {
    const e = comparer([c("Alpha, Un", 1), c("Bolt", 3), c("Shield", 2)], [c("Alpha, Un", 1), c("Bolt", 3), c("Spear", 2)]);
    expect(e.communes).toBe(4);
    expect(e.manquantes).toEqual([{ riftboundId: "spear", name: "Spear", quantity: 2 }]);
    expect(e.restantes).toEqual([{ riftboundId: "shield", name: "Shield", quantity: 2 }]);
  });
});

describe("meilleuresMontees", () => {
  const chiffrer = (cartes: { name: string; quantity: number }[]) => ({
    total: cartes.reduce((s, x) => s + (x.name === "Spear" ? 5 : 1) * x.quantity, 0),
    exemplairesSansPrix: cartes.filter((x) => x.name === "Sans prix").reduce((s, x) => s + x.quantity, 0),
  });
  const [kitA] = kitsPossibles(produits, [A, B]);
  it("classe par coût total, écarte hors top 16, carte interdite et carte sans prix", () => {
    const listes = [
      liste("chere", [c("Alpha, Un", 1), c("Spear", 3)]),
      liste("pas-chere", [c("Alpha, Un", 1), c("Bolt", 3), c("Wall", 1)]),
      liste("hors-top", [c("Alpha, Un", 1)], "33rd"),
      liste("sans-prix", [c("Alpha, Un", 1), c("Sans prix", 1)]),
      liste("interdite", [c("Alpha, Un", 1), c("Stacked Deck", 3)]),
    ];
    const m = meilleuresMontees(kitA, listes, chiffrer, new Map([["wall", 4]]));
    expect(m.map((x) => x.liste.slug)).toEqual(["pas-chere", "chere"]);
    expect(m[0]).toMatchObject({ aAjouter: 1, enStock: 1, prixManquantes: 1, total: 21 });
  });
});
