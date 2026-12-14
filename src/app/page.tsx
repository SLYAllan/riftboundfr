export const revalidate = 60;

import type { Metadata } from "next";
import Link from "@/components/lien";
import { BoutonLien } from "@/components/bouton";
import Image from "next/image";

const metadata: Metadata = {
  alternates: { canonical: "/" },
};
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { Newspaper, Search } from "lucide-react";
import { cadrageCarteUne, getLegendIconUrl } from "@/lib/banners";
import { legendFicheSlug, legendsWithDecks } from "@/lib/legend-fiche";
import { cn, displayLegendName, formatDate, resized, slugify } from "@/lib/utils";
import { getTournamentInfo } from "@/lib/tournament-flags";
import { CountryBadge } from "@/components/country-badge";
import { HomeTierList } from "@/components/home-tier-list";
import { CardRef } from "@/components/card-ref";
import { etiquetteLocale, traduire } from "@/lib/i18n";
import { langueCourante, metaTraduite } from "@/lib/i18n-server";
import { SET_EN_COURS } from "@/lib/tournament-order";
import { tournoiLePlusRecent, vainqueur } from "@/lib/card-play";
import { partsDuSet, partsDuSetEntier } from "@/lib/parts-classement";
import { afficherPlacement } from "@/lib/deck-listing-params";
import { DOMAIN_ICONS, DOMAIN_LABELS_FR } from "@/lib/domains";
import { cartesALaUne } from "@/lib/accueil";

