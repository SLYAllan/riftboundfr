import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { etapesCommande, formatEuros, type StatutCommande } from "@/lib/boutique";
import { cheminSuivi, cleCommandeValide, retrouverCommande } from "@/lib/boutique-serveur";
import { lignesAdresse } from "@/lib/facture";
import { vendeur } from "@/lib/vendeur";
import { Bouton } from "@/components/bouton";
import { EtapesCommande } from "../etapes-commande";

export const metadata: Metadata = { title: { absolute: "Suivre ma commande - Boutique Riftbound France" }, robots: { index: false } };

type Params = { commande?: string; cle?: string; numero?: string; email?: string };

const STATUT: Record<StatutCommande, string> = {
  PENDING: "Paiement en cours de confirmation",
  PAID: "En préparation",
  PREORDER_PAID: "Précommande payée",
  READY_TO_SHIP: "En préparation",
  SHIPPED: "Expédiée",
  CANCELLED: "Commande annulée",
  REFUNDED: "Commande remboursée",
};

const titre = "text-3xl font-bold text-ink";
const champ = "mt-1 h-11 w-full rounded-lg border border-hairline-field bg-surface px-3 text-ink placeholder:text-ink-muted";

export default async function SuiviCommande({ searchParams }: { searchParams: Promise<Params> }) {
  const { commande: id, cle, numero, email } = await searchParams;

  let refus: string | null = null;
  if (numero && email) {
    // Le numéro de facture se devine (F000001, F000002…) : sans limite, il suffirait
    // d'essayer des mails à la chaîne.
    const req = new Request("http://local", { headers: await headers() });
    if (!rateLimit(req, { bucket: "suivi-commande", limit: 10, windowMs: 10 * 60_000 })) {
      refus = "Trop d'essais. Réessaie dans quelques minutes.";
    } else {
      const trouve = await retrouverCommande(numero, email);
      if (trouve) redirect(cheminSuivi(trouve));
      refus = "Aucune commande ne correspond à ce numéro et à ce mail.";
    }
  }

  const c =
    id && cle && cleCommandeValide(id, cle) ? await prisma.order.findUnique({ where: { id }, include: { items: true } }) : null;

  if (!c) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <h1 className={titre} style={{ fontFamily: "var(--font-rubik)" }}>Suivre ma commande</h1>
        <p className="mt-4 max-w-xl text-ink-secondary">
          {id
            ? "Ce lien n'est pas valable. Retrouve ta commande avec le numéro écrit dans le mail de confirmation."
            : "Le numéro de commande (F000123) est dans le mail de confirmation et sur la facture."}
        </p>
        <form method="get" className="mt-6 grid max-w-xl gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium text-ink">
            Numéro de commande
            <input name="numero" required defaultValue={numero} placeholder="F000123" autoComplete="off" className={champ} />
          </label>
          <label className="text-sm font-medium text-ink">
            Mail utilisé pour la commande
            <input name="email" type="email" required defaultValue={email} autoComplete="email" className={champ} />
          </label>
          {refus && <p role="alert" className="text-sm text-corail sm:col-span-2">{refus}</p>}
          <div className="sm:col-span-2">
            <Bouton type="submit">Retrouver ma commande</Bouton>
          </div>
        </form>
      </div>
    );
  }

  const etapes = etapesCommande(c.type, c.status);
  const contact = vendeur().email;
  const numeroCommande = c.invoiceNumber ?? "en attente";

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <p className="text-sm text-ink-muted">Commande {numeroCommande}, passée le {c.createdAt.toLocaleDateString("fr-FR")}</p>
      <h1 className={`mt-1 ${titre}`} style={{ fontFamily: "var(--font-rubik)" }}>
        {STATUT[c.status]}
        {c.status === "SHIPPED" && c.shippedAt && <span className="text-ink-secondary"> le {c.shippedAt.toLocaleDateString("fr-FR")}</span>}
      </h1>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
        <div>
          {c.trackingNumber && (
            <div className="mb-8 rounded-xl border border-hairline bg-surface p-5">
              <p className="text-sm text-ink-secondary">Numéro de suivi{c.shippingMethod ? ` (${c.shippingMethod})` : ""}</p>
              <p className="mt-1 select-all font-mono text-lg font-semibold tracking-wide text-ink">{c.trackingNumber}</p>
            </div>
          )}

          {etapes ? (
            <section aria-labelledby="etapes">
              <h2 id="etapes" className="titre-bloc text-lg font-semibold text-ink">Où en est ta commande</h2>
              <EtapesCommande etapes={etapes} />
            </section>
          ) : (
            <p className="text-ink-secondary">
              {c.status === "PENDING"
                ? "Le paiement n'est pas encore confirmé par la banque. Cette page se met à jour dès qu'il l'est."
                : c.status === "REFUNDED"
                  ? `Tu as été remboursé de ${formatEuros(c.refundedAmount)} sur ton moyen de paiement.`
                  : "Le paiement n'a pas abouti : rien n'a été débité."}
            </p>
          )}

          <section aria-labelledby="contact" className="mt-10 rounded-xl border border-hairline p-5">
            <h2 id="contact" className="titre-bloc text-base font-semibold text-ink">Une question ?</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              Réponds au mail de confirmation
              {contact && (
                <>
                  {" "}ou écris à{" "}
                  <a href={`mailto:${contact}?subject=${encodeURIComponent(`Commande ${numeroCommande}`)}`} className="text-arcane underline">
                    {contact}
                  </a>
                </>
              )}
              , en rappelant le numéro {numeroCommande}.
            </p>
          </section>
        </div>

        <aside className="space-y-6">
          <section aria-labelledby="recap">
            <h2 id="recap" className="titre-bloc text-lg font-semibold text-ink">Récapitulatif</h2>
            <ul className="mt-3 divide-y divide-hairline rounded-xl border border-hairline bg-surface">
              {c.items.map((i) => (
                <li key={i.id} className="flex justify-between gap-4 px-4 py-3 text-sm">
                  <span className="text-ink">{i.quantity} × {i.titleSnapshot}</span>
                  <span className="tabular-nums text-ink-secondary">{formatEuros(i.unitPrice * i.quantity)}</span>
                </li>
              ))}
              <li className="flex justify-between px-4 py-3 text-sm">
                <span className="text-ink-secondary">Livraison{c.shippingMethod ? ` (${c.shippingMethod})` : ""}</span>
                <span className="tabular-nums text-ink-secondary">{formatEuros(c.shippingCost)}</span>
              </li>
              <li className="flex justify-between px-4 py-3 font-semibold">
                <span className="text-ink">Total</span>
                <span className="tabular-nums text-ink">{formatEuros(c.status === "PENDING" ? c.subtotal : c.total)}</span>
              </li>
            </ul>
            {c.invoiceNumber && (
              <a
                href={`/api/boutique/facture?commande=${c.id}&cle=${cle}`}
                className="mt-3 inline-flex h-10 items-center rounded-lg border border-hairline-field px-4 text-sm font-semibold text-ink hover:bg-surface-raised"
              >
                Télécharger la facture {c.invoiceNumber}
              </a>
            )}
          </section>

          {lignesAdresse(c.shippingAddress).length > 0 && (
            <section aria-labelledby="adresse">
              <h2 id="adresse" className="titre-bloc text-lg font-semibold text-ink">Livraison</h2>
              <address className="mt-3 text-sm not-italic leading-relaxed text-ink-secondary">
                {[c.name, ...lignesAdresse(c.shippingAddress)].filter(Boolean).map((l) => <span key={l} className="block">{l}</span>)}
              </address>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
