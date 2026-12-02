import { describe, it, expect } from "vitest";
import { vendeur } from "./vendeur";

describe("vendeur", () => {
  it("lit l'identité et découpe les adresses sur « | »", () => {
    expect(vendeur({ BOUTIQUE_VENDEUR: " UwUTCG ", BOUTIQUE_SIRET: "123", BOUTIQUE_ADRESSE: "1 rue A | 75001 Paris", BOUTIQUE_MEDIATEUR: "Médiateur X|https://x.fr" })).toEqual({
      nom: "UwUTCG", siret: "123", adresse: ["1 rue A", "75001 Paris"], email: null, mediateur: ["Médiateur X", "https://x.fr"],
    });
  });
  it("rend null et des listes vides quand rien n'est posé", () => {
    expect(vendeur({})).toEqual({ nom: null, siret: null, adresse: [], email: null, mediateur: [] });
  });
});
