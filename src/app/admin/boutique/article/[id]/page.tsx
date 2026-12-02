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
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-ink" style={{ fontFamily: "var(--font-rubik)" }}>
        {article ? article.title : "Nouvel article"}
      </h1>
      <OngletsBoutique actif="/admin/boutique" />
      <FormulaireArticle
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
