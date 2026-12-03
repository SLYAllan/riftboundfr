import { describe, it, expect } from "vitest";
import { vendeur, vendeurObligatoire } from "./vendeur";

const COMPLET = {
  BOUTIQUE_VENDEUR: " Prénom NOM EI ", BOUTIQUE_FORME: "Entrepreneur individuel", BOUTIQUE_SIRET: "123",
  BOUTIQUE_RCS: "R.C.S. Ville", BOUTIQUE_APE: "00.00Z", BOUTIQUE_TVA: "FR00", BOUTIQUE_ADRESSE: "1 rue A | 75001 Paris",
  BOUTIQUE_TELEPHONE: "0100000000", BOUTIQUE_EMAIL: "a@exemple.test",
};

describe("vendeur", () => {
  it("lit l'identité et découpe les adresses sur « | »", () => {
    const v = vendeur({ ...COMPLET, BOUTIQUE_MEDIATEUR: "Médiateur X|https://x.fr" });
    expect(v.nom).toBe("Prénom NOM EI");
    expect(v.adresse).toEqual(["1 rue A", "75001 Paris"]);
    expect(v.mediateur).toEqual(["Médiateur X", "https://x.fr"]);
  });
  it("rend null et des listes vides quand rien n'est posé", () => {
    const v = vendeur({});
    expect(v.nom).toBeNull();
    expect(v.adresse).toEqual([]);
    expect(v.mediateur).toEqual([]);
  });
});

describe("vendeurObligatoire", () => {
  it("accepte une identité complète, même sans médiateur", () => {
    expect(vendeurObligatoire(COMPLET).mediateur).toEqual([]);
  });
  it("nomme chaque variable absente", () => {
    expect(() => vendeurObligatoire({ ...COMPLET, BOUTIQUE_VENDEUR: "", BOUTIQUE_ADRESSE: " | ", BOUTIQUE_APE: undefined })).toThrow(
      "Variables manquantes : BOUTIQUE_VENDEUR, BOUTIQUE_APE, BOUTIQUE_ADRESSE",
    );
  });
});
