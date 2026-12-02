import type { Metadata } from "next";
import Link from "@/components/lien";
import { prisma, safeQuery } from "@/lib/prisma";
import { formatEuros } from "@/lib/boutique";
import { ViderPanier } from "./vider-panier";

export const metadata: Metadata = { title: { absolute: "Merci - Boutique Riftbound France" }, robots: { index: false } };

export default async function Merci({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { session_id } = await searchParams;
  const commande = session_id
    ? await safeQuery(
        () => prisma.order.findUnique({ where: { stripeSessionId: session_id }, include: { items: true } }),
        null,
        "commande de la page merci",
      )
    : null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <ViderPanier actif={!!commande} />
      <h1 className="text-3xl font-bold text-ink" style={{ fontFamily: "var(--font-rubik)" }}>Merci pour ta commande</h1>
      {!commande && (
        <p className="mt-4 text-ink-secondary">
          Je ne retrouve pas cette commande. Si tu as payé, tu vas recevoir un mail de confirmation : garde-le, il fait foi.
        </p>
      )}
      {commande && (
        <>
          <p className="mt-4 text-ink-secondary">
            {commande.status === "PENDING"
              ? "Ton paiement est en cours de confirmation. Le mail récapitulatif arrive d'ici quelques minutes."
              : commande.type === "PREORDER"
                ? "Ta précommande est payée. Je t'écris dès que le stock arrive."
                : "Ta commande est payée. Je t'écris dès qu'elle part, avec le numéro de suivi."}
          </p>
          <ul className="mt-6 divide-y divide-hairline rounded-xl border border-hairline bg-surface">
            {commande.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-4 px-4 py-3 text-sm">
                <span className="text-ink">{i.quantity} × {i.titleSnapshot}</span>
                <span className="tabular-nums text-ink-secondary">{formatEuros(i.unitPrice * i.quantity)}</span>
              </li>
            ))}
            <li className="flex justify-between px-4 py-3 text-sm">
              <span className="text-ink-secondary">Livraison{commande.shippingMethod ? ` (${commande.shippingMethod})` : ""}</span>
              <span className="tabular-nums text-ink-secondary">{formatEuros(commande.shippingCost)}</span>
            </li>
            <li className="flex justify-between px-4 py-3 font-semibold">
              <span className="text-ink">Total</span>
              <span className="tabular-nums text-ink">{formatEuros(commande.status === "PENDING" ? commande.subtotal : commande.total)}</span>
            </li>
          </ul>
          {commande.invoiceNumber && (
            <a
              href={`/api/boutique/facture?session_id=${encodeURIComponent(session_id!)}`}
              className="mt-6 inline-flex h-10 items-center rounded-lg border border-hairline-field px-4 text-sm font-semibold text-ink hover:bg-surface-raised"
            >
              Télécharger la facture {commande.invoiceNumber}
            </a>
          )}
        </>
      )}
      {commande && (
        <section className="mt-10" aria-labelledby="ensuite">
          <h2 id="ensuite" className="titre-bloc text-lg font-semibold text-ink">Et maintenant</h2>
          <ol className="mt-3 space-y-2 text-ink-secondary">
            {commande.type === "PREORDER" ? (
              <>
                <li>Je t&apos;écris dès que le stock arrive.</li>
                <li>Si la date de sortie change, tu es prévenu et tu peux annuler pour être remboursé.</li>
                <li>Le numéro de suivi part par mail à l&apos;expédition.</li>
              </>
            ) : (
              <>
                <li>Je prépare ta commande et je vérifie chaque carte.</li>
                <li>Le numéro de suivi part par mail à l&apos;expédition.</li>
              </>
            )}
          </ol>
        </section>
      )}
      <p className="mt-8 flex flex-wrap gap-3">
        <Link href="/boutique" className="inline-flex h-11 items-center rounded-lg bg-arcane px-4 text-sm font-semibold text-canvas">Voir les nouveautés</Link>
      </p>
    </div>
  );
}
