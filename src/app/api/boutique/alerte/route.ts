import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { rateLimit, tooMany } from "@/lib/rate-limit";
import { boutiqueVisiblePourMoi } from "@/lib/boutique-acces";

/** « Me prévenir du retour » : une adresse par article, une fois. */
export async function POST(req: NextRequest) {
  if (!(await boutiqueVisiblePourMoi())) return NextResponse.json({ error: "La boutique n'est pas encore ouverte." }, { status: 404 });
  if (!rateLimit(req, { bucket: "boutique-alerte", limit: 10 })) return tooMany("Trop de demandes. Réessaie dans une minute.");
  const d = await req.json().catch(() => null);
  const email = typeof d?.email === "string" ? d.email.trim().toLowerCase() : "";
  if (typeof d?.listingId !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
    return NextResponse.json({ error: "Adresse mail invalide." }, { status: 400 });
  }
  const article = await prisma.shopListing.findUnique({ where: { id: d.listingId }, select: { id: true } });
  if (!article) return NextResponse.json({ error: "Article introuvable." }, { status: 404 });
  await prisma.stockAlert.upsert({
    where: { listingId_email: { listingId: article.id, email } },
    create: { listingId: article.id, email },
    update: { notifiedAt: null },
  });
  return NextResponse.json({ ok: true });
}
