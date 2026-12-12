export const dynamic = "force-dynamic";

import type { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { verifyAdmin } from "@/lib/auth";
import Link from "@/components/lien";
import { NOM_STATUT_COMMANDE, formatEuros, lirePointRelais } from "@/lib/boutique";
import { ATTENTE_ALERTE_HEURES, STATUTS_A_EXPEDIER, depuis, resumeArticles, resumeCommandes } from "@/lib/boutique-commandes";
import { OngletsBoutique } from "../ui";

/*
 * Écart à la méthode dashboard-design : pas de courbe ni de variation en pourcentage.
 * Avec une poignée de commandes par mois, un « +100 % » crierait sur une base de 1 : le
 * mois dernier s'écrit en chiffres, en gris, sous le chiffre du mois.
 */

const A_EXPEDIER = "a-expedier";

function Tuile({ libelle, valeur, base, alerte = false, href }: { libelle: string; valeur: string; base: string; alerte?: boolean; href?: string }) {
  const corps = (
    <>
      <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">{libelle}</p>
      <p className={`mt-1 text-2xl font-semibold tabular-nums ${alerte ? "text-warning" : "text-ink"}`}>{valeur}</p>
      <p className={`mt-0.5 text-xs tabular-nums ${alerte ? "text-warning" : "text-ink-muted"}`}>{base}</p>
    </>
  );
  const classe = "block rounded-xl border border-hairline bg-surface p-4";
  return href ? <Link href={href} className={`${classe} hover:border-hairline-strong`}>{corps}</Link> : <div className={classe}>{corps}</div>;
}

export default async function Commandes({ searchParams }: { searchParams: Promise<{ statut?: string }> }) {
  await verifyAdmin();
  const { statut } = await searchParams;
  const aExpedier = statut === A_EXPEDIER;
  const filtre = !aExpedier && statut && statut in NOM_STATUT_COMMANDE ? (statut as OrderStatus) : null;
  const maintenant = new Date();
  const ilYA62Jours = new Date(maintenant.getTime() - 62 * 86_400_000);

  const [commandes, pourChiffres] = await Promise.all([
    prisma.order.findMany({
      // Les paniers abandonnés encombrent la liste : on ne les montre que si on les demande.
      where: aExpedier
        ? { status: { in: [...STATUTS_A_EXPEDIER] as OrderStatus[] } }
        : filtre ? { status: filtre } : { status: { notIn: ["PENDING", "CANCELLED"] } },
      orderBy: aExpedier ? { paidAt: "asc" } : { createdAt: "desc" },
      take: 300,
      select: {
        id: true, status: true, type: true, createdAt: true, paidAt: true, invoiceNumber: true, name: true, email: true,
        total: true, shippingMethod: true, shippingAddress: true, relayPoint: true, trackingNumber: true,
        items: { select: { titleSnapshot: true, quantity: true } },
        _count: { select: { withdrawals: true } },
      },
    }),
    prisma.order.findMany({
      where: { OR: [{ status: { in: [...STATUTS_A_EXPEDIER] as OrderStatus[] } }, { paidAt: { gte: ilYA62Jours } }] },
      select: { status: true, total: true, refundedAmount: true, paidAt: true },
    }),
  ]);
  const r = resumeCommandes(pourChiffres, maintenant);
  const ville = (adresse: unknown) => {
    const a = (adresse ?? {}) as Record<string, string | null | undefined>;
    return [a.postal_code, a.city].filter(Boolean).join(" ");
  };
  const quand = (d: Date) => d.toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });
  const pastille = (actif: boolean) => `rounded-lg px-3 py-1.5 ${actif ? "bg-surface-overlay text-ink" : "text-ink-muted hover:text-ink"}`;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-ink">Commandes</h1>
      <OngletsBoutique actif="/admin/boutique/commandes" />

      <div className="grid gap-3 sm:grid-cols-3">
        <Tuile
          libelle="À expédier"
          valeur={String(r.aExpedier)}
          base={r.plusAncienne ? `la plus ancienne depuis ${depuis(r.plusAncienne, maintenant)}` : "rien en attente"}
          alerte={r.enRetard}
          href={`/admin/boutique/commandes?statut=${A_EXPEDIER}`}
        />
        <Tuile
          libelle="Chiffre du mois"
          valeur={formatEuros(r.chiffreMois)}
          base={`${r.nombreMois} commande${r.nombreMois > 1 ? "s" : ""} · mois dernier à cette date : ${formatEuros(r.chiffreMoisDernier)}`}
        />
        <Tuile
          libelle="Panier moyen du mois"
          valeur={r.panierMoyen != null ? formatEuros(r.panierMoyen) : "—"}
          base={`mois dernier : ${r.panierMoyenMoisDernier != null ? formatEuros(r.panierMoyenMoisDernier) : "—"}`}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Link href="/admin/boutique/commandes" className={pastille(!filtre && !aExpedier)}>À traiter et passées</Link>
        <Link href={`/admin/boutique/commandes?statut=${A_EXPEDIER}`} className={pastille(aExpedier)}>À expédier</Link>
        {(Object.keys(NOM_STATUT_COMMANDE) as OrderStatus[]).map((s) => (
          <Link key={s} href={`/admin/boutique/commandes?statut=${s}`} className={pastille(filtre === s)}>
            {NOM_STATUT_COMMANDE[s]}
          </Link>
        ))}
        <a href="/api/admin/boutique/export?format=compta" className="ml-auto rounded-lg border border-hairline-field px-3 py-1.5 text-ink hover:bg-surface-raised">Export CSV pour la compta</a>
      </div>

      <div tabIndex={0} role="region" aria-label="Commandes" className="overflow-x-auto rounded-xl border border-hairline bg-surface">
        <table className="w-full min-w-[960px] text-sm">
          <thead><tr className="border-b border-hairline text-left text-ink-muted">
            <th className="px-3 py-2 font-medium">Date</th><th className="px-3 py-2 font-medium">Facture</th><th className="px-3 py-2 font-medium">Client</th>
            <th className="px-3 py-2 font-medium">Articles</th><th className="px-3 py-2 font-medium">Livraison</th>
            <th className="px-3 py-2 text-right font-medium">Total</th><th className="px-3 py-2 font-medium">Statut</th>
          </tr></thead>
          <tbody>
            {commandes.map((c) => {
              const attend = STATUTS_A_EXPEDIER.includes(c.status) && c.paidAt;
              const enRetard = attend && maintenant.getTime() - c.paidAt!.getTime() > ATTENTE_ALERTE_HEURES * 3_600_000;
              return (
                <tr key={c.id} className="border-b border-hairline align-top last:border-0 hover:bg-surface-raised">
                  <td className="whitespace-nowrap px-3 py-2 tabular-nums text-ink-secondary">{quand(c.paidAt ?? c.createdAt)}</td>
                  <td className="px-3 py-2"><Link href={`/admin/boutique/commandes/${c.id}`} className="font-medium text-arcane underline">{c.invoiceNumber ?? c.id.slice(-8)}</Link></td>
                  <td className="px-3 py-2">
                    <span className="block text-ink">{c.name || c.email || "?"}</span>
                    <span className="block text-xs text-ink-muted">{ville(c.shippingAddress) || "—"}</span>
                  </td>
                  <td className="max-w-72 px-3 py-2">
                    <span className="block truncate text-ink-secondary" title={c.items.map((i) => `${i.quantity} × ${i.titleSnapshot}`).join("\n")}>{resumeArticles(c.items)}</span>
                    {c.type === "PREORDER" && <span className="block text-xs text-ink-muted">précommande</span>}
                  </td>
                  <td className="px-3 py-2">
                    <span className="block text-ink-secondary">{c.shippingMethod || "—"}</span>
                    {lirePointRelais(c.relayPoint) && <span className="block text-xs text-ink-muted">point relais</span>}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums text-ink">{formatEuros(c.total)}</td>
                  <td className="px-3 py-2">
                    <span className="block text-ink-secondary">{NOM_STATUT_COMMANDE[c.status]}</span>
                    {attend && <span className={`block text-xs ${enRetard ? "font-semibold text-warning" : "text-ink-muted"}`}>attend depuis {depuis(c.paidAt!, maintenant)}</span>}
                    {c.status === "SHIPPED" && <span className="block text-xs text-ink-muted">{c.trackingNumber ? `suivi ${c.trackingNumber}` : "sans suivi"}</span>}
                    {c._count.withdrawals > 0 && <span className="block text-xs font-semibold text-corail">Rétractation reçue</span>}
                  </td>
                </tr>
              );
            })}
            {commandes.length === 0 && <tr><td colSpan={7} className="px-3 py-8 text-center text-ink-muted">Aucune commande</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
