import { NextResponse } from "next/server";
import { findCard } from "@/lib/card-printing";
import { imageChinoise } from "@/lib/cards-zh";
import { parseDeckCode } from "@/lib/deck-code";
import { resolveDeckCards } from "@/lib/deck-cards";
import { composerDecklist } from "@/lib/overlay-decklist";
import { getStateByToken } from "@/lib/overlay-server";

export const dynamic = "force-dynamic";

/**
 * Les cartes de la decklist d'un joueur, pour l'écran decklist du stream. Le navigateur
 * n'a que des noms dans l'état ; les images et les types sont en base. Une carte
 * introuvable reste dans la réponse, avec son nom, et dans `manquantes`.
 */
export async function GET(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const recherche = new URL(req.url).searchParams;
  const joueur = recherche.get("joueur");
  if (joueur !== "1" && joueur !== "2") return NextResponse.json({ error: "joueur doit valoir 1 ou 2" }, { status: 400 });
  const state = await getStateByToken(token);
  if (!state) return NextResponse.json({ error: "Overlay introuvable" }, { status: 404 });

  const p = state.players[joueur === "1" ? 0 : 1];
  const { entries } = parseDeckCode(p.deck ?? "");
  const { map } = await resolveDeckCards(entries.map((e) => e.name));
  const chinois = recherche.get("langue") === "zh";
  const decklist = composerDecklist(entries, (nom) => {
    const c = findCard(map, nom);
    if (!c) return null;
    return { nom: c.name, image: (chinois ? imageChinoise(c.riftboundId) : null) ?? c.imageUrl, energie: c.energy, type: c.type };
  });
  return NextResponse.json({ pseudo: p.name, ...decklist }, { headers: { "Cache-Control": "no-store" } });
}
