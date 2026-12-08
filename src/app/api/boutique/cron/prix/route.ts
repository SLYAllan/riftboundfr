import { NextRequest, NextResponse } from "next/server";
import { cronAutorise } from "@/lib/boutique-serveur";
import { recalculerPrix } from "@/lib/boutique-stock";
import { prixFrais } from "@/lib/cardnexus";

/**
 * Prix des cartes depuis CardNexus, à appeler chaque matin par une tâche planifiée :
 *   curl -X POST -H "Authorization: Bearer $BOUTIQUE_CRON_TOKEN" https://riftboundfrance.fr/api/boutique/cron/prix
 */
export async function POST(req: NextRequest) {
  if (!cronAutorise(req)) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const { prix, avertissement } = await prixFrais();
  if (avertissement) console.warn(`[boutique] prix : ${avertissement}`);
  if (!prix) return NextResponse.json({ error: avertissement ?? "Aucun relevé de prix" }, { status: 503 });
  const bilan = await recalculerPrix(prix);
  console.log(`[boutique] prix : ${bilan.modifies} modifié(s), ${bilan.geles} gelé(s), ${bilan.passeesEnFoil} passée(s) en foil, ${bilan.sansPrix.length} sans prix CardNexus.`);
  return NextResponse.json({ ...bilan, avertissement });
}
