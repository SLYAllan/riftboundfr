import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { contenuCgv, lignesIdentite, VERSION_CGV } from "./cgv";
import { cgvPdf } from "./cgv-pdf";
import type { VendeurComplet } from "./vendeur";

const v: VendeurComplet = {
  nom: "Prénom NOM EI", forme: "Entrepreneur individuel", siret: "000 000 000 00000", rcs: "000 000 000 R.C.S. Vannes",
  ape: "47.91B", tva: "FR00000000000", adresse: ["1 rue d'Essai", "56000 Vannes"], telephone: "00 00 00 00 00",
  email: "contact@exemple.fr", mediateur: [],
};
const blocs = contenuCgv({ v, delai: "sous 3 jours ouvrés", relais: "" });

describe("CGV : une seule source pour la page et le PDF", () => {
  it("porte les 13 sections, l'annexe, l'identité et les valeurs du jour", () => {
    const titres = blocs.flatMap((b) => (b.genre === "titre" ? [b.texte] : []));
    expect(titres).toHaveLength(14);
    expect(titres[13]).toBe("Annexe : formulaire de rétractation");
    const tout = JSON.stringify(blocs);
    expect(tout).toContain(`Version du ${VERSION_CGV}.`);
    expect(tout).toContain("expédiée sous 3 jours ouvrés après le paiement");
    expect(tout).toContain("[À COMPLÉTER : nom, site et adresse du médiateur]");
    expect(lignesIdentite(v)[3]).toBe("Immatriculation : 000 000 000 R.C.S. Vannes");
  });

  it("le PDF se lit et tient sur plusieurs pages", async () => {
    const pdf = await cgvPdf(blocs, v, "https://riftboundfrance.fr");
    expect(Buffer.from(pdf.slice(0, 5)).toString()).toBe("%PDF-");
    const doc = await PDFDocument.load(pdf);
    expect(doc.getPageCount()).toBeGreaterThan(2);
    expect(doc.getTitle()).toBe(`Conditions générales de vente, version du ${VERSION_CGV}`);
  });
});
