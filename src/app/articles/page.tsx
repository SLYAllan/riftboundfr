export const dynamic = "force-dynamic";

import { EntetePage } from "@/components/entete-page";
import Link from "@/components/lien";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { cn, formatDate } from "@/lib/utils";
import { getTournamentCountryCode } from "@/lib/tournament-flags";
import { CountryBadge } from "@/components/country-badge";
import type { Metadata } from "next";
import { metaTraduite, tr, langueCourante } from "@/lib/i18n-server";
import { etiquetteLocale } from "@/lib/i18n";

const metadata: Metadata = {
  title: { absolute: "Actualités Riftbound - News, analyses méta et résultats" },
  description:
    "Toute l'actualité Riftbound en français : analyses de méta, résultats de tournois, guides et annonces.",
  alternates: { canonical: "/articles" },
  openGraph: {
    type: "website",
    siteName: "Riftbound France",
    locale: "fr_FR",
    title: "Actualités Riftbound - News, analyses méta et résultats",
    description:
      "Analyses de méta, résultats de tournois, guides et annonces Riftbound en français.",
    images: ["/img/og-default.png"],
  },
};

const categoryLabels: Record<string, string> = {
  actualite: "Actualité",
  guide: "Guide",
  tournoi: "Tournoi",
  meta: "Méta",
  "patch-notes": "Notes de patch",
};

const categories = ["actualite", "guide", "tournoi", "meta", "patch-notes"];

export default async function ArticlesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {

  const t = await tr();
  const locale = etiquetteLocale(await langueCourante());
  const { category } = await searchParams;
  const categoryValide = category && categories.includes(category) ? category : undefined;

  const where: Record<string, unknown> = { published: true };
  if (categoryValide) where.category = categoryValide;

  const articles = await prisma.article.findMany({
    where,
    orderBy: { publishedAt: "desc" },
    select: {
      id: true,
      slug: true,
      title: true,
      excerpt: true,
      coverImage: true,
      category: true,
      tournamentName: true,
      publishedAt: true,
    },
  });

  const filtre = (actif: boolean) =>
    `inline-flex h-[42px] items-center px-4 text-sm transition-colors duration-150 ${actif ? "bg-arcane font-bold text-canvas" : "text-ink-secondary hover:text-ink"}`;
  // Le premier article ouvre la page en grand, s'il a une image.
  const une = articles[0]?.coverImage ? articles[0] : null;
  const reste = une ? articles.slice(1) : articles;
  const meta = (article: (typeof articles)[number]) => {
    const cc = article.tournamentName ? getTournamentCountryCode(article.tournamentName) : null;
    return (
      <>
        <b className="font-bold text-arcane">{t(categoryLabels[article.category] ?? article.category)}</b>
        {cc && <CountryBadge code={cc} />}
        {article.publishedAt && <span>{formatDate(article.publishedAt, locale)}</span>}
      </>
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <EntetePage fil={[{ name: "Articles", href: "/articles" }]} titre={t("Actualités Riftbound")} />
        <nav aria-label={t("Catégorie")} className="flex flex-wrap border border-hairline [&>*+*]:border-l [&>*+*]:border-hairline">
          <Link href="/articles" className={filtre(!categoryValide)}>{t("Tous")}</Link>
          {categories.map((cat) => (
            <Link key={cat} href={`/articles?category=${cat}`} className={filtre(categoryValide === cat)}>
              {t(categoryLabels[cat] ?? cat)}
            </Link>
          ))}
        </nav>
      </div>

      {articles.length === 0 ? (
        <div className="mt-12 text-center text-ink-muted">
          <p>{t(categoryValide ? "Aucun article dans cette catégorie." : "Aucun article publié pour le moment.")}</p>
          {categoryValide && <Link href="/articles" className="mt-3 inline-block text-sm text-arcane hover:underline">{t("Voir tous les articles")}</Link>}
        </div>
      ) : (
        <>
          {une && (
            <Link href={`/articles/${une.slug}`} className="group relative mt-8 block aspect-[4/5] overflow-hidden outline outline-1 outline-hairline sm:aspect-[21/9]">
              <Image src={une.coverImage!} alt="" fill priority sizes="(max-width: 1280px) 100vw, 1280px" className="object-cover object-top transition-[filter] duration-200 group-hover:brightness-110" />
              {/* Seul dégradé permis : le voile sous un texte posé sur une illustration. */}
              <div className="absolute inset-0 bg-gradient-to-t from-canvas/95 via-canvas/35 to-transparent transition-opacity duration-150 group-hover:opacity-55" />
              <div className="texte-sur-art absolute inset-x-5 bottom-5 max-w-[860px] sm:inset-x-9 sm:bottom-8">
                <p className="flex items-center gap-2.5 text-sm">{meta(une)}</p>
                {/* En style, pas en classe : la règle des titres de globals.css, hors calque, passait devant la taille et le titre restait à 26 px. */}
                <h2 className="mt-2.5 font-extrabold leading-[1.05] tracking-[-0.02em]" style={{ fontSize: "clamp(28px, 3.4vw, 46px)" }}>{t(une.title)}</h2>
                {une.excerpt && <p className="mt-2.5 max-w-[60ch] text-[17px]">{t(une.excerpt)}</p>}
              </div>
            </Link>
          )}
          <div className="mt-10 grid gap-x-7 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {reste.map((article, i) => {
              // Sur téléphone, au-delà des trois premiers, une ligne (vignette, titre, date) :
              // une grande carte par article faisait 14,6 écrans.
              const ligne = i >= 3;
              return (
                <Link
                  key={article.id}
                  href={`/articles/${article.slug}`}
                  className={cn("group block", ligne && "max-sm:flex max-sm:items-stretch max-sm:gap-3")}
                >
                  {article.coverImage && (
                    <div className={cn("relative aspect-[16/10] overflow-hidden bg-surface-raised", ligne && "max-sm:aspect-auto max-sm:w-28 max-sm:shrink-0")}>
                      <Image src={article.coverImage} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover object-top transition-[filter] duration-200 group-hover:brightness-110" />
                    </div>
                  )}
                  <div className={cn(ligne && "max-sm:min-w-0")}>
                    <p className="mt-3.5 flex items-center gap-2.5 text-[13px] text-ink-muted max-sm:mt-0">{meta(article)}</p>
                    {/* Deux lignes réservées : un titre court faisait remonter la
                        description, et plus rien ne s'alignait d'une carte à l'autre. */}
                    <h2 className="mt-1.5 line-clamp-2 min-h-[2.9rem] text-xl font-extrabold leading-tight transition-colors duration-150 group-hover:text-arcane">
                      {t(article.title)}
                    </h2>
                    {article.excerpt && (
                      <p className={cn("mt-1.5 line-clamp-2 text-[14.5px] text-ink-secondary", ligne && "max-sm:hidden")}>{t(article.excerpt)}</p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export const generateMetadata = () => metaTraduite(metadata);
