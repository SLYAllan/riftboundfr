import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe, traiterEvenement } from "@/lib/boutique-serveur";

/**
 * Webhook Stripe. Le corps doit rester brut (`req.text()`) : la signature porte
 * sur les octets reçus, et un JSON relu puis réécrit ne la vérifie plus.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    console.error("[stripe] STRIPE_WEBHOOK_SECRET manquante : webhook refusé.");
    return NextResponse.json({ error: "Webhook non configuré" }, { status: 500 });
  }
  const signature = req.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "Signature absente" }, { status: 400 });
  const corps = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(corps, signature, secret);
  } catch {
    return NextResponse.json({ error: "Signature invalide" }, { status: 400 });
  }
  try {
    const resultat = await traiterEvenement(event);
    return NextResponse.json({ recu: true, resultat });
  } catch (cause) {
    // Un 500 fait réessayer Stripe : rien n'a été noté, l'événement repassera.
    console.error(`[stripe] ${event.type} ${event.id} non traité :`, cause);
    return NextResponse.json({ error: "Traitement impossible" }, { status: 500 });
  }
}
