import { NextResponse, type NextRequest } from "next/server";
import { lireLignesCardmarket } from "@/lib/boutique";
import { importerStockCardmarket } from "@/lib/boutique-stock";
import { preflight, routeExtension } from "@/lib/boutique-ext";

export const OPTIONS = preflight;

/** Stock lu sur Cardmarket. `?apercu=1` compte sans rien écrire (l'aperçu de la popup). */
export function POST(req: NextRequest) {
  return routeExtension(req, async () => {
    const { lignes, refus } = lireLignesCardmarket(await req.json().catch(() => null));
    if (lignes.length === 0) return NextResponse.json({ error: "Aucune ligne lisible", refus }, { status: 400 });
    const bilan = await importerStockCardmarket(lignes, req.nextUrl.searchParams.get("apercu") !== "1");
    return { ...bilan, refus };
  });
}
