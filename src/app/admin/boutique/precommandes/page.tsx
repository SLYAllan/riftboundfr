export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { verifyAdmin } from "@/lib/auth";
import Link from "@/components/lien";
import { OngletsBoutique } from "../ui";
import { ActionsPrecommande } from "../actions";

export default async function Precommandes() {
  await verifyAdmin();
  const articles = await prisma.shopListing.findMany({
    where: { isPreorder: true, status: { not: "ARCHIVED" } },
    orderBy: { releaseDate: "asc" },
    include: { orderItems: { include: { order: { select: { status: true } } } } },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-ink" style={{ fontFamily: "var(--font-rubik)" }}>Précommandes</h1>
      <OngletsBoutique actif="/admin/boutique/precommandes" />
      <p className="text-sm text-ink-muted">
        Pour changer une date de sortie, modifie l&apos;article : les acheteurs reçoivent un mail avec un lien pour annuler.
      </p>
      {articles.length === 0 && <p className="text-ink-secondary">Aucune précommande en cours.</p>}
      <ul className="space-y-4">
        {articles.map((a) => {
          const compte = (statut: string) =>
            a.orderItems.filter((i) => i.order.status === statut).reduce((s, i) => s + i.quantity, 0);
          const payees = new Set(a.orderItems.filter((i) => i.order.status === "PREORDER_PAID").map((i) => i.orderId)).size;
          return (
            <li key={a.id} className="space-y-3 rounded-xl border border-hairline bg-surface p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <Link href={`/admin/boutique/article/${a.id}`} className="font-semibold text-ink hover:text-arcane">{a.title}</Link>
                <span className="text-sm text-ink-secondary">Sortie : {a.releaseDate?.toLocaleDateString("fr-FR") ?? "non fixée"}</span>
              </div>
              <p className="text-sm text-ink-secondary">
                {compte("PREORDER_PAID")} exemplaire(s) payé(s) en attente, {compte("READY_TO_SHIP")} prêt(s) à partir,{" "}
                {compte("SHIPPED")} expédié(s), {compte("REFUNDED")} remboursé(s)
                {a.preorderLimit != null ? `. Places restantes : ${a.quantity - a.reservedQuantity} sur ${a.preorderLimit}` : ""}.
              </p>
              <ActionsPrecommande id={a.id} payees={payees} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
