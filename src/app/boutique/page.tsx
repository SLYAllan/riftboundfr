import type { Metadata } from "next";
import Link from "@/components/lien";
import { metaTraduite } from "@/lib/i18n-server";
import { jsonLdHtml } from "@/lib/json-ld";
import { lienBoutique } from "@/lib/cardnexus";
import { formatEuros, prixMin, stockProduit, trierProduits } from "@/lib/boutique";
import { chargerVitrine, rayonDe, type ProduitVitrine, type Rayon } from "@/lib/boutique-vitrine";
import { resized } from "@/lib/utils";
import { BarrePanierMobile } from "./boutons";
import { EnteteBoutique, Grille, MentionAffiliation, NavRayons, Recherche, Stock, jsonLdProduits } from "./vitrine";

const metadata: Metadata = {
  title: { absolute: "Boutique Riftbound : cartes à l'unité, scellé, précommandes - Riftbound France" },
  description:
    "Cartes Riftbound à l'unité, boosters et displays vendus par UwUTCG et expédiés depuis la France. Précommandes des prochaines extensions.",
  alternates: { canonical: "/boutique" },
};
export const generateMetadata = () => metaTraduite(metadata);

function Section({ titre, lien, produits }: { titre: string; lien?: string; produits: ProduitVitrine[] }) {
  if (produits.length === 0) return null;
  const id = `section-${titre.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  return (
    <section className="mt-14" aria-labelledby={id}>
      <div className="mb-5 flex items-baseline justify-between gap-4">
        <h2 id={id} className="text-2xl font-bold text-ink">{titre}</h2>
        {lien && <Link href={lien} className="text-sm font-semibold text-arcane hover:underline">Tout voir</Link>}
      </div>
      <Grille produits={produits} />
    </section>
  );
}

/** Les précommandes en cours, en tête : la date de sortie d'abord, c'est ce qu'on vient chercher. */
function BandeauPrecommandes({ produits }: { produits: ProduitVitrine[] }) {
  if (produits.length === 0) return null;
  return (
    <section aria-labelledby="precos" className="mt-8">
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 id="precos" className="titre-bloc text-lg font-semibold text-ink">Précommandes en cours</h2>
        <Link href="/boutique/precommandes" className="text-sm font-semibold text-arcane hover:underline">Toutes les précommandes</Link>
      </div>
      <ul className="flex snap-x gap-3 overflow-x-auto pb-2">
        {produits.map((p) => {
          const prix = prixMin(p);
          return (
            <li key={p.cle} className="relative flex w-[300px] shrink-0 snap-start items-center gap-4 rounded-xl border border-hairline bg-surface p-3 hover:border-hairline-strong">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-surface-raised">
                {p.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={resized(p.image, 80)} alt="" className="h-full w-full object-contain" />
                )}
              </div>
              <div className="min-w-0">
                {p.releaseDate && (
                  <p className="text-sm font-semibold text-corail">
                    Sortie le {p.releaseDate.toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" })}
                  </p>
                )}
                <Link href={`/boutique/${p.slug}`} className="block truncate font-semibold text-ink after:absolute after:inset-0">{p.titre}</Link>
                <p className="flex items-baseline gap-2 text-sm">
                  {prix != null && <span className="tabular-nums text-ink-secondary">{formatEuros(prix)}</span>}
                  <Stock n={stockProduit(p)} precommande />
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default async function Boutique() {
  const vitrine = await chargerVitrine();
  const produits = vitrine?.produits ?? [];
  const par = (r: Rayon) => produits.filter((p) => rayonDe(p) === r);
  const comptes = { cartes: par("cartes").length, scelle: par("scelle").length, precommandes: par("precommandes").length };
  const enVente = (p: ProduitVitrine) => stockProduit(p) > 0;
  const precos = [...par("precommandes")].sort(
    (a, b) => (a.releaseDate?.getTime() ?? Infinity) - (b.releaseDate?.getTime() ?? Infinity),
  );
  const nouveautes = trierProduits(produits.filter((p) => !p.isPreorder && enVente(p)), "nouveautes").slice(0, 10);
  const vus = new Set(nouveautes.map((p) => p.cle));
  const scelle = trierProduits(par("scelle").filter(enVente), "nouveautes").slice(0, 5);
  const pepites = trierProduits(par("cartes").filter((p) => p.premium && enVente(p)), "prix-desc").slice(0, 5);
  const cartes = trierProduits(par("cartes").filter((p) => enVente(p) && !vus.has(p.cle)), "ventes", { ventes: (p) => p.ventes }).slice(0, 10);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-28 pt-10 sm:px-6 md:pb-16">
      {produits.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLdProduits([...nouveautes, ...scelle])) }} />}
      <EnteteBoutique
        titre="Boutique"
        intro="Cartes à l'unité, boosters et précommandes Riftbound, expédiés depuis la France."
        fil={[{ name: "Boutique", href: "/boutique" }]}
      />
      <div className="mt-6 space-y-4">
        <NavRayons actif={null} comptes={comptes} />
        <Recherche base="/boutique/cartes" p={{}} suggestions={[...new Set(par("cartes").map((p) => p.titre))]} />
      </div>

      {!vitrine && <p className="mt-8 text-ink-secondary">La boutique ne répond pas pour le moment. Réessaie dans quelques minutes.</p>}
      {vitrine && produits.length === 0 && (
        <div className="mt-10 rounded-xl border border-dashed border-hairline-field p-8 text-center">
          <p className="text-ink">La boutique ouvre bientôt.</p>
          <a href={lienBoutique()} target="_blank" rel="sponsored noopener" className="mt-4 inline-flex h-11 items-center rounded-lg bg-corail px-4 text-sm font-semibold text-canvas">
            Chercher sur CardNexus
          </a>
        </div>
      )}

      <BandeauPrecommandes produits={precos} />
      <Section titre="Nouveautés" produits={nouveautes} />
      <Section titre="Scellé" lien="/boutique/scelle" produits={scelle} />
      <Section titre="Cartes à l'unité" lien="/boutique/cartes" produits={cartes} />
      <Section titre="Pépites" lien="/boutique/cartes?variante=ALT_ART,OVERNUMBERED,SIGNED" produits={pepites} />

      <div className="mt-14 border-t border-hairline pt-6">
        <MentionAffiliation />
      </div>
      <BarrePanierMobile />
    </div>
  );
}
