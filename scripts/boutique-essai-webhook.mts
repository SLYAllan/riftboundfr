/**
 * Essai du webhook Stripe de la boutique, sans compte Stripe : les événements sont
 * signés avec le même algorithme que Stripe, puis envoyés au serveur local.
 * Sort en 1 au premier écart.
 *
 *   DATABASE_URL=<base locale> STRIPE_WEBHOOK_SECRET=whsec_essai_local \
 *     npx tsx scripts/boutique-essai-webhook.mts http://localhost:3100 <idArticle>
 *
 * Le serveur doit tourner avec le même STRIPE_WEBHOOK_SECRET. Ne jamais pointer
 * ce script sur la production : il crée des commandes.
 */
import Stripe from "stripe";
import { PrismaClient } from "@prisma/client";

const [site, articleId] = process.argv.slice(2);
const secret = process.env.STRIPE_WEBHOOK_SECRET;
if (!site || !articleId || !secret) throw new Error("Usage : <site> <idArticle>, avec STRIPE_WEBHOOK_SECRET");
if (!/localhost|127\.0\.0\.1/.test(site) || !/127\.0\.0\.1|localhost/.test(process.env.DATABASE_URL ?? "")) {
  throw new Error("Ce script ne tourne que contre un serveur et une base locaux.");
}

const prisma = new PrismaClient();
const stripe = new Stripe("sk_test_essai_local");
let echecs = 0;
const verifier = (ok: boolean, texte: string) => {
  console.log(`${ok ? "ok  " : "ÉCHEC"} ${texte}`);
  if (!ok) echecs++;
};

async function commandeEnAttente(quantite: number) {
  const article = await prisma.shopListing.findUniqueOrThrow({ where: { id: articleId } });
  await prisma.shopListing.update({ where: { id: articleId }, data: { reservedQuantity: { increment: quantite } } });
  return prisma.order.create({
    data: {
      subtotal: article.price! * quantite,
      total: article.price! * quantite,
      stripeSessionId: `cs_test_essai_${Date.now()}_${quantite}`,
      items: { create: { listingId: articleId, titleSnapshot: article.title, unitPrice: article.price!, quantity: quantite } },
    },
  });
}

async function envoyer(type: string, session: Record<string, unknown>) {
  const corps = JSON.stringify({
    id: `evt_essai_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    object: "event",
    type,
    data: { object: session },
  });
  const r = await fetch(`${site}/api/stripe/webhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "stripe-signature": stripe.webhooks.generateTestHeaderString({ payload: corps, secret: secret! }) },
    body: corps,
  });
  return { statut: r.status, json: await r.json().catch(() => null), corps };
}

const avant = await prisma.shopListing.findUniqueOrThrow({ where: { id: articleId } });

// 1. Paiement réussi
const c1 = await commandeEnAttente(1);
const session = {
  id: c1.stripeSessionId, object: "checkout.session", payment_status: "paid", status: "complete",
  metadata: { orderId: c1.id }, amount_total: c1.subtotal + 250, payment_intent: "pi_essai_local",
  customer_details: { email: "essai@example.com", name: "Client Essai", address: null },
  collected_information: { shipping_details: { name: "Client Essai", address: { line1: "1 rue de l'Essai", postal_code: "75001", city: "Paris", country: "FR" } } },
  shipping_cost: { amount_total: 250, shipping_rate: { id: "shr_essai", display_name: "Lettre suivie" } },
};
const e1 = await envoyer("checkout.session.completed", session);
verifier(e1.statut === 200 && e1.json?.resultat === "traite", `completed traité (${e1.statut} ${JSON.stringify(e1.json)})`);
const p1 = await prisma.order.findUniqueOrThrow({ where: { id: c1.id } });
verifier(p1.status === "PAID" && !!p1.invoiceNumber, `commande payée, facture ${p1.invoiceNumber}`);
verifier(p1.total === c1.subtotal + 250 && p1.shippingMethod === "Lettre suivie", "total et livraison repris de Stripe");
const apres1 = await prisma.shopListing.findUniqueOrThrow({ where: { id: articleId } });
verifier(apres1.quantity === avant.quantity - 1 && apres1.reservedQuantity === avant.reservedQuantity, `stock ${avant.quantity} → ${apres1.quantity}, réservation rendue`);

// 2. Le même événement renvoyé : rien ne bouge
const r2 = await fetch(`${site}/api/stripe/webhook`, {
  method: "POST",
  headers: { "Content-Type": "application/json", "stripe-signature": stripe.webhooks.generateTestHeaderString({ payload: e1.corps, secret }) },
  body: e1.corps,
});
const j2 = await r2.json().catch(() => null);
const apres2 = await prisma.shopListing.findUniqueOrThrow({ where: { id: articleId } });
verifier(j2?.resultat === "deja" && apres2.quantity === apres1.quantity, "même événement rejoué : ignoré");

// 3. Signature fausse : refusée
const r3 = await fetch(`${site}/api/stripe/webhook`, { method: "POST", headers: { "stripe-signature": "t=1,v1=faux" }, body: e1.corps });
verifier(r3.status === 400, `signature fausse refusée (${r3.status})`);

// 4. Session expirée : réservation rendue, commande annulée
const c4 = await commandeEnAttente(1);
const e4 = await envoyer("checkout.session.expired", { id: c4.stripeSessionId, object: "checkout.session", metadata: { orderId: c4.id } });
const p4 = await prisma.order.findUniqueOrThrow({ where: { id: c4.id } });
const apres4 = await prisma.shopListing.findUniqueOrThrow({ where: { id: articleId } });
verifier(e4.statut === 200 && p4.status === "CANCELLED" && apres4.reservedQuantity === avant.reservedQuantity, "expiration : annulée, réservation rendue");

await prisma.$disconnect();
console.log(echecs ? `${echecs} échec(s)` : "Tout est conforme.");
process.exit(echecs ? 1 : 0);
