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
import { DOMAIN_ICONS, DOMAIN_LABELS_FR } from "@/lib/domains";

// Ordre et seuil de la maquette Nuit. Sous 25 joueurs, une conversion ne dit rien.
const DOMAINES = ["Fury", "Calm", "Mind", "Body", "Chaos", "Order"];
const SEUIL_CONVERSION = 25;
const VISIBLES = 15;

interface LegendeMeta {
  legendName: string;
  shortName: string;
  iconUrl: string | null;
  domaines: string[];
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

  // Les six qui convertissent le mieux et les trois derniers, comme la maquette.
  const eligibles = meta.legendes.filter((l) => l.deckCount >= SEUIL_CONVERSION).sort((a, b) => b.conversion - a.conversion);
  const convertissent = eligibles.length > 9 ? [...eligibles.slice(0, 6), ...eligibles.slice(-3)] : eligibles;
  const parDomaine = DOMAINES.map((domaine) => [
    domaine,
    meta.legendes.reduce((n, l) => n + (details.get(l.legendName)?.domaines.includes(domaine) ? l.deckCount : 0), 0),
  ] as const);

  // Ligne de la maquette : rang, icône, nom court avec la jauge dessous, part à droite.
  const ligne = (legende: (typeof meta.legendes)[number], index: number) => {
    const detail = details.get(legende.legendName);
    return (
      <li key={legende.legendName}>
        <Link href={legendHref(legende.legendName)} className="group grid grid-cols-[1.75rem_2.75rem_minmax(0,1fr)_5rem] items-center gap-x-3 py-2">
          <span className="text-sm tabular-nums text-ink-muted">{index + 1}</span>
          {detail?.iconUrl ? (
            <Image src={detail.iconUrl} alt="" width={44} height={44} className="size-11 object-cover" />
          ) : (
            <span className="flex size-11 items-center justify-center bg-surface-raised text-xs text-ink-muted">?</span>
          )}
          <span className="min-w-0">
            <span className="block truncate text-[15px] font-bold text-ink group-hover:text-arcane" title={legende.legendName}>{(detail?.shortName ?? legende.legendName).split(",")[0]}</span>
            <span className="mt-1.5 block h-1.5 bg-surface-raised">
              <span className="block h-full bg-arcane" style={{ width: `${maximum ? (legende.deckCount / maximum) * 100 : 0}%` }} />
            </span>
          </span>
          <span className="text-right">
            <span className="block text-xl font-black tabular-nums text-ink">{pourcent(legende.popularity)}</span>
            <span className="block text-xs tabular-nums text-ink-muted">{legende.deckCount.toLocaleString("fr-FR")} {t("joueurs")}</span>
          </span>
        </Link>
      </li>
    );
  };

