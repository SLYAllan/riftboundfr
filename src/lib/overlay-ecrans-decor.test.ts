import { describe, expect, it } from "vitest";
import { CASES_DECKLIST, CASES_METAGAME, casesGrille, colonnesMetagame, EMBLEME_CASTER, PASTILLE_QUANTITE, PLAQUE_CASTER, positionsPlaques, RANGEE_CASTERS } from "./overlay-ecrans-decor";

describe("positionsPlaques", () => {
  it("centre la rangée de plaques", () => {
    const p = positionsPlaques(3, false);
    const droite = p[2].left + p[2].width;
    expect(p[0].left).toBeCloseTo(1920 - droite, 0);
    expect(p.every((x) => x.top === 1080 - RANGEE_CASTERS.bas - PLAQUE_CASTER.hauteur)).toBe(true);
  });

  it("compte l'emblème du logo dans le centrage", () => {
    const p = positionsPlaques(3, true);
    const droite = p[2].left + p[2].width;
    expect(p[0].left - EMBLEME_CASTER.debord).toBeCloseTo(1920 - droite, 0);
  });

  it("garde la largeur de l'officiel jusqu'à trois plaques", () => {
    expect(positionsPlaques(3, true).every((x) => x.width === PLAQUE_CASTER.largeur)).toBe(true);
  });

  it("ne pose aucune plaque sans caster", () => expect(positionsPlaques(0, true)).toEqual([]));

  it("tient quatre plaques dans la toile, emblème compris", () => {
    const p = positionsPlaques(4, true);
    expect(p[0].left - EMBLEME_CASTER.debord).toBeGreaterThanOrEqual(RANGEE_CASTERS.marge);
    expect(p[3].left + p[3].width).toBeLessThanOrEqual(1920 - RANGEE_CASTERS.marge);
  });
});

describe("casesGrille", () => {
  const dedans = (c: { left: number; top: number; width: number; height: number }) =>
    c.left >= CASES_DECKLIST.grille.left - 0.5 &&
    c.top >= CASES_DECKLIST.grille.top - 0.5 &&
    c.left + c.width <= CASES_DECKLIST.grille.left + CASES_DECKLIST.grille.width + 0.5 &&
    c.top + c.height + PASTILLE_QUANTITE.debord <= CASES_DECKLIST.grille.top + CASES_DECKLIST.grille.height + 0.5;

  it("pose 23 cartes comme l'officiel : 152 x 212, tous les 180 px, rangées tous les 255", () => {
    const c = casesGrille(23);
    expect(c).toHaveLength(23);
    expect(c[0]).toMatchObject({ left: 372, top: 216, width: 152, height: 212 });
    expect(c[1].left - c[0].left).toBe(180);
    expect(c[8].top - c[0].top).toBe(255);
  });

  it.each([1, 24, 30, 40, 64])("tient %i cartes dans la zone, pastille comprise", (n) => {
    const c = casesGrille(n);
    expect(c).toHaveLength(n);
    expect(c.every(dedans)).toBe(true);
  });
});

describe("colonnesMetagame", () => {
  const zone = CASES_METAGAME.colonnes;
  it("remplit la zone avec six colonnes, comme l'officiel", () => {
    const c = colonnesMetagame(6);
    expect(c[0].left).toBe(zone.left);
    expect(c[5].left + c[5].width).toBe(zone.left + zone.width);
  });

  it("centre deux colonnes", () => {
    const c = colonnesMetagame(2);
    const gauche = c[0].left - zone.left;
    const droite = zone.left + zone.width - (c[1].left + c[1].width);
    expect(Math.abs(gauche - droite)).toBeLessThanOrEqual(1);
  });

  it.each([1, 3, 6, 9])("ne sort jamais de la zone (%i Légendes)", (n) => {
    const c = colonnesMetagame(n);
    expect(c.length).toBe(Math.min(n, 6));
    expect(c.every((x) => x.left >= zone.left && x.left + x.width <= zone.left + zone.width && x.top === zone.top && x.height === zone.height)).toBe(true);
  });
});
