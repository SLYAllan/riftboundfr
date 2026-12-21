import { describe, expect, it } from "vitest";
import { legendesQuiJouent } from "./cartes-jouees";

const fiches = [
  { legendName: "Riven, The Exile", setDesChiffres: "Radiance", keyCards: [{ name: "Defy", role: "Cœur du deck, 96 % des listes, 3 exemplaires", noyau: true }] },
  { legendName: "Vex, Gloomist", setDesChiffres: "Radiance", keyCards: [{ name: "Defy", role: "Standard, 40 % des listes, 2 exemplaires", noyau: false }] },
  { legendName: "Jinx, Loose Cannon", setDesChiffres: "Radiance", keyCards: [{ name: "Defy", role: "Cœur du deck, 99 % des listes, 3 exemplaires", noyau: true }] },
  { legendName: "Ezreal, Prodigal Explorer", keyCards: [{ name: "Defy", role: "Cœur du deck, 100 % des listes", noyau: true }] },
];

describe("legendesQuiJouent", () => {
  it("noyau d'abord, puis la plus grande part ; une fiche sans chiffres du set est tue", () => {
    expect(legendesQuiJouent("Defy", fiches).map((j) => [j.legende, j.part])).toEqual([
      ["Jinx, Loose Cannon", 99], ["Riven, The Exile", 96], ["Vex, Gloomist", 40],
    ]);
  });
  it("trouve la carte quelle que soit son écriture", () => {
    expect(legendesQuiJouent("defy", fiches)).toHaveLength(3);
    expect(legendesQuiJouent("Inconnue", fiches)).toEqual([]);
  });
});
