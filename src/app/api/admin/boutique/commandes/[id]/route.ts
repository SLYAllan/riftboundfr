import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { ErreurBoutique, expedier, rembourser } from "@/lib/boutique-serveur";
import { envoyerCodeFidelite } from "@/lib/boutique-codes";

/** `{ action: "expedier", suivi }` ou `{ action: "rembourser", montant (centimes, vide = tout), remettreEnStock }`. */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const { id } = await params;
  const d = await req.json().catch(() => null);
  try {
    if (d?.action === "expedier") {
      const envoi = await expedier(id, typeof d.suivi === "string" ? d.suivi.trim() : "");
      if (!envoi) return NextResponse.json({ error: "Seule une commande payée ou prête part en expédition." }, { status: 409 });
      // Le colis est parti quoi qu'il arrive au code de fidélité : son échec part au journal.
      await envoyerCodeFidelite(id).catch((cause) => console.error(`[boutique] fidélité de ${id} :`, cause));
      return NextResponse.json({ expediee: true, mailParti: envoi.mailParti, email: envoi.email });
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
