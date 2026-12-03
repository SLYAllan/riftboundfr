import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { recalculerPrix, trancherPrix } from "@/lib/boutique-stock";
import { prixFrais } from "@/lib/cardnexus";

/** `{ recalculer: true }` relance le calcul ; `{ id, choix }` tranche un prix gelé. */
export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const d = (await req.json().catch(() => null)) as { recalculer?: boolean; id?: string; choix?: string } | null;
  if (d?.recalculer) {
    const { prix, avertissement } = await prixFrais();
    if (!prix) return NextResponse.json({ error: avertissement ?? "Aucun relevé de prix" }, { status: 503 });
    return NextResponse.json({ ...(await recalculerPrix(prix)), avertissement });
  }
  if (typeof d?.id === "string" && (d.choix === "appliquer" || d.choix === "garder")) {
    if (!(await trancherPrix(d.id, d.choix))) return NextResponse.json({ error: "Aucun prix en attente pour cet article" }, { status: 409 });
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "Demande illisible" }, { status: 400 });
}
