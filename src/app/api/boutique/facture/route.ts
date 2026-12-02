import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
import { facturePdf } from "@/lib/facture";
import { cleCommandeValide } from "@/lib/boutique-serveur";

/**
 * La facture d'une commande : `?session_id=` (page de remerciement), `?commande=&cle=`
 * (lien du mail) ou `?commande=` seul pour l'admin.
 */
export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const sessionId = p.get("session_id");
  const id = p.get("commande");
  const cle = p.get("cle");
  const commande = sessionId
    ? await prisma.order.findUnique({ where: { stripeSessionId: sessionId }, include: { items: true } })
    : id && ((cle && cleCommandeValide(id, cle)) || (await isAdmin()))
      ? await prisma.order.findUnique({ where: { id }, include: { items: true } })
      : null;
  if (!commande) return NextResponse.json({ error: "Commande introuvable" }, { status: 404 });
  if (!commande.invoiceNumber) return NextResponse.json({ error: "Commande pas encore payée" }, { status: 409 });
  try {
    const pdf = await facturePdf(commande);
    return new NextResponse(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="facture-${commande.invoiceNumber}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (cause) {
    console.error(`[boutique] facture ${commande.invoiceNumber} :`, cause);
    return NextResponse.json({ error: "La facture n'a pas pu être générée." }, { status: 500 });
  }
}
