import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { articlesARetirer } from "@/lib/boutique-stock";
import { preflight, routeExtension } from "@/lib/boutique-ext";

export const OPTIONS = preflight;

/** Encore listés sur Cardmarket alors qu'ils n'y ont plus leur place (stock à zéro, canal changé). */
export function GET(req: NextRequest) {
  return routeExtension(req, async () => ({ articles: await articlesARetirer() }));
}

/** `{ ids }` : retirés de Cardmarket à la main, ils sortent de la liste. */
export function POST(req: NextRequest) {
  return routeExtension(req, async () => {
    const ids = (await req.json().catch(() => null))?.ids;
    if (!Array.isArray(ids) || !ids.every((x) => typeof x === "string")) return NextResponse.json({ error: "ids attendus" }, { status: 400 });
    const n = await prisma.shopListing.updateMany({ where: { id: { in: ids } }, data: { cardmarketListedAt: null } });
    return { retires: n.count };
  });
}
