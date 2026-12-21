import { describe, expect, it } from "vitest";
import { codesDuSet } from "./sets-cartes";

describe("codesDuSet", () => {
  it("lit la clé du filtre, le nom français d'Héritage et le code brut", () => {
    expect(codesDuSet("origins")).toEqual(["OGN", "OGS"]);
    expect(codesDuSet("Héritage")).toEqual(["LGC"]);
    expect(codesDuSet("legacy")).toEqual(["LGC"]);
    expect(codesDuSet("promo")).toEqual(["PR", "OPP", "JDG"]);
    expect(codesDuSet("ven")).toEqual(["VEN"]);
  });
});
