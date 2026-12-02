"use client";

import { classePastilleSet } from "@/components/pastille-set";
import { useState } from "react";
import Image from "next/image";
import Link from "@/components/lien";
import { cn, formatDate, displayLegendName } from "@/lib/utils";
import { legendFicheSlug } from "@/lib/legend-fiche";
import { TIER_BANNER, TIER_ORDER } from "@/lib/tier-colors";
import { etiquetteLocale } from "@/lib/i18n";
import { useLangue, useT } from "@/components/i18n-provider";

interface TierListData {
  id: string;
  title: string;
  description: string | null;
  setContext: string | null;
  current: boolean;
  updatedAt: Date;
  entries: {
    id: string;
    legendId: string;
    legendName: string;
    tier: string;
    position: number;
    comment: string | null;
    deckId: string | null;
  }[];
}

interface CardData {
  imageUrl: string | null;
  domains: string[];
}

interface Props {
  tierLists: TierListData[];
  legendMap: Record<string, CardData>;
  deckSlugMap: Record<string, string>;
  defaultTab: string;
  /** Par `setContext` : ce que la page dit de la tier list sous sa date. */
  avis: Record<string, string>;
  /**
   * Les Légendes qui ont une page. Une entrée de tier list peut nommer une Légende
   * sans un seul deck publié : sa page n'existe pas, et le lien tomberait sur un 404.
   */
  slugsAvecPage: string[];
}

const SET_LABELS: Record<string, string> = {
  Origins: "Origins",
  Spiritforged: "Spiritforged",
  Unleashed: "Unleashed",
  Vendetta: "Vendetta",
  Radiance: "Radiance",
  "Radiance avant le ban": "Radiance avant le ban",
  Global: "Globale",
};

const tierOrder = TIER_ORDER;

