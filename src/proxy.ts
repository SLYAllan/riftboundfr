import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
// Relatif : Vitest tourne sans configuration, donc sans l'alias « @/ ».
import { sansVersionAnglaise } from "./lib/sitemap";

export function proxy(request: NextRequest) {
  const chemin = request.nextUrl.pathname;
  const langue = chemin === "/en" || chemin.startsWith("/en/")
    ? "en"
    : chemin === "/zh" || chemin.startsWith("/zh/")
      ? "zh"
      : "fr";
  const cheminNu = langue === "fr" ? chemin : chemin.slice(3) || "/";

  // Le préfixe de langue doit partir avant le contrôle : /en/api/* reste une API.
  // Les routes de l'extension Cardmarket (/api/ext/) viennent d'une origine
  // chrome-extension:// et s'authentifient par jeton en Bearer, jamais par cookie :
  // un site tiers ne peut pas les forger, le contrôle d'origine n'a rien à y protéger.
  if (
    ["POST", "PUT", "PATCH", "DELETE"].includes(request.method) &&
    cheminNu.startsWith("/api/") &&
    !cheminNu.startsWith("/api/ext/")
  ) {
    const origin = request.headers.get("origin");
    if (origin) {
      try {
        if (new URL(origin).origin !== new URL(process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin).origin) {
          return NextResponse.json({ error: "Origine non autorisée" }, { status: 403 });
        }
      } catch {
        return NextResponse.json({ error: "Origine invalide" }, { status: 403 });
      }
    }
  }

  // /en/decks et /zh/decks servent la page /decks sans dupliquer les routes.
  const entrees = new Headers(request.headers);
  entrees.set("x-langue", langue);
  entrees.set("x-chemin", cheminNu);

  let response: NextResponse;
  if (langue !== "fr") {
    const cible = request.nextUrl.clone();
    cible.pathname = cheminNu;
    response = NextResponse.rewrite(cible, { request: { headers: entrees } });
  } else {
    response = NextResponse.next({ request: { headers: entrees } });
  }
  response.headers.set("Content-Language", langue === "zh" ? "zh-Hant" : langue);

  // Seul l'overlay encadre VDO.Ninja et affiche une image venue de l'organisateur.
  const estOverlay = cheminNu.startsWith("/overlay/");
  // La page de scan de la boutique filme les cartes et lit leur code avec tesseract.js,
  // dont le moteur et les données de langue viennent de jsDelivr. Elle seule y a droit.
  const estScan = cheminNu === "/scan" || cheminNu.startsWith("/scan/");
  // Le panier affiche la carte des points relais de Boxtal : un script et un cadre de
  // maps.boxtal.com. Lui seul y a droit.
  const estPanier = cheminNu === "/boutique/panier";
  // La boutique n'a pas de version anglaise : sous /en, c'est la page française en double.
  const doublonAnglais = langue === "en" && sansVersionAnglaise(cheminNu);
  if (estOverlay || estScan || cheminNu.startsWith("/compagnon/") || langue === "zh" || doublonAnglais) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }

  // L'aperçu du tableau de bord encadre les pages de l'overlay : elles acceptent le site
  // lui-même, rien d'autre. Toutes les autres pages restent interdites de cadre.
  const tableauOverlay = cheminNu === "/profil/overlay";
  response.headers.set("X-Frame-Options", estOverlay ? "SAMEORIGIN" : "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    estOverlay
      ? "camera=(), microphone=(), geolocation=(), autoplay=(self \"https://vdo.ninja\")"
      : estScan
        ? "camera=(self), microphone=(), geolocation=()"
        : "camera=(), microphone=(), geolocation=()",
  );
  response.headers.set(
    "Strict-Transport-Security",
    "max-age=63072000; includeSubDomains; preload",
  );
  response.headers.set(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      // Le bouton « Acheter ce deck » est un formulaire qui redirige chez
      // CardNexus (af → go.cardnexus.link → cardnexus.com). Chrome applique
      // form-action à toute la chaîne : sans ces hôtes, l'onglet restait vide.
      "form-action 'self' https://af.cardnexus.link https://go.cardnexus.link https://cardnexus.com",
      `script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com${estScan ? " https://cdn.jsdelivr.net" : ""}${estPanier ? " https://maps.boxtal.com" : ""}`,
      ...(estScan ? ["worker-src 'self' blob: https://cdn.jsdelivr.net"] : []),
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      estOverlay
        ? "img-src 'self' data: blob: https:"
        : "img-src 'self' data: blob: https://cmsassets.rgpub.io https://cdn.discordapp.com https://www.google-analytics.com https://*.google-analytics.com https://*.g.doubleclick.net",
      `connect-src 'self' https://cmsassets.rgpub.io https://www.google-analytics.com https://*.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://stats.g.doubleclick.net${estScan ? " https://cdn.jsdelivr.net" : ""}`,
      estOverlay ? "frame-ancestors 'self'" : "frame-ancestors 'none'",
      estOverlay
        ? "frame-src https://vdo.ninja https://*.vdo.ninja"
        : tableauOverlay
          ? "frame-src 'self'"
          : estPanier
            ? "frame-src https://maps.boxtal.com"
            : "frame-src 'none'",
    ].join("; "),
  );

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icons|img|bannieres|logorbfr).*)",
  ],
};
