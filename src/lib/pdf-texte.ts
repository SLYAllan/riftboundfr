import type { PDFFont } from "pdf-lib";

// Les polices standard du PDF ne savent écrire que le jeu WinAnsi : une espace fine
// insécable (celle d'Intl en français) ou un caractère chinois ferait lever pdf-lib.
// « œ » en fait partie : les CGV écrivent « mise en œuvre ».
export function winAnsi(texte: string): string {
  return texte.replace(/[\u202f\u00a0]/g, " ").replace(/[^\x20-\x7e\u00a0-\u00ffœŒ€’‘“”–—…•]/g, "?");
}

/** Un texte coupé aux espaces pour tenir dans `largeur` points. */
export function couper(texte: string, police: PDFFont, taille: number, largeur: number): string[] {
  const lignes: string[] = [];
  let ligne = "";
  for (const mot of winAnsi(texte).split(" ")) {
    const essai = ligne ? `${ligne} ${mot}` : mot;
    if (ligne && police.widthOfTextAtSize(essai, taille) > largeur) {
      lignes.push(ligne);
      ligne = mot;
    } else ligne = essai;
  }
  return ligne ? [...lignes, ligne] : lignes;
}
