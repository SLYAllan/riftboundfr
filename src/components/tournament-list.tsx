"use client";

import { Fragment, useMemo, useState } from "react";
import Link from "@/components/lien";
import { cn, formatDate, displayLegendName } from "@/lib/utils";
import { getBannerUrl, cadrageBanniere } from "@/lib/banners";
import { CountryBadge } from "@/components/country-badge";
import { Search } from "lucide-react";
import type { TournamentData } from "@/app/tournois/page";
import { useT } from "@/components/i18n-provider";
import { grouperTournoisParSet, ORDRE_SETS } from "@/lib/tournament-order";
import { classePastilleSet } from "@/components/pastille-set";

const MEDAL_RING: Record<number, string> = {
  1: "ring-2 ring-gold",
  2: "ring-2 ring-gray-300/70",
  3: "ring-2 ring-amber-600/70",
};

const MEDAL_TEXT: Record<number, string> = {
  1: "text-gold",
  2: "text-gray-300",
  3: "text-amber-600",
};

function TournamentRow({
  tournament,
  featured,
}: {
  tournament: TournamentData;
  featured?: boolean;
}) {
  const top8 = tournament.topDecks.filter((d) => d.placementNum <= 8);
  const winner = top8.find((d) => d.placementNum === 1);
  const bannerUrl = winner ? getBannerUrl(winner.legendName) : null;

  // Ligne de la maquette Nuit : la bannière du vainqueur en carré à gauche, le tournoi
  // au centre (lieu et date, nom en grand, joueurs), le vainqueur dans sa colonne. Les
  // icônes du Top 8 restent sous le nom : elles mènent aux decks.
  return (
    <div className={cn("group relative grid grid-cols-[88px_1fr] border border-hairline bg-surface transition-colors hover:border-arcane sm:grid-cols-[150px_1fr_220px]", featured && "border-hairline-strong")}>
      <Link href={`/tournois/${tournament.slug}`} aria-hidden="true" tabIndex={-1} className="relative block overflow-hidden bg-surface-raised">
        {bannerUrl && (
          <img src={bannerUrl} alt="" loading="lazy" decoding="async" style={{ objectPosition: cadrageBanniere(winner?.legendName ?? "") }} className="absolute inset-0 h-full w-full object-cover transition-[filter] duration-200 group-hover:brightness-110" />
        )}
      </Link>
      <div className="min-w-0 px-4 py-3 sm:px-5">
        <p className="flex items-center gap-2 text-xs text-ink-secondary">
          {tournament.countryCode && <CountryBadge code={tournament.countryCode} className="h-3.5 w-5 shrink-0" />}
          {[tournament.location, tournament.date ? formatDate(tournament.date) : null].filter(Boolean).join(", ")}
        </p>
        <Link href={`/tournois/${tournament.slug}`} className="mt-1 block">
          <h2 className={cn("titre-bloc truncate font-black leading-tight transition-colors group-hover:text-arcane", featured ? "text-2xl" : "text-xl")}>
            {tournament.name}
          </h2>
        </Link>
        <p className="mt-1 text-sm text-ink-muted">
          {tournament.playerCount ? `${tournament.playerCount.toLocaleString("fr-FR")} joueurs · ` : ""}{tournament.deckCount} decklists
        </p>
        {top8.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-1">
            {top8.map((deck) => (
              <Link
                key={deck.slug}
                href={`/decks/${deck.slug}`}
                title={`${deck.placement ?? deck.placementNum} - ${deck.playerName ?? "Inconnu"} (${displayLegendName(deck.legendName)})`}
                className={cn("relative size-7 shrink-0 overflow-hidden transition-[filter] hover:brightness-110", MEDAL_RING[deck.placementNum] ?? "ring-1 ring-hairline")}
              >
                {deck.legendIcon ? (
                  <img src={deck.legendIcon} alt={displayLegendName(deck.legendName)} loading="lazy" decoding="async" width={28} height={28} className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full bg-surface-raised" />
                )}
                <span className={cn("absolute bottom-0 right-0 bg-canvas/85 px-0.5 text-[8px] font-bold leading-snug", MEDAL_TEXT[deck.placementNum] ?? "text-ink-secondary")}>
                  {deck.placementNum}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
      {winner && (
        <div className="col-span-2 flex items-center justify-between gap-3 border-t border-hairline px-4 py-2 sm:col-span-1 sm:flex-col sm:items-end sm:justify-center sm:border-l sm:border-t-0 sm:px-5 sm:text-right">
          <span className="text-xs text-ink-muted">Vainqueur</span>
          <span className="min-w-0">
            <span className="block truncate text-base font-extrabold leading-tight text-corail">{winner.playerName ?? "Inconnu"}</span>
            <span className="block truncate text-xs text-ink-secondary">{displayLegendName(winner.legendName)}</span>
          </span>
        </div>
      )}
    </div>
  );
}

// Niveau du tournoi, pas tier de Légende : pastille cerclée sans couleur.
function TierHeader({ tier, label, count }: { tier: "S" | "A"; label: string; count: number }) {
  return (
    <div className="mb-4 flex items-center gap-2.5">
      <span
        className="flex h-9 w-9 items-center justify-center rounded-lg text-lg font-black text-ink ring-1 ring-hairline-field ring-inset"
        style={{ fontFamily: "var(--font-rubik), sans-serif" }}
      >
        {tier}
      </span>
      <h2
        className="titre-bloc text-base font-bold text-ink-secondary"
        style={{ fontFamily: "var(--font-rubik), sans-serif" }}
      >
        {label}
      </h2>
      <span className="text-[11px] font-bold text-ink-muted">{count}</span>
      <div className="h-px flex-1 bg-hairline" />
    </div>
  );
}

/**
 * Le set se choisit côté serveur (`?set=`) : la page ne reçoit que les tournois du
 * set affiché. La recherche, elle, filtre dans ce qui est déjà là.
 */
export function TournamentList({
  tournaments,
  setChoisi,
  comptesParSet,
  ban,
  jourDuBan,
}: {
  tournaments: TournamentData[];
  setChoisi: string;
  comptesParSet: Record<string, number>;
  /** Le dernier ban en vigueur, en date ISO, et le même déjà formaté. */
  ban: string;
  jourDuBan: string;
}) {
  const t = useT();
  const apresBan = (tournoi: TournamentData) => Boolean(tournoi.date && tournoi.date >= ban);
  // Un intertitre là où la liste passe le ban, et seulement si elle le passe : la
  // liste est triée par date, les tournois d'après le ban arrivent d'abord.
  const lignes = (liste: TournamentData[], featured: boolean) => {
    const coupe = liste.some(apresBan) && !liste.every(apresBan);
    return liste.map((tournoi, i) => {
      const titre = !coupe ? null
        : i === 0 && apresBan(tournoi) ? `${t("Depuis le ban du")} ${jourDuBan}`
        : !apresBan(tournoi) && (i === 0 || apresBan(liste[i - 1])) ? `${t("Avant le ban du")} ${jourDuBan}`
        : null;
      return (
        <Fragment key={tournoi.slug}>
          {titre && <p className="pt-2 text-sm font-semibold text-ink-muted first:pt-0">{titre}</p>}
          <TournamentRow tournament={tournoi} featured={featured} />
        </Fragment>
      );
    });
  };
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tournaments.filter((t) => {
      if (
        q &&
        !(t.name ?? "").toLowerCase().includes(q) &&
        !(t.location ?? "").toLowerCase().includes(q)
      )
        return false;
      return true;
    });
  }, [tournaments, query]);

  const groupes = grouperTournoisParSet(filtered);

  return (
    <div>
      {/* Filtres */}
      <div className="mb-10 flex flex-col gap-3 border-b border-hairline pb-6 sm:flex-row sm:items-center sm:justify-between">
        {/* Le set est le seul filtre de la page : des pastilles, comme sur /meta,
            plutôt qu'un menu qui cache les choix. */}
        <nav aria-label={t("Filtrer par set")} className="flex flex-wrap gap-1.5">
          {["all", ...ORDRE_SETS.filter((s) => comptesParSet[s])].map((s) => (
            <Link
              key={s}
              href={`/tournois?set=${s}`}
              aria-current={setChoisi === s ? "page" : undefined}
              className={classePastilleSet(setChoisi === s)}
            >
              {s === "all" ? t("Tous") : s}
            </Link>
          ))}
        </nav>
        <div className="relative sm:w-64">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("Rechercher un tournoi…")}

            aria-label={t("Rechercher un tournoi")}
            className="w-full border border-hairline bg-transparent py-2.5 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-hairline-accent"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="py-12 text-center text-ink-muted">{t("Aucun tournoi pour ce filtre.")}</p>
      ) : (
        <div className="space-y-14">
          {groupes.map((groupe) => {
            const sTier = groupe.tournois.filter((tournoi) => tournoi.tier === "S");
            const aTier = groupe.tournois.filter((tournoi) => tournoi.tier === "A");
            return (
              <section key={groupe.set} aria-labelledby={`set-${groupe.set.toLowerCase()}`}>
                <div className="mb-6 flex items-end gap-3 border-b border-hairline pb-3">
                  <h2 id={`set-${groupe.set.toLowerCase()}`} className="font-display text-[clamp(26px,2.6vw,34px)] font-black leading-none tracking-[-0.02em] text-ink">
                    {groupe.set}
                  </h2>
                  <span className="pb-0.5 text-sm text-ink-muted">{groupe.tournois.length} {t("tournois")}</span>
                </div>
                <div className="space-y-9">
                  {sTier.length > 0 && (
                    <div>
                      <TierHeader tier="S" label={t("Tournois régionaux et qualifications")} count={sTier.length} />
                      <div className="space-y-3">
                        {lignes(sTier, true)}
                      </div>
                    </div>
                  )}
                  {aTier.length > 0 && (
                    <div>
                      <TierHeader tier="A" label={t("City Challenges et autres tournois")} count={aTier.length} />
                      <div className="space-y-2">
                        {lignes(aTier, false)}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
