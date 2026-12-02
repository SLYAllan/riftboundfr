import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { articlesAMettreEnVente } from "@/lib/boutique-stock";
import { preflight, routeExtension } from "@/lib/boutique-ext";

export const OPTIONS = preflight;

/** Les articles CARDMARKET pas encore listés là-bas, pour la page « Mise en vente en masse ». */
export function GET(req: NextRequest) {
  return routeExtension(req, async () => {
    const articles = await articlesAMettreEnVente(req.nextUrl.searchParams.get("set"));
    return {
      articles: articles.map((a) => ({
        id: a.id, title: a.title, setCode: a.setCode, numero: a.card?.riftboundId.split("-")[1]?.replace(/^0+(?=\d)/, "") ?? null,
        cardmarketProductId: a.cardmarketProductId, language: a.language, condition: a.condition, variant: a.variant,
        price: a.price, quantity: a.quantity,
      })),
    };
  });
}

/** `{ ids }` : ces articles sont maintenant en vente sur Cardmarket. */
export function POST(req: NextRequest) {
  return routeExtension(req, async () => {
    const ids = (await req.json().catch(() => null))?.ids;
    if (!Array.isArray(ids) || !ids.every((x) => typeof x === "string")) return NextResponse.json({ error: "ids attendus" }, { status: 400 });
    const n = await prisma.shopListing.updateMany({ where: { id: { in: ids }, channel: "CARDMARKET" }, data: { cardmarketListedAt: new Date() } });
    return { listes: n.count };
  });
}
