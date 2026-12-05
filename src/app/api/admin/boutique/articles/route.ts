import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
import { CANAUX, STATUTS, consignesChangementCanal, photosManquantes, validerArticle, type Canal, type Statut } from "@/lib/boutique";
import { erreurDeckMonte, prevenirRetour, reglages } from "@/lib/boutique-serveur";

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const d = await req.json().catch(() => null);
  if (!d || typeof d !== "object") return NextResponse.json({ error: "JSON invalide" }, { status: 400 });
  const v = validerArticle(d);
  if (!v.ok) return NextResponse.json({ error: v.erreur }, { status: 400 });
  const a = v.article;
  const manque = photosManquantes(a, (await reglages()).realPhotosThreshold);
  if (manque) return NextResponse.json({ error: manque }, { status: 400 });
  const deckFaux = await erreurDeckMonte(a.deckSlug);
  if (deckFaux) return NextResponse.json({ error: deckFaux }, { status: 400 });
  // Une précommande limitée porte ses places dans `quantity` : elles se décomptent
  // comme du stock (voir stockDisponible).
  const quantity = a.isPreorder && a.preorderLimit != null ? a.preorderLimit : a.quantity;
  const article = await prisma.shopListing.create({ data: { ...a, quantity } });
  return NextResponse.json(article, { status: 201 });
}

/** Action groupée : `{ ids, channel }` ou `{ ids, status }`. Rend les consignes à faire à la main. */
export async function PATCH(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const d = await req.json().catch(() => null);
  const ids: unknown = d?.ids;
  if (!Array.isArray(ids) || ids.length === 0 || !ids.every((x) => typeof x === "string")) {
    return NextResponse.json({ error: "Aucun article choisi" }, { status: 400 });
  }
  const channel = d.channel as Canal | undefined;
  const status = d.status as Statut | undefined;
  if (channel && !CANAUX.includes(channel)) return NextResponse.json({ error: "Canal invalide" }, { status: 400 });
  if (status && !STATUTS.includes(status)) return NextResponse.json({ error: "Statut invalide" }, { status: 400 });
  if (!channel && !status) return NextResponse.json({ error: "Rien à changer" }, { status: 400 });

  const articles = await prisma.shopListing.findMany({ where: { id: { in: ids as string[] } } });
  const consignes: { id: string; title: string; consignes: { texte: string; lien: string | null }[] }[] = [];
  const refus: string[] = [];
  for (const a of articles) {
    if (channel && a.isPreorder && channel !== "DIRECT") { refus.push(`${a.title} : une précommande reste en direct`); continue; }
    if (status === "AVAILABLE" && a.price == null) { refus.push(`${a.title} : pas de prix`); continue; }
    await prisma.shopListing.update({
      where: { id: a.id },
      data: {
        ...(channel ? { channel } : {}),
        ...(status ? { status } : {}),
        // Quitter Cardmarket ne retire pas l'annonce là-bas : la date reste, pour que
        // l'extension la range dans « À retirer de Cardmarket ».
      },
    });
    if (channel) {
      const c = consignesChangementCanal(a.channel, channel, a);
      if (c.length) consignes.push({ id: a.id, title: a.title, consignes: c });
    }
  }
  if (status === "AVAILABLE") await prevenirRetour(articles.map((a) => a.id));
  return NextResponse.json({ modifies: articles.length - refus.length, refus, consignes });
}
