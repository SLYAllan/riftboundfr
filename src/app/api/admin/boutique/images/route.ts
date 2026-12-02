import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
import { lireSessionScan } from "@/lib/boutique-stock";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const TAILLE_MAX = 4 * 1024 * 1024;

/** Photo d'un article : l'admin, ou la page de scan (photo du scellé). */
export async function POST(req: NextRequest) {
  if (!(await isAdmin()) && !(await lireSessionScan())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const form = await req.formData().catch(() => null);
  const fichier = form?.get("image");
  if (!(fichier instanceof File)) return NextResponse.json({ error: "Aucune image reçue" }, { status: 400 });
  if (!TYPES.includes(fichier.type)) return NextResponse.json({ error: "JPEG, PNG ou WebP seulement" }, { status: 400 });
  if (fichier.size > TAILLE_MAX) return NextResponse.json({ error: "Image trop lourde (4 Mo au plus)" }, { status: 400 });
  const image = await prisma.shopImage.create({
    data: { mime: fichier.type, data: Buffer.from(await fichier.arrayBuffer()) },
    select: { id: true },
  });
  return NextResponse.json({ url: `/api/boutique/images/${image.id}` }, { status: 201 });
}
