import { describe, expect, it } from "vitest";
import { EMBLEME_CASTER, PLAQUE_CASTER, positionsPlaques, RANGEE_CASTERS } from "./overlay-ecrans-decor";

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
