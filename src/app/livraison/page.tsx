import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { metaTraduite } from "@/lib/i18n-server";
import { safeQuery } from "@/lib/prisma";
import { reglages } from "@/lib/boutique-serveur";
import { formatEuros, lireTarifs } from "@/lib/boutique";

const metadata: Metadata = {
  title: { absolute: "Livraison - Boutique Riftbound France" },
  description: "Modes de livraison, tarifs et délais de la boutique UwUTCG sur Riftbound France.",
  alternates: { canonical: "/livraison" },
};
export const generateMetadata = () => metaTraduite(metadata);

const POUR = { SINGLE: "Cartes à l'unité", SEALED: "Scellé", ALL: "Toutes les commandes" } as const;

export default async function Livraison() {
  // Les tarifs affichés sont ceux que Stripe proposera : la même ligne de réglages.
  const r = await safeQuery(() => reglages(), null, "réglages boutique");
  const tarifs = r ? lireTarifs(r.shippingRates).tarifs : [];
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ name: "Livraison", href: "/livraison" }]} />
      <h1 className="mt-4 text-3xl font-bold text-ink" style={{ fontFamily: "var(--font-rubik)" }}>Livraison</h1>

      <h2 className="mt-8 text-xl font-bold text-ink">Tarifs</h2>
      {tarifs.length === 0 ? (
        <p className="mt-3 text-ink-secondary">Les tarifs ne sont pas encore publiés.</p>
      ) : (
        <ul className="mt-3 divide-y divide-hairline rounded-xl border border-hairline bg-surface">
          {tarifs.map((t) => (
            <li key={t.id} className="flex justify-between gap-4 px-4 py-3 text-sm">
              <span className="text-ink">{t.label} <span className="text-ink-muted">({POUR[t.pour]})</span></span>
              <span className="tabular-nums text-ink">{formatEuros(t.amount)}</span>
            </li>
          ))}
        </ul>
      )}
      {r && <p className="mt-3 text-sm text-ink-muted">Pays desservis : {r.allowedCountries.join(", ")}.</p>}

      <h2 className="mt-8 text-xl font-bold text-ink">Délais</h2>
      <p className="mt-3 text-ink-secondary">
        {r?.shippingDelay ? `Expédition ${r.shippingDelay}. ` : "[À COMPLÉTER : délai de préparation, à régler dans l'admin.] "}
        [À COMPLÉTER : délai d&apos;acheminement par mode.]
        Les précommandes partent dès que le stock arrive ; tu reçois un mail à ce moment-là, puis le numéro de suivi.
      </p>

      <h2 className="mt-8 text-xl font-bold text-ink">Emballage et colis perdu</h2>
      <p className="mt-3 text-ink-secondary">
        Les cartes partent sous sleeve et toploader, dans une enveloppe rigide ; le scellé part en colis protégé.
        [À COMPLÉTER : assurance, que faire si le colis n&apos;arrive pas ou arrive abîmé.]
      </p>
    </div>
  );
}
