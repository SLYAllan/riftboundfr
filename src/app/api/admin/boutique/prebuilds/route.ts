import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { ETATS, ETAT_DECK_DEFAUT, type Etat } from "@/lib/boutique";
import { ErreurBoutique, urlSite } from "@/lib/boutique-serveur";
import { monterDeck } from "@/lib/boutique-stock";

/**
 * Le bouton « Je monte celui-là » de la page Prébuilds, un formulaire sans JavaScript : la
 * réponse renvoie sur la fiche du deck monté, ou sur la page avec l'erreur. Adresses bâties
 * sur `urlSite()` : derrière le proxy, celle de la requête est http://0.0.0.0:3000.
 */
export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const f = await req.formData().catch(() => null);
  const slug = f?.get("slug");
  const etat = String(f?.get("etat") ?? "");
  const etatMin: Etat = (ETATS as readonly string[]).includes(etat) ? (etat as Etat) : ETAT_DECK_DEFAUT;
  const retour = new URL("/admin/boutique/prebuilds", urlSite());
  retour.searchParams.set("etat", etatMin);
  retour.searchParams.set("manque", String(f?.get("manque") ?? ""));
  if (typeof slug !== "string" || !/^[a-z0-9-]+$/.test(slug)) {
    retour.searchParams.set("erreur", "Deck inconnu.");
    return NextResponse.redirect(retour, 303);
  }
  try {
    const id = await monterDeck(slug, etatMin);
    return NextResponse.redirect(new URL(`/admin/boutique/article/${id}`, urlSite()), 303);
  } catch (cause) {
    if (!(cause instanceof ErreurBoutique)) throw cause;
    retour.searchParams.set("erreur", cause.message);
    return NextResponse.redirect(retour, 303);
  }
}
