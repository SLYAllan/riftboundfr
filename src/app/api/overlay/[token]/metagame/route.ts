import { NextResponse } from "next/server";
import { getLegendIconUrl } from "@/lib/banners";
import { findCard } from "@/lib/card-printing";
import { imageChinoise } from "@/lib/cards-zh";
import { resolveDeckCards } from "@/lib/deck-cards";
import { compterMetagame, idTournoiUvs, metagameManuel, type ReponseMetagame } from "@/lib/overlay-metagame";
import { releveEnMemoire } from "@/lib/overlay-metagame-serveur";
import { getStateByToken } from "@/lib/overlay-server";

export const dynamic = "force-dynamic";

/**
 * Le metagame que montre l'écran du même nom, et que relit le tableau de bord pour dire
 * d'où viennent les chiffres. Le tournoi UVS d'abord ; sans lien, ou sans aucun relevé
 * réussi, la saisie à la main.
 */
export async function GET(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const state = await getStateByToken(token);
  if (!state) return NextResponse.json({ error: "Overlay introuvable" }, { status: 404 });
  const m = state.ecrans.metagame;

  let source: ReponseMetagame["source"] = "manuel";
  let metagame = metagameManuel(m.manuel);
  let coupe = m.coupe;
  let releveLe: string | null = null;
  let erreur: string | null = null;

  if (m.lienTournoi.trim()) {
    const id = idTournoiUvs(m.lienTournoi);
    if (id === null) {
      erreur = "Lien de tournoi non reconnu : collez l’adresse d’un tournoi du locator UVS.";
    } else {
      // `?frais=1` : le bouton « Actualiser » du tableau de bord ; borné côté mémoire.
      const r = await releveEnMemoire(id, { forcer: new URL(req.url).searchParams.get("frais") === "1" });
      erreur = r.erreur;
      if (r.releve) {
        source = "uvs";
        coupe = m.coupe || r.releve.coupe;
        metagame = compterMetagame(r.releve.champ, r.releve.classement, coupe);
        releveLe = r.le ? new Date(r.le).toISOString() : null;
      }
    }
  }

  const { map } = await resolveDeckCards(metagame.lignes.map((l) => l.legende));
  const chinois = new URL(req.url).searchParams.get("langue") === "zh";
  const lignes = metagame.lignes.map((l) => {
    const c = findCard(map, l.legende);
    return { ...l, image: c ? ((chinois ? imageChinoise(c.riftboundId) : null) ?? c.imageUrl) : null, portrait: getLegendIconUrl(l.legende) };
  });

  const corps: ReponseMetagame = { titre: m.titre, source, ...metagame, lignes, coupe, releveLe, erreur };
  return NextResponse.json(corps, { headers: { "Cache-Control": "no-store" } });
}
