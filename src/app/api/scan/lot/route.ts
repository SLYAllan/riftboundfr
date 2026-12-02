import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { autoriseScan } from "@/lib/boutique-stock";

/** Le lot ouvert (créé au besoin) et ses articles. Rien ne se perd si l'onglet se ferme. */
export async function GET() {
  if (!(await autoriseScan())) return NextResponse.json({ error: "Lien de scan expiré ou révoqué" }, { status: 401 });
  const lot =
    (await prisma.scanBatch.findFirst({ where: { status: "OPEN" }, orderBy: { createdAt: "desc" } })) ??
    (await prisma.scanBatch.create({ data: {} }));
  const articles = await prisma.shopListing.findMany({
    where: { batchId: lot.id, status: "DRAFT" },
    orderBy: { updatedAt: "desc" },
    select: { id: true, title: true, setCode: true, language: true, condition: true, variant: true, quantity: true, price: true, images: true, type: true },
  });
  return NextResponse.json({ lot, articles });
}

/** Réglages du lot (langue, état, canal, extension probable), mémorisés en base. */
export async function PATCH(req: NextRequest) {
  if (!(await autoriseScan())) return NextResponse.json({ error: "Lien de scan expiré ou révoqué" }, { status: 401 });
  const d = await req.json().catch(() => null);
  if (typeof d?.id !== "string" || typeof d?.defaults !== "object" || !d.defaults) {
    return NextResponse.json({ error: "Réglages illisibles" }, { status: 400 });
  }
  const lot = await prisma.scanBatch.update({ where: { id: d.id }, data: { defaults: d.defaults as Prisma.InputJsonValue } });
  return NextResponse.json({ lot });
}
