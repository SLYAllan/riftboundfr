import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { limiteGardePanier, lirePanierSuivi } from "@/lib/boutique";
import { rateLimit, tooMany } from "@/lib/rate-limit";

/**
 * Le panier d'un visiteur qui a accepté la mesure d'audience (`envoyerPanierSuivi`), pour
 * l'onglet « Paniers » de l'admin. Une liste vide l'efface. Les paniers trop vieux
 * (`JOURS_GARDE_PANIER`) s'effacent au passage : c'est la durée annoncée sur /confidentialite.
 */
export async function POST(req: NextRequest) {
  // ponytail: rien n'empêche un robot d'écrire des paniers inventés sous la limite par adresse ;
  // un plafond de lignes en base, le jour où la table gonfle.
  if (!rateLimit(req, { bucket: "boutique-panier-suivi", limit: 30 })) return tooMany();
  const panier = lirePanierSuivi(await req.json().catch(() => null));
  if (!panier) return NextResponse.json({ error: "Panier illisible" }, { status: 400 });
  if (panier.lignes.length === 0) {
    await prisma.shopCart.deleteMany({ where: { id: panier.id } });
  } else {
    const lines = panier.lignes as unknown as Prisma.InputJsonValue;
    await prisma.shopCart.upsert({ where: { id: panier.id }, create: { id: panier.id, lines }, update: { lines } });
  }
  await prisma.shopCart.deleteMany({ where: { updatedAt: { lt: limiteGardePanier() } } });
  return new NextResponse(null, { status: 204 });
}
