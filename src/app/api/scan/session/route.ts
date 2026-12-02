import { NextRequest, NextResponse } from "next/server";
import { COOKIE_SCAN, jetonValide } from "@/lib/boutique-stock";

/**
 * Le lien reçu par mail (`/scan?t=…`) passe ici : le jeton devient un cookie
 * httpOnly, puis on repart sur /scan sans lui dans l'adresse ni l'historique.
 */
export async function GET(req: NextRequest) {
  const jeton = req.nextUrl.searchParams.get("t");
  const ligne = await jetonValide(jeton, "SCAN");
  const cible = new URL(ligne ? "/scan" : "/scan?refuse=1", req.nextUrl.origin);
  const reponse = NextResponse.redirect(cible, 303);
  if (ligne && jeton) {
    reponse.cookies.set(COOKIE_SCAN, jeton, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      expires: ligne.expiresAt ?? undefined,
    });
  }
  return reponse;
}
