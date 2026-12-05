import { NextRequest, NextResponse } from "next/server";
import { boutiqueVisiblePourMoi } from "@/lib/boutique-acces";
import { boxtalActif, jetonCarte } from "@/lib/boxtal";
import { rateLimit, tooMany } from "@/lib/rate-limit";

/** Le jeton de la carte Boxtal, pour le panier. Il ne sert qu'à afficher la carte. */
export async function GET(req: NextRequest) {
  if (!(await boutiqueVisiblePourMoi())) return NextResponse.json({ error: "La boutique n'est pas encore ouverte." }, { status: 404 });
  if (!rateLimit(req, { bucket: "boutique-relais", limit: 20 })) return tooMany();
  if (!boxtalActif()) return NextResponse.json({ error: "La livraison en point relais n'est pas proposée." }, { status: 404 });
  try {
    return NextResponse.json({ accessToken: await jetonCarte() }, { headers: { "Cache-Control": "no-store" } });
  } catch (cause) {
    console.error("[boutique] jeton Boxtal :", cause instanceof Error ? cause.message : cause);
    return NextResponse.json({ error: "La carte des points relais ne répond pas. Réessaie, ou choisis un autre mode." }, { status: 502 });
  }
}
