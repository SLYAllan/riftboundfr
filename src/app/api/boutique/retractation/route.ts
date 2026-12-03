import { NextRequest, NextResponse } from "next/server";
import { rateLimit, tooMany } from "@/lib/rate-limit";
import { ErreurBoutique, declarerRetractation } from "@/lib/boutique-serveur";

/** « Confirmer la rétractation » : la clé de la commande vaut identification. */
export async function POST(req: NextRequest) {
  if (!rateLimit(req, { bucket: "boutique-retractation" })) return tooMany("Trop de demandes. Réessaie dans une minute.");
  const d = await req.json().catch(() => null);
  if (typeof d?.commande !== "string" || typeof d?.cle !== "string") {
    return NextResponse.json({ error: "Lien incomplet" }, { status: 400 });
  }
  try {
    return NextResponse.json(await declarerRetractation(d.commande, d.cle, d));
  } catch (cause) {
    if (cause instanceof ErreurBoutique) return NextResponse.json({ error: cause.message }, { status: 409 });
    console.error("[boutique] rétractation impossible :", cause);
    return NextResponse.json({ error: "L'envoi a échoué. Écris-nous par mail : ta demande comptera à sa date d'envoi." }, { status: 500 });
  }
}
