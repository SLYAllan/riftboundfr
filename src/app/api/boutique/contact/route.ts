import { NextRequest, NextResponse } from "next/server";
import { lireMessageContact } from "@/lib/boutique";
import { boutiqueVisiblePourMoi } from "@/lib/boutique-acces";
import { envoyerMail } from "@/lib/mail";
import { rateLimit, tooMany } from "@/lib/rate-limit";
import { vendeurObligatoire } from "@/lib/vendeur";

/** Le formulaire du service client : un mail au vendeur, « Répondre » vise le client. Rien n'est stocké. */
export async function POST(req: NextRequest) {
  if (!(await boutiqueVisiblePourMoi())) return NextResponse.json({ error: "La boutique n'est pas encore ouverte." }, { status: 404 });
  if (!rateLimit(req, { bucket: "boutique-contact", limit: 3 })) return tooMany("Trop de messages. Réessaie dans une minute.");
  const d = await req.json().catch(() => null);
  // Champ caché aux humains : un robot le remplit. On répond comme si tout allait bien.
  if (d?.site) return NextResponse.json({ ok: true });
  const lu = lireMessageContact(d);
  if (!lu.ok) return NextResponse.json({ error: lu.erreur }, { status: 400 });
  const { m } = lu;
  const destinataire = vendeurObligatoire().email;
  try {
    await envoyerMail({
      a: destinataire,
      repondreA: m.email,
      sujet: `[Service client] ${m.sujet}${m.commande ? ` · ${m.commande}` : ""}`,
      texte: `De : ${m.nom} <${m.email}>\nCommande : ${m.commande ?? "aucune"}\nSujet : ${m.sujet}\n\n${m.message}`,
    });
  } catch (cause) {
    // Rien n'est gardé : sans ce message clair, la demande se perdrait sans que le client le sache.
    console.error("[boutique] message du service client non envoyé :", cause instanceof Error ? cause.message : cause);
    return NextResponse.json({ error: `Le message n'est pas parti. Écris directement à ${destinataire}.` }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
