import { describe, expect, it } from "vitest";
import { banIgnoreParTierList, RELEVES_TIER_LIST } from "./apres-ban";

describe("banIgnoreParTierList", () => {
  const releve = RELEVES_TIER_LIST.Radiance;

  it("signale une tier list relevée avant le dernier ban en vigueur", () => {
    expect(banIgnoreParTierList("Radiance", "2026-11-30")).toBe("2026-11-23");
  });

  // Annoncé le 13, en vigueur le 23 : entre les deux, la tier list est encore juste.
  it("se tait tant que le ban n'est pas en vigueur", () => {
    expect(banIgnoreParTierList("Radiance", "2026-11-20")).toBeNull();
  });

  it("se tait pour un set sans date de relevé", () => {
    expect(banIgnoreParTierList("Origins", "2026-11-30")).toBeNull();
  });

  it("garde une date de relevé ISO", () => {
    expect(releve).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
