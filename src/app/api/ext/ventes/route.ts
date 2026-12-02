import { NextResponse, type NextRequest } from "next/server";
import { lireVentesCardmarket } from "@/lib/boutique";
import { synchroniserVentes } from "@/lib/boutique-stock";
import { preflight, routeExtension } from "@/lib/boutique-ext";

export const OPTIONS = preflight;

/** Ventes lues sur la page Ventes de Cardmarket : chaque vente ne décompte le stock qu'une fois. */
export function POST(req: NextRequest) {
  return routeExtension(req, async () => {
    const ventes = lireVentesCardmarket(await req.json().catch(() => null));
    if (!ventes) return NextResponse.json({ error: "Ventes illisibles" }, { status: 400 });
    return synchroniserVentes(ventes);
  });
}
