export const revalidate = 3600;

import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { rangPlacement } from "@/lib/card-play";
import { slugify, formatDate, displayLegendName } from "@/lib/utils";
import { getTournamentCountryCode, getTournamentInfo, isTournamentHidden } from "@/lib/tournament-flags";
import { articleDuTournoi } from "@/lib/tournament-articles";
import { voisinsDuTournoi } from "@/lib/tournament-order";
import { getLegendIconUrl, getBannerUrl, cadrageBanniere, imageLegende } from "@/lib/banners";
import { BANNED_CARD_NAMES, cartesInterdites } from "@/lib/banned-cards";
import { legendHref } from "@/lib/legend-fiche";
import { CountryBadge } from "@/components/country-badge";
import { TournamentDeckGrid } from "@/components/tournament-deck-grid";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import Link from "@/components/lien";
import { Breadcrumbs } from "@/components/breadcrumbs";
import type { Metadata } from "next";
import { tr, metaTraduite, langueCourante } from "@/lib/i18n-server";
import { jsonLdHtml, urlLangue, langueSchema } from "@/lib/json-ld";
import { datesEnFrancais } from "@/lib/apercu";
import { cache } from "react";
import { afficherPlacement } from "@/lib/deck-listing-params";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}

async function getTournamentContexts(): Promise<string[]> {
  const contexts: { tournamentContext: string }[] = await prisma.$queryRaw`
    SELECT DISTINCT "tournamentContext" FROM "Deck"
    WHERE published = true AND "tournamentContext" IS NOT NULL AND placement IS NOT NULL
    GROUP BY "tournamentContext"
    HAVING COUNT(*) > 5
  `;
  return contexts.map((c) => c.tournamentContext);
}

