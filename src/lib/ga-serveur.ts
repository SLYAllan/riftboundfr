import { prisma } from "@/lib/prisma";
import { GA_ID, corpsAchatGa, itemGa, lireIdsGa } from "@/lib/ga-ecommerce";
import { NOM_RAYON_STAT, rayonStat } from "@/lib/boutique-stats";

let secretAbsentSignale = false;

/**
 * L'achat envoyé à Google Analytics par le serveur, une fois la commande payée (webhook
 * Stripe). Rien ne part si le navigateur n'a pas transmis ses identifiants GA, c'est-à-dire
 * sans « Accepter » dans le bandeau. `GA_API_SECRET` (GA4 > Admin > Flux de données >
 * Secrets du Measurement Protocol) est facultative : sans elle, la commande passe et
 * l'achat ne part pas, ce que le journal dit une fois. Jamais bloquant pour le paiement.
 */
export async function envoyerAchatGa(orderId: string, metadata: Record<string, string> | null | undefined): Promise<void> {
  const ids = lireIdsGa({ clientId: metadata?.ga_cid, sessionId: metadata?.ga_sid });
  if (!ids) return;
  const secret = process.env.GA_API_SECRET;
  if (!secret) {
    if (!secretAbsentSignale) console.warn("[ga] GA_API_SECRET absente : les achats ne partent pas vers Google Analytics.");
    secretAbsentSignale = true;
    return;
  }
  try {
    const c = await prisma.order.findUnique({
      where: { id: orderId },
      select: {
        invoiceNumber: true, total: true, shippingCost: true, discountCode: true,
        items: { select: { listingId: true, titleSnapshot: true, unitPrice: true, quantity: true, listing: { select: { type: true, isPreorder: true, accessory: true, deckSlug: true } } } },
      },
    });
    if (!c) return;
    const items = c.items.map((i) => itemGa({ id: i.listingId, titre: i.titleSnapshot, prix: i.unitPrice, categorie: NOM_RAYON_STAT[rayonStat(i.listing)] }, i.quantity));
    const corps = corpsAchatGa({ transactionId: c.invoiceNumber ?? orderId, total: c.total, port: c.shippingCost, code: c.discountCode, items }, ids);
    // Serveur européen de collecte : les données restent dans l'UE.
    const r = await fetch(`https://region1.google-analytics.com/mp/collect?measurement_id=${GA_ID}&api_secret=${encodeURIComponent(secret)}`, {
      method: "POST",
      body: JSON.stringify(corps),
    });
    if (!r.ok) console.error(`[ga] achat ${orderId} refusé : ${r.status}`);
  } catch (cause) {
    console.error(`[ga] achat ${orderId} non envoyé :`, cause instanceof Error ? cause.message : cause);
  }
}
