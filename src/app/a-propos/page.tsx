export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import { EntetePage } from "@/components/entete-page";
import { metaTraduite, tr } from "@/lib/i18n-server";
import { prisma, safeQuery } from "@/lib/prisma";
import { GLOSSARY_TERMS } from "@/lib/glossary";

const metadata: Metadata = {
  title: { absolute: "À propos - Riftbound France" },
  description:
    "Découvrez qui publie Riftbound France, d’où viennent les données et comment nous contacter.",
  alternates: { canonical: "/a-propos" },
  openGraph: {
    type: "website",
    siteName: "Riftbound France",
    locale: "fr_FR",
    title: "À propos - Riftbound France",
    description: "Qui publie Riftbound France, d’où viennent les données et comment nous contacter.",
    images: ["/img/og-default.png"],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  name: "À propos de Riftbound France",
  url: "https://riftboundfrance.fr/a-propos",
  inLanguage: "fr",
  mainEntity: {
    "@type": "Organization",
    name: "Riftbound France",
    url: "https://riftboundfrance.fr",
    email: "contact@riftboundfrance.fr",
    sameAs: ["https://twitter.com/FRRiftbound"],
    founder: {
      "@type": "Person",
      name: "Allan",
      sameAs: ["https://twitter.com/solary_allan"],
    },
  },
};

export default async function AProposPage() {
  const t = await tr();
  // Les quatre chiffres de la maquette, comptés en base. Base injoignable : la bande se tait.
  const chiffres = await safeQuery(
    async () => {
      const [cartes, decks, articles] = await Promise.all([
        prisma.card.count(),
        prisma.deck.count({ where: { published: true, tournamentContext: { not: null } } }),
        prisma.article.count({ where: { published: true } }),
      ]);
      return [
        [cartes, t("cartes en base")],
        [decks, t("decks de tournoi")],
        [articles, t("articles")],
        [GLOSSARY_TERMS.length, t("termes au glossaire")],
      ] as [number, string][];
    },
    null,
    "chiffres de la page à propos",
  );
  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <EntetePage fil={[{ name: t("À propos"), href: "/a-propos" }]} titre={t("À propos de Riftbound France")} />

      <div className="mt-9 grid items-start gap-12 md:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-4 text-[17px] leading-relaxed text-ink-secondary">
          <p className="text-xl text-ink">
            <strong>Riftbound France</strong>{" "}
            {t("est le site communautaire francophone dédié au TCG Riftbound de Riot Games : base de cartes, decklists de tournois, tier lists, guides et deckbuilder.")}
          </p>
          <p>
            {t("Le site est édité par")} <strong className="text-ink">Allan</strong>.{" "}
            {t("Les cartes et leurs visuels proviennent de l’API publique Riftcodex. Les decks et résultats de tournois sont recoupés depuis les événements officiels et tenus à jour manuellement.")}
          </p>
        </div>
        <aside className="border border-hairline bg-surface p-[22px]">
          <h2 className="text-xl font-extrabold">{t("Nous suivre")}</h2>
          <div className="mt-2 divide-y divide-hairline font-semibold">
            <a href="https://twitter.com/FRRiftbound" target="_blank" rel="noopener noreferrer" className="flex items-center justify-between py-3 transition-colors duration-150 hover:text-arcane">
              @FRRiftbound <span className="text-sm font-medium text-ink-muted">X</span>
            </a>
            <a href="https://twitter.com/solary_allan" target="_blank" rel="noopener noreferrer" className="flex items-center justify-between py-3 transition-colors duration-150 hover:text-arcane">
              @solary_allan <span className="text-sm font-medium text-ink-muted">X</span>
            </a>
            <a href="mailto:contact@riftboundfrance.fr" className="flex items-center justify-between gap-3 py-3 transition-colors duration-150 hover:text-arcane">
              contact@riftboundfrance.fr <span className="text-sm font-medium text-ink-muted">{t("E-mail")}</span>
            </a>
          </div>
        </aside>
      </div>

      {chiffres && (
        <dl className="mt-12 grid grid-cols-2 gap-px border border-hairline bg-hairline lg:grid-cols-4">
          {chiffres.map(([valeur, libelle]) => (
            <div key={libelle} className="flex flex-col-reverse bg-canvas px-5 py-4">
              <dt className="mt-1 text-sm text-ink-muted">{libelle}</dt>
              <dd className="text-3xl font-black tabular-nums text-ink sm:text-4xl">{valeur.toLocaleString("fr-FR")}</dd>
            </div>
          ))}
        </dl>
      )}

      <p className="mt-10 max-w-[70ch] text-[13.5px] text-ink-muted">
        {t("Site non approuvé par Riot Games. Riftbound et les propriétés associées sont des marques de Riot Games, Inc.")}
      </p>
    </div>
  );
}

export const generateMetadata = () => metaTraduite(metadata);
