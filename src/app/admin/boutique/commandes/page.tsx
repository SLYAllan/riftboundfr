export const dynamic = "force-dynamic";

import type { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { verifyAdmin } from "@/lib/auth";
import Link from "@/components/lien";
import { NOM_STATUT_COMMANDE, formatEuros } from "@/lib/boutique";
import { OngletsBoutique } from "../ui";


export default async function Commandes({ searchParams }: { searchParams: Promise<{ statut?: string }> }) {
  await verifyAdmin();
  const { statut } = await searchParams;
  const filtre = statut && statut in NOM_STATUT_COMMANDE ? (statut as OrderStatus) : null;
  const commandes = await prisma.order.findMany({
    // Les paniers abandonnés encombrent la liste : on ne les montre que si on les demande.
    where: filtre ? { status: filtre } : { status: { notIn: ["PENDING", "CANCELLED"] } },
    orderBy: { createdAt: "desc" },
    take: 300,
    include: { _count: { select: { items: true, withdrawals: true } } },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-ink" style={{ fontFamily: "var(--font-rubik)" }}>Commandes</h1>
      <OngletsBoutique actif="/admin/boutique/commandes" />
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Link href="/admin/boutique/commandes" className={`rounded-lg px-3 py-1.5 ${!filtre ? "bg-surface-overlay text-ink" : "text-ink-muted hover:text-ink"}`}>À traiter et passées</Link>
        {(Object.keys(NOM_STATUT_COMMANDE) as OrderStatus[]).map((s) => (
          <Link key={s} href={`/admin/boutique/commandes?statut=${s}`} className={`rounded-lg px-3 py-1.5 ${filtre === s ? "bg-surface-overlay text-ink" : "text-ink-muted hover:text-ink"}`}>
            {NOM_STATUT_COMMANDE[s]}
          </Link>
        ))}
        <a href="/api/admin/boutique/export?format=compta" className="ml-auto rounded-lg border border-hairline-field px-3 py-1.5 text-ink hover:bg-surface-raised">Export CSV pour la compta</a>
      </div>
      <div tabIndex={0} role="region" aria-label="Commandes" className="overflow-x-auto rounded-xl border border-hairline bg-surface">
        <table className="w-full min-w-[760px] text-sm">
          <thead><tr className="border-b border-hairline text-left text-ink-muted">
            <th className="px-3 py-2">Date</th><th className="px-3 py-2">Facture</th><th className="px-3 py-2">Client</th>
            <th className="px-3 py-2">Articles</th><th className="px-3 py-2 text-right">Total</th><th className="px-3 py-2">Statut</th>
          </tr></thead>
          <tbody>
            {commandes.map((c) => (
              <tr key={c.id} className="border-b border-hairline last:border-0 hover:bg-surface-raised">
                <td className="px-3 py-2 text-ink-secondary">{(c.paidAt ?? c.createdAt).toLocaleDateString("fr-FR")}</td>
                <td className="px-3 py-2"><Link href={`/admin/boutique/commandes/${c.id}`} className="text-arcane underline">{c.invoiceNumber ?? c.id.slice(-8)}</Link></td>
                <td className="px-3 py-2 text-ink">{c.name || c.email || "?"}</td>
                <td className="px-3 py-2 text-ink-secondary">{c._count.items}{c.type === "PREORDER" ? " (précommande)" : ""}</td>
                <td className="px-3 py-2 text-right tabular-nums text-ink">{formatEuros(c.total)}</td>
                <td className="px-3 py-2 text-ink-secondary">
                  {NOM_STATUT_COMMANDE[c.status]}
                  {c._count.withdrawals > 0 && <span className="block font-semibold text-corail">Rétractation reçue</span>}
                </td>
              </tr>
            ))}
            {commandes.length === 0 && <tr><td colSpan={6} className="px-3 py-8 text-center text-ink-muted">Aucune commande</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
