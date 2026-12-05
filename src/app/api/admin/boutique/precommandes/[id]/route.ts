import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { ErreurBoutique, annulerPrecommandes, stockRecu } from "@/lib/boutique-serveur";

/** `{ action: "stock-recu", recus: n }` ou `{ action: "annuler-tout" }` sur l'article en précommande `id`. */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const { id } = await params;
  const d = await req.json().catch(() => null);
  try {
    if (d?.action === "stock-recu") return NextResponse.json(await stockRecu(id, Number(d.recus)));
    if (d?.action === "annuler-tout") return NextResponse.json(await annulerPrecommandes(id));
  } catch (cause) {
    if (cause instanceof ErreurBoutique) return NextResponse.json({ error: cause.message }, { status: 400 });
    console.error(`[boutique] précommande ${id} :`, cause);
    return NextResponse.json({ error: cause instanceof Error ? cause.message : "Action impossible" }, { status: 500 });
  }
  return NextResponse.json({ error: "Action inconnue" }, { status: 400 });
}
