import { EntetePage } from "@/components/entete-page";
import { unstable_cache } from "next/cache";
// force-dynamic: the page queries the DB, but with `revalidate` it was
// statically generated at Docker build (no DB) and frozen empty in prod.
export const dynamic = "force-dynamic";

import { prisma, safeQuery } from "@/lib/prisma";
import { rangPlacement } from "@/lib/card-play";
import { formatDate, slugify } from "@/lib/utils";
import { DERNIER_BAN } from "@/lib/apres-ban";
import { getTournamentCountryCode, getTournamentInfo, getTournamentTier, isTournamentHidden } from "@/lib/tournament-flags";
import { getLegendIconUrl } from "@/lib/banners";
import { TournamentList } from "@/components/tournament-list";
import type { Metadata } from "next";
import { metaTraduite, tr, langueCourante } from "@/lib/i18n-server";
import { etiquetteLocale } from "@/lib/i18n";
import { articleDuTournoi } from "@/lib/tournament-articles";
import { SET_EN_COURS } from "@/lib/tournament-order";

const metadata: Metadata = {
  title: { absolute: "Tournois Riftbound France - Résultats et calendrier 2026" },
  description:
    "Calendrier des tournois Riftbound en France et dans le monde. Résultats, top 8, decklists gagnantes et Rift Tour.",
  alternates: { canonical: "/tournois" },
  openGraph: {
    type: "website",
    siteName: "Riftbound France",
    locale: "fr_FR",
    title: "Tournois Riftbound France - Résultats et calendrier 2026",
    description:
      "Résultats, top 8, decklists gagnantes et calendrier des tournois Riftbound (France et monde).",
    images: ["/img/og-default.png"],
  },
};

