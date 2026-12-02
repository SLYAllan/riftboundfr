import { NextRequest, NextResponse } from "next/server";
import { autoriseScan, validerLot } from "@/lib/boutique-stock";
import { prevenirRetour } from "@/lib/boutique-serveur";

export async function POST(req: NextRequest) {
  if (!(await autoriseScan())) return NextResponse.json({ error: "Lien de scan expiré ou révoqué" }, { status: 401 });
  const d = await req.json().catch(() => null);
  if (typeof d?.batchId !== "string") return NextResponse.json({ error: "Lot inconnu" }, { status: 400 });
  try {
    const r = await validerLot(d.batchId);
    await prevenirRetour(r.reapprovisionnes);
    return NextResponse.json({ fusionnes: r.fusionnes, crees: r.crees, aPricer: r.aPricer });
  } catch (cause) {
    return NextResponse.json({ error: cause instanceof Error ? cause.message : "Validation impossible" }, { status: 409 });
  }
}
