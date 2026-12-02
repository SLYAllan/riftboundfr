import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { ErreurBoutique, expedier, rembourser } from "@/lib/boutique-serveur";

/** `{ action: "expedier", suivi }` ou `{ action: "rembourser", montant (centimes, vide = tout), remettreEnStock }`. */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const { id } = await params;
  const d = await req.json().catch(() => null);
  try {
    if (d?.action === "expedier") {
      const ok = await expedier(id, typeof d.suivi === "string" ? d.suivi.trim() : "");
      if (!ok) return NextResponse.json({ error: "Seule une commande payée ou prête part en expédition." }, { status: 409 });
      return NextResponse.json({ expediee: true });
    }
    if (d?.action === "rembourser") {
      const montant = d.montant == null || d.montant === "" ? null : Number(d.montant);
      const somme = await rembourser(id, montant, d.remettreEnStock === true);
      return NextResponse.json({ rembourse: somme });
    }
  } catch (cause) {
    if (cause instanceof ErreurBoutique) return NextResponse.json({ error: cause.message }, { status: 409 });
    console.error(`[boutique] action sur la commande ${id} :`, cause);
    return NextResponse.json({ error: cause instanceof Error ? cause.message : "Action impossible" }, { status: 500 });
  }
  return NextResponse.json({ error: "Action inconnue" }, { status: 400 });
}