const getTournamentData = unstable_cache(async () => {
  const [articles, decks] = await Promise.all([
    prisma.article.findMany({
      where: { published: true, tournamentName: { not: null } },
      select: {
        slug: true,
        title: true,
        tournamentName: true,
        tournamentDate: true,
        tournamentLocation: true,
        tournamentPlayerCount: true,
      },
      orderBy: { tournamentDate: "desc" },
    }),
    prisma.deck.findMany({
      where: { published: true, tournamentContext: { not: null }, placement: { not: null } },
      select: {
        id: true,
        slug: true,
        legendName: true,
        playerName: true,
        placement: true,
        tournamentContext: true,
        tournamentTier: true,
        record: true,
      },
    }),
  ]);

  const decksByContext = new Map<string, typeof decks>();
  for (const d of decks) {
    const ctx = d.tournamentContext!;
    if (!decksByContext.has(ctx)) decksByContext.set(ctx, []);
    decksByContext.get(ctx)!.push(d);
  }
  // Les decks "best-of" partagent le tournamentContext du tournoi scrapé → ils
  // dupliquent souvent les vrais résultats. On garde les vrais decks scrapés et
  // on N'AJOUTE les best-of QUE pour les placements absents des vrais decks
  // (ex. Lille : le top 5 n'existe que via les best-of → sans ça le podium manque).
  // Si aucun vrai deck (ex. Vancouver = best-of seuls), on garde tout.
  for (const [ctx, list] of decksByContext) {
    const real = list.filter((d) => !d.slug.startsWith("best-of-"));
    if (real.length === 0) continue;
    const realPlacements = new Set(real.map((d) => rangPlacement(d.placement)));
    const fillers = list.filter(
      (d) => d.slug.startsWith("best-of-") && !realPlacements.has(rangPlacement(d.placement)),
    );
    decksByContext.set(ctx, [...real, ...fillers]);
  }

  const tournamentMap = new Map<string, {
    name: string;
    slug: string;
    tier: "S" | "A";
    set: string | null;
    date: string | null;
    location: string | null;
    playerCount: number | null;
    countryCode: string | null;
    deckCount: number;
    articles: { slug: string; title: string; isTop8: boolean; isBestOf: boolean }[];
    topDecks: {
      placement: string | null;
      placementNum: number;
      playerName: string | null;
      legendName: string;
      legendIcon: string | null;
      slug: string;
      record: string | null;
    }[];
  }>();

  for (const [ctx, ctxDecks] of decksByContext) {
    if (isTournamentHidden(ctx)) continue;
    const info = getTournamentInfo(ctx);
    const cc = getTournamentCountryCode(ctx);
    const cityLower = info?.city.toLowerCase() ?? ctx.toLowerCase();

    const matchedArticles = articles.filter((article) =>
      articleDuTournoi(article, cityLower, info?.date ? new Date(info.date) : null),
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

    const sorted = ctxDecks
      .map((d) => ({
        placement: d.placement,
        placementNum: Math.min(rangPlacement(d.placement), 9999),
        playerName: d.playerName,
        legendName: d.legendName,
        legendIcon: getLegendIconUrl(d.legendName),
        slug: d.slug,
        record: d.record,
      }))
      .sort((a, b) => a.placementNum - b.placementNum)
      .slice(0, 8);

    const displayName = info?.name ?? ctx;

    tournamentMap.set(ctx, {
      name: displayName,
      slug: slugify(ctx),
      tier: getTournamentTier(ctx),
      set: info?.set ?? null,
      date,
      location,
      playerCount,
      countryCode: cc,
      deckCount: ctxDecks.length,
      articles: matchedArticles.map((a) => ({
        slug: a.slug,
        title: a.title,
        isTop8: a.title.toLowerCase().includes("top 8"),
        isBestOf: a.title.toLowerCase().includes("best of"),
      })),
      topDecks: sorted,
    });
  }

  return [...tournamentMap.values()].sort((a, b) => {
    if (a.tier !== b.tier) return a.tier === "S" ? -1 : 1; // S avant A
    if (a.date && b.date) return new Date(b.date).getTime() - new Date(a.date).getTime();
    if (a.date) return -1;
    return 1;
  });
}, ["index-tournois"], { revalidate: 60 });

export type TournamentData = Awaited<ReturnType<typeof getTournamentData>>[number];

export default async function TournoisPage({ searchParams }: { searchParams: Promise<{ set?: string }> }) {
  const t = await tr();
  const locale = etiquetteLocale(await langueCourante());
  const allTournaments = await safeQuery(() => getTournamentData(), []);
  const tournaments = allTournaments.filter((t) => t.deckCount > 5);
  // La page s'ouvre sur le set en cours. Elle rendait les 160 tournois d'un coup :
  // 43 écrans sur téléphone, 10 416 nœuds, 1 567 images. « all » rend tout.
  const { set } = await searchParams;
  const setChoisi = set === "all" ? "all" : set || SET_EN_COURS;
  const affiches = setChoisi === "all" ? tournaments : tournaments.filter((tournoi) => tournoi.set === setChoisi);

  const totalDecks = tournaments.reduce((sum, t) => sum + t.deckCount, 0);
  const totalPlayers = tournaments.reduce((sum, t) => sum + (t.playerCount ?? 0), 0);
  const countries = new Set(tournaments.map((t) => t.countryCode).filter(Boolean));

  return (
    <div className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
      <EntetePage
        fil={[{ name: "Tournois", href: "/tournois" }]}
        titre={<>
          {/* Un seul texte dans le titre : avec deux libellés (un par largeur), le h1
              contenait « Tournois RiftboundTournois Riftbound - Résultats et calendrier ». */}
          {t("Tournois Riftbound")}
          <span className="sr-only">{t(" - Résultats et calendrier")}</span>
        </>}
        chapo={t("Résultats, decklists et analyses de tous les tournois compétitifs Riftbound.")}
      />

      <dl className="mb-10 mt-7 grid grid-cols-2 gap-px border border-hairline bg-hairline lg:grid-cols-4">
        {[
          [tournaments.length, t("Tournois")],
          [totalDecks.toLocaleString(locale), t("Decklists")],
          [totalPlayers.toLocaleString(locale), t("Joueurs")],
          [countries.size, t("Pays")],
        ].map(([valeur, libelle]) => (
          <div key={libelle} className="bg-canvas px-5 py-4">
            <dd className="text-[32px] font-black leading-none tabular-nums">{valeur}</dd>
            <dt className="mt-1 text-[13.5px] text-ink-muted">{libelle}</dt>
          </div>
        ))}
      </dl>

      {tournaments.length === 0 ? (
        <p className="mt-12 text-center text-ink-muted">{t("Aucun tournoi pour le moment.")}</p>
      ) : (
        <TournamentList
          tournaments={affiches}
          setChoisi={setChoisi}
          ban={DERNIER_BAN}
          jourDuBan={formatDate(DERNIER_BAN, locale)}
          comptesParSet={Object.fromEntries([...new Set(tournaments.map((tournoi) => tournoi.set ?? ""))].map((s) => [s, tournaments.filter((tournoi) => (tournoi.set ?? "") === s).length]))}
        />
      )}
    </div>
  );
}

export const generateMetadata = () => metaTraduite(metadata);