  return (
    <>
      <section className="mt-8 grid grid-cols-2 gap-px border border-hairline bg-hairline lg:grid-cols-4" aria-label={t("Périmètre analysé")}>
        {([
          [tournoisSelectionnes.toLocaleString("fr-FR"), t("tournois")],
          [meta.totalDecks.toLocaleString("fr-FR"), t("joueurs classés")],
          [String(meta.legendes.length), t("Légendes représentées")],
          [pourcent(meta.conversionMoyenne), t("conversion moyenne du format")],
        ] as const).map(([valeur, libelle]) => (
          <div key={libelle} className="bg-canvas px-5 py-4">
            <p className="text-3xl font-black tabular-nums text-ink sm:text-4xl">{valeur}</p>
            <p className="mt-1 text-sm text-ink-muted">{libelle}</p>
          </div>
        ))}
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

      <div className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
      <section aria-labelledby="classement-meta">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="classement-meta" className="titre-bloc text-3xl font-black tracking-tight text-ink sm:text-4xl">{t("Les plus jouées")}</h2>
            <p className="mt-1 text-sm text-ink-muted">{t("Part des joueurs classés, recalculée selon les filtres actifs.")}</p>
          </div>
        </div>

        {meta.legendes.length === 0 ? (
          <div className="mt-6 border border-hairline bg-surface p-8 text-center text-ink-secondary">
            {t("Aucune légende trouvée avec ces filtres.")}
          </div>
        ) : (
          <>
            <ol className="mt-5">{meta.legendes.slice(0, VISIBLES).map((legende, index) => ligne(legende, index))}</ol>
            {meta.legendes.length > VISIBLES && (
              <details className="group mt-2">
                <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-sm font-semibold text-arcane [&::-webkit-details-marker]:hidden">
                  <ChevronDown size={15} aria-hidden="true" className="transition-transform group-open:rotate-180" />
                  {t("Voir les")} {meta.legendes.length - VISIBLES} {t("autres")}
                </summary>
                <ol start={VISIBLES + 1}>{meta.legendes.slice(VISIBLES).map((legende, index) => ligne(legende, index + VISIBLES))}</ol>
              </details>
            )}
          </>
        )}
      </section>

      {convertissent.length > 0 && (
        <aside aria-labelledby="conversion-meta" className="border border-hairline bg-surface p-5 lg:sticky lg:top-24">
          <h2 id="conversion-meta" className="text-lg font-black text-ink">{t("Qui convertit le mieux")}</h2>
          <p className="mt-1 text-sm text-ink-muted">
            {t("Part des joueurs d’une Légende finis dans les 10 % de tête, Légendes à")} {SEUIL_CONVERSION} {t("joueurs et plus.")}
          </p>
          <ul className="mt-4 space-y-1.5">
            {convertissent.map((legende) => {
              const ecart = legende.conversion - meta.conversionMoyenne;
              const detail = details.get(legende.legendName);
              return (
                <li key={legende.legendName}>
                  <Link href={legendHref(legende.legendName)} className="group flex items-center gap-3 py-0.5">
                    {detail?.iconUrl ? <Image src={detail.iconUrl} alt="" width={28} height={28} className="size-7 object-cover" /> : <span className="size-7 bg-surface-raised" />}
                    <span className="min-w-0 flex-1 truncate text-sm text-ink group-hover:text-arcane">
                      {(detail?.shortName ?? legende.legendName).split(",")[0]}, {pourcent(legende.conversion)}
                    </span>
                    <span className={cn("text-sm font-bold tabular-nums", ecart >= 0 ? "text-success" : "text-corail")}>
                      {ecart >= 0 ? "+" : "−"}{Math.abs(ecart).toLocaleString(anglais ? "en-US" : "fr-FR", { maximumFractionDigits: 1 })} pt
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 border-t border-hairline pt-3 text-xs text-ink-muted">
            {t("Le format est à")} {pourcent(meta.conversionMoyenne)}{t(" : une Légende au-dessus fait mieux que la moyenne.")}
          </p>
        </aside>
      )}
      </div>

      {parDomaine.some(([, n]) => n > 0) && (
        <section className="mt-16" aria-labelledby="domaines-meta">
          <h2 id="domaines-meta" className="titre-bloc text-3xl font-black tracking-tight text-ink sm:text-4xl">{t("Les domaines")}</h2>
          <p className="mt-1 text-sm text-ink-muted">{t("Nombre de joueurs classés dont la Légende joue ce domaine (une Légende en joue deux).")}</p>
          <ul className="mt-5 grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-6">
            {parDomaine.map(([domaine, joueurs]) => (
              <li key={domaine} className="flex flex-col items-center gap-1.5 bg-surface px-3 py-5">
                {DOMAIN_ICONS[domaine] && <Image src={DOMAIN_ICONS[domaine]} alt="" width={28} height={28} className="size-7" />}
                <span className="text-2xl font-black tabular-nums text-ink">{joueurs.toLocaleString("fr-FR")}</span>
                <span className="text-sm text-ink-muted">{t(DOMAIN_LABELS_FR[domaine] ?? domaine)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
