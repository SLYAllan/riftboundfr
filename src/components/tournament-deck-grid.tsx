"use client";

import { cadrageBanniere } from "@/lib/banners";
import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useLien } from "@/components/i18n-provider";
import Link from "@/components/lien";
import Image from "next/image";
import { cn, displayLegendName } from "@/lib/utils";
import { legendHref } from "@/lib/legend-fiche";
import { ChevronDown, Swords } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { PastilleInterdite } from "@/components/pastille-interdite";

/* ------------------------------------------------------------------ */

const MEDAL_TEXT: Record<number, string> = {
  1: "text-gold",
  2: "text-gray-300",
  3: "text-amber-600",
};

const MEDAL_BG: Record<number, string> = {
  1: "border-gold/40 shadow-[inset_0_1px_0_rgba(245,158,11,0.15)]",
  2: "border-gray-400/30 shadow-[inset_0_1px_0_rgba(156,163,175,0.12)]",
  3: "border-amber-600/30 shadow-[inset_0_1px_0_rgba(217,119,6,0.12)]",
};

const MEDAL_BADGE: Record<number, string> = {
  1: "bg-gold text-canvas",
  2: "bg-gray-300 text-gray-900",
  3: "bg-amber-600 text-canvas",
};

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface DeckEntry {
  slug: string;
  legendName: string;
  playerName: string | null;
  placement: string | null;
  placementNum: number;
  record: string | null;
  tournamentTier: string | null;
  legendIcon: string | null;
  bannerUrl: string | null;
  /** Cartes de la liste interdites aujourd'hui. */
  interdites: string[];
  /** La place dans la langue de la page (« 1er », « 9e »), calculée côté serveur. */
  placementAffiche: string | null;
}

interface Props {
  decks: DeckEntry[];
  legends: string[];
  legendCounts: Record<string, number>;
  tournamentSlug: string;
  currentLegend: string | null;
  filteredCount: number;
  totalCount: number;
  /** Bloc « Les Légendes du tournoi », posé entre le Top 8 et la liste (maquette Nuit). */
  metaTournoi?: React.ReactNode;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const INITIAL_VISIBLE = 60;
const LOAD_MORE_STEP = 60;

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

export function TournamentDeckGrid({
  decks,
  legends,
  legendCounts,
  tournamentSlug,
  currentLegend,
  filteredCount,
  totalCount,
  metaTournoi,
}: Props) {
  const t = useT();
  const router = useRouter();
  const lien = useLien();
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);

  /* ---- derived data ---- */
  const top8 = useMemo(() => decks.filter((d) => d.placementNum <= 8), [decks]);
  const rest = useMemo(() => decks.filter((d) => d.placementNum > 8), [decks]);

  /* Visible rest decks */
  const visibleRest = rest.slice(0, visibleCount);
  const hasMore = rest.length > visibleCount;

  /* ---- handlers ---- */
  function handleLegendChange(value: string) {
    setVisibleCount(INITIAL_VISIBLE);
    if (value) {
      router.push(lien(`/tournois/${tournamentSlug}?legend=${encodeURIComponent(value)}`));
    } else {
      router.push(lien(`/tournois/${tournamentSlug}`));
    }
  }

  function handleLoadMore() {
    setVisibleCount((prev) => prev + LOAD_MORE_STEP);
  }

