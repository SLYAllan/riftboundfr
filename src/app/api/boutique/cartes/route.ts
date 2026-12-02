import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { carteParNumero, chercherCartes, lireSessionScan } from "@/lib/boutique-stock";

/**
 * Recherche de cartes pour l'admin et la page de scan : `?q=` (nom) ou
 * `?set=&numero=` (code imprimé). Réservée : elle n'a rien à faire en public.
 */
export async function GET(req: NextRequest) {
  if (!(await isAdmin()) && !(await lireSessionScan())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const p = req.nextUrl.searchParams;
  const set = p.get("set") ?? undefined;
  const numero = p.get("numero");
  if (set && numero) {
    const carte = await carteParNumero(set, numero);
    return NextResponse.json(carte ? [carte] : []);
  }
  const q = (p.get("q") ?? "").trim();
  if (q.length < 2) return NextResponse.json([]);
  return NextResponse.json(await chercherCartes(q, set));
}
