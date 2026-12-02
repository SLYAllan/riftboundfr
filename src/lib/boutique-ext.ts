import { NextResponse, type NextRequest } from "next/server";
import { jetonBearer, jetonValide } from "@/lib/boutique-stock";

/**
 * Les routes de l'extension Chrome (`/api/ext/*`). Elle s'authentifie par un jeton
 * EXTENSION en Bearer, pas par cookie : la protection anti-CSRF du proxy la laisse
 * donc passer. Le CORS ne répond qu'à l'origine de l'extension
 * (EXTENSION_ORIGIN = chrome-extension://<id>), et à aucune autre.
 */
function enTetesCors(req: NextRequest): Record<string, string> {
  const origine = req.headers.get("origin");
  const permise = process.env.EXTENSION_ORIGIN;
  if (!origine || !permise || origine !== permise) return { Vary: "Origin" };
  return {
    "Access-Control-Allow-Origin": origine,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type",
    "Access-Control-Max-Age": "600",
    Vary: "Origin",
  };
}

export function preflight(req: NextRequest) {
  return new NextResponse(null, { status: 204, headers: enTetesCors(req) });
}

export async function routeExtension(req: NextRequest, traiter: () => Promise<unknown>): Promise<NextResponse> {
  const cors = enTetesCors(req);
  if (!(await jetonValide(jetonBearer(req), "EXTENSION"))) {
    return NextResponse.json({ error: "Jeton de l'extension absent, expiré ou révoqué" }, { status: 401, headers: cors });
  }
  try {
    const corps = await traiter();
    if (corps instanceof NextResponse) {
      for (const [k, v] of Object.entries(cors)) corps.headers.set(k, v);
      return corps;
    }
    return NextResponse.json(corps, { headers: cors });
  } catch (cause) {
    console.error("[ext]", cause);
    return NextResponse.json({ error: cause instanceof Error ? cause.message : "Erreur du site" }, { status: 500, headers: cors });
  }
}
