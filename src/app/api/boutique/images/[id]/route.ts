import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const image = await prisma.shopImage.findUnique({ where: { id } });
  if (!image) return NextResponse.json({ error: "Image introuvable" }, { status: 404 });
  return new NextResponse(new Uint8Array(image.data), {
    headers: {
      "Content-Type": image.mime,
      // Une image ne change jamais sous le même id : un remplacement en crée une autre.
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
