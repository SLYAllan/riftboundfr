import { NextRequest, NextResponse } from "next/server";
import { cronAutorise, libererReservationsAnciennes } from "@/lib/boutique-serveur";

/**
 * Filet de sécurité, à appeler toutes les 15 minutes par une tâche planifiée :
 *   curl -X POST -H "Authorization: Bearer $BOUTIQUE_CRON_TOKEN" https://riftboundfrance.fr/api/boutique/cron/liberer
 */
export async function POST(req: NextRequest) {
  if (!cronAutorise(req)) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  return NextResponse.json(await libererReservationsAnciennes());
}
