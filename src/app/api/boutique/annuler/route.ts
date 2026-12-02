import { NextRequest, NextResponse } from "next/server";
import { ErreurBoutique, annulerParClient } from "@/lib/boutique-serveur";

export async function POST(req: NextRequest) {
  const d = await req.json().catch(() => null);
  if (typeof d?.commande !== "string" || typeof d?.cle !== "string") {
    return NextResponse.json({ error: "Lien incomplet" }, { status: 400 });
  }
  try {
    await annulerParClient(d.commande, d.cle);
    return NextResponse.json({ annulee: true });
  } catch (cause) {
    if (cause instanceof ErreurBoutique) return NextResponse.json({ error: cause.message }, { status: 409 });
    console.error("[boutique] annulation impossible :", cause);
    return NextResponse.json({ error: "L'annulation a échoué. Écris-nous, on s'en occupe." }, { status: 500 });
  }
}
