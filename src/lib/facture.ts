import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFImage, type PDFPage } from "pdf-lib";
import { formatEuros, lignePointRelais, lirePointRelais } from "@/lib/boutique";
import { NOM_COMMERCIAL, vendeur as identiteVendeur } from "@/lib/vendeur";
import { couper, winAnsi } from "@/lib/pdf-texte";

/**
 * Facture PDF d'une commande payée. Elle se refait à la demande depuis la commande :
 * rien ne change après le paiement sauf un remboursement, qui fait l'objet d'un
 * avoir à part (pas encore géré, à faire à la main).
 *
 * Identité du vendeur : BOUTIQUE_VENDEUR, BOUTIQUE_SIRET, BOUTIQUE_ADRESSE (lignes
 * séparées par « | »), BOUTIQUE_EMAIL. Sans elles la facture ne sort pas : une
 * facture sans SIRET n'en est pas une.
 *
 * Habillage « Nuit » (12 décembre 2026, demande d'Allan) : le bandeau bleu nuit porte
 * le logo, dont une partie est blanche ; le reste reste blanc, pour l'impression.
 */

export interface CommandeFacture {
  invoiceNumber: string | null;
  paidAt: Date | null;
  name: string;
  email: string;
  phone?: string | null;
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

// Les couleurs de `globals.css` (direction « Nuit »). L'aqua du site ne se lit pas en
// texte sur du blanc : les libellés prennent une version foncée de la même teinte.
const hex = (h: string) => rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
const NUIT = hex("#0b2227");
const AQUA = hex("#85ced1");
const AQUA_FONCE = hex("#2b6e73");
const ENCRE_CLAIRE = hex("#e3f4f4");
const ENCRE_NUIT = hex("#93b9bd");
const TEXTE = hex("#17272a");
const DISCRET = hex("#5b7478");
const TEINTE = hex("#eaf6f6");
const RAYURE = hex("#f5fafa");
const FILET = hex("#c9dfe0");

const LARGEUR = 595.28;
const HAUTEUR = 841.89;
const GAUCHE = 40;
const DROITE = LARGEUR - 40;
/** Sous cette hauteur, une ligne d'article passe à la page suivante : le pied de page est en dessous. */
const BAS_UTILE = 110;

async function logo(doc: PDFDocument): Promise<PDFImage | null> {
  try {
    return await doc.embedPng(await readFile(join(process.cwd(), "public", "logorbfr.png")));
  } catch (cause) {
    // Une facture sans logo reste une facture : on le dit dans le journal, on ne bloque pas l'envoi.
    console.error("[facture] logo illisible :", cause instanceof Error ? cause.message : cause);
    return null;
  }
}

export async function facturePdf(c: CommandeFacture): Promise<Uint8Array> {
  if (!c.invoiceNumber || !c.paidAt) throw new Error("Commande non payée : pas de facture.");
  const v = identiteVendeur();
  if (!v.nom || !v.siret || v.adresse.length === 0) {
    throw new Error("BOUTIQUE_VENDEUR, BOUTIQUE_SIRET et BOUTIQUE_ADRESSE sont obligatoires pour une facture");
  }
  const numero = c.invoiceNumber;
  const date = c.paidAt.toLocaleDateString("fr-FR");

  const doc = await PDFDocument.create();
  doc.setTitle(`Facture ${numero}`);
  doc.setAuthor(v.nom);
  const normal = await doc.embedFont(StandardFonts.Helvetica);
  const gras = await doc.embedFont(StandardFonts.HelveticaBold);
  const image = await logo(doc);

  let page: PDFPage = doc.addPage([LARGEUR, HAUTEUR]);
  let y = 0;
  type Style = { taille?: number; police?: PDFFont; couleur?: ReturnType<typeof rgb> };
  const ecrire = (texte: string, x: number, { taille = 9.5, police = normal, couleur = TEXTE }: Style = {}) =>
    page.drawText(winAnsi(texte), { x, y, size: taille, font: police, color: couleur });
  const aDroite = (texte: string, xDroit: number, { taille = 9.5, police = normal, couleur = TEXTE }: Style = {}) => {
    const t = winAnsi(texte);
    page.drawText(t, { x: xDroit - police.widthOfTextAtSize(t, taille), y, size: taille, font: police, color: couleur });
  };
  const etiquette = (texte: string, x: number) => ecrire(texte.toUpperCase(), x, { taille: 7.5, police: gras, couleur: AQUA_FONCE });
  const rectangle = (x: number, yBas: number, l: number, h: number, couleur: ReturnType<typeof rgb>) =>
    page.drawRectangle({ x, y: yBas, width: l, height: h, color: couleur });

  // ─── Bandeau ────────────────────────────────────────────────────────────────
  const BANDEAU = 112;
  rectangle(0, HAUTEUR - BANDEAU, LARGEUR, BANDEAU, NUIT);
  rectangle(0, HAUTEUR - BANDEAU - 3, LARGEUR, 3, AQUA);
  if (image) {
    const h = 40;
    page.drawImage(image, { x: GAUCHE, y: HAUTEUR - 30 - h, width: (image.width / image.height) * h, height: h });
  }
  y = HAUTEUR - 92;
  ecrire(`Boutique Riftbound France, vendu par ${NOM_COMMERCIAL}`, GAUCHE, { taille: 8.5, couleur: ENCRE_NUIT });
  y = HAUTEUR - 44;
  aDroite("FACTURE", DROITE, { taille: 8.5, police: gras, couleur: AQUA });
  y -= 24;
  aDroite(numero, DROITE, { taille: 22, police: gras, couleur: ENCRE_CLAIRE });
  y -= 20;
  aDroite(`Payée le ${date}`, DROITE, { taille: 9, couleur: ENCRE_NUIT });

  // ─── Vendeur et client ─────────────────────────────────────────────────────
  const COLONNE = 320;
  y = HAUTEUR - BANDEAU - 34;
  const haut = y;
  etiquette("Vendeur", GAUCHE);
  y -= 15;
  ecrire(v.nom, GAUCHE, { taille: 10.5, police: gras });
  y -= 13;
  ecrire([NOM_COMMERCIAL, v.forme].filter(Boolean).join(", "), GAUCHE, { couleur: DISCRET });
  y -= 13;
  for (const l of v.adresse) { ecrire(l, GAUCHE); y -= 12.5; }
  ecrire(`SIRET ${v.siret}`, GAUCHE); y -= 12.5;
  // Numéro RCS et ville du greffe : obligatoires sur la facture d'un commerçant immatriculé
  // (art. R123-237 du code de commerce). Écrit tel que posé dans BOUTIQUE_RCS.
  if (v.rcs) { ecrire(v.rcs, GAUCHE); y -= 12.5; }
  if (v.email) { ecrire(v.email, GAUCHE); y -= 12.5; }
  const basVendeur = y;

  y = haut;
  etiquette("Facturé à", COLONNE);
  y -= 15;
  ecrire(c.name || c.email, COLONNE, { taille: 10.5, police: gras });
  y -= 13;
  for (const l of [...lignesAdresse(c.shippingAddress), c.email, c.phone ?? ""].filter(Boolean)) {
    ecrire(l, COLONNE);
    y -= 12.5;
  }
  y = Math.min(y, basVendeur) - 14;

  // ─── Bandeau d'informations ───────────────────────────────────────────────
  const INFOS = 40;
  rectangle(GAUCHE, y - INFOS, DROITE - GAUCHE, INFOS, TEINTE);
  const cases: [string, string][] = [
    ["Date de paiement", date],
    ["Paiement", "Carte, en ligne (Stripe)"],
    ["Livraison", c.shippingMethod || "non précisée"],
  ];
  const pas = (DROITE - GAUCHE) / cases.length;
  cases.forEach(([libelle, valeur], i) => {
    const x = GAUCHE + 14 + i * pas;
    y -= 15;
    etiquette(libelle, x);
    y -= 13;
    // Un mode de livraison long (« Mondial Relay, point relais ») ne déborde pas sur la case voisine.
    ecrire(couper(valeur, gras, 10, pas - 24)[0] ?? "", x, { taille: 10, police: gras });
    y += 28;
  });
  y -= INFOS + 26;

  // ─── Articles ─────────────────────────────────────────────────────────────
  const X_QTE = 365;
  const X_PU = 455;
  const LARGEUR_NOM = X_QTE - GAUCHE - 60;
  const entete = () => {
    rectangle(GAUCHE, y - 8, DROITE - GAUCHE, 22, NUIT);
    ecrire("Désignation", GAUCHE + 10, { taille: 8.5, police: gras, couleur: ENCRE_CLAIRE });
    aDroite("Qté", X_QTE, { taille: 8.5, police: gras, couleur: ENCRE_CLAIRE });
    aDroite("Prix unitaire", X_PU, { taille: 8.5, police: gras, couleur: ENCRE_CLAIRE });
    aDroite("Total", DROITE - 10, { taille: 8.5, police: gras, couleur: ENCRE_CLAIRE });
    y -= 24;
  };
  const nouvellePage = () => {
    page = doc.addPage([LARGEUR, HAUTEUR]);
    rectangle(0, HAUTEUR - 46, LARGEUR, 46, NUIT);
    rectangle(0, HAUTEUR - 49, LARGEUR, 3, AQUA);
    y = HAUTEUR - 29;
    ecrire(`Facture ${numero}, suite`, GAUCHE, { taille: 11, police: gras, couleur: ENCRE_CLAIRE });
    aDroite(`Payée le ${date}`, DROITE, { taille: 9, couleur: ENCRE_NUIT });
    y = HAUTEUR - 80;
    entete();
  };
  /** Une ligne du tableau : le nom passe à la ligne au lieu d'être coupé à 60 caractères. */
  let rang = 0;
  const ligne = (nom: string, colonnes: [string, string, string], { police = normal, couleur = TEXTE }: Style = {}) => {
    const morceaux = couper(nom, police, 9.5, LARGEUR_NOM);
    const h = morceaux.length * 12 + 9;
    if (y - h < BAS_UTILE) nouvellePage();
    if (rang++ % 2 === 1) rectangle(GAUCHE, y - h + 12, DROITE - GAUCHE, h, RAYURE);
    const yLigne = y;
    morceaux.forEach((m, i) => { y = yLigne - i * 12; ecrire(m, GAUCHE + 10, { police, couleur }); });
    y = yLigne;
    aDroite(colonnes[0], X_QTE, { couleur });
    aDroite(colonnes[1], X_PU, { couleur });
    aDroite(colonnes[2], DROITE - 10, { police: gras, couleur });
    y -= h;
  };

  entete();
  for (const it of c.items) {
    ligne(it.titleSnapshot, [String(it.quantity), formatEuros(it.unitPrice), formatEuros(it.unitPrice * it.quantity)]);
  }
  // Sans cette ligne, la somme des lignes ne tombait plus sur le total payé.
  if (c.discountAmount) {
    ligne(`Réduction${c.discountCode ? ` (code ${c.discountCode})` : ""}`, ["", "", `-${formatEuros(c.discountAmount)}`], { couleur: AQUA_FONCE });
  }
  // Le colis part au point relais, pas à l'adresse de facturation écrite plus haut : sans
  // cette mention, la facture taisait où il était livré (demande d'Allan, 7 décembre 2026).
  const point = lirePointRelais(c.relayPoint);
  ligne(
    `Livraison : ${c.shippingMethod || "non précisée"}${point ? `. Point relais : ${lignePointRelais(point)}` : ""}`,
    ["", "", formatEuros(c.shippingCost)],
  );
  page.drawLine({ start: { x: GAUCHE, y: y + 9 }, end: { x: DROITE, y: y + 9 }, thickness: 0.6, color: FILET });

  // ─── Total ────────────────────────────────────────────────────────────────
  if (y - 70 < BAS_UTILE) nouvellePage();
  y -= 14;
  const X_TOTAL = 330;
  rectangle(X_TOTAL, y - 14, DROITE - X_TOTAL, 32, NUIT);
  ecrire("Total payé", X_TOTAL + 12, { taille: 11, police: gras, couleur: ENCRE_CLAIRE });
  aDroite(formatEuros(c.total), DROITE - 12, { taille: 14, police: gras, couleur: AQUA });
  y -= 36;
  aDroite("TVA non applicable, art. 293 B du CGI", DROITE, { taille: 8.5, couleur: DISCRET });

  // ─── Pied de page, sur chaque page ────────────────────────────────────────
  const pages = doc.getPages();
  pages.forEach((p, i) => {
    page = p;
    page.drawLine({ start: { x: GAUCHE, y: 78 }, end: { x: DROITE, y: 78 }, thickness: 0.6, color: FILET });
    y = 62;
    ecrire("Merci pour ta commande !", GAUCHE, { taille: 9.5, police: gras, couleur: AQUA_FONCE });
    aDroite(`Page ${i + 1}/${pages.length}`, DROITE, { taille: 8, couleur: DISCRET });
    y -= 13;
    ecrire(`Une question : riftboundfrance.fr/service-client${v.email ? ` ou ${v.email}` : ""}`, GAUCHE, { taille: 8, couleur: DISCRET });
    y -= 11;
    ecrire("Tu as 14 jours après réception pour te rétracter : riftboundfrance.fr/boutique/retractation", GAUCHE, { taille: 8, couleur: DISCRET });
    y -= 11;
    ecrire(`${v.nom}, ${NOM_COMMERCIAL}, SIRET ${v.siret}`, GAUCHE, { taille: 7.5, couleur: DISCRET });
  });
  return doc.save();
}
