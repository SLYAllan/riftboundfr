import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { libererReservationsAnciennes } from "@/lib/boutique-serveur";

/**
 * Filet de sécurité, à appeler toutes les 15 minutes par une tâche planifiée :
 *   curl -X POST -H "Authorization: Bearer $BOUTIQUE_CRON_TOKEN" https://riftboundfrance.fr/api/boutique/cron/liberer
 */
export async function POST(req: NextRequest) {
  const attendu = process.env.BOUTIQUE_CRON_TOKEN;
  if (!attendu) return NextResponse.json({ error: "BOUTIQUE_CRON_TOKEN manquante" }, { status: 500 });
  const recu = Buffer.from((req.headers.get("authorization") ?? "").replace(/^Bearer /, ""));
  const ok = Buffer.from(attendu);
  if (recu.length !== ok.length || !crypto.timingSafeEqual(recu, ok)) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  return NextResponse.json(await libererReservationsAnciennes());
}
