export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { verifyAdmin } from "@/lib/auth";
import { reglages } from "@/lib/boutique-serveur";
import { lireBanniere } from "@/lib/boutique";
import { OngletsBoutique } from "../ui";
import { Jetons } from "../actions";
import { FormulaireReglages } from "./formulaire";

export default async function Reglages() {
  await verifyAdmin();
  const [r, jetons] = await Promise.all([reglages(), prisma.apiToken.findMany({ orderBy: { createdAt: "desc" } })]);
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-ink">Réglages et accès</h1>
      <OngletsBoutique actif="/admin/boutique/reglages" />
      <FormulaireReglages
        initial={{
          shopOpen: r.shopOpen,
          directSalesEnabled: r.directSalesEnabled,
          preordersEnabled: r.preordersEnabled,
          showCardmarketItems: r.showCardmarketItems,
          allowedCountries: r.allowedCountries,
          realPhotosThreshold: r.realPhotosThreshold,
          shippingDelay: r.shippingDelay,
          banner: lireBanniere(r.banner),
        }}
        banniereIllisible={r.banner != null && !lireBanniere(r.banner)}
      />
      <section className="max-w-5xl space-y-3 rounded-xl border border-hairline bg-surface p-5">
        <h2 className="text-lg font-bold text-ink">Accès du téléphone et de l&apos;extension</h2>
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
