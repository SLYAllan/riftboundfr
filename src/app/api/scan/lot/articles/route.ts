import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CANAUX, ETATS, LANGUES, VARIANTES, varianteReelle, type Canal, type Etat, type Langue, type Variante } from "@/lib/boutique";
import { ajouterAuLot, autoriseScan } from "@/lib/boutique-stock";
import { chargerPrix } from "@/lib/cardnexus";

const dans = <T extends string>(v: unknown, liste: readonly T[]): v is T => typeof v === "string" && (liste as readonly string[]).includes(v);

/**
 * Une carte ou un scellé scanné. Pour une carte, le titre, l'extension et l'image
 * viennent de la base, jamais du téléphone : l'OCR propose, la base tranche.
 */
export async function POST(req: NextRequest) {
  if (!(await autoriseScan())) return NextResponse.json({ error: "Lien de scan expiré ou révoqué" }, { status: 401 });
  const d = await req.json().catch(() => null);
  const quantite = Number(d?.quantity ?? 1);
  const prix = d?.price == null || d.price === "" ? null : Number(d.price);
  if (typeof d?.batchId !== "string") return NextResponse.json({ error: "Lot inconnu" }, { status: 400 });
  if (!Number.isInteger(quantite) || quantite < 1 || quantite > 999) return NextResponse.json({ error: "Quantité invalide" }, { status: 400 });
  if (prix != null && (!Number.isInteger(prix) || prix < 0)) return NextResponse.json({ error: "Prix invalide" }, { status: 400 });
  if (!dans<Langue>(d.language, LANGUES) || !dans<Canal>(d.channel, CANAUX) || !dans<Variante>(d.variant ?? "NORMAL", VARIANTES)) {
    return NextResponse.json({ error: "Langue, canal ou variante invalide" }, { status: 400 });
  }
  const variante = (d.variant ?? "NORMAL") as Variante;

  try {
    if (d.type === "SEALED") {
      const ean = typeof d.ean === "string" && /^\d{8,14}$/.test(d.ean) ? d.ean : null;
      const titre = typeof d.title === "string" ? d.title.trim().slice(0, 140) : "";
      if (!titre) return NextResponse.json({ error: "Donne un nom au produit" }, { status: 400 });
      const article = await ajouterAuLot(d.batchId, {
        type: "SEALED", cardId: null, ean, title: titre, setCode: typeof d.setCode === "string" ? d.setCode.toUpperCase() || null : null,
        language: d.language, condition: null, variant: "NORMAL", channel: d.channel, price: prix, quantity: quantite,
        images: Array.isArray(d.images) ? d.images.filter((x: unknown) => typeof x === "string" && x.startsWith("/api/boutique/images/")) : [],
      });
      return NextResponse.json({ article }, { status: 201 });
    }
    if (!dans<Etat>(d.condition, ETATS)) return NextResponse.json({ error: "État invalide" }, { status: 400 });
    const carte = typeof d.cardId === "string" ? await prisma.card.findUnique({ where: { id: d.cardId } }) : null;
    if (!carte) return NextResponse.json({ error: "Carte introuvable en base" }, { status: 404 });
    const article = await ajouterAuLot(d.batchId, {
      type: "SINGLE", cardId: carte.id, ean: null, title: carte.name, setCode: carte.set, language: d.language,
      condition: d.condition, variant: varianteReelle(variante, chargerPrix()?.cards[carte.riftboundId]), channel: d.channel, price: prix, quantity: quantite,
      images: carte.imageUrl ? [carte.imageUrl] : [],
    });
    return NextResponse.json({ article }, { status: 201 });
  } catch (cause) {
    return NextResponse.json({ error: cause instanceof Error ? cause.message : "Ajout impossible" }, { status: 409 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!(await autoriseScan())) return NextResponse.json({ error: "Lien de scan expiré ou révoqué" }, { status: 401 });
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id manquant" }, { status: 400 });
  // Seul un brouillon d'un lot ouvert se retire d'ici : jamais un article en vente.
  const n = await prisma.shopListing.deleteMany({ where: { id, status: "DRAFT", batch: { status: "OPEN" } } });
  return NextResponse.json({ retire: n.count === 1 });
}
