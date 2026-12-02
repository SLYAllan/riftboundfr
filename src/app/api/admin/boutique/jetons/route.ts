import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
import { creerJeton } from "@/lib/boutique-stock";
import { urlSite } from "@/lib/boutique-serveur";
import { envoyerMail } from "@/lib/mail";

/**
 * `{ nom, scope }` crée un jeton (rendu une seule fois). Un jeton SCAN expire au
 * bout de 30 jours et rend aussi le lien à ouvrir sur le téléphone ; avec
 * `envoyer: true`, ce lien part par mail à BOUTIQUE_ADMIN_EMAIL.
 */
export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const d = await req.json().catch(() => null);
  const scope = d?.scope === "SCAN" ? "SCAN" : d?.scope === "EXTENSION" ? "EXTENSION" : null;
  const nom = typeof d?.nom === "string" && d.nom.trim() ? d.nom.trim().slice(0, 60) : null;
  if (!scope || !nom) return NextResponse.json({ error: "Nom et type obligatoires" }, { status: 400 });
  const j = await creerJeton(nom, scope, scope === "SCAN" ? 30 : null);
  const lien = scope === "SCAN" ? `${urlSite()}/scan?t=${encodeURIComponent(j.jeton)}` : null;
  let envoye = false;
  if (lien && d.envoyer === true) {
    const a = process.env.BOUTIQUE_ADMIN_EMAIL;
    if (!a) return NextResponse.json({ ...j, lien, erreur: "BOUTIQUE_ADMIN_EMAIL manquante : lien créé mais pas envoyé." });
    try {
      await envoyerMail({
        a,
        sujet: "Ton lien de scan pour la boutique",
        texte: `Ouvre ce lien sur ton téléphone pour ajouter des cartes au stock (valable 30 jours) :\n\n${lien}\n\nIl se révoque depuis l'admin, onglet « Réglages et accès ».`,
      });
      envoye = true;
    } catch (cause) {
      return NextResponse.json({ ...j, lien, erreur: `Lien créé, mais le mail n'est pas parti : ${cause instanceof Error ? cause.message : cause}` });
    }
  }
  return NextResponse.json({ ...j, lien, envoye }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id manquant" }, { status: 400 });
  await prisma.apiToken.update({ where: { id }, data: { revokedAt: new Date() } });
  return NextResponse.json({ revoque: true });
}
