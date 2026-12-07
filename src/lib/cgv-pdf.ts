import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
// Relatif : Vitest tourne sans configuration, donc sans l'alias « @/ ».
import { lignesIdentite, VERSION_CGV, type BlocCgv } from "./cgv";
import { couper } from "./pdf-texte";
import { texteBrut } from "./texte-balise";
import type { VendeurComplet } from "./vendeur";

const A4: [number, number] = [595, 842];
const MARGE = 50;
const LARGEUR = A4[0] - 2 * MARGE;

/**
 * Les CGV en PDF, jointes au mail de confirmation : le support durable que demande l'article
 * L. 221-13 du code de la consommation. Même texte que la page, qui lit `contenuCgv`.
 */
export async function cgvPdf(blocs: BlocCgv[], v: VendeurComplet, origine: string): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(`Conditions générales de vente, version du ${VERSION_CGV}`);
  const normal = await doc.embedFont(StandardFonts.Helvetica);
  const gras = await doc.embedFont(StandardFonts.HelveticaBold);
  let page: PDFPage = doc.addPage(A4);
  let y = A4[1] - MARGE;

  const ecrire = (texte: string, { taille = 10, police = normal, retrait = 0, avant = 0, apres = 4 }: { taille?: number; police?: PDFFont; retrait?: number; avant?: number; apres?: number } = {}) => {
    y -= avant;
    for (const ligne of couper(texteBrut(texte, origine), police, taille, LARGEUR - retrait)) {
      if (y < MARGE + taille) {
        page = doc.addPage(A4);
        y = A4[1] - MARGE;
      }
      y -= taille * 1.35;
      page.drawText(ligne, { x: MARGE + retrait, y, size: taille, font: police, color: rgb(0.1, 0.1, 0.1) });
    }
    y -= apres;
  };

  ecrire("Conditions générales de vente", { taille: 18, police: gras, apres: 8 });
  for (const b of blocs) {
    switch (b.genre) {
      case "titre": ecrire(b.texte, { taille: 13, police: gras, avant: 10 }); break;
      case "sous-titre": ecrire(b.texte, { taille: 11, police: gras, avant: 4 }); break;
      case "texte": ecrire(b.texte); break;
      case "liste": for (const i of b.items) ecrire(`• ${i}`, { retrait: 10 }); break;
      case "identite": for (const l of lignesIdentite(v)) ecrire(l, { retrait: 10, apres: 1 }); y -= 4; break;
      case "encadre":
        if (b.titre) ecrire(b.titre, { police: gras, retrait: 10, avant: 2 });
        for (const t of b.paragraphes) ecrire(t, { taille: 9, retrait: 10 });
        break;
    }
  }
  return doc.save();
}
