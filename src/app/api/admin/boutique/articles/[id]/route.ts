import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
import { consignesChangementCanal, photosManquantes, quantitePerimee, validerArticle } from "@/lib/boutique";
import { changerDateSortie, erreurDeckMonte, prevenirRetour, reglages } from "@/lib/boutique-serveur";

type Ctx = { params: Promise<{ id: string }> };

/** Modification partielle : la fiche entière est revalidée après fusion. */
export async function PATCH(req: NextRequest, { params }: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const { id } = await params;
  const d = await req.json().catch(() => null);
  if (!d || typeof d !== "object") return NextResponse.json({ error: "JSON invalide" }, { status: 400 });
  const avant = await prisma.shopListing.findUnique({ where: { id } });
  if (!avant) return NextResponse.json({ error: "Article introuvable" }, { status: 404 });
  if (quantitePerimee(avant.quantity, d)) {
    return NextResponse.json({ error: `La quantité est passée à ${avant.quantity} depuis l'ouverture de cette fiche (une vente ?). Recharge la page avant d'enregistrer.` }, { status: 409 });
  }

  const v = validerArticle({ ...avant, ...d });
  if (!v.ok) return NextResponse.json({ error: v.erreur }, { status: 400 });
  const a = v.article;
  const manque = photosManquantes(a, (await reglages()).realPhotosThreshold);
  if (manque) return NextResponse.json({ error: manque }, { status: 400 });
  const deckFaux = await erreurDeckMonte(a.deckSlug);
  if (deckFaux) return NextResponse.json({ error: deckFaux }, { status: 400 });
  if (a.quantity < avant.reservedQuantity) {
    return NextResponse.json({ error: `${avant.reservedQuantity} exemplaire(s) sont réservés par un paiement en cours.` }, { status: 409 });
  }

  // Une nouvelle date de sortie prévient les acheteurs, avec un lien d'annulation.
  const dateChange =
    avant.isPreorder && a.releaseDate && avant.releaseDate?.getTime() !== a.releaseDate.getTime() && d.prevenir !== false;
  const epuise = a.quantity === 0 && a.status === "AVAILABLE" && !(a.isPreorder && a.preorderLimit == null);
  const reapprovisionne = a.status === "SOLD_OUT" && a.quantity > avant.reservedQuantity && a.price != null;
  const article = await prisma.shopListing.update({
    where: { id },
    data: { ...a, status: epuise ? "SOLD_OUT" : reapprovisionne ? "AVAILABLE" : a.status },
  });
  const prevenus = dateChange ? await changerDateSortie(id, a.releaseDate!) : 0;
  if (article.quantity > avant.quantity || (article.status === "AVAILABLE" && avant.status !== "AVAILABLE")) {
    await prevenirRetour([id]);
  }
  return NextResponse.json({
    article,
    consignes: consignesChangementCanal(avant.channel, a.channel, avant),
    prevenus,
  });
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const { id } = await params;
  const ventes = await prisma.orderItem.count({ where: { listingId: id } });
  // Un article déjà commandé reste en base pour les factures : on l'archive.
  if (ventes > 0) {
    await prisma.shopListing.update({ where: { id }, data: { status: "ARCHIVED" } });
    return NextResponse.json({ archive: true });
  }
  await prisma.shopListing.delete({ where: { id } });
  return NextResponse.json({ supprime: true });
}
