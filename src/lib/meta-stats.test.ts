import { describe, expect, it } from "vitest";
import { calculerMeta } from "./meta-stats";

const tranches = [
  { legendName: "Kennen, Heart of the Tempest", tournament: "Beijing", set: "Vendetta", count: 30, apresBan: false },
  { legendName: "Kai'Sa, Daughter of the Void", tournament: "Beijing", set: "Vendetta", count: 20, apresBan: true },
  { legendName: "Kai'Sa, Daughter of the Void", tournament: "Hartford", set: "Unleashed", count: 50, apresBan: false },
];

describe("calculerMeta", () => {
  it("ne garde que la période choisie autour du ban", () => {
    expect(calculerMeta(tranches, { tournoi: "all", set: "all", periode: "apres" }).totalDecks).toBe(20);
    expect(calculerMeta(tranches, { tournoi: "all", set: "all", periode: "avant" }).totalDecks).toBe(80);
  });

  it("recalcule rangs et popularité sur la sélection", () => {
    const meta = calculerMeta(tranches, { tournoi: "Beijing", set: "Vendetta", periode: "tout" });

    expect(meta.totalDecks).toBe(50);
    expect(meta.legendes.map((l) => [l.legendName, l.deckCount, l.popularity])).toEqual([
      ["Kennen, Heart of the Tempest", 30, 60],
      ["Kai'Sa, Daughter of the Void", 20, 40],
    ]);
  });

  it("mesure la conversion de chaque Légende et celle du format", () => {
    const avecCoupe = [
      { legendName: "A", tournament: "T", set: "S", count: 40, coupe: 8, apresBan: true },
      { legendName: "B", tournament: "T", set: "S", count: 60, coupe: 2, apresBan: true },
    ];
    const meta = calculerMeta(avecCoupe, { tournoi: "all", set: "all", periode: "tout" });
    expect(meta.conversionMoyenne).toBe(10);
    expect(meta.legendes.map((l) => [l.legendName, l.conversion])).toEqual([["B", 3.3], ["A", 20]]);
  });

  it("agrège plusieurs tournois sans conserver le total historique", () => {
    const meta = calculerMeta(tranches, { tournoi: "all", set: "all", periode: "tout" });

    expect(meta.totalDecks).toBe(100);
    expect(meta.legendes[0]).toMatchObject({
      legendName: "Kai'Sa, Daughter of the Void",
      deckCount: 70,
      popularity: 70,
    });
  });
});