// Une seule requête pour la page ET ses métadonnées : Next appelle
// generateMetadata puis le composant, et la même ligne partait deux fois en
// base à chaque visite. `cache` de React les réunit le temps d'une requête.
const findTournamentContext = cache(async (slug: string): Promise<string | null> => {
  const contexts = await getTournamentContexts();
  return contexts.find((context) => slugify(context) === slug) ?? null;
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const ctx = await findTournamentContext(slug);
  if (!ctx) return { title: "Tournoi introuvable" };
  const info = getTournamentInfo(ctx);
  const name = info?.name ?? ctx;
  const bits: string[] = [];
  if (info?.playerCount) bits.push(`${info.playerCount} joueurs`);
  if (info?.date) bits.push(info.date);
  const meta = bits.length ? ` (${bits.join(", ")})` : "";
  const title = `${name} - Tournoi Riftbound`;
  const description = `Résultats, top 8 et decklists du tournoi Riftbound ${name}${meta}.`;
  return metaTraduite({
    title,
    description,
    alternates: { canonical: `/tournois/${slug}` },
    // Dans l'aperçu de lien, la date s'écrit en toutes lettres : Discord affichait
    // « 2026-11-01 ». L'image vient de `opengraph-image.tsx`.
    openGraph: {
      type: "article",
      siteName: "Riftbound France",
      locale: "fr_FR",
      title,
      description: datesEnFrancais(description),
    },
  });
}

export default async function TournamentDetailPage({ params, searchParams }: PageProps) {
  const t = await tr();
  const langue = await langueCourante();
  const { slug } = await params;
  const sp = await searchParams;
  const legendFilter = sp.legend;

  const contexts = await getTournamentContexts();
  const ctx = contexts.find((context) => slugify(context) === slug) ?? null;
  if (!ctx) notFound();

  const info = getTournamentInfo(ctx);
  const cc = getTournamentCountryCode(ctx);
  const name = info?.name ?? ctx;
  const voisins = voisinsDuTournoi(
    contexts.flatMap((context) => {
      const details = getTournamentInfo(context);
      if (!details || isTournamentHidden(context)) return [];
      return [{ slug: slugify(context), name: details.name, set: details.set ?? null, tier: details.type === "regional" ? "S" as const : "A" as const, date: details.date ?? null }];
    }),
    slug,
  );

  // On récupère TOUS les decks du tournoi (vrais + best-of), puis on construit
  // le pool affiché : vrais decks classés + best-of "fillers" pour les
  // placements absents des vrais decks (ex. Lille : le top 5 n'existe qu'en
  // best-of). Si aucun vrai deck classé (best-of only, ex. Vancouver), on garde tout.
  const [allRaw, articles] = await Promise.all([
    prisma.deck.findMany({
      where: { published: true, tournamentContext: ctx },
      select: {
        id: true,
        slug: true,
        legendName: true,
        playerName: true,
        placement: true,
        record: true,
        tournamentTier: true,
        featured: true,
        sourceArticleId: true,
        // Seulement les cartes interdites de chaque liste : un Regional Open
        // compte plus de mille decks, la pastille n'a besoin de rien d'autre.
        cards: {
          where: { card: { name: { in: [...BANNED_CARD_NAMES] } } },
          select: { card: { select: { name: true } } },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.article.findMany({
      where: { published: true, NOT: { tournamentName: null } },
      select: {
        slug: true,
        title: true,
        tournamentName: true,
        tournamentLocation: true,
        tournamentDate: true,
        tournamentPlayerCount: true,
      },
    }),
  ]);

  const cityLower = info?.city.toLowerCase() ?? ctx.toLowerCase();
  // Ville ET date : la ville seule collait l'article du Regional Open de Tianjin
  // (7 juin, 640 joueurs) sur la page du City Challenge du 16 août.
  const matchedArticles = articles.filter((a) =>
    articleDuTournoi(a, cityLower, info?.date ? new Date(info.date) : null),
  );

  let date: string | null = null;
  let location: string | null = null;
  let playerCount: number | null = null;

  if (matchedArticles.length > 0) {
    const first = matchedArticles.find((a) => a.tournamentDate) ?? matchedArticles[0];
    date = first.tournamentDate?.toISOString() ?? null;
    location = first.tournamentLocation;
    playerCount = matchedArticles.reduce((max, a) => Math.max(max, a.tournamentPlayerCount ?? 0), 0) || null;
  }
  if (info) {
    if (!date && info.date) date = new Date(info.date).toISOString();
    if (!location) location = info.location ?? info.city;
    if (!playerCount) playerCount = info.playerCount ?? null;
  }

  // La ville, en grand dans l'ouverture : la première partie du lieu, si le nom du
  // tournoi la contient (« Riftbound Showdown Budapest », lieu « Budapest, Hongrie »).
  const villeLieu = (location ?? info?.city ?? "").split(",")[0].trim();
  const ville = villeLieu && name.includes(villeLieu) ? villeLieu : null;

  // Dédoublonné, cohérent avec l'affichage (sert aussi aux compteurs/total).
  const deduped = (() => {
    const realRanked = allRaw.filter((d) => !d.slug.startsWith("best-of-") && d.placement !== null);
    let pool: typeof allRaw;
    if (realRanked.length > 0) {
      const realPlacements = new Set(realRanked.map((d) => rangPlacement(d.placement)));
      const fillers = allRaw.filter(
        (d) => d.slug.startsWith("best-of-") && d.placement !== null && !realPlacements.has(rangPlacement(d.placement)),
      );
      pool = [...realRanked, ...fillers];
    } else {
      pool = allRaw; // best-of only
    }

    const groups = new Map<string, typeof allRaw>();
    for (const d of pool) {
      const key = `${d.legendName.toLowerCase()}||${d.placement ?? ""}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(d);
    }
    const kept: typeof allRaw = [];
    for (const group of groups.values()) {
      if (group.length <= 1) { kept.push(group[0]); continue; }
      const bestOf = group.find((d) => d.featured && d.sourceArticleId);
      kept.push(bestOf ?? group[0]);
    }
    return kept;
  })();

  // Filtre par légende appliqué après dédup (la couverture des placements reste complète).
  const decks = legendFilter
    ? deduped.filter((d) => d.legendName.toLowerCase().includes(legendFilter.toLowerCase()))
    : deduped;

  const sorted = decks
    .map(({ cards, ...d }) => ({
      ...d,
      placementNum: Math.min(rangPlacement(d.placement), 9999),
      legendIcon: getLegendIconUrl(d.legendName),
      // La tuile du Top 8 est verticale : son fichier taillé à ce format, sinon la bannière.
      bannerUrl: imageLegende(d.legendName, "portrait") ?? getBannerUrl(d.legendName),
      interdites: cartesInterdites(cards.map((c) => c.card.name)),
      placementAffiche: d.placement ? afficherPlacement(d.placement, langue) : null,
    }))
    .sort((a, b) => a.placementNum - b.placementNum);

  // Vainqueur pris sur le pool complet : le hero ne change pas quand on filtre.
  const winnerRaw = deduped.find((d) => rangPlacement(d.placement) === 1) ?? null;
  const winner = winnerRaw
    ? { ...winnerRaw, bannerUrl: getBannerUrl(winnerRaw.legendName), playerName: winnerRaw.playerName }
    : null;

  const legendCounts = new Map<string, number>();
  for (const d of deduped) {
    legendCounts.set(d.legendName, (legendCounts.get(d.legendName) ?? 0) + 1);
  }
  const legendNames = [...legendCounts.keys()].sort();
  const legendCountsObj = Object.fromEntries(legendCounts);
  const totalDecks = deduped.length;

  // Méta du tournoi : part du champ + conversion en Top 8 par légende,
  // sur le pool complet (indépendant du filtre).
  const legendStats = (() => {
    const m = new Map<string, { name: string; icon: string | null; count: number; top8: number }>();
    for (const d of deduped) {
      const e = m.get(d.legendName) ?? {
        name: d.legendName,
        icon: getLegendIconUrl(d.legendName),
        count: 0,
        top8: 0,
      };
      e.count++;
      if (rangPlacement(d.placement) <= 8) e.top8++;
      m.set(d.legendName, e);
    }
    return [...m.values()].sort((a, b) => b.count - a.count);
  })();
  const fmtShare = (count: number) =>
    ((count / totalDecks) * 100).toFixed(1).replace(".", ",");

  // Les Légendes du tournoi, en tuiles comme la maquette : part des listes publiées,
  // nombre de listes et de places en Top 8. La tuile filtre la liste sur la Légende.
  const metaTournoi = legendStats.length > 1 ? (
    <section className="mt-14" aria-labelledby="legendes-tournoi">
      <h2 id="legendes-tournoi" className="text-[clamp(30px,3.6vw,46px)] font-black leading-none tracking-[-0.02em] text-ink">{t("Les Légendes du tournoi")}</h2>
      <p className="mt-2 text-sm text-ink-secondary">
        {t("Les huit Légendes les plus jouées, en part des")} {totalDecks.toLocaleString("fr-FR")} {t("listes publiées.")}
      </p>
      <ul className="mt-5 grid grid-cols-1 gap-px border border-hairline bg-hairline sm:grid-cols-2 lg:grid-cols-4">
        {legendStats.slice(0, 8).map((l) => (
          <li key={l.name} className="group relative flex items-center gap-3 bg-canvas p-4 transition-colors hover:bg-surface">
            <Link href={`/tournois/${slug}?legend=${encodeURIComponent(l.name)}`} aria-label={`${t("Voir les decklists")} ${displayLegendName(l.name)}`} className="absolute inset-0 z-10" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {l.icon ? <img src={l.icon} alt="" className="size-12 shrink-0 object-cover" /> : <span className="size-12 shrink-0 bg-surface-raised" />}
            <div className="min-w-0">
              <p className="text-2xl font-black leading-none tabular-nums text-ink">{fmtShare(l.count)}&nbsp;%</p>
              <Link href={legendHref(l.name)} className="relative z-20 mt-1 block truncate text-sm font-semibold text-ink hover:text-arcane">{displayLegendName(l.name).split(",")[0]}</Link>
              <p className="text-xs text-ink-muted">
                {l.count.toLocaleString("fr-FR")} {t("listes")}
                {l.top8 > 0 && <span className="text-gold"> · {l.top8} {t("en Top 8")}</span>}
              </p>
            </div>
          </li>
        ))}
      </ul>
      {legendStats.length > 8 && (
        <p className="mt-3 text-xs text-ink-muted">+ {legendStats.length - 8} {t("autres Légendes, à retrouver dans le filtre de la liste.")}</p>
      )}
    </section>
  ) : null;

  // JSON-LD d'entité (M14) : tournoi = Event citable.
  const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://riftboundfrance.fr";
  const eventJsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name,
    url: urlLangue(SITE, `/tournois/${slug}`, langue),
    ...(date ? { startDate: date } : {}),
    ...(location ? { location: { "@type": "Place", name: location } } : {}),
    ...(playerCount ? { maximumAttendeeCapacity: playerCount } : {}),
    description: `Tournoi compétitif Riftbound : résultats, Top 8 et decklists${location ? ` (${location})` : ""}.`,
    inLanguage: langueSchema(langue),
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-8 pt-8 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(eventJsonLd) }} />
      {/* Back nav + fil d'Ariane */}
      <Breadcrumbs
        items={[
          { name: "Tournois", href: "/tournois" },
          { name, href: `/tournois/${slug}` },
        ]}
      />

      {/* Ouverture de la maquette Nuit : la ville en très grand, l'illustration de la
          Légende du vainqueur en bichromie aqua, les chiffres dessous. Le nom complet du
          tournoi reste dans le h1, caché à l'écran. */}
      <header className="relative isolate -mx-4 mt-4 overflow-clip border-b border-hairline px-4 pb-8 pt-16 sm:-mx-6 sm:px-6 sm:pt-24">
        {winner?.bannerUrl && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={winner.bannerUrl} alt="" style={{ objectPosition: cadrageBanniere(winner.legendName) }} className="absolute inset-y-0 right-0 -z-20 h-full w-full object-cover grayscale contrast-125 lg:w-2/3" />
            <div className="absolute inset-y-0 right-0 -z-10 w-full bg-arcane/55 mix-blend-multiply lg:w-2/3" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-canvas via-canvas/80 to-transparent lg:via-canvas/30" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-canvas via-transparent to-transparent" />
          </>
        )}
        <p className="flex flex-wrap items-center gap-2 text-sm text-ink-secondary">
          {cc && <CountryBadge code={cc} className="h-3.5 w-5" />}
          {[ville ? name.replace(ville, "").replace(/\s+/g, " ").trim() : null, date ? formatDate(date) : null].filter(Boolean).join(", ")}
          {info?.set && <span className="bg-surface-raised px-2 py-0.5 text-xs font-semibold text-ink-secondary">{info.set}</span>}
        </p>
        <h1 className="mt-2 text-[clamp(52px,9vw,128px)] font-black leading-[0.9] tracking-[-0.03em] text-arcane">
          {ville ?? name}
          {ville && <span className="sr-only"> : {name}</span>}
        </h1>
        <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-3">
          {([
            playerCount ? [playerCount.toLocaleString("fr-FR"), t("Joueurs")] : null,
            [totalDecks.toLocaleString("fr-FR"), t("Listes publiées")],
            [String(legendStats.length), t("Légendes jouées")],
            location && location !== ville ? [location, t("Lieu")] : null,
          ].filter(Boolean) as [string, string][]).map(([valeur, libelle]) => (
            <div key={libelle} className="flex flex-col-reverse">
              <dd className="text-2xl font-black tabular-nums text-ink">{valeur}</dd>
              <dt className="text-xs text-ink-secondary">{libelle}</dt>
            </div>
          ))}
        </dl>
        {matchedArticles.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {matchedArticles.map((a) => (
              <Link
                key={a.slug}
                href={`/articles/${a.slug}`}
                className="inline-flex items-center gap-1.5 bg-arcane px-4 py-2 text-sm font-bold text-canvas transition-colors duration-150 hover:bg-arcane-light"
              >
                <BookOpen size={12} />
                {a.title}
              </Link>
            ))}
          </div>
        )}
      </header>

      {/* Deck grid */}
      <TournamentDeckGrid
        decks={sorted}
        legends={legendNames}
        legendCounts={legendCountsObj}
        tournamentSlug={slug}
        currentLegend={legendFilter ?? null}
        filteredCount={decks.length}
        totalCount={totalDecks}
        metaTournoi={metaTournoi}
      />

      {(voisins.precedent || voisins.suivant) && (
        <nav aria-label={t("Tournois voisins")} className="mt-12 grid gap-3 border-t border-hairline pt-6 sm:grid-cols-2">
          {voisins.precedent ? (
            <Link href={`/tournois/${voisins.precedent.slug}`} className="bg-surface p-4 transition-colors duration-150 hover:outline hover:outline-1 hover:outline-arcane">
              <span className="flex items-center gap-1 text-xs text-ink-muted"><ArrowLeft size={13} />{t("Tournoi précédent")}</span>
              <span className="mt-1 block font-semibold text-ink">{voisins.precedent.name}</span>
            </Link>
          ) : <span />}
          {voisins.suivant && (
            <Link href={`/tournois/${voisins.suivant.slug}`} className="bg-surface p-4 text-right transition-colors duration-150 hover:outline hover:outline-1 hover:outline-arcane">
              <span className="flex items-center justify-end gap-1 text-xs text-ink-muted">{t("Tournoi suivant")}<ArrowRight size={13} /></span>
              <span className="mt-1 block font-semibold text-ink">{voisins.suivant.name}</span>
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
