import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { lireCodePromo } from "@/lib/boutique";
import { couperCode, creerCode } from "@/lib/boutique-codes";

const entier = (v: unknown) => (v == null || v === "" ? null : Number(v));

/** Créer un code : `{ code, pourcentage | montant (centimes), minimum, plafond, expire (AAAA-MM-JJ) }`. */
export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const d = await req.json().catch(() => null);
  const code = lireCodePromo(d?.code);
  if (!code) return NextResponse.json({ error: "Code : 3 à 40 lettres, chiffres ou tirets." }, { status: 400 });
  const pourcentage = entier(d.pourcentage);
  const montant = entier(d.montant);
  const minimum = entier(d.minimum);
  const plafond = entier(d.plafond);
  if ((pourcentage == null) === (montant == null)) return NextResponse.json({ error: "Un pourcentage ou un montant, pas les deux." }, { status: 400 });
  if (pourcentage != null && (!Number.isInteger(pourcentage) || pourcentage < 1 || pourcentage > 100)) return NextResponse.json({ error: "Pourcentage : de 1 à 100." }, { status: 400 });
  for (const [nom, v] of [["Montant", montant], ["Minimum", minimum], ["Plafond", plafond]] as const) {
    if (v != null && (!Number.isInteger(v) || v < 1)) return NextResponse.json({ error: `${nom} invalide.` }, { status: 400 });
  }
  const expire = typeof d.expire === "string" && d.expire ? new Date(`${d.expire}T23:59:59`) : null;
  if (expire && (Number.isNaN(expire.getTime()) || expire.getTime() < Date.now())) return NextResponse.json({ error: "Date de fin passée ou illisible." }, { status: 400 });
  try {
    await creerCode({ code, pourcentage, montant, minimum, plafond, expire });
  } catch (cause) {
    // Stripe refuse un code déjà pris : son message le dit mieux que nous.
    return NextResponse.json({ error: `Stripe refuse le code : ${cause instanceof Error ? cause.message : "erreur inconnue"}` }, { status: 409 });
  }
  return NextResponse.json({ ok: true }, { status: 201 });
}

/** Couper un code : `{ id }`. Il ne marche plus, ses utilisations passées restent. */
export async function PATCH(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const d = await req.json().catch(() => null);
  if (typeof d?.id !== "string" || !d.id.startsWith("promo_")) return NextResponse.json({ error: "Code inconnu." }, { status: 400 });
  try {
    await couperCode(d.id);
  } catch (cause) {
    return NextResponse.json({ error: `Stripe refuse : ${cause instanceof Error ? cause.message : "erreur inconnue"}` }, { status: 409 });
  }
  return NextResponse.json({ ok: true });
}
