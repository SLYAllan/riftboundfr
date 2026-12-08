export const dynamic = "force-dynamic";

import Link from "@/components/lien";
import { verifyAdmin } from "@/lib/auth";
import { JOURS_GARDE_PANIER, NOM_STATUT_COMMANDE, formatEuros, limiteGardePanier, lireLignes, resumerPaniers, stockDisponible } from "@/lib/boutique";
import { prisma, safeQuery } from "@/lib/prisma";
import { OngletsBoutique } from "../ui";

const h2 = "text-xl font-bold text-ink";
const quand = (d: Date) => d.toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/**
 * Ce qui dort dans les paniers (demande d'Allan, 8 décembre 2026) : les paniers envoyés par les
 * navigateurs qui l'ont accepté (`/api/boutique/panier/suivi`), puis les paiements ouverts chez
 * Stripe et jamais finis, que la page Commandes cache par défaut.
 */
export default async function Paniers() {
  await verifyAdmin();
  const depuis = limiteGardePanier();
  const [paniers, abandons] = await Promise.all([
    safeQuery(() => prisma.shopCart.findMany({ orderBy: { updatedAt: "desc" }, take: 300 }), null, "paniers suivis"),
    safeQuery(
      () => prisma.order.findMany({
        where: { status: { in: ["PENDING", "CANCELLED"] }, paidAt: null, createdAt: { gte: depuis } },
        orderBy: { createdAt: "desc" },
        take: 100,
        include: { items: { select: { titleSnapshot: true, quantity: true } } },
      }),
      null,
      "paiements pas finis",
    ),
  ]);
  const lus = (paniers ?? []).map((p) => ({ id: p.id, majLe: p.updatedAt, lignes: lireLignes({ lignes: p.lines }) ?? [] }));
  const ids = [...new Set(lus.flatMap((p) => p.lignes.map((l) => l.listingId)))];
  const listings = ids.length ? await prisma.shopListing.findMany({ where: { id: { in: ids } } }) : [];
  const articles = new Map(listings.map((l) => [l.id, { title: l.title, price: l.price, dispo: stockDisponible(l) }]));
  const r = resumerPaniers(lus, articles);
  const exemplaires = r.paniers.reduce((s, p) => s + p.exemplaires, 0);
  const total = r.paniers.reduce((s, p) => s + p.total, 0);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-ink">Paniers</h1>
      <OngletsBoutique actif="/admin/boutique/paniers" />
      <p className="max-w-3xl text-sm text-ink-secondary">
        Les paniers des visiteurs qui ont accepté la mesure d&apos;audience dans le bandeau : les autres ne sont pas comptés.
        Un panier vidé ou payé disparaît, un panier sans changement depuis {JOURS_GARDE_PANIER} jours aussi. Aucun nom : un numéro tiré au hasard.
      </p>

      {paniers === null ? (
        <p role="alert" className="text-error">
          Les paniers n&apos;ont pas pu être lus. Si la table manque en base, passe le SQL du 8 décembre (fin de prisma/boutique.sql).
        </p>
      ) : (
        <>
          <p className="text-ink">
            <strong>{r.paniers.length}</strong> panier{r.paniers.length > 1 ? "s" : ""} en cours, {exemplaires} article{exemplaires > 1 ? "s" : ""},{" "}
            {formatEuros(total)} au prix du jour.
          </p>

          {r.populaires.length > 0 && (
            <section className="space-y-3">
              <h2 className={h2}>Les plus mis au panier</h2>
              <div tabIndex={0} role="region" aria-label="Les plus mis au panier" className="overflow-x-auto rounded-xl border border-hairline bg-surface">
                <table className="w-full min-w-[480px] text-sm">
                  <thead><tr className="border-b border-hairline text-left text-ink-muted">
                    <th className="px-3 py-2">Article</th><th className="px-3 py-2 text-right">Paniers</th><th className="px-3 py-2 text-right">Exemplaires</th>
                  </tr></thead>
                  <tbody>
                    {r.populaires.slice(0, 15).map((a) => (
                      <tr key={a.listingId} className="border-b border-hairline last:border-0">
                        <td className="px-3 py-2">
                          {a.title ? <Link href={`/admin/boutique/article/${a.listingId}`} className="text-arcane underline">{a.title}</Link> : <span className="text-ink-muted">Article retiré</span>}
                        </td>
                        <td className="px-3 py-2 text-right tabular-nums text-ink">{a.paniers}</td>
                        <td className="px-3 py-2 text-right tabular-nums text-ink">{a.exemplaires}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          <section className="space-y-3">
            <h2 className={h2}>Paniers en cours</h2>
            {r.paniers.length === 0 && <p className="text-ink-muted">Aucun panier pour le moment.</p>}
            <ul className="space-y-3">
              {r.paniers.map((p) => (
                <li key={p.id} className="rounded-xl border border-hairline bg-surface p-4 text-sm">
                  <div className="flex flex-wrap justify-between gap-2 text-ink">
                    <span>Modifié le {quand(p.majLe)}</span>
                    <span className="tabular-nums">{p.exemplaires} article{p.exemplaires > 1 ? "s" : ""} · {formatEuros(p.total)}</span>
                  </div>
                  <ul className="mt-2 space-y-1 text-ink-secondary">
                    {p.lignes.map((l) => (
                      <li key={l.listingId}>
                        {l.quantity} × {l.article ? l.article.title : "article retiré"}
                        {l.article?.price != null && <span className="tabular-nums"> ({formatEuros(l.article.price)})</span>}
                        {l.article && l.article.dispo < l.quantity && <span className="font-semibold text-corail"> · {l.article.dispo === 0 ? "épuisé" : `${l.article.dispo} en stock`}</span>}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      <section className="space-y-3">
        <h2 className={h2}>Paiements commencés, pas payés</h2>
        <p className="max-w-3xl text-sm text-ink-secondary">
          Le visiteur est allé jusqu&apos;à Stripe sans payer, ces {JOURS_GARDE_PANIER} derniers jours. Une session expirée passe en «&nbsp;Annulée&nbsp;» et rend son stock.
        </p>
        {abandons === null ? (
          <p role="alert" className="text-error">Les commandes n&apos;ont pas pu être lues.</p>
        ) : abandons.length === 0 ? (
          <p className="text-ink-muted">Aucun paiement abandonné.</p>
        ) : (
          <div tabIndex={0} role="region" aria-label="Paiements pas finis" className="overflow-x-auto rounded-xl border border-hairline bg-surface">
            <table className="w-full min-w-[640px] text-sm">
              <thead><tr className="border-b border-hairline text-left text-ink-muted">
                <th className="px-3 py-2">Date</th><th className="px-3 py-2">Articles</th><th className="px-3 py-2 text-right">Total</th><th className="px-3 py-2">Statut</th>
              </tr></thead>
              <tbody>
                {abandons.map((c) => (
                  <tr key={c.id} className="border-b border-hairline align-top last:border-0">
                    <td className="px-3 py-2"><Link href={`/admin/boutique/commandes/${c.id}`} className="text-arcane underline">{quand(c.createdAt)}</Link></td>
                    <td className="px-3 py-2 text-ink-secondary">{c.items.map((i) => `${i.quantity} × ${i.titleSnapshot}`).join(", ")}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-ink">{formatEuros(c.total || c.subtotal)}</td>
                    <td className="px-3 py-2 text-ink-secondary">{NOM_STATUT_COMMANDE[c.status]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
