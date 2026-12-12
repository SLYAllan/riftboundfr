export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import type { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { verifyAdmin } from "@/lib/auth";
import Link from "@/components/lien";
import {
  NOM_ETAT, NOM_LANGUE, NOM_STATUT_COMMANDE, NOM_VARIANTE, RESEAUX_RELAIS,
  formatEuros, fraisStripe, lignePointRelais, lirePointRelais, poidsPanier, stockDisponible,
} from "@/lib/boutique";
import { STATUTS_ENCAISSES, historiqueCommande, lienPaiementStripe, texteEtiquette } from "@/lib/boutique-commandes";
import { lignesAdresse } from "@/lib/facture";
import { resized } from "@/lib/utils";
import { OngletsBoutique } from "../../ui";
import { ActionsCommande, BoutonCopier } from "../../actions";

const PANNEAU = "rounded-xl border border-hairline bg-surface p-4";
const TITRE = "mb-2 text-xs font-medium uppercase tracking-wider text-ink-muted";

export default async function Commande({ params }: { params: Promise<{ id: string }> }) {
  await verifyAdmin();
  const { id } = await params;
  const c = await prisma.order.findUnique({ where: { id }, include: { items: true, withdrawals: { orderBy: { createdAt: "asc" } } } });
  if (!c) notFound();

  const [articles, reglages, autres] = await Promise.all([
    prisma.shopListing.findMany({
      where: { id: { in: c.items.map((i) => i.listingId) } },
      select: {
        id: true, title: true, type: true, setCode: true, language: true, condition: true, variant: true, images: true,
        weightGrams: true, quantity: true, reservedQuantity: true, isPreorder: true, preorderLimit: true, card: { select: { imageUrl: true } },
      },
    }),
    prisma.shopSettings.findUnique({ where: { id: "boutique" }, select: { singleWeightGrams: true } }),
    // Les autres commandes payées du même acheteur, reconnu à son adresse mail.
    c.email
      ? prisma.order.aggregate({
          where: { email: c.email, id: { not: c.id }, status: { in: [...STATUTS_ENCAISSES] as OrderStatus[] } },
          _count: true,
          _sum: { total: true, refundedAmount: true },
        })
      : null,
  ]);
  const parId = new Map(articles.map((a) => [a.id, a]));
  const poids = poidsPanier(
    c.items.flatMap((i) => {
      const a = parId.get(i.listingId);
      return a ? [{ article: { type: a.type, weightGrams: a.weightGrams, title: a.title }, quantity: i.quantity }] : [];
    }),
    reglages?.singleWeightGrams ?? null,
  );
  const sousTotal = c.items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const frais = fraisStripe(c.total);
  const stripe = lienPaiementStripe(c.stripePaymentIntentId, c.stripeSessionId);
  const adresse = lignesAdresse(c.shippingAddress);
  const point = lirePointRelais(c.relayPoint);
  const quand = (d: Date) => d.toLocaleString("fr-FR", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-ink">
        Commande {c.invoiceNumber ?? c.id.slice(-8)}
        <span className="ml-3 align-middle text-base font-medium text-ink-secondary">
          {NOM_STATUT_COMMANDE[c.status]}{c.type === "PREORDER" ? " (précommande)" : ""}
        </span>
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
      {c.gift && <p role="status" className="rounded-xl border-2 border-arcane bg-surface p-3 text-sm font-semibold text-ink">À glisser dans le colis : {c.gift}</p>}

      <div className="grid gap-4 lg:grid-cols-3">
        <section className={PANNEAU} aria-labelledby="client">
          <h2 id="client" className={TITRE}>Client</h2>
          <p className="font-semibold text-ink">{c.name || "—"}</p>
          {c.email && <a href={`mailto:${c.email}`} className="block text-sm text-arcane underline">{c.email}</a>}
          {c.phone ? <a href={`tel:${c.phone.replace(/\s/g, "")}`} className="block text-sm tabular-nums text-arcane underline">{c.phone}</a> : <p className="text-sm text-ink-muted">Pas de téléphone</p>}
          <p className="mt-2 text-sm text-ink-secondary">
            {autres && autres._count > 0
              ? `${autres._count} autre${autres._count > 1 ? "s" : ""} commande${autres._count > 1 ? "s" : ""}, ${formatEuros((autres._sum.total ?? 0) - (autres._sum.refundedAmount ?? 0))}`
              : "Première commande"}
          </p>
        </section>

        <section className={PANNEAU} aria-labelledby="livraison">
          <h2 id="livraison" className={TITRE}>Livraison</h2>
          <p className="text-sm font-medium text-ink">{c.shippingMethod || "—"}</p>
          {point ? (
            <div className="mt-1 text-sm">
              <p className="text-ink-secondary">{lignePointRelais(point)}</p>
              <p className="text-ink-muted">{RESEAUX_RELAIS.find((r) => r.code === point.reseau)?.nom ?? point.reseau}</p>
            </div>
          ) : (
            <div className="mt-1 text-sm text-ink-secondary">{adresse.map((l) => <p key={l}>{l}</p>)}</div>
          )}
          <p className="mt-2 text-sm text-ink-muted tabular-nums">
            {poids.grammes != null ? `Articles : ${poids.grammes} g, sans l'emballage` : "Poids inconnu"}
            {poids.sansPoids.length > 0 && <span className="block text-warning">Sans poids : {poids.sansPoids.join(", ")}</span>}
          </p>
          <div className="mt-3">
            <BoutonCopier texte={texteEtiquette(c.name, point ? [point.nom, lignePointRelais(point)] : adresse, c.phone || null)} libelle="Copier l'adresse" />
          </div>
        </section>

        <section className={PANNEAU} aria-labelledby="paiement">
          <h2 id="paiement" className={TITRE}>Paiement</h2>
          <dl className="space-y-1 text-sm">
            <div className="flex justify-between"><dt className="text-ink-secondary">Articles</dt><dd className="tabular-nums text-ink">{formatEuros(sousTotal)}</dd></div>
            {c.discountAmount > 0 && <div className="flex justify-between"><dt className="text-ink-secondary">Réduction{c.discountCode ? ` (${c.discountCode})` : ""}</dt><dd className="tabular-nums text-ink">-{formatEuros(c.discountAmount)}</dd></div>}
            <div className="flex justify-between"><dt className="text-ink-secondary">Livraison</dt><dd className="tabular-nums text-ink">{formatEuros(c.shippingCost)}</dd></div>
            <div className="flex justify-between border-t border-hairline pt-1 font-semibold"><dt className="text-ink">Payé</dt><dd className="tabular-nums text-ink">{formatEuros(c.total)}</dd></div>
            {c.refundedAmount > 0 && <div className="flex justify-between"><dt className="text-ink-secondary">Remboursé</dt><dd className="tabular-nums text-ink">-{formatEuros(c.refundedAmount)}</dd></div>}
            <div className="flex justify-between text-ink-muted" title="Estimation sur le tarif d'une carte standard de l'Espace économique européen (1,5 % + 0,25 €). Le montant exact est chez Stripe.">
              <dt>Frais Stripe (estimés)</dt><dd className="tabular-nums">-{formatEuros(frais)}</dd>
            </div>
            <div className="flex justify-between text-ink-muted"><dt>Net estimé</dt><dd className="tabular-nums">{formatEuros(c.total - c.refundedAmount - frais)}</dd></div>
          </dl>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {stripe && <a href={stripe} target="_blank" rel="noopener noreferrer" className="text-arcane underline">Voir chez Stripe</a>}
            {c.invoiceNumber && <a href={`/api/boutique/facture?commande=${c.id}`} className="text-arcane underline">Facture {c.invoiceNumber} (PDF)</a>}
          </div>
          {c.loyaltyCode && <p className="mt-2 text-xs text-ink-muted">Code de fidélité envoyé : {c.loyaltyCode}</p>}
        </section>
      </div>

      <section aria-labelledby="articles">
        <h2 id="articles" className={TITRE}>Articles</h2>
        <ul className="divide-y divide-hairline rounded-xl border border-hairline bg-surface text-sm">
          {c.items.map((i) => {
            const a = parId.get(i.listingId);
            const image = a?.card?.imageUrl ?? a?.images[0] ?? null;
            const details = a
              ? [a.setCode, a.condition ? NOM_ETAT[a.condition] : null, NOM_LANGUE[a.language], a.variant !== "NORMAL" ? NOM_VARIANTE[a.variant] : null].filter(Boolean).join(" · ")
              : "Article supprimé";
            const reste = a ? stockDisponible(a) : null;
            return (
              <li key={i.id} className="flex items-center gap-3 px-4 py-2">
                {image ? (
                  // eslint-disable-next-line @next/next/no-img-element -- miniature de 32 px venue d'hôtes variés, déjà réduite par `resized`
                  <img src={resized(image, 32)} alt="" className="h-11 w-8 shrink-0 rounded object-cover" />
                ) : (
                  <span className="h-11 w-8 shrink-0 rounded bg-surface-raised" aria-hidden="true" />
                )}
                <div className="min-w-0 flex-1">
                  {a ? (
                    <Link href={`/admin/boutique/article/${a.id}`} className="block truncate text-ink hover:text-arcane">{i.titleSnapshot}</Link>
                  ) : (
                    <span className="block truncate text-ink">{i.titleSnapshot}</span>
                  )}
                  <span className="block text-xs text-ink-muted">
                    {details}
                    {reste != null && Number.isFinite(reste) && <> · {reste} en stock</>}
                  </span>
                </div>
                <span className="shrink-0 tabular-nums text-ink-secondary">{i.quantity} × {formatEuros(i.unitPrice)}</span>
                <span className="w-20 shrink-0 text-right font-medium tabular-nums text-ink">{formatEuros(i.unitPrice * i.quantity)}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="historique">
        <h2 id="historique" className={TITRE}>Historique</h2>
        <ol className="space-y-1 text-sm">
          {historiqueCommande(c).map((e, k) => (
            <li key={k} className="flex gap-3">
              <span className="w-44 shrink-0 tabular-nums text-ink-muted">{e.date ? quand(e.date) : "—"}</span>
              <span className="text-ink-secondary">{e.texte}</span>
            </li>
          ))}
        </ol>
      </section>

      <ActionsCommande id={c.id} statut={c.status} reste={c.total - c.refundedAmount} />
    </div>
  );
}
