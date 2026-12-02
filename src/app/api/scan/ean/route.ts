import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { autoriseScan } from "@/lib/boutique-stock";

/** Un code-barres scanné : l'article scellé qui le porte déjà, s'il existe. */
export async function GET(req: NextRequest) {
  if (!(await autoriseScan())) return NextResponse.json({ error: "Lien de scan expiré ou révoqué" }, { status: 401 });
  const code = req.nextUrl.searchParams.get("code") ?? "";
  if (!/^\d{8,14}$/.test(code)) return NextResponse.json({ error: "Code-barres illisible" }, { status: 400 });
  const article = await prisma.shopListing.findFirst({
    where: { ean: code, type: "SEALED", status: { not: "ARCHIVED" } },
    select: { id: true, title: true, setCode: true, language: true, price: true, images: true },
    orderBy: { updatedAt: "desc" },
  });
  return NextResponse.json({ article });
}
