export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { verifyAdmin } from "@/lib/auth";
import { OngletsBoutique } from "../../ui";
import { FormulaireArticle } from "./formulaire-article";

export default async function PageArticle({ params }: { params: Promise<{ id: string }> }) {
  await verifyAdmin();
  const { id } = await params;
  const article = id === "nouveau" ? null : await prisma.shopListing.findUnique({ where: { id }, include: { card: true } });
  if (id !== "nouveau" && !article) notFound();
  // Les produits complémentaires se choisissent parmi le scellé et les accessoires : une
  // carte à l'unité n'en est pas un, et la liste des cartes pèserait des milliers de lignes.
  const candidats = await prisma.shopListing.findMany({
    where: { type: "SEALED", status: { not: "ARCHIVED" }, ...(article ? { id: { not: article.id } } : {}) },
    select: { id: true, title: true, price: true, status: true },
    orderBy: { title: "asc" },
    take: 500,
  });
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-ink" style={{ fontFamily: "var(--font-rubik)" }}>
        {article ? article.title : "Nouvel article"}
      </h1>
      <OngletsBoutique actif="/admin/boutique" />
      <FormulaireArticle
        candidats={candidats}
        initial={
          article
            ? {
                ...article,
                releaseDate: article.releaseDate?.toISOString().slice(0, 10) ?? "",
                carte: article.card ? { id: article.card.id, name: article.card.name, set: article.card.set, riftboundId: article.card.riftboundId, imageUrl: article.card.imageUrl } : null,
              }
            : null
        }
      />
    </div>
  );
}
