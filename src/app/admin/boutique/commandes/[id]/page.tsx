export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { verifyAdmin } from "@/lib/auth";
import { NOM_STATUT_COMMANDE, formatEuros, lignePointRelais, lirePointRelais, RESEAUX_RELAIS } from "@/lib/boutique";
import { lignesAdresse } from "@/lib/facture";
import { OngletsBoutique } from "../../ui";
import { ActionsCommande } from "../../actions";

export default async function Commande({ params }: { params: Promise<{ id: string }> }) {
  await verifyAdmin();
  const { id } = await params;
  const c = await prisma.order.findUnique({ where: { id }, include: { items: true, withdrawals: { orderBy: { createdAt: "asc" } } } });
  if (!c) notFound();
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-ink">
        Commande {c.invoiceNumber ?? c.id.slice(-8)}
      </h1>
      <OngletsBoutique actif="/admin/boutique/commandes" />
      {c.withdrawals.map((w) => (
        <div key={w.id} role="alert" className="rounded-xl border-2 border-corail bg-surface p-4 text-sm">
          <p className="font-semibold text-ink">
            Rétractation reçue. {w.ackSentAt ? "Accusé de réception envoyé." : `Accusé NON envoyé : envoie ce texte à ${w.email}.`}
          </p>
          <p className="mt-2 whitespace-pre-line text-ink-secondary">{w.content}</p>
        </div>
      ))}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-1 text-sm">
          <p className="font-semibold text-ink">{NOM_STATUT_COMMANDE[c.status]}{c.type === "PREORDER" ? " (précommande)" : ""}</p>
          <p className="text-ink-secondary">Créée le {c.createdAt.toLocaleString("fr-FR")}</p>
          {c.paidAt && <p className="text-ink-secondary">Payée le {c.paidAt.toLocaleString("fr-FR")}</p>}
          {c.shippedAt && <p className="text-ink-secondary">Expédiée le {c.shippedAt.toLocaleString("fr-FR")}{c.trackingNumber ? `, suivi ${c.trackingNumber}` : ""}</p>}
          {c.discountAmount > 0 && <p className="text-ink-secondary">Réduction{c.discountCode ? ` (${c.discountCode})` : ""} : -{formatEuros(c.discountAmount)}</p>}
          {c.loyaltyCode && <p className="text-ink-muted">Code de fidélité envoyé : {c.loyaltyCode}</p>}
          {c.gift && <p className="font-semibold text-ink">À glisser dans le colis : {c.gift}</p>}
          {c.refundedAmount > 0 && <p className="text-ink-secondary">Remboursé : {formatEuros(c.refundedAmount)}</p>}
          {c.stripePaymentIntentId && <p className="text-ink-muted">Stripe : {c.stripePaymentIntentId}</p>}
        </div>
        <div className="text-sm">
          <p className="font-semibold text-ink">{c.name}</p>
          <p className="text-ink-secondary">{c.email}</p>
          {c.phone && <p className="text-ink-secondary tabular-nums">{c.phone}</p>}
          {lignesAdresse(c.shippingAddress).map((l) => <p key={l} className="text-ink-secondary">{l}</p>)}
          <p className="mt-1 text-ink-muted">{c.shippingMethod}</p>
          {(() => {
            const point = lirePointRelais(c.relayPoint);
            return point ? (
              <div className="mt-2 rounded-lg border border-hairline p-2">
                <p className="font-semibold text-ink">Point relais</p>
                <p className="text-ink-secondary">{lignePointRelais(point)}</p>
                <p className="text-ink-muted">{RESEAUX_RELAIS.find((r) => r.code === point.reseau)?.nom ?? point.reseau}</p>
              </div>
            ) : null;
          })()}
        </div>
      </div>
      <ul className="divide-y divide-hairline rounded-xl border border-hairline bg-surface text-sm">
        {c.items.map((i) => (
          <li key={i.id} className="flex justify-between px-4 py-2">
            <span className="text-ink">{i.quantity} × {i.titleSnapshot}</span>
            <span className="tabular-nums text-ink-secondary">{formatEuros(i.unitPrice * i.quantity)}</span>
          </li>
        ))}
        <li className="flex justify-between px-4 py-2"><span className="text-ink-secondary">Livraison</span><span className="tabular-nums text-ink-secondary">{formatEuros(c.shippingCost)}</span></li>
        <li className="flex justify-between px-4 py-2 font-semibold"><span className="text-ink">Total</span><span className="tabular-nums text-ink">{formatEuros(c.total)}</span></li>
      </ul>
      {c.invoiceNumber && (
        <a href={`/api/boutique/facture?commande=${c.id}`} className="inline-block text-sm text-arcane underline">Facture {c.invoiceNumber} (PDF)</a>
      )}
      <ActionsCommande id={c.id} statut={c.status} reste={c.total - c.refundedAmount} />
    </div>
  );
}
