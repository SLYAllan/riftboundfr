import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { actionArticle, lireLignes, stockDisponible, verifierPanier } from "@/lib/boutique";
import { reglages, versArticle } from "@/lib/boutique-serveur";

/** Le panier relu en base : ce que le navigateur affiche vient d'ici, pas du localStorage. */
export async function POST(req: NextRequest) {
  const lignes = lireLignes(await req.json().catch(() => null));
  if (!lignes) return NextResponse.json({ error: "Panier illisible" }, { status: 400 });
  const r = await reglages();
  const articles = await prisma.shopListing.findMany({ where: { id: { in: lignes.map((l) => l.listingId) } } });
  const verdict = lignes.length ? verifierPanier(lignes, articles.map(versArticle), r) : null;
  return NextResponse.json({
    articles: articles.map((a) => {
      const dispo = stockDisponible(a);
      return {
        id: a.id,
        title: a.title,
        price: a.price,
        image: a.images[0] ?? null,
        isPreorder: a.isPreorder,
        releaseDate: a.releaseDate,
        disponible: Number.isFinite(dispo) ? dispo : null,
        enVente: actionArticle(versArticle(a), r)?.genre === "panier",
      };
    }),
    erreur: verdict && !verdict.ok ? verdict.erreur : null,
    sousTotal: verdict?.ok ? verdict.sousTotal : null,
  });
}
