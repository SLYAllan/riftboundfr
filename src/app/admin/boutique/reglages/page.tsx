export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { verifyAdmin } from "@/lib/auth";
import { lireTarifs } from "@/lib/boutique";
import { reglages } from "@/lib/boutique-serveur";
import { OngletsBoutique } from "../ui";
import { FormulaireReglages, Jetons } from "../actions";

export default async function Reglages() {
  await verifyAdmin();
  const [r, jetons] = await Promise.all([reglages(), prisma.apiToken.findMany({ orderBy: { createdAt: "desc" } })]);
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-ink" style={{ fontFamily: "var(--font-rubik)" }}>Réglages et accès</h1>
      <OngletsBoutique actif="/admin/boutique/reglages" />
      <FormulaireReglages
        initial={{
          shopOpen: r.shopOpen,
          directSalesEnabled: r.directSalesEnabled,
          preordersEnabled: r.preordersEnabled,
          showCardmarketItems: r.showCardmarketItems,
          shippingRates: lireTarifs(r.shippingRates).tarifs,
          allowedCountries: r.allowedCountries,
          freeShippingThreshold: r.freeShippingThreshold,
          realPhotosThreshold: r.realPhotosThreshold,
          shippingDelay: r.shippingDelay,
        }}
      />
      <section className="space-y-3">
        <h2 className="text-xl font-bold text-ink">Accès du téléphone et de l&apos;extension</h2>
        <Jetons
          jetons={jetons.map((j) => ({
            id: j.id, name: j.name, scope: j.scope,
            expiresAt: j.expiresAt?.toISOString() ?? null,
            lastUsedAt: j.lastUsedAt?.toISOString() ?? null,
            revokedAt: j.revokedAt?.toISOString() ?? null,
          }))}
        />
      </section>
    </div>
  );
}
