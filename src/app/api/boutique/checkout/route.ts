import { NextRequest, NextResponse } from "next/server";
import { ErreurBoutique, creerCommande } from "@/lib/boutique-serveur";
import { lireLignes, lirePointRelais } from "@/lib/boutique";
import { boxtalActif } from "@/lib/boxtal";
import { boutiqueVisiblePourMoi } from "@/lib/boutique-acces";

export async function POST(req: NextRequest) {
  if (!(await boutiqueVisiblePourMoi())) return NextResponse.json({ error: "La boutique n'est pas encore ouverte." }, { status: 404 });
  const d = await req.json().catch(() => null);
  const lignes = lireLignes(d);
  if (!lignes) return NextResponse.json({ error: "Panier illisible" }, { status: 400 });
  // Sans Boxtal configuré, un point envoyé est ignoré : aucun mode relais n'est proposé.
  const point = boxtalActif() ? lirePointRelais(d?.pointRelais) : null;
  try {
    return NextResponse.json(await creerCommande(lignes, point));
  } catch (cause) {
    if (cause instanceof ErreurBoutique) return NextResponse.json({ error: cause.message }, { status: 409 });
    console.error("[boutique] paiement impossible :", cause);
    return NextResponse.json({ error: "Le paiement n'a pas pu démarrer. Réessaie dans un instant." }, { status: 500 });
  }
}
