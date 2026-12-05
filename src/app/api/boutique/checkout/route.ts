import { NextRequest, NextResponse } from "next/server";
import { ErreurBoutique, creerCommande } from "@/lib/boutique-serveur";
import { lireLignes } from "@/lib/boutique";
import { boutiqueVisiblePourMoi } from "@/lib/boutique-acces";

export async function POST(req: NextRequest) {
  if (!(await boutiqueVisiblePourMoi())) return NextResponse.json({ error: "La boutique n'est pas encore ouverte." }, { status: 404 });
  const lignes = lireLignes(await req.json().catch(() => null));
  if (!lignes) return NextResponse.json({ error: "Panier illisible" }, { status: 400 });
  try {
    return NextResponse.json(await creerCommande(lignes));
  } catch (cause) {
    if (cause instanceof ErreurBoutique) return NextResponse.json({ error: cause.message }, { status: 409 });
    console.error("[boutique] paiement impossible :", cause);
    return NextResponse.json({ error: "Le paiement n'a pas pu démarrer. Réessaie dans un instant." }, { status: 500 });
  }
}
