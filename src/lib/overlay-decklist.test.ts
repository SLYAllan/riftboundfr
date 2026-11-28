import { describe, expect, it } from "vitest";
import type { ParsedDeckEntry } from "./deck-code";
import { composerDecklist, deckColleAuJoueur, grilleDecklist } from "./overlay-decklist";

const base: Record<string, { nom: string; image: string | null; energie: number | null; type: string | null }> = {
  "Kennen, Heart of the Tempest": { nom: "Kennen, Heart of the Tempest", image: "k.webp", energie: null, type: "Legend" },
  A: { nom: "A", image: "a.webp", energie: 1, type: "Unit" },
  B: { nom: "B", image: "b.webp", energie: 3, type: "Unit" },
  C: { nom: "C", image: "c.webp", energie: 1, type: "Unit" },
  Sort: { nom: "Sort", image: "s.webp", energie: 0, type: "Spell" },
  Objet: { nom: "Objet", image: "o.webp", energie: 0, type: "Gear" },
  Terrain: { nom: "Terrain", image: "t.webp", energie: null, type: "Battlefield" },
};
const trouver = (nom: string) => base[nom] ?? null;
const ligne = (quantity: number, name: string, section: ParsedDeckEntry["section"]): ParsedDeckEntry => ({ quantity, name, section });

describe("composerDecklist", () => {
  it("garde une carte introuvable, avec son nom, et la signale", () => {
    const d = composerDecklist([ligne(3, "Carte Fantôme", "main")], () => null);
    expect(d.cartes).toEqual([{ nom: "Carte Fantôme", image: null, quantite: 3, energie: null, type: null }]);
    expect(d.manquantes).toEqual(["Carte Fantôme"]);
  });

  it("additionne les doublons, garde les champs de bataille à part et laisse la réserve", () => {
    const d = composerDecklist([ligne(2, "A", "main"), ligne(1, "A", "main"), ligne(1, "Terrain", "battlefield"), ligne(2, "C", "side")], trouver);
    expect(d.cartes).toEqual([{ nom: "A", image: "a.webp", quantite: 3, energie: 1, type: "Unit" }]);
    expect(d.terrains.map((c) => c.nom)).toEqual(["Terrain"]);
    expect(d.manquantes).toEqual([]);
  });

  it("range comme l'officiel : unités, sorts, équipements, puis énergie et nom", () => {
    const d = composerDecklist([ligne(1, "Objet", "main"), ligne(1, "Sort", "main"), ligne(1, "B", "main"), ligne(1, "C", "main"), ligne(1, "A", "main")], trouver);
    expect(d.cartes.map((c) => c.nom)).toEqual(["A", "C", "B", "Sort", "Objet"]);
  });

  it("sépare la Légende, le champion et les runes", () => {
    const d = composerDecklist([ligne(1, "Kennen, Heart of the Tempest", "legend"), ligne(1, "A", "champion"), ligne(7, "C", "rune"), ligne(2, "B", "main")], trouver);
    expect(d.legende?.nom).toBe("Kennen, Heart of the Tempest");
    expect(d.champion).toEqual({ nom: "A", image: "a.webp", quantite: 1, energie: 1, type: "Unit" });
    expect(d.runes).toEqual([{ nom: "C", image: "c.webp", quantite: 7, energie: 1, type: "Unit" }]);
    expect(d.cartes.map((c) => c.nom)).toEqual(["B"]);
  });
});

describe("grilleDecklist", () => {
  it.each([
    [23, 8, 3],
    [24, 8, 3],
    [27, 9, 3],
    [30, 10, 3],
    [40, 12, 4],
  ])("grille de %i cartes", (n, colonnes, rangees) => {
    expect(grilleDecklist(n)).toEqual({ colonnes, rangees });
  });
});

describe("deckColleAuJoueur", () => {
  it("repère un deck resté du match d'avant", () => {
    expect(deckColleAuJoueur("Legend:\n1 Kennen, Heart of the Tempest", "Riven, The Exile")).toBe(false);
  });

  it("accepte la même Légende écrite autrement", () => {
    expect(deckColleAuJoueur("Legend:\n1 Kai'Sa, Daughter of the Void", "Kaisa, Daughter of the Void")).toBe(true);
  });

  it("ne dit rien d'un deck sans Légende ou d'un joueur sans Légende", () => {
    expect(deckColleAuJoueur("3 Fireball", "Riven, The Exile")).toBe(true);
    expect(deckColleAuJoueur("Legend:\n1 Kennen, Heart of the Tempest", "")).toBe(true);
  });
});