export function TierListTabs({
  tierLists,
  legendMap,
  deckSlugMap,
  defaultTab,
  slugsAvecPage,
  avis,
}: Props) {
  const avecPage = new Set(slugsAvecPage);
  const t = useT();
  const langue = useLangue();
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [toucheEntry, setToucheEntry] = useState<string | null>(null);
  const activeTierList = tierLists.find((tl) => tl.id === activeTab)!;
  const avisOnglet = activeTierList.setContext ? avis[activeTierList.setContext] : undefined;
  // « Radiance avant le ban » n'est pas un set : son lien vers /decks garde Radiance
  // et la période d'avant le ban.
  const avantBan = activeTierList.setContext?.endsWith(" avant le ban") ?? false;
  const setOnglet = !activeTierList.setContext || activeTierList.setContext === "Global"
    ? "all"
    : `${activeTierList.setContext.replace(/ avant le ban$/, "")}${avantBan ? "&ban=avant" : ""}`;

  const grouped = activeTierList.entries.reduce(
    (acc, entry) => {
      if (!acc[entry.tier]) acc[entry.tier] = [];
      acc[entry.tier].push(entry);
      return acc;
    },
    {} as Record<string, typeof activeTierList.entries>,
  );

  return (
    <>
      <div className="mt-8 flex justify-center px-4">
        {/* Les onglets font 412px : sans retour à la ligne, ils débordaient
            l'écran à 320px de large. */}
        <div className="flex max-w-full flex-wrap justify-center gap-1.5">
          {tierLists.map((tl) => (
            <button
              key={tl.id}
              onClick={() => setActiveTab(tl.id)}
              aria-pressed={activeTab === tl.id}
              className={classePastilleSet(activeTab === tl.id)}
            >
              {t(SET_LABELS[tl.setContext ?? ""] ?? tl.title)}
              {tl.current && (
                <>
                  <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-corail" aria-hidden="true" />
                  <span className="sr-only"> (actuelle)</span>
                </>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Le set de l'onglet suit le lien vers /decks : sans lui, cliquer une Légende
          dans l'onglet Origins tombait sur les listes du set par défaut. */}
      <p className="mt-4 text-center text-sm text-ink-muted">
        {t("Dernière mise à jour")} : {formatDate(activeTierList.updatedAt, etiquetteLocale(langue))}
        {activeTierList.setContext && ` - Set ${activeTierList.setContext.replace(/ avant le ban$/, "")}`}
      </p>
      {avisOnglet && <p className="mx-auto mt-2 max-w-2xl text-center text-sm text-ink-secondary">{t(avisOnglet)}</p>}

      <div className="mt-8 rounded-card border border-hairline overflow-visible">
        {tierOrder.map((tier, tierIdx) => {
          // Les noms courts portés par deux Légendes de la liste (les deux Master Yi)
          // gardent leur nom entier sous l'icône.
          const courts = activeTierList.entries.map((e) => displayLegendName(e.legendName).split(",")[0]);
          const doublons = new Set(courts.filter((c, i) => courts.indexOf(c) !== i));
          const entries = grouped[tier];
          if (!entries || entries.length === 0) return null;
          const colors = TIER_BANNER[tier];
          const isFirst = tierIdx === 0 || tierOrder.slice(0, tierIdx).every((t) => !grouped[t]?.length);
          const isLast = tierIdx === tierOrder.length - 1 || tierOrder.slice(tierIdx + 1).every((t) => !grouped[t]?.length);
          return (
            <div key={tier} className="flex border-b border-hairline last:border-b-0">
              <div
                className={cn(
                  "flex w-16 shrink-0 items-center justify-center sm:w-20",
                  colors.bg,
                  colors.text,
                  isFirst && "rounded-tl-xl",
                  isLast && "rounded-bl-xl",
                )}
              >
                <span
                  className="text-3xl font-black sm:text-4xl"
                  style={{ fontFamily: "var(--font-rubik), sans-serif" }}
                >
                  {tier}
                </span>
              </div>
              <div className="flex flex-wrap items-start gap-1 bg-surface p-2 sm:gap-2 sm:p-3 flex-1 min-h-[80px]">
                {entries.map((entry) => {
                  const card = legendMap[entry.legendId];
                  const nom = displayLegendName(entry.legendName);
                  const court = nom.split(",")[0];
                  return (
                    <Link
                      key={entry.id}
                      // L'infobulle ne se déclenche jamais au doigt : sur mobile
                      // la vignette était muette. Le lien donne une sortie.
                      //
                      // Il mène à la page de la Légende, qui porte le guide, ses
                      // meilleures listes ET toutes ses listes de tournoi : plus que
                      // /decks filtré, et c'est la page qu'on veut faire remonter. Une
                      // Légende sans un seul deck publié n'a pas de page, elle garde
                      // donc le filtre /decks.
                      href={
                        avecPage.has(legendFicheSlug(entry.legendName))
                          ? `/legendes/${legendFicheSlug(entry.legendName)}`
                          : `/decks?legend=${encodeURIComponent(entry.legendName)}&set=${setOnglet}`
                      }
                      aria-label={`${t("Voir les decks")} ${nom}`}
                      aria-describedby={entry.comment ? `tier-comment-${entry.id}` : undefined}
                      title={nom}
                      className="group relative flex w-16 flex-col items-center gap-1 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arcane sm:w-20"
                      onClick={(event) => {
                        if (entry.comment && window.matchMedia("(hover: none)").matches && toucheEntry !== entry.id) {
                          event.preventDefault();
                          setToucheEntry(entry.id);
                        }
                      }}
                    >
                      {card?.imageUrl ? (
                        <Image
                          src={card.imageUrl}
                          alt={entry.legendName}
                          width={80}
                          height={80}
                          suppressHydrationWarning
                          className={cn(
                            "h-16 w-16 rounded-lg object-cover transition-transform sm:h-20 sm:w-20",
                            "hover:scale-105 hover:shadow-lg hover:z-10",
                          )}
                        />
                      ) : (
                        <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-surface-raised text-[10px] text-ink-muted sm:h-20 sm:w-20">
                          {displayLegendName(entry.legendName)}
                        </div>
                      )}
                      {/* Le nom sous l'icône, comme sur l'accueil : 36 visages sans nom
                          demandaient de connaître chaque champion de vue, et l'infobulle
                          ne s'ouvre pas au doigt. */}
                      <span className="line-clamp-2 w-full text-center text-xs leading-tight text-ink-secondary group-hover:text-ink">
                        {doublons.has(court) ? nom : court}
                      </span>
                      <div
                        id={`tier-comment-${entry.id}`}
                        role="tooltip"
                        className={cn(
                          "invisible absolute left-1/2 z-30 -translate-x-1/2 pointer-events-none opacity-0 transition-opacity group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100",
                          toucheEntry === entry.id && "visible opacity-100",
                          isFirst ? "top-full mt-1" : "-top-1 -translate-y-full",
                        )}
                      >
                          {!isFirst && (
                            <div className="rounded-lg border border-hairline bg-canvas px-3 py-2 shadow-xl whitespace-nowrap max-w-[240px]">
                              <p
                                className="text-sm font-semibold text-ink"
                                style={{ fontFamily: "var(--font-rubik), sans-serif" }}
                              >
                                {displayLegendName(entry.legendName)}
                              </p>
                              {entry.comment && (
                                <p className="mt-0.5 text-xs text-ink-secondary whitespace-normal">
                                  {entry.comment}
                                </p>
                              )}
                            </div>
                          )}
                          {!isFirst && (
                            <div className="mx-auto h-2 w-2 rotate-45 border-b border-r border-hairline bg-canvas -mt-1" />
                          )}
                          {isFirst && (
                            <div className="mx-auto h-2 w-2 rotate-45 border-t border-l border-hairline bg-canvas mb-[-5px] relative z-10" />
                          )}
                          {isFirst && (
                            <div className="rounded-lg border border-hairline bg-canvas px-3 py-2 shadow-xl whitespace-nowrap max-w-[240px]">
                              <p
                                className="text-sm font-semibold text-ink"
                                style={{ fontFamily: "var(--font-rubik), sans-serif" }}
                              >
                                {displayLegendName(entry.legendName)}
                              </p>
                              {entry.comment && (
                                <p className="mt-0.5 text-xs text-ink-secondary whitespace-normal">
                                  {entry.comment}
                                </p>
                              )}
                            </div>
                          )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 rounded-lg border border-hairline bg-surface p-6 text-center">
        <p className="text-sm text-ink-muted">{t("Nous classons les Légendes à partir des résultats de tournois publics. Ce classement repose sur notre analyse, pas sur un calcul automatique.")}</p>
      </div>
    </>
  );
}
