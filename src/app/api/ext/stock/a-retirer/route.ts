import { NextResponse, type NextRequest } from "next/server";
import { articlesARetirer, marquerRetires } from "@/lib/boutique-stock";
import { preflight, routeExtension } from "@/lib/boutique-ext";

export const OPTIONS = preflight;

/** À retirer de Cardmarket : l'annonce entière, ou les exemplaires vendus sur le site. */
export function GET(req: NextRequest) {
  return routeExtension(req, async () => ({ articles: await articlesARetirer() }));
}

/** `{ ids }` : retirés de Cardmarket à la main, ils sortent de la liste. */
export function POST(req: NextRequest) {
  return routeExtension(req, async () => {
    const ids = (await req.json().catch(() => null))?.ids;
    if (!Array.isArray(ids) || !ids.every((x) => typeof x === "string")) return NextResponse.json({ error: "ids attendus" }, { status: 400 });
    return { retires: await marquerRetires(ids) };
  });
}
