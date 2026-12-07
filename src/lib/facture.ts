import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { formatEuros, lignePointRelais, lirePointRelais } from "@/lib/boutique";
import { vendeur as identiteVendeur } from "@/lib/vendeur";

/**
 * Facture PDF d'une commande payée. Elle se refait à la demande depuis la commande :
 * rien ne change après le paiement sauf un remboursement, qui fait l'objet d'un
 * avoir à part (pas encore géré, à faire à la main).
 *
 * Identité du vendeur : BOUTIQUE_VENDEUR, BOUTIQUE_SIRET, BOUTIQUE_ADRESSE (lignes
 * séparées par « | »), BOUTIQUE_EMAIL. Sans elles la facture ne sort pas : une
 * facture sans SIRET n'en est pas une.
 */

export interface CommandeFacture {
  invoiceNumber: string | null;
  paidAt: Date | null;
  name: string;
  email: string;
  shippingAddress: unknown;
  shippingMethod: string;
  shippingCost: number;
  subtotal: number;
  total: number;
  discountAmount?: number;
  discountCode?: string | null;
  items: { titleSnapshot: string; unitPrice: number; quantity: number }[];
  /** Le point relais choisi dans le panier (`Order.relayPoint`), s'il y en a un. */
  relayPoint?: unknown;
}

/** Les lignes d'une adresse Stripe (`line1`, `postal_code`…), dans l'ordre d'une enveloppe. */
export function lignesAdresse(adresse: unknown): string[] {
  const a = (adresse ?? {}) as Record<string, string | null | undefined>;
  return [a.line1, a.line2, [a.postal_code, a.city].filter(Boolean).join(" "), a.state, a.country].filter(
    (l): l is string => Boolean(l && l.trim()),
  );
}

// Les polices standard du PDF ne savent écrire que le jeu WinAnsi : une espace fine
// insécable (celle d'Intl en français) ou un caractère chinois ferait lever pdf-lib.
function winAnsi(texte: string): string {
  return texte.replace(/[  ]/g, " ").replace(/[^\x20-\x7e -ÿ€’‘“”–—…•]/g, "?");
}

export async function facturePdf(c: CommandeFacture): Promise<Uint8Array> {
  if (!c.invoiceNumber || !c.paidAt) throw new Error("Commande non payée : pas de facture.");
  const v = identiteVendeur();
  if (!v.nom || !v.siret || v.adresse.length === 0) {
    throw new Error("BOUTIQUE_VENDEUR, BOUTIQUE_SIRET et BOUTIQUE_ADRESSE sont obligatoires pour une facture");
  }
  const vendeur = v.nom;
  const siret = v.siret;
  const adresseVendeur = v.adresse;
  const emailVendeur = v.email ?? "";

  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 842]);
  const normal = await doc.embedFont(StandardFonts.Helvetica);
  const gras = await doc.embedFont(StandardFonts.HelveticaBold);
  let y = 800;
  const ecrire = (texte: string, x: number, taille = 10, police = normal) => {
    page.drawText(winAnsi(texte), { x, y, size: taille, font: police, color: rgb(0.1, 0.1, 0.1) });
  };
  // Un nom de relais et sa rue peuvent dépasser la largeur de la page : coupés aux espaces.
  const couper = (texte: string, largeur: number, taille: number) => {
    const lignes: string[] = [];
    let ligne = "";
    for (const mot of winAnsi(texte).split(" ")) {
      const essai = ligne ? `${ligne} ${mot}` : mot;
      if (ligne && normal.widthOfTextAtSize(essai, taille) > largeur) {
        lignes.push(ligne);
        ligne = mot;
      } else ligne = essai;
    }
    return ligne ? [...lignes, ligne] : lignes;
  };
  const aDroite = (texte: string, xDroit: number, taille = 10, police = normal) => {
    const t = winAnsi(texte);
    page.drawText(t, { x: xDroit - police.widthOfTextAtSize(t, taille), y, size: taille, font: police });
  };

  ecrire(vendeur, 50, 16, gras);
  aDroite(`Facture ${c.invoiceNumber}`, 545, 14, gras);
  y -= 18;
  for (const l of adresseVendeur) { ecrire(l, 50); y -= 13; }
  ecrire(`SIRET : ${siret}`, 50); y -= 13;
  if (emailVendeur) { ecrire(emailVendeur, 50); y -= 13; }

  y = 740;
  aDroite(`Date : ${c.paidAt.toLocaleDateString("fr-FR")}`, 545);
  y -= 50;
  ecrire("Facturé à", 330, 10, gras); y -= 14;
  for (const l of [c.name, ...lignesAdresse(c.shippingAddress), c.email].filter(Boolean)) { ecrire(l, 330); y -= 13; }

  y -= 25;
  ecrire("Désignation", 50, 10, gras);
  aDroite("Qté", 380, 10, gras);
  aDroite("Prix unitaire", 465, 10, gras);
  aDroite("Total", 545, 10, gras);
  y -= 6;
  page.drawLine({ start: { x: 50, y }, end: { x: 545, y }, thickness: 0.5 });
  y -= 15;
  for (const it of c.items) {
    ecrire(it.titleSnapshot.slice(0, 60), 50);
    aDroite(String(it.quantity), 380);
    aDroite(formatEuros(it.unitPrice), 465);
    aDroite(formatEuros(it.unitPrice * it.quantity), 545);
    y -= 15;
  }
  // Sans cette ligne, la somme des lignes ne tombait plus sur le total payé.
  if (c.discountAmount) {
    ecrire(`Réduction${c.discountCode ? ` (code ${c.discountCode})` : ""}`, 50);
    aDroite(`-${formatEuros(c.discountAmount)}`, 545);
    y -= 15;
  }
  ecrire(`Livraison : ${c.shippingMethod || "non précisée"}`, 50);
  aDroite(formatEuros(c.shippingCost), 545);
  // Le colis part au point relais, pas à l'adresse de facturation écrite plus haut : sans
  // cette ligne, la facture taisait où il était livré (demande d'Allan, 7 décembre 2026).
  const point = lirePointRelais(c.relayPoint);
  if (point) {
    for (const ligne of couper(`Point relais : ${lignePointRelais(point)}`, 480, 9)) {
      y -= 12;
      ecrire(ligne, 50, 9);
    }
  }
  y -= 8;
  page.drawLine({ start: { x: 330, y }, end: { x: 545, y }, thickness: 0.5 });
  y -= 16;
  ecrire("Total à payer", 330, 11, gras);
  aDroite(formatEuros(c.total), 545, 11, gras);
  y -= 15;
  ecrire("Payée en ligne (Stripe)", 330, 9);

  y = 80;
  ecrire("TVA non applicable, art. 293 B du CGI", 50, 9, gras);
  return doc.save();
}