  return (
    <div className="mt-14 space-y-6">
      {/* Top 8 section */}
      {top8.length > 0 && (
        <section>
          <h2 className="mb-5 text-[clamp(30px,3.6vw,46px)] font-black leading-none tracking-[-0.02em] text-ink">Top 8</h2>
          <div className="grid gap-2 grid-cols-2 lg:grid-cols-4">
            {top8.map((d) => (
              <TopDeckCard key={d.slug} deck={d} />
            ))}
          </div>
        </section>
      )}

      {metaTournoi}

      {/* Toutes les listes : le filtre par Légende au-dessus, une ligne par joueur (maquette Nuit). */}
      <section className="pt-8">
        <h2 className="text-[clamp(30px,3.6vw,46px)] font-black leading-none tracking-[-0.02em] text-ink">{t("Toutes les listes")}</h2>
        {rest.length > 0 && <p className="mt-2 text-sm text-ink-secondary">{t("De la 9e place à la dernière.")}</p>}
        <div className="mt-5">
      {/* Toolbar : compteur à gauche, filtre à droite */}
      <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="flex items-center gap-2 text-sm text-ink-secondary">
          <Swords size={14} className="text-arcane" />
          <span>
            <span className="font-semibold text-ink">
              {filteredCount === totalCount
                ? totalCount.toLocaleString("fr-FR")
                : `${filteredCount.toLocaleString("fr-FR")} / ${totalCount.toLocaleString("fr-FR")}`}
            </span>{" "}
            decklists
          </span>
        </div>

        <select
          aria-label={t("Filtrer par légende")}
          value={currentLegend ?? ""}
          onChange={(e) => handleLegendChange(e.target.value)}
          className="ml-auto w-full sm:w-auto sm:min-w-[260px] appearance-none bg-surface border border-hairline-strong text-ink text-sm font-medium px-3.5 py-2 pr-9 transition-colors hover:bg-surface-raised hover:border-hairline-strong focus:border-arcane/40 focus:ring-1 focus:ring-arcane/20"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,
            backgroundRepeat: "no-repeat",
            backgroundPosition: "right 0.625rem center",
          }}
        >
          <option value="">Toutes les légendes ({totalCount})</option>
          {legends.map((name) => {
            const short = displayLegendName(name);
            const count = legendCounts[name] ?? 0;
            return (
              <option key={name} value={name}>
                {short} ({count})
              </option>
            );
          })}
        </select>
      </div>

        </div>
      {visibleRest.length > 0 && (
        <>
          <div className="grid border-t border-hairline lg:grid-cols-2 lg:gap-x-8">
            {visibleRest.map((d) => (
              <DeckMiniCard key={d.slug} deck={d} />
            ))}
          </div>

          {hasMore && (
            <div className="mt-6 flex justify-center">
              <button
                onClick={handleLoadMore}
                className="inline-flex min-h-11 items-center gap-2 bg-surface border border-hairline px-6 py-2.5 text-sm font-semibold text-ink-secondary hover:bg-surface-raised hover:text-ink transition-colors"
              >
                <ChevronDown size={16} />{t("Charger plus")}<span className="text-xs text-ink-muted">
                  ({Math.min(rest.length - visibleCount, LOAD_MORE_STEP)} restants sur {rest.length - visibleCount})
                </span>
              </button>
            </div>
          )}
        </>
      )}
      </section>

      {/* Empty state */}
      {decks.length === 0 && (
        <div className="mt-12 text-center text-ink-muted py-16">
          <Swords size={32} className="mx-auto mb-3 opacity-40" />
          <p className="text-lg font-medium">{t("Aucune decklist trouvée pour ce filtre.")}</p>
          <button
            onClick={() => handleLegendChange("")}
            className="mt-3 text-sm text-arcane hover:text-arcane-light transition-colors"
          >{t("Afficher toutes les decklists")}</button>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Top 8 Card                                                         */
/* ------------------------------------------------------------------ */

function TopDeckCard({ deck }: { deck: DeckEntry }) {
  const vainqueur = deck.placementNum === 1;
  // Tuile haute de la maquette Nuit : l'illustration de la Légende, la place en grand,
  // le joueur et sa Légende en bas. La carte mène au deck, le nom de la Légende à SA
  // page : la nappe cliquable est une soeur du contenu, deux <a> imbriqués ne sont pas
  // du HTML valide.
  return (
    <article className={cn("group relative overflow-hidden border", vainqueur ? "border-arcane" : "border-hairline")}>
      <Link
        href={`/decks/${deck.slug}`}
        aria-label={`${displayLegendName(deck.legendName)}, ${deck.playerName ?? "joueur inconnu"}`}
        className="absolute inset-0 z-10"
      />
      <div className="relative aspect-[3/4]">
        {deck.bannerUrl ? (
          <Image
            src={deck.bannerUrl}
            alt=""
            fill
            style={{ objectPosition: cadrageBanniere(deck.legendName) }} className="object-cover transition-[filter] duration-200 group-hover:brightness-110"
            sizes="(max-width: 1024px) 50vw, 25vw"
            quality={75}
          />
        ) : (
          <div className="absolute inset-0 bg-surface-raised" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-canvas via-canvas/30 to-transparent transition-opacity duration-150 group-hover:opacity-55" />
        <span className="texte-sur-art absolute left-3 top-2 text-4xl font-black leading-none text-ink">{deck.placementAffiche ?? deck.placementNum}</span>
        {vainqueur && <span className="absolute right-2 top-2 bg-arcane px-2 py-0.5 text-[11px] font-bold text-canvas">Vainqueur</span>}
        <div className="absolute inset-x-0 bottom-0 z-10 p-3 transition-transform duration-150 motion-safe:group-hover:-translate-y-1">
          <PastilleInterdite cartes={deck.interdites} className="mb-1.5 inline-block max-w-full" />
          <p className={cn("texte-sur-art truncate text-lg font-extrabold leading-tight", vainqueur ? "text-corail" : "text-ink")}>
            {deck.playerName ?? "Inconnu"}
            {deck.record && <span className="ml-2 text-xs font-medium text-ink-secondary">{deck.record}</span>}
          </p>
          <Link href={legendHref(deck.legendName)} className="texte-sur-art relative z-20 block truncate text-xs leading-6 text-ink-secondary hover:text-arcane-light hover:underline">
            {displayLegendName(deck.legendName)}
          </Link>
        </div>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/*  Deck Mini Card (for the grid)                                      */
/* ------------------------------------------------------------------ */

function DeckMiniCard({ deck }: { deck: DeckEntry }) {
  // Une ligne de la liste : place, joueur, Légende. La ligne mène au deck, le nom de
  // la Légende à sa page (nappe soeur, comme la tuile du Top 8).
  return (
    <article className="group relative grid grid-cols-[3rem_minmax(0,1fr)_minmax(0,1fr)] items-center gap-3 border-b border-hairline py-2 transition-colors hover:bg-surface">
      <Link
        href={`/decks/${deck.slug}`}
        aria-label={`${displayLegendName(deck.legendName)}, ${deck.playerName ?? "joueur inconnu"}`}
        className="absolute inset-0 z-10"
      />
      <span className="pl-1 text-sm tabular-nums text-ink-muted">{deck.placementAffiche ?? "-"}</span>
      <span className="truncate text-sm text-ink group-hover:text-arcane-light">
        {deck.playerName ?? "Inconnu"}
        {deck.record && <span className="ml-1.5 text-[11px] text-ink-muted">{deck.record}</span>}
      </span>
      <span className="flex min-w-0 items-center gap-2">
        {deck.legendIcon ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={deck.legendIcon} alt="" className="size-8 shrink-0 object-cover" />
        ) : (
          <span className="size-8 shrink-0 bg-surface-raised" />
        )}
        <Link href={legendHref(deck.legendName)} title={displayLegendName(deck.legendName)} className="relative z-20 truncate text-sm font-semibold text-ink hover:text-arcane-light hover:underline">
          {displayLegendName(deck.legendName).split(",")[0]}
        </Link>
        {/* Peut rétrécir : à 375 px, gardée entière, elle sortait de l'écran (mesuré le 7 décembre 2026). */}
        <PastilleInterdite cartes={deck.interdites} compacte className="min-w-0" />
      </span>
    </article>
  );
}
