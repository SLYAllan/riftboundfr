import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { lireInventaire } from "@/lib/boutique";
import { importerInventaire } from "@/lib/boutique-stock";

/** Import de l'inventaire en CSV (texte brut dans le corps). */
export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const texte = await req.text();
  if (!texte.trim()) return NextResponse.json({ error: "Fichier vide" }, { status: 400 });
  const lu = lireInventaire(texte);
  const r = await importerInventaire(lu.lignes);
  return NextResponse.json({
    crees: r.crees,
    refus: [...lu.refus.map((x) => `Ligne ${x.ligne} : ${x.raison}`), ...r.refus],
  });
}
