import { NextRequest, NextResponse } from "next/server";
import { ErreurBoutique, creerCommande } from "@/lib/boutique-serveur";
import { lireCodePromo, lireLignes, lirePointRelais } from "@/lib/boutique";
import { chercherCode } from "@/lib/boutique-codes";
import { boxtalActif } from "@/lib/boxtal";
import { boutiqueVisiblePourMoi } from "@/lib/boutique-acces";
import { rateLimit, tooMany } from "@/lib/rate-limit";
import { lireSourceVisite } from "@/lib/source-visite";
import { lireIdsGa } from "@/lib/ga-ecommerce";

export async function POST(req: NextRequest) {
  // Chaque appel réserve le stock pour une session Stripe de 31 minutes, libérée au plus
  // tard une heure après : sans limite, une boucle vidait la vitrine sans rien payer
  // (audit du 6 décembre 2026). Six essais par dizaine de minutes suffisent à un acheteur.
  if (!rateLimit(req, { bucket: "boutique-checkout", limit: 6, windowMs: 10 * 60_000 })) return tooMany("Trop de tentatives de paiement. Réessaie dans quelques minutes.");
  if (!(await boutiqueVisiblePourMoi())) return NextResponse.json({ error: "La boutique n'est pas encore ouverte." }, { status: 404 });
  const d = await req.json().catch(() => null);
  const lignes = lireLignes(d);
  if (!lignes) return NextResponse.json({ error: "Panier illisible" }, { status: 400 });
  // Sans Boxtal configuré, un point envoyé est ignoré : aucun mode relais n'est proposé.
  const point = boxtalActif() ? lirePointRelais(d?.pointRelais) : null;
  try {
    const saisi = d?.code ? lireCodePromo(d.code) : null;
    const code = saisi ? await chercherCode(saisi) : null;
    if (d?.code && !code) return NextResponse.json({ error: "Ce code n'est plus valable. Retire-le pour payer." }, { status: 409 });
    return NextResponse.json(await creerCommande(lignes, point, code, { source: lireSourceVisite(d?.source), ga: lireIdsGa(d?.ga) }));
  } catch (cause) {
    if (cause instanceof ErreurBoutique) return NextResponse.json({ error: cause.message }, { status: 409 });
    console.error("[boutique] paiement impossible :", cause);
    return NextResponse.json({ error: "Le paiement n'a pas pu démarrer. Réessaie dans un instant." }, { status: 500 });
  }
}
