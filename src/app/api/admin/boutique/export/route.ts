import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
import { csvCardnexus, ecrireCsv, formatEuros } from "@/lib/boutique";

function fichier(csv: string, nom: string, pourExcel = false) {
  // Le BOM fait lire l'UTF-8 à Excel. Pas pour CardNexus : il colle au premier
  // en-tête, qui ne s'appellerait plus « cardmarketId ».
  return new NextResponse((pourExcel ? "﻿" : "") + csv, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${nom}"` },
  });
}

/**
 * `?format=cardnexus` : les articles passés en CARDNEXUS, au format d'import de
 * CardNexus. `?format=compta` : les commandes payées, pour le livre des recettes.
 */
export async function GET(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const format = req.nextUrl.searchParams.get("format");
  const jour = new Date().toISOString().slice(0, 10);

  if (format === "cardnexus") {
    const articles = await prisma.shopListing.findMany({
      where: { channel: "CARDNEXUS", status: { in: ["AVAILABLE", "DRAFT"] }, quantity: { gt: 0 } },
      include: { card: { select: { riftboundId: true } } },
    });
    // Les articles écartés (sans identifiant Cardmarket) sont listés par la page
    // d'admin à côté du bouton : un téléchargement ne peut pas le dire.
    const { csv } = csvCardnexus(
      articles.map((a) => ({
        ...a,
        // « ogn-164a-298 » → « 164a » : le numéro tel qu'il est imprimé.
        numero: a.card?.riftboundId.split("-")[1]?.replace(/^0+/, "") ?? null,
      })),
    );
    return fichier(csv, `cardnexus-${jour}.csv`);
  }

  if (format === "compta") {
    const commandes = await prisma.order.findMany({
      where: { invoiceNumber: { not: null } },
      orderBy: { paidAt: "asc" },
    });
    const lignes = [
      ["Date de paiement", "Facture", "Client", "Sous-total", "Livraison", "Total", "Remboursé", "Statut"],
      ...commandes.map((c) => [
        c.paidAt?.toISOString().slice(0, 10) ?? "",
        c.invoiceNumber,
        c.name,
        formatEuros(c.subtotal),
        formatEuros(c.shippingCost),
        formatEuros(c.total),
        formatEuros(c.refundedAmount),
        c.status,
      ]),
    ];
    return fichier(ecrireCsv(lignes), `commandes-${jour}.csv`, true);
  }

  return NextResponse.json({ error: "Format inconnu" }, { status: 400 });
}
