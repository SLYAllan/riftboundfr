import { NextRequest, NextResponse } from "next/server";
import { autoriseScan } from "@/lib/boutique-stock";

/**
 * Repli quand l'OCR du téléphone échoue : la photo part à Claude, qui rend le code
 * imprimé de la carte. La réponse n'est qu'une proposition, toujours confirmée à
 * l'écran, et retrouvée en base avant tout ajout.
 *
 * Appel HTTP direct plutôt que le SDK officiel : la consigne de la boutique est de
 * ne pas ajouter de dépendance pour un seul appel.
 */
const SCHEMA = {
  type: "object",
  properties: {
    setCode: { type: "string", description: "Code d'extension imprimé en bas à gauche, 3 lettres (OGN, VEN…), ou vide" },
    number: { type: "string", description: "Numéro imprimé avec son suffixe éventuel (164a, 237*), sans le total, ou vide" },
    name: { type: "string", description: "Nom de la carte tel qu'imprimé, ou vide" },
    language: { type: "string", enum: ["FR", "EN", "CN", ""] },
  },
  required: ["setCode", "number", "name", "language"],
  additionalProperties: false,
};

export async function POST(req: NextRequest) {
  if (!(await autoriseScan())) return NextResponse.json({ error: "Lien de scan expiré ou révoqué" }, { status: 401 });
  const cle = process.env.ANTHROPIC_API_KEY;
  if (!cle) return NextResponse.json({ error: "Lecture par IA non configurée (ANTHROPIC_API_KEY)" }, { status: 501 });
  const d = await req.json().catch(() => null);
  const image = typeof d?.image === "string" ? d.image.replace(/^data:image\/jpeg;base64,/, "") : "";
  if (!image || image.length > 6_000_000) return NextResponse.json({ error: "Photo absente ou trop lourde" }, { status: 400 });

  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": cle,
      "anthropic-version": "2026-10-21",
      "anthropic-beta": "server-side-fallback-2026-07-01",
    },
    body: JSON.stringify({
      model: "claude-opus-5-5",
      max_tokens: 4000,
      fallbacks: "default",
      output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
      messages: [{
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: "image/jpeg", data: image } },
          {
            type: "text",
            text: "Photo d'une carte du jeu Riftbound. Lis le code imprimé en bas à gauche, de la forme « VEN • 110/166 • EN » : extension, numéro (avec un éventuel « a » ou « * »), langue. Lis aussi le nom de la carte. Un champ de bataille est imprimé en paysage : sur la photo, il peut être tourné d'un quart de tour, et son code est alors le long d'un bord vertical. Laisse vide ce que tu ne lis pas avec certitude.",
          },
        ],
      }],
    }),
  }).catch(() => null);
  if (!r) return NextResponse.json({ error: "Le service de lecture ne répond pas" }, { status: 502 });
  const reponse = await r.json().catch(() => null);
  if (!r.ok) {
    console.error("[scan] vision :", r.status, reponse?.error?.message);
    return NextResponse.json({ error: `Lecture impossible (${r.status})` }, { status: 502 });
  }
  if (reponse?.stop_reason === "refusal") return NextResponse.json({ error: "Lecture refusée pour cette photo" }, { status: 422 });
  const texte = Array.isArray(reponse?.content) ? reponse.content.find((b: { type: string }) => b.type === "text")?.text : null;
  try {
    const lu = JSON.parse(texte ?? "");
    return NextResponse.json({
      setCode: String(lu.setCode ?? "").toUpperCase(),
      number: String(lu.number ?? ""),
      name: String(lu.name ?? ""),
      language: String(lu.language ?? ""),
    });
  } catch {
    return NextResponse.json({ error: "Réponse illisible du service de lecture" }, { status: 502 });
  }
}
