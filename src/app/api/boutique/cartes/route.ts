import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { cartesDuCode, chercherCartes, lireSessionScan } from "@/lib/boutique-stock";

/**
 * Recherche de cartes pour l'admin et la page de scan : `?q=` (nom), ou
 * `?numero=164a&total=298[&set=OGN]` (code imprimé : la carte exacte d'abord, puis
 * les autres impressions du même numéro). Réservée : rien à faire en public.
 */
export async function GET(req: NextRequest) {
  if (!(await isAdmin()) && !(await lireSessionScan())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const p = req.nextUrl.searchParams;
  const set = p.get("set")?.toUpperCase() || null;
  const numero = /^0*(\d{1,3})([a*]?)$/i.exec(p.get("numero") ?? "");
  if (numero) {
    const total = Number(p.get("total"));
    return NextResponse.json(
      await cartesDuCode({ set, numero: Number(numero[1]), suffixe: numero[2].toLowerCase(), total: Number.isInteger(total) && total > 0 ? total : null }),
    );
  }
  const q = (p.get("q") ?? "").trim();
  if (q.length < 2) return NextResponse.json([]);
  return NextResponse.json(await chercherCartes(q, set ?? undefined));
}
