import { describe, expect, it } from "vitest";
import { QR_MIN_MM, VARIANTES, urlCarton } from "./carton";

const reglages = { code: "MERCI10", offre: "-10 %", campagne: "Colis 2027" };

describe("carton", () => {
  it("le QR code mène à la page d'arrivée, marqué carton / print", () => {
    expect(urlCarton("Colis 2027")).toBe("https://riftboundfrance.fr/boutique/colis?utm_source=carton&utm_medium=print&utm_campaign=colis-2027");
  });

  for (const [nom, faire] of Object.entries(VARIANTES)) {
    it(`${nom} : fond jusqu'au fond perdu, tout le reste dans la zone sûre, QR assez grand`, () => {
      for (const face of faire(reglages)) {
        const { cote, fondPerdu, securite } = face.format;
        const [fond, ...reste] = face.elements;
        expect(fond).toMatchObject({ genre: "rect", x: -fondPerdu, y: -fondPerdu, l: cote + 2 * fondPerdu });
        for (const e of reste) {
          expect(e.x).toBeGreaterThanOrEqual(securite);
          expect(e.y).toBeGreaterThanOrEqual(securite);
          const largeur = e.genre === "rect" ? e.l : e.genre === "qr" ? e.cote : e.largeur;
          expect(e.x + largeur).toBeLessThanOrEqual(cote - securite + 1e-9);
          if (e.genre === "qr") {
            expect(e.cote).toBeGreaterThanOrEqual(QR_MIN_MM);
            expect(e.y + e.cote).toBeLessThanOrEqual(cote - securite + 1e-9);
          }
        }
      }
    });
  }
});
