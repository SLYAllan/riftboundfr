"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Info } from "lucide-react";
import Image from "next/image";
import Link from "@/components/lien";
import { useLangue, useT } from "@/components/i18n-provider";
import { legendHref } from "@/lib/legend-fiche";
import { cn } from "@/lib/utils";
import { calculerMeta, type FiltresMeta, type TrancheMeta } from "@/lib/meta-stats";
import { SET_EN_COURS } from "@/lib/tournament-order";

interface LegendeMeta {
  legendName: string;
  shortName: string;
  iconUrl: string | null;
}

interface Props {
  tranches: TrancheMeta[];
  legendes: LegendeMeta[];
  sets: string[];
  /** Le dernier ban, déjà formaté dans la langue de la page. */
  jourDuBan: string;
}

// Segment d'un choix unique (set) : filet autour, aqua plein sur l'actif. La pastille
// arrondie de `pastille-set.ts` reste aux pages qui ne sont pas encore en Nuit.
const segment = (actif: boolean) =>
  cn(
    "inline-flex min-h-11 items-center border-l border-hairline px-4 text-sm transition-colors first:border-l-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-arcane",
    actif ? "bg-arcane font-bold text-canvas" : "text-ink-muted hover:text-ink",
  );

export function MetaFilters({ tranches, legendes, sets, jourDuBan }: Props) {
  const t = useT();
  // « 11.1% » sur une page française : /tournois écrit déjà « 11,1 % ».
  const anglais = useLangue() === "en";
  const pourcent = (n: number) =>
    `${n.toLocaleString(anglais ? "en-US" : "fr-FR", { maximumFractionDigits: 1 })}${anglais ? "" : "\u00a0"}%`;
  const setInitial = sets.includes(SET_EN_COURS) ? SET_EN_COURS : "all";
  const [selectedTournament, setSelectedTournament] = useState("all");
  const [selectedSet, setSelectedSet] = useState(setInitial);
  // Le set en cours s'ouvre sur l'après-ban, comme /decks, dès qu'il a un tournoi
  // joué depuis : mêlés, les deux métas donnaient une Riven jouée par un joueur sur
  // cinq, quand elle ne l'est plus que par un sur trente.
  const banJoue = tranches.some((tranche) => tranche.set === SET_EN_COURS && tranche.apresBan);
  const periodeDuSet = (set: string): FiltresMeta["periode"] => (set === SET_EN_COURS && banJoue ? "apres" : "tout");
  const [periode, setPeriode] = useState(periodeDuSet(setInitial));
  const dansPeriode = (tranche: TrancheMeta) => periode === "tout" || tranche.apresBan === (periode === "apres");

  const tournoisDisponibles = useMemo(
    () => [...new Set(
      tranches
        .filter((tranche) => selectedSet === "all" || tranche.set === selectedSet)
        .filter(dansPeriode)
        .map((tranche) => tranche.tournament),
    )].sort(),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- dansPeriode ne dépend que de `periode`
    [tranches, selectedSet, periode],
  );

  function choisirSet(set: string) {
    setSelectedSet(set);
    setSelectedTournament("all");
    setPeriode(periodeDuSet(set));
  }

  function choisirPeriode(p: FiltresMeta["periode"]) {
    setPeriode(p);
    setSelectedTournament("all");
  }

  const meta = useMemo(
    () => calculerMeta(tranches, { tournoi: selectedTournament, set: selectedSet, periode }),
    [tranches, selectedTournament, selectedSet, periode],
  );
  const details = useMemo(
    () => new Map(legendes.map((legende) => [legende.legendName, legende])),
    [legendes],
  );
  const tournoisSelectionnes = useMemo(
    () => new Set(
      tranches
        .filter((tranche) => selectedSet === "all" || tranche.set === selectedSet)
        .filter((tranche) => selectedTournament === "all" || tranche.tournament === selectedTournament)
        .filter(dansPeriode)
        .map((tranche) => tranche.tournament),
    ).size,
    // eslint-disable-next-line react-hooks/exhaustive-deps -- dansPeriode ne dépend que de `periode`
    [tranches, selectedSet, selectedTournament, periode],
  );
  const maximum = meta.legendes[0]?.deckCount ?? 0;

  return (
    <>
      <section className="mt-8 grid grid-cols-2 gap-px border border-hairline bg-hairline sm:grid-cols-3" aria-label={t("Périmètre analysé")}>
        <div className="bg-canvas px-5 py-4">
          <p className="text-3xl font-black tabular-nums text-ink sm:text-4xl">{meta.totalDecks.toLocaleString("fr-FR")}</p>
          <p className="mt-1 text-sm text-ink-muted">{t("joueurs classés")}</p>
        </div>
        <div className="bg-canvas px-5 py-4">
          <p className="text-3xl font-black tabular-nums text-ink sm:text-4xl">{tournoisSelectionnes}</p>
          <p className="mt-1 text-sm text-ink-muted">{t("tournois")}</p>
        </div>
        <div className="col-span-2 bg-canvas px-5 py-4 sm:col-span-1">
          <p className="text-3xl font-black tabular-nums text-ink sm:text-4xl">{meta.legendes.length}</p>
          <p className="mt-1 text-sm text-ink-muted">{t("Légendes représentées")}</p>
        </div>
      </section>

      <section className="mt-6 border border-hairline bg-surface p-4 sm:p-5" aria-label={t("Filtres du méta")}>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(260px,0.55fr)] lg:items-end">
          <div>
            <p className="mb-2 text-sm text-ink-muted">{t("Set")}</p>
            <div className="flex max-w-full flex-wrap border border-hairline sm:w-max">
              <button
                type="button"
                onClick={() => choisirSet("all")}
                className={segment(selectedSet === "all")}
              >
                {t("Tous")}
              </button>
              {sets.map((set) => (
                <button
                  key={set}
                  type="button"
                  onClick={() => choisirSet(set)}
                  className={segment(selectedSet === set)}
                >
                  {set}
                </button>
              ))}
            </div>
          </div>
          <label className="block">
            <span className="mb-2 block text-sm text-ink-muted">{t("Tournoi")}</span>
            <span className="relative block">
            <select
              value={selectedTournament}
              onChange={(event) => setSelectedTournament(event.target.value)}
              className="min-h-11 w-full appearance-none border border-hairline bg-canvas pl-3 pr-9 text-sm text-ink focus:border-arcane focus:outline-none focus-visible:ring-2 focus-visible:ring-arcane"
            >
              <option value="all">{t("Tous les tournois")}</option>
              {tournoisDisponibles.map((tournoi) => <option key={tournoi} value={tournoi}>{tournoi}</option>)}
            </select>
            <ChevronDown size={15} aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted" />
            </span>
          </label>
        </div>
        {selectedSet === SET_EN_COURS && banJoue && (
          <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-hairline pt-3 text-sm text-ink-secondary">
            <span>
              <Info size={15} aria-hidden="true" className="mr-1.5 inline align-[-2px] text-arcane" />
              {t(periode === "apres" ? "Tournois joués depuis le ban du" : periode === "avant" ? "Tournois joués avant le ban du" : "Tournois joués avant et après le ban du")}{" "}
              {jourDuBan}.
            </span>
            {periode !== "avant" && <button type="button" onClick={() => choisirPeriode("avant")} className="inline-flex min-h-11 items-center font-semibold text-arcane hover:underline sm:min-h-0">{t("Voir ceux d’avant le ban")}</button>}
            {periode !== "apres" && <button type="button" onClick={() => choisirPeriode("apres")} className="inline-flex min-h-11 items-center font-semibold text-arcane hover:underline sm:min-h-0">{t("Voir ceux d’après le ban")}</button>}
            {periode !== "tout" && <button type="button" onClick={() => choisirPeriode("tout")} className="inline-flex min-h-11 items-center font-semibold text-arcane hover:underline sm:min-h-0">{t("Tout voir")}</button>}
          </p>
        )}
      </section>

      <section className="mt-14" aria-labelledby="classement-meta">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="classement-meta" className="titre-bloc text-3xl font-black tracking-tight text-ink sm:text-4xl">{t("Légendes les plus jouées")}</h2>
            <p className="mt-1 text-sm text-ink-muted">{t("Classement recalculé selon les filtres actifs.")}</p>
          </div>
          <p className="text-sm tabular-nums text-ink-secondary" aria-live="polite">
            {meta.totalDecks.toLocaleString("fr-FR")} {t("joueurs classés")}
          </p>
        </div>

        {meta.legendes.length === 0 ? (
          <div className="mt-6 border border-hairline bg-surface p-8 text-center text-ink-secondary">
            {t("Aucune légende trouvée avec ces filtres.")}
          </div>
        ) : (
          <ol className="mt-4 border-t border-hairline">
            {meta.legendes.map((legende, index) => {
              const detail = details.get(legende.legendName);
              return (
                <li key={legende.legendName} className="border-b border-hairline">
                  <Link
                    href={legendHref(legende.legendName)}
                    className="group grid min-h-20 grid-cols-[2rem_3.5rem_minmax(0,1fr)] items-center gap-x-3 gap-y-1 px-1 py-3 transition-colors hover:bg-arcane/5 sm:grid-cols-[2.5rem_3.5rem_minmax(180px,0.8fr)_minmax(180px,1.2fr)_6rem] sm:gap-x-4 sm:px-3"
                  >
                    <span className="text-center text-sm font-bold tabular-nums text-ink-muted">{index + 1}</span>
                    {detail?.iconUrl ? (
                      <Image src={detail.iconUrl} alt="" width={56} height={56} className="size-14 object-cover" />
                    ) : (
                      <span className="flex size-14 items-center justify-center bg-surface-raised text-xs text-ink-muted">?</span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-lg font-bold text-ink group-hover:text-arcane">{detail?.shortName ?? legende.legendName}</p>
                      <p className="mt-0.5 text-xs text-ink-muted sm:hidden">{legende.deckCount.toLocaleString("fr-FR")} {t("joueurs")} · {pourcent(legende.popularity)}</p>
                    </div>
                    <div className="col-start-2 col-span-2 h-2 bg-surface-raised sm:col-start-auto sm:col-span-1">
                      <div
                        className="h-full bg-arcane"
                        style={{ width: `${maximum ? (legende.deckCount / maximum) * 100 : 0}%` }}
                      />
                    </div>
                    <div className="hidden text-right sm:block">
                      <p className="text-2xl font-black tabular-nums text-ink">{pourcent(legende.popularity)}</p>
                      <p className="text-xs tabular-nums text-ink-muted">{legende.deckCount.toLocaleString("fr-FR")} {t("joueurs")}</p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </>
  );
}
