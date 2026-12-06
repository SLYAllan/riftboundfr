import { describe, expect, it } from "vitest";
import { cartesALaUne, type CarteDeDeck } from "./accueil";

const carte = (name: string, section: string, quantity: number, energy: number | null, imageUrl: string | null = `https://img/${name}`): CarteDeDeck => ({
  section,
  quantity,
  card: { name, imageUrl, energy },
});

describe("cartesALaUne", () => {
  it("met le champion en tête, puis les cartes à trois exemplaires, les plus chères d'abord", () => {
    const cartes = [
      carte("Charm", "main", 2, 1),
      carte("Stupefy", "main", 3, 1),
      carte("Lillia, Fae Fawn", "main", 1, 4),
      carte("Sprite Fountain", "main", 3, 3),
      carte("Lillia, Fae Fawn", "champion", 1, 4),
      carte("Calm Rune", "rune", 7, null),
      carte("Defy", "side", 3, 2),
    ];
    expect(cartesALaUne(cartes).map((c) => c.card.name)).toEqual(["Lillia, Fae Fawn", "Sprite Fountain", "Stupefy", "Charm"]);
  });

  it("reconnaît le champion à son nom quand la liste n'a pas de section champion", () => {
    const cartes = [carte("Stupefy", "main", 3, 1), carte("Lillia, Fae Fawn", "main", 1, 4), carte("Sprite Fountain", "main", 3, 3)];
    expect(cartesALaUne(cartes, 6, "Lillia").map((c) => c.card.name)).toEqual(["Lillia, Fae Fawn", "Sprite Fountain", "Stupefy"]);
  });

  it("prend le champion rangé avec la Légende, mais jamais la carte Légende", () => {
    const cartes = [
      { ...carte("Lillia, Bashful Bloom", "legend", 1, null), card: { name: "Lillia, Bashful Bloom", imageUrl: "x", energy: null, type: "Legend" } },
      { ...carte("Lillia, Fae Fawn", "legend", 1, 4), card: { name: "Lillia, Fae Fawn", imageUrl: "y", energy: 4, type: "Unit" } },
      carte("Stupefy", "main", 3, 1),
    ];
    expect(cartesALaUne(cartes, 6, "Lillia").map((c) => c.card.name)).toEqual(["Lillia, Fae Fawn", "Stupefy"]);
  });

  it("saute les cartes sans image et s'arrête au maximum demandé", () => {
    const cartes = [carte("A", "main", 3, 1, null), carte("B", "main", 3, 1), carte("C", "main", 3, 1), carte("D", "main", 3, 1)];
    expect(cartesALaUne(cartes, 2).map((c) => c.card.name)).toEqual(["B", "C"]);
  });
});
