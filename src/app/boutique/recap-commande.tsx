import { formatEuros } from "@/lib/boutique";

type Commande = {
  status: string;
  items: { id: string; quantity: number; titleSnapshot: string; unitPrice: number }[];
  shippingMethod: string;
  shippingCost: number;
  total: number;
  discountAmount: number;
  discountCode: string | null;
  gift: string | null;
};

/**
 * Le récapitulatif des pages merci et suivi, ligne pour ligne comme la facture : sans la
 * réduction ni le cadeau, les lignes ne tombaient pas sur le total. Avant la confirmation
 * de Stripe, la commande n'a ni port ni total : la page affichait « Livraison 0,00 € » et
 * le sous-total comme total, alors que l'acheteur venait de payer davantage.
 */
export function RecapCommande({ c }: { c: Commande }) {
  const confirmee = c.status !== "PENDING";
  const ligne = "flex justify-between gap-4 px-4 py-3 text-sm";
  return (
    <ul className="divide-y divide-hairline border border-hairline bg-surface">
      {c.items.map((i) => (
        <li key={i.id} className={ligne}>
          <span className="text-ink">{i.quantity} × {i.titleSnapshot}</span>
          <span className="tabular-nums text-ink-secondary">{formatEuros(i.unitPrice * i.quantity)}</span>
        </li>
      ))}
      {c.gift && (
        <li className={ligne}>
          <span className="text-ink">Offert : {c.gift}</span>
          <span className="tabular-nums text-ink-secondary">{formatEuros(0)}</span>
        </li>
      )}
      {confirmee ? (
        <>
          {c.discountAmount > 0 && (
            <li className={ligne}>
              <span className="text-ink-secondary">Réduction{c.discountCode ? ` (${c.discountCode})` : ""}</span>
              <span className="tabular-nums text-ink-secondary">−{formatEuros(c.discountAmount)}</span>
            </li>
          )}
          <li className={ligne}>
            <span className="text-ink-secondary">Livraison{c.shippingMethod ? ` (${c.shippingMethod})` : ""}</span>
            <span className="tabular-nums text-ink-secondary">{formatEuros(c.shippingCost)}</span>
          </li>
          <li className="flex justify-between px-4 py-3 font-semibold">
            <span className="text-ink">Total</span>
            <span className="tabular-nums text-ink">{formatEuros(c.total)}</span>
          </li>
        </>
      ) : (
        <li className="px-4 py-3 text-sm text-ink-muted">Le port et le total s&apos;affichent dès que le paiement est confirmé.</li>
      )}
    </ul>
  );
}
