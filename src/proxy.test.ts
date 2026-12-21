import { expect, it } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "./proxy";

it("refuse les écritures étrangères dans les trois langues", () => {
  for (const prefixe of ["", "/en", "/zh"]) {
    const requete = new NextRequest(`https://riftboundfrance.fr${prefixe}/api/auth/logout`, {
      method: "POST", headers: { host: "riftboundfrance.fr", origin: "https://autre.fr" },
    });
    expect(proxy(requete).status).toBe(403);
  }
});

it("refuse aussi une origine HTTP et accepte la même origine HTTPS", () => {
  for (const [origine, statut] of [["http://riftboundfrance.fr", 403], ["https://riftboundfrance.fr", 200]] as const) {
    expect(proxy(new NextRequest("https://riftboundfrance.fr/api/auth/logout", {
      method: "POST", headers: { host: "riftboundfrance.fr", origin: origine },
    })).status).toBe(statut);
  }
});

const entetes = (chemin: string) => {
  const r = proxy(new NextRequest(`https://riftboundfrance.fr${chemin}`, { headers: { host: "riftboundfrance.fr" } }));
  return { cadre: r.headers.get("X-Frame-Options"), csp: r.headers.get("Content-Security-Policy") ?? "" };
};

it("laisse le tableau de bord montrer l'aperçu des écrans, et seulement lui", () => {
  for (const prefixe of ["", "/en", "/zh"]) {
    const overlay = entetes(`${prefixe}/overlay/abc/decklist`);
    expect(overlay.cadre).toBe("SAMEORIGIN");
    expect(overlay.csp).toContain("frame-ancestors 'self'");
    expect(entetes(`${prefixe}/profil/overlay`).csp).toMatch(/frame-src 'self'(;|$)/);
  }
  const accueil = entetes("/");
  expect(accueil.cadre).toBe("DENY");
  expect(accueil.csp).toContain("frame-ancestors 'none'");
  expect(accueil.csp).toContain("frame-src 'none'");
  expect(entetes("/profil").csp).toContain("frame-src 'none'");
  expect(entetes("/compagnon/abc/def").csp).toContain("frame-ancestors 'none'");
});

it("laisse la carte Boxtal entrer dans le panier, et seulement là", () => {
  for (const prefixe of ["", "/en"]) {
    const panier = entetes(`${prefixe}/boutique/panier`).csp;
    expect(panier).toMatch(/script-src [^;]*https:\/\/maps\.boxtal\.com/);
    expect(panier).toContain("frame-src https://maps.boxtal.com");
  }
  for (const ailleurs of ["/boutique", "/boutique/cartes", "/"]) {
    expect(entetes(ailleurs).csp).not.toContain("boxtal");
  }
});

it("laisse l'extension écrire sur /api/ext, et seulement là", () => {
  const depuis = (chemin: string) => proxy(new NextRequest(`https://riftboundfrance.fr${chemin}`, {
    method: "POST", headers: { host: "riftboundfrance.fr", origin: "chrome-extension://abcdef" },
  })).status;
  expect(depuis("/api/ext/stock/import")).toBe(200);
  expect(depuis("/api/admin/boutique/articles")).toBe(403);
});

it("ouvre la caméra et jsDelivr à la page de scan, et nulle part ailleurs", () => {
  const scan = proxy(new NextRequest("https://riftboundfrance.fr/scan", { headers: { host: "riftboundfrance.fr" } }));
  expect(scan.headers.get("Permissions-Policy")).toContain("camera=(self)");
  expect(scan.headers.get("Content-Security-Policy")).toContain("worker-src 'self' blob: https://cdn.jsdelivr.net");
  expect(scan.headers.get("X-Robots-Tag")).toContain("noindex");
  const boutique = proxy(new NextRequest("https://riftboundfrance.fr/boutique", { headers: { host: "riftboundfrance.fr" } }));
  expect(boutique.headers.get("X-Robots-Tag")).toBeNull();
  const enAnglais = proxy(new NextRequest("https://riftboundfrance.fr/en/boutique/cartes", { headers: { host: "riftboundfrance.fr" } }));
  expect(enAnglais.headers.get("X-Robots-Tag")).toContain("noindex");
  expect(boutique.headers.get("Permissions-Policy")).toContain("camera=()");
  expect(boutique.headers.get("Content-Security-Policy")).not.toContain("jsdelivr");
});