const getHomeData = unstable_cache(
  async () => {
    const [tierLists, legends, latestArticles, cardCount, derniersTournoisRaw] = await Promise.all([
      prisma.tierList.findMany({
        // La tier list gelée au dernier ban reste sur /tier-list ; l'accueil, qui
        // n'a pas la place de dire pourquoi, montrerait deux onglets Radiance.
        where: { published: true, NOT: { setContext: { endsWith: " avant le ban" } } },
        include: { entries: { orderBy: { position: "asc" } } },
        orderBy: { createdAt: "asc" },
      }),
      legendsWithDecks(),
      prisma.article.findMany({
        where: { published: true },
        orderBy: { publishedAt: "desc" },
        take: 3,
        select: { slug: true, title: true, coverImage: true, category: true, publishedAt: true },
      }),
      prisma.card.count(),
      // Derniers tournois AJOUTÉS, pas les plus récents par date de jeu : on trie
      // par date de seed (createdAt), pour que la liste signale ce qui vient
      // d'arriver sur le site, même sans article de récap (les City Challenges
      // n'en ont pas). Se met à jour tout seul à chaque seed.
      prisma.deck.groupBy({
        by: ["tournamentContext"],
        where: { published: true, tournamentContext: { not: null } },
        _max: { createdAt: true },
        orderBy: { _max: { createdAt: "desc" } },
        take: 6,
      }),
    ]);

    // « Nouveau » se décide ICI, au chargement des données, et pas dans le rendu :
    // `Date.now()` pendant le rendu est une lecture impure, refusée par le lint.
    const maintenant = Date.now();
    // Le vainqueur de chaque tournoi affiché, quand sa liste est publiée : la ligne
    // ne disait que le nom et la date, et il fallait ouvrir le tournoi pour savoir
    // qui avait gagné, et avec quoi.
    const contextes = derniersTournoisRaw.map((g) => g.tournamentContext!);
    const listesClassees = contextes.length
      ? await prisma.deck.findMany({
          where: { published: true, tournamentContext: { in: contextes }, placement: { not: null } },
          select: { slug: true, legendName: true, playerName: true, placement: true, tournamentContext: true },
        })
      : [];
    const derniersTournois = derniersTournoisRaw.map((groupe) => {
      const context = groupe.tournamentContext!;
      const info = getTournamentInfo(context);
      const ajouteLe = groupe._max.createdAt;
      const gagnant = vainqueur(listesClassees.filter((d) => d.tournamentContext === context));
      return {
        slug: slugify(context),
        nom: info?.name ?? context,
        countryCode: info?.countryCode ?? null,
        date: info?.date ?? null,
        joueurs: info?.playerCount ?? null,
        vainqueur: gagnant
          ? { slug: gagnant.slug, legendName: gagnant.legendName, playerName: gagnant.playerName, icone: getLegendIconUrl(gagnant.legendName) }
          : null,
        // Ajouté au site il y a moins de 7 jours (date de seed), pas la date du
        // tournoi : c'est ce qui vient d'arriver qu'on signale.
        recent: ajouteLe ? maintenant - ajouteLe.getTime() < 7 * 24 * 3600 * 1000 : false,
      };
    });

    const legendIds = [...new Set(tierLists.flatMap((tl) => tl.entries.map((e) => e.legendId)))];
    const legendCards = legendIds.length ? await prisma.card.findMany({ where: { riftboundId: { in: legendIds } } }) : [];
    const legendEntries: [string, { imageUrl: string | null; domains: string[] }][] = legendCards.map((c) => [
      c.riftboundId,
      { imageUrl: getLegendIconUrl(c.name) ?? c.imageUrl, domains: c.domains },
    ]);

    // Six Légendes les plus jouées du FORMAT EN COURS, comptées sur les joueurs
    // classés (`meta-parts.json`, la même source que /meta). Elles renvoient vers les
    // pages de Légende, qui visent « deck <légende> ». `legendsWithDecks()` classe
    // toutes ères confondues : l'accueil annonçait un méta mort. Une Légende sans
    // page (aucun deck publié) est écartée, sinon le lien mènerait nulle part.
    const parSlug = new Map(legends.map((l) => [l.slug, l]));
    const parts = partsDuSet(SET_EN_COURS);
    const tierListDuSet = tierLists.find((tl) => tl.setContext === SET_EN_COURS) ?? null;
    const tierParSlug = new Map((tierListDuSet?.entries ?? []).map((e) => [legendFicheSlug(e.legendName), e.tier]));
    const topLegends = parts.lignes
      .flatMap((p) => {
        const l = parSlug.get(p.slug);
        return l ? [{ ...l, joueurs: p.joueurs, part: p.part, tier: tierParSlug.get(p.slug) ?? null }] : [];
      })
      .slice(0, 6);

    // Les Légendes de la tier list qui ont une page : la vignette n'y mène que si la
    // page existe, sinon le lien tomberait sur une 404.
    const pagesLegendes: [string, string][] = tierLists.flatMap((tl) =>
      tl.entries.flatMap((e): [string, string][] => {
        const slug = legendFicheSlug(e.legendName);
        return parSlug.has(slug) ? [[e.legendId, slug]] : [];
      }),
    );

    // À la une : la liste du dernier vainqueur connu, son illustration de Légende,
    // ses domaines et ses cartes clés. Ni prix ni bouton d'achat ici : l'achat vit
    // sur la page du deck. « Dernier » se lit sur la date du tournoi.
    const tournoiGagne = tournoiLePlusRecent(derniersTournois.filter((t) => t.vainqueur));
    const deckUne = tournoiGagne?.vainqueur
      ? await prisma.deck.findUnique({
          where: { slug: tournoiGagne.vainqueur.slug },
          select: { cards: { select: { section: true, quantity: true, card: { select: { name: true, imageUrl: true, energy: true, domains: true, type: true } } } } },
        })
      : null;
    // La section « legend » porte souvent aussi le champion : la Légende se lit sur son type.
    const carteLegende =
      (deckUne?.cards.find((c) => c.section === "legend" && c.card.type === "Legend") ?? deckUne?.cards.find((c) => c.section === "legend"))?.card ?? null;
    const une = tournoiGagne?.vainqueur
      ? {
          slug: tournoiGagne.vainqueur.slug,
          legendName: tournoiGagne.vainqueur.legendName,
          playerName: tournoiGagne.vainqueur.playerName,
          art: carteLegende?.imageUrl ?? null,
          cadrage: cadrageCarteUne(tournoiGagne.vainqueur.legendName, carteLegende?.imageUrl ?? ""),
          domaines: carteLegende?.domains ?? [],
          cartes: cartesALaUne(deckUne?.cards ?? [], 6, displayLegendName(tournoiGagne.vainqueur.legendName).split(",")[0]).map((c) => ({ nom: c.card.name, image: c.card.imageUrl! })),
          tournoi: tournoiGagne.nom,
          date: tournoiGagne.date,
          joueurs: tournoiGagne.joueurs,
        }
      : null;

    return {
      tierLists, topLegends, legendEntries, latestArticles, derniersTournois, cardCount, pagesLegendes, une,
      // Les chiffres disent tout ce que le site a compté sur le set ; le classement
      // des Légendes, lui, part du dernier ban (`partsDuSet`).
      chiffres: { joueurs: partsDuSetEntier(SET_EN_COURS).total, tournois: partsDuSetEntier(SET_EN_COURS).tournois, tierListLe: tierListDuSet?.updatedAt ?? null },
    };
  },
  ["home-data"],
  { revalidate: 60, tags: ["home"] },
);

