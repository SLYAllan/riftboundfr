import { boutiqueOuverte } from "@/lib/boutique-acces";
import { chargerVitrine } from "@/lib/boutique-vitrine";
import { lireTarifs } from "@/lib/boutique";
import { urlSite } from "@/lib/boutique-serveur";
import { articlesDuFlux, fluxXml } from "@/lib/flux-google";

export const dynamic = "force-dynamic";

/**
 * Le flux que Google Merchant Center vient lire chaque jour (récupération planifiée), pour
 * les fiches produits gratuites de Google Shopping. Boutique fermée : 404, rien n'est montré.
 */
export async function GET() {
  if (!(await boutiqueOuverte())) return new Response("Introuvable", { status: 404 });
  const vitrine = await chargerVitrine();
  if (!vitrine) return new Response("La boutique ne répond pas", { status: 503 });
  const r = vitrine.reglages;
  const { tarifs } = lireTarifs(r.shippingRates);
  const site = urlSite();
  const articles = articlesDuFlux(vitrine.produits, { site, tarifs, seuilGratuit: r.freeShippingThreshold, poidsCarte: r.singleWeightGrams });
  return new Response(fluxXml(articles, site), {
    headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
}
