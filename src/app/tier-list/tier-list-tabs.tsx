"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "@/components/lien";
import { cn, formatDate, displayLegendName } from "@/lib/utils";
import { legendFicheSlug } from "@/lib/legend-fiche";
import { TIER_ORDER } from "@/lib/tier-colors";
import { TIER_NUIT } from "@/components/tier-nuit";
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

  const tiersPresents = tierOrder.filter((tier) => grouped[tier]?.length);
  // Les noms courts portés par deux Légendes de la liste (les deux Master Yi)
  // gardent leur nom entier sous l'icône.
  const courts = activeTierList.entries.map((e) => displayLegendName(e.legendName).split(",")[0]);
  const doublons = new Set(courts.filter((c, i) => courts.indexOf(c) !== i));

  return (
    <>
      {/* Les onglets font 412px : sans retour à la ligne, ils débordaient
          l'écran à 320px de large. */}
      <div className="mt-6 flex max-w-full flex-wrap border border-hairline sm:w-max">
        {tierLists.map((tl) => (
          <button
            key={tl.id}
            onClick={() => setActiveTab(tl.id)}
            aria-pressed={activeTab === tl.id}
            className={cn(
              "inline-flex min-h-11 items-center border-l border-hairline px-4 text-sm transition-colors first:border-l-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-arcane",
              activeTab === tl.id ? "bg-arcane font-bold text-canvas" : "text-ink-muted hover:text-ink",
            )}
          >
            {t(SET_LABELS[tl.setContext ?? ""] ?? tl.title)}
            {tl.current && (
              <>
                <span className={cn("ml-1.5 inline-block h-1.5 w-1.5 rounded-full", activeTab === tl.id ? "bg-canvas" : "bg-corail")} aria-hidden="true" />
                <span className="sr-only"> (actuelle)</span>
              </>
            )}
          </button>
        ))}
      </div>

      {/* Le set de l'onglet suit le lien vers /decks : sans lui, cliquer une Légende
          dans l'onglet Origins tombait sur les listes du set par défaut. */}
      <p className="mt-4 text-sm text-ink-muted">
        {t("Dernière mise à jour")} : {formatDate(activeTierList.updatedAt, etiquetteLocale(langue))}
        {activeTierList.setContext && ` - Set ${activeTierList.setContext.replace(/ avant le ban$/, "")}`}
      </p>
      {avisOnglet && <p className="mt-2 max-w-3xl text-sm text-ink-secondary">{t(avisOnglet)}</p>}

      {/* Une colonne par rang présent, filet entre elles. Le commentaire de la
          Légende s'écrit sous son nom : l'infobulle ne s'ouvrait pas au doigt. */}
      <div
        className="mt-10 grid border-t border-hairline lg:[grid-template-columns:repeat(var(--rangs),minmax(0,1fr))]"
        style={{ "--rangs": tiersPresents.length } as React.CSSProperties}
      >
        {tiersPresents.map((tier) => {
          const entries = grouped[tier];
          return (
            <section key={tier} className="border-b border-hairline py-6 first:pl-0 lg:border-b-0 lg:border-l lg:px-4 lg:first:border-l-0">
              <header className="mb-4 flex items-baseline gap-3">
                <span className={cn("text-7xl font-black leading-[0.8] sm:text-8xl", TIER_NUIT[tier]?.lettre)} aria-label={`Tier ${tier}`}>
                  {tier}
                </span>
                <span className="text-sm text-ink-muted">
                  {entries.length} {t(entries.length > 1 ? "Légendes" : "Légende")}
                </span>
              </header>
              <ul className="grid gap-0.5 sm:grid-cols-2 lg:grid-cols-1">
                {entries.map((entry) => {
                  const card = legendMap[entry.legendId];
                  const nom = displayLegendName(entry.legendName);
                  const court = nom.split(",")[0];
                  return (
                    <li key={entry.id}>
                      <Link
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
                        title={nom}
                        className="group flex min-h-14 items-center gap-3 py-1.5 pr-2 transition-colors hover:bg-arcane/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arcane"
                      >
                        {card?.imageUrl ? (
                          <Image
                            src={card.imageUrl}
                            alt={entry.legendName}
                            width={80}
                            height={80}
                            suppressHydrationWarning
                            className={cn("shrink-0 object-cover transition-[filter] group-hover:brightness-110", tier === "S" ? "size-14" : "size-11")}
                          />
                        ) : (
                          <div className={cn("flex shrink-0 items-center justify-center bg-surface-raised text-[10px] text-ink-muted", tier === "S" ? "size-14" : "size-11")}>
                            ?
                          </div>
                        )}
                        <span className="min-w-0">
                          <span className={cn("block font-semibold leading-tight text-ink group-hover:text-arcane", tier === "S" ? "text-lg" : "text-[15px]")}>
                            {doublons.has(court) ? nom : court}
                          </span>
                          {entry.comment && (
                            <span className="mt-0.5 line-clamp-2 block text-xs leading-snug text-ink-muted">{entry.comment}</span>
                          )}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      <p className="mt-12 max-w-3xl border-t border-hairline pt-5 text-sm text-ink-muted">
        {t("Nous classons les Légendes à partir des résultats de tournois publics. Ce classement repose sur notre analyse, pas sur un calcul automatique.")}
      </p>
    </>
  );
}