const guides = [
  { href: "/guides/debuter", title: "Guide du débutant", description: "Règles, phases de tour, ressources et conditions de victoire." },
  { href: "/guides/deckbuilding", title: "Guide de deckbuilding", description: "Courbe d'énergie, ratios et synergies de domaines." },
  { href: "/guides/ban-list", title: "Liste des bans", description: "Les cartes interdites en tournoi, et depuis quand." },
  { href: "/guides/domaines", title: "Les 6 Domaines", description: "Furie, Calme, Esprit, Corps, Chaos, Ordre : forces et légendes." },
  { href: "/guides/glossaire", title: "Glossaire", description: "Tous les mots-clés et termes du jeu en français." },
  { href: "/guides/jouer-en-ligne", title: "Jouer en ligne", description: "TCG Arena et RiftAtlas : comment jouer depuis chez vous." },
];

const LARGE = { fontFamily: "var(--font-grift), sans-serif" } as const;
const H2 = "text-[clamp(30px,3.6vw,46px)] font-extrabold leading-none tracking-tight";
const LIEN = "min-h-11 sm:min-h-6 inline-flex items-center whitespace-nowrap font-semibold text-arcane underline underline-offset-4 hover:text-ink";

export default async function HomePage() {
  let donnees: Awaited<ReturnType<typeof getHomeData>> | null = null;
  try {
    donnees = await getHomeData();
  } catch {
    donnees = null;
  }
  const chargementEchoue = donnees === null;
  const tierLists = donnees?.tierLists ?? [];
  const topLegends = donnees?.topLegends ?? [];
  const latestArticles = donnees?.latestArticles ?? [];
  const derniersTournois = donnees?.derniersTournois ?? [];
  const legendMap = new Map(donnees?.legendEntries ?? []);
  const une = donnees?.une ?? null;
  const chiffres = donnees?.chiffres ?? null;
  const cardCount = donnees?.cardCount ?? 0;

  const langue = await langueCourante();
  const t = (texte: string) => traduire(texte, langue);
  const locale = etiquetteLocale(langue);
  const nomCourt = (nom: string) => displayLegendName(nom).split(",")[0];

  return (
    <div className="pb-4">
      {/* Bichromie des grandes illustrations : les ombres prennent le fond du site,
          les lumières l'aqua. Seules les Légendes et les cartes gardent leurs couleurs. */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <filter id="bichromie" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values=".3 .59 .11 0 0  .3 .59 .11 0 0  .3 .59 .11 0 0  0 0 0 1 0" />
          <feComponentTransfer>
            <feFuncR type="table" tableValues="0.071 0.13 0.52 0.93" />
            <feFuncG type="table" tableValues="0.106 0.25 0.81 0.98" />
            <feFuncB type="table" tableValues="0.118 0.27 0.82 0.98" />
          </feComponentTransfer>
        </filter>
      </svg>

      {une && (
        <section className="relative flex min-h-[440px] items-end overflow-hidden border-b border-hairline lg:min-h-[500px]">
          {une.art && (
            // L'image déborde de son cadre : le filet doré et les icônes de domaine
            // de la carte tombent hors champ.
            // Sur téléphone, l'illustration reste en haut : pleine hauteur, le texte de la carte passait sous le nom.
            <div className="absolute inset-x-0 top-0 h-[400px] overflow-hidden sm:inset-y-0 sm:left-auto sm:h-auto sm:w-[62%]" aria-hidden="true">
              <div className="absolute -inset-x-[24%] -top-[18%] bottom-0 sm:-inset-x-[14%]">
                <Image src={resized(une.art, 372)} alt="" fill priority sizes="(max-width: 640px) 120vw, 75vw" className="object-cover object-[50%_var(--y-mobile)] sm:object-[50%_var(--y-bureau)] motion-safe:animate-in motion-safe:fade-in motion-safe:duration-1000" style={{ filter: "url(#bichromie)", "--y-mobile": `${une.cadrage.mobile}%`, "--y-bureau": `${une.cadrage.bureau}%` } as React.CSSProperties} />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-canvas via-canvas/40 to-transparent sm:bg-gradient-to-r sm:from-canvas sm:via-canvas/50 sm:to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-canvas to-transparent to-45%" />
            </div>
          )}
          <div className="relative w-full px-4 pb-10 pt-[260px] sm:px-6 sm:pt-24 lg:px-8">
            <p className="max-w-[44ch] text-base text-ink-secondary sm:text-lg">
              <strong className="font-semibold text-corail">{une.playerName ?? t("Vainqueur")}</strong>
              {t(" remporte le {tournoi} le {date}, sur {n} joueurs.")
                .replace("{tournoi}", une.tournoi)
                .replace("{date}", une.date ? formatDate(une.date, locale) : "")
                .replace("{n}", une.joueurs ? une.joueurs.toLocaleString(locale) : "?")}
            </p>
            <p className="-ml-[0.04em] mt-3 text-[clamp(72px,12vw,176px)] font-black leading-[0.82] tracking-[-0.03em] text-arcane motion-safe:animate-in motion-safe:slide-in-from-bottom-6 motion-safe:fade-in motion-safe:duration-700" style={LARGE}>
              {nomCourt(une.legendName)}
            </p>
            <div className="mt-7 flex flex-wrap items-end gap-x-10 gap-y-6">
              <dl className="flex flex-wrap gap-x-9 gap-y-4">
                <div>
                  <dt className="text-xs text-ink-muted">{t("Place")}</dt>
                  <dd className="text-2xl font-bold leading-tight sm:text-[28px]" style={LARGE}>{afficherPlacement("1st", langue)}</dd>
                </div>
                {une.domaines.length > 0 && (
                  <div>
                    <dt className="text-xs text-ink-muted">{t("Domaines")}</dt>
                    <dd className="mt-1 flex gap-2">
                      {une.domaines.map((d) => DOMAIN_ICONS[d] && (
                        <Image key={d} src={DOMAIN_ICONS[d]} alt={t(DOMAIN_LABELS_FR[d] ?? d)} title={t(DOMAIN_LABELS_FR[d] ?? d)} width={32} height={32} className="h-8 w-8" />
                      ))}
                    </dd>
                  </div>
                )}
                <div>
                  <dt className="text-xs text-ink-muted">{t("Vainqueur")}</dt>
                  <dd className="text-2xl font-bold leading-tight text-corail sm:text-[28px]" style={LARGE}>{une.playerName ?? "?"}</dd>
                </div>
              </dl>
              <BoutonLien href={`/decks/${une.slug}`}>{t("Voir la liste")}</BoutonLien>
              {une.cartes.length > 0 && (
                <ul className="flex lg:ml-auto" aria-label={t("Cartes clés de la liste")}>
                  {une.cartes.map((c, i) => (
                    // Sans saut au survol : la carte montée sortait de sous le curseur, la voisine
                    // reprenait le survol, et les deux se chevauchaient en tremblant.
                    <li key={c.nom} className={cn("relative transition-[filter] duration-200 hover:z-10 hover:brightness-110", i > 0 && "-ml-7 sm:-ml-8")}>
                      {/* Au survol, la carte s'affiche en grand avec son texte : le même aperçu que partout sur le site. */}
                      <CardRef name={c.nom} className="block rounded-[5px] focus-visible:outline-2 focus-visible:outline-arcane">
                        <Image src={resized(c.image, 100)} alt={c.nom} width={100} height={140} className="h-auto w-[64px] rounded-[5px] shadow-[0_10px_24px_rgb(0_0_0/0.45)] sm:w-[92px]" />
                      </CardRef>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Le titre et la recherche sur un bandeau : la une garde toute la place pour le vainqueur. */}
      <section className="border-b border-hairline bg-surface">
        <div className="flex flex-col gap-4 px-4 py-6 sm:px-6 lg:flex-row lg:items-center lg:gap-10 lg:px-8">
          <div className="min-w-0 lg:max-w-[46ch]">
            <h1 className="text-lg font-bold leading-snug sm:text-xl" style={LARGE}>{t("Riftbound France, la référence du TCG en français")}</h1>
            {/* Deux liens à ancre forte vers /decks et /tier-list : sans eux, l'accueil
                captait « riftbound deck » sans jamais laisser /decks gagner. */}
            <p className="mt-1 text-sm text-ink-secondary">
              <Link href="/decks" className="text-arcane hover:underline">{t("Decks de tournoi")}</Link>
              {", "}
              <Link href="/tier-list" className="text-arcane hover:underline">{t("tier list du méta")}</Link>
              {t(" et base de cartes Riftbound, en français.")}
            </p>
          </div>
          {/* Une vraie recherche : elle mène aux résultats de /decks. */}
          <form action="/decks" method="get" role="search" className="flex h-14 w-full min-w-0 items-center gap-3 border border-hairline-field bg-canvas px-4 focus-within:border-arcane lg:w-auto lg:flex-1">
            <Search size={20} className="shrink-0 text-ink-muted" aria-hidden="true" />
            <input
              type="search"
              name="q"
              placeholder={t("Chercher un deck, une Légende, un joueur")}
              aria-label={t("Chercher un deck, une Légende, un joueur")}
              className="h-full min-w-0 flex-1 bg-transparent text-lg text-ink outline-none placeholder:text-ink-muted"
            />
          </form>
        </div>
        {/* Les trois entrées de l'ancien accueil et ses chiffres : la refonte du 5 décembre
            les avait retirés, et l'accueil ne menait plus du tout vers /cartes. */}
        <div className="flex flex-col gap-4 border-t border-hairline px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <BoutonLien href="/decks" className="col-span-2 sm:col-span-1">{t("Trouver un deck")}</BoutonLien>
            <BoutonLien href="/cartes" variante="contour">{t("Voir les cartes")}</BoutonLien>
            <BoutonLien href="/guides/debuter" variante="neutre">{t("Débuter")}</BoutonLien>
          </div>
          {chiffres && chiffres.joueurs > 0 && (
            <dl className="flex flex-wrap gap-x-8 gap-y-2 text-sm text-ink-muted">
              {[
                [chiffres.joueurs.toLocaleString(locale), `${t("joueurs classés en")} ${SET_EN_COURS}`],
                [String(chiffres.tournois), t("tournois comptés")],
                ...(chiffres.tierListLe ? [[formatDate(chiffres.tierListLe, locale), t("tier list à jour")]] : []),
              ].map(([valeur, libelle]) => (
                <div key={libelle} className="flex items-baseline gap-1.5">
                  <dd className="font-bold text-ink">{valeur}</dd>
                  <dt>{libelle}</dt>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      {chargementEchoue && (
        <p role="alert" className="mx-4 mt-6 border border-hairline bg-surface px-4 py-3 text-center text-sm text-ink-secondary sm:mx-6 lg:mx-8">
          {t("Les données n’ont pas pu se charger.")}
        </p>
      )}

      <div className="px-4 sm:px-6 lg:px-8">
        {!chargementEchoue && (
          <section className="mt-20">
            <HomeTierList tierLists={tierLists} legendMap={legendMap} pages={Object.fromEntries(donnees?.pagesLegendes ?? [])} />
          </section>
        )}

        <section className="mt-24 grid gap-16 lg:grid-cols-[5fr_7fr]">
          <div>
            <div className="mb-7">
              <h2 className={H2} style={LARGE}>{t("Légendes les plus jouées")}</h2>
              <p className="mt-2.5 text-ink-secondary">{t("Part des joueurs classés depuis le dernier ban.")}</p>
            </div>
            <ol className="border-t border-hairline">
              {topLegends.map((legend, i) => {
                const icone = getLegendIconUrl(legend.legendName);
                return (
                  <li key={legend.slug}>
                    <Link href={`/legendes/${legend.slug}`} className="group grid grid-cols-[24px_48px_1fr_auto] items-center gap-3.5 border-b border-hairline py-3.5">
                      <span className="tabular-nums text-ink-muted">{i + 1}</span>
                      {icone ? <Image src={icone} alt="" width={48} height={48} className="h-12 w-12 object-cover" /> : <span className="h-12 w-12 bg-surface-raised" />}
                      <span className="min-w-0">
                        <span className="block truncate font-semibold group-hover:text-arcane">{displayLegendName(legend.legendName)}</span>
                        <span className="block text-sm text-ink-muted">
                          {legend.tier ? `Tier ${legend.tier}, ` : ""}{legend.joueurs.toLocaleString(locale)} {t("joueurs")}
                        </span>
                      </span>
                      <span className="text-[30px] font-extrabold leading-none tabular-nums sm:text-[34px]" style={LARGE}>
                        {(legend.part * 100).toLocaleString(locale, { maximumFractionDigits: 1 })}
                        <span className="ml-0.5 text-lg text-ink-muted">%</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
              {!chargementEchoue && topLegends.length === 0 && <li className="py-6 text-sm text-ink-muted">{t("Aucun deck pour le moment.")}</li>}
            </ol>
          </div>

          <div>
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className={H2} style={LARGE}>{t("Derniers tournois")}</h2>
                <p className="mt-2.5 text-ink-secondary">{t("Le vainqueur de chaque tournoi ajouté au site.")}</p>
              </div>
              <Link href="/tournois" className={LIEN}>{t("Tous les tournois")}</Link>
            </div>
            {!chargementEchoue && derniersTournois.length === 0 ? (
              <p className="border-t border-hairline py-6 text-sm text-ink-muted">{t("Aucun tournoi pour le moment.")}</p>
            ) : (
              <ul className="border-t border-hairline">
                {derniersTournois.map((tournoi) => (
                  <li key={tournoi.slug}>
                    <Link href={`/tournois/${tournoi.slug}`} className="group grid grid-cols-[1fr_auto] items-center gap-4 border-b border-hairline py-3.5 transition-colors hover:bg-gradient-to-r hover:from-arcane/5 hover:to-transparent">
                      <span className="min-w-0">
                        <span className="flex items-center gap-2.5">
                          {tournoi.countryCode && <CountryBadge code={tournoi.countryCode} />}
                          <span className="truncate font-semibold group-hover:text-arcane">{tournoi.nom}</span>
                          {tournoi.recent && <span className="shrink-0 bg-corail px-1.5 text-[11px] font-bold text-canvas">{t("Nouveau")}</span>}
                        </span>
                        <span className="mt-0.5 block text-sm text-ink-muted">
                          {[tournoi.date ? formatDate(tournoi.date, locale) : null, tournoi.joueurs ? `${tournoi.joueurs.toLocaleString(locale)} ${t("joueurs")}` : null].filter(Boolean).join(", ")}
                        </span>
                      </span>
                      {tournoi.vainqueur && (
                        <span className="flex items-center gap-2.5">
                          <span className="hidden text-right sm:block">
                            <span className="block max-w-40 truncate text-sm font-semibold text-corail">{tournoi.vainqueur.playerName ?? t("Vainqueur")}</span>
                            <span className="block text-xs text-ink-muted">{nomCourt(tournoi.vainqueur.legendName)}</span>
                          </span>
                          {tournoi.vainqueur.icone && (
                            <Image src={tournoi.vainqueur.icone} alt={`${t("Vainqueur")} : ${displayLegendName(tournoi.vainqueur.legendName)}`} width={36} height={36} className="h-9 w-9 object-cover" />
                          )}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="mt-24">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <h2 className={H2} style={LARGE}>{t("Derniers articles")}</h2>
            <Link href="/articles" className={LIEN}>{t("Tous les articles")}</Link>
          </div>
          {!chargementEchoue && latestArticles.length === 0 ? (
            <p className="text-sm text-ink-muted">{t("Aucun article pour le moment.")}</p>
          ) : (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {latestArticles.map((a) => (
                <Link key={a.slug} href={`/articles/${a.slug}`} className="group min-w-0">
                  <div className="relative aspect-[16/10] overflow-hidden bg-surface">
                    {a.coverImage ? (
                      <Image src={a.coverImage} alt="" fill sizes="(max-width: 640px) 100vw, 420px" className="object-cover transition-[filter] duration-200 group-hover:brightness-110" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-ink-muted"><Newspaper size={20} /></div>
                    )}
                  </div>
                  {a.publishedAt && <time className="mt-3.5 block text-sm text-ink-muted">{formatDate(a.publishedAt, locale)}</time>}
                  <h3 className="mt-1.5 text-[19px] font-bold leading-snug group-hover:text-arcane" style={LARGE}>{t(a.title)}</h3>
                </Link>
              ))}
            </div>
          )}
          <div className="mt-16 grid border-t border-hairline sm:grid-cols-2 sm:gap-x-7 lg:grid-cols-3">
            {guides.map((guide) => (
              <Link key={guide.href} href={guide.href} className="group border-b border-hairline py-4">
                <span className="block font-semibold group-hover:text-arcane">{t(guide.title)}</span>
                <span className="block text-sm text-ink-muted">{t(guide.description)}</span>
              </Link>
            ))}
          </div>
          <Link href="/guides" className={cn(LIEN, "mt-5")}>{t("Tous les guides")}</Link>
        </section>
      </div>

      {/* La collection sur un aplat aqua, d'un bord à l'autre. */}
      <section className="mt-24 bg-arcane text-canvas">
        <div className="flex flex-col gap-6 px-4 py-12 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <h2 className={H2} style={LARGE}>{t("Ma collection")}</h2>
            <p className="mt-2.5 max-w-[56ch] text-[17px] text-canvas/80">
              {t("Suivez votre collection Riftbound en classeurs, repérez les cartes qui vous manquent et voyez quels decks méta vous pouvez déjà jouer.")}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-x-8 gap-y-4">
            {cardCount > 0 && (
              <p className="text-sm text-canvas/80">
                <b className="block text-[28px] font-extrabold leading-none text-canvas" style={LARGE}>{cardCount.toLocaleString(locale)}</b>
                {t("cartes à collectionner")}
              </p>
            )}
            <p className="text-sm text-canvas/80">
              <b className="block text-[17px] font-bold text-canvas">{t("Import CSV")}</b>
              Piltover Archive
            </p>
            <Link href="/collection" className="inline-flex h-[52px] items-center bg-canvas px-6 font-bold text-ink transition-colors hover:bg-surface-raised">
              {t("Gérer ma collection")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export const generateMetadata = () => metaTraduite(metadata);
