"use client";

import { useState } from "react";
import Link from "@/components/lien";
import Image from "next/image";
import { cn, displayLegendName, formatDate } from "@/lib/utils";
import { TIER_ORDER } from "@/lib/tier-colors";
import { etiquetteLocale } from "@/lib/i18n";
import { useLangue, useT } from "@/components/i18n-provider";

interface TierListData {
  id: string;
  title: string;
  setContext: string | null;
  current: boolean;
  updatedAt: Date;
  entries: {
    id: string;
    legendId: string;
    legendName: string;
    tier: string;
    comment: string | null;
  }[];
}

interface CardData {
  imageUrl: string | null;
  domains: string[];
}

const SET_SHORT: Record<string, string> = {
  Origins: "OGN",
  Spiritforged: "SFD",
  Unleashed: "UNL",
  Vendetta: "VEN",
  Radiance: "RAD",
  // OGN/SFD/UNL sont les codes officiels des sets. « Global » n'en est pas un :
  // c'est un libellé, il se dit en français.
  Global: "TOUS",
};

// La lettre se lit à l'intensité de l'aqua : du plus vif (S) au plus éteint (D).
// Classes écrites en entier : Tailwind ne génère pas une classe recomposée.
const LETTRE: Record<string, string> = {
  S: "text-arcane",
  A: "text-ink",
  B: "text-[#b9d6d8]",
  C: "text-[#8fb2b6]",
  D: "text-[#6b8f94]",
};
const LARGE = { fontFamily: "var(--font-archivo), sans-serif", fontVariationSettings: '"wdth" 125' } as const;

export function HomeTierList({
  tierLists,
  legendMap,
  pages = {},
}: {
  tierLists: TierListData[];
  legendMap: Map<string, CardData>;
  /** Slug de la page de chaque Légende, par `legendId`. Sans page, la vignette n'est pas un lien. */
  pages?: Record<string, string>;
}) {
  const t = useT();
  const langue = useLangue();
  const currentIdx = tierLists.findIndex((tl) => tl.current);
  const [activeIdx, setActiveIdx] = useState(currentIdx >= 0 ? currentIdx : 0);
  const active = tierLists[activeIdx];

  if (!tierLists.length) {
    return <p className="border-t border-hairline py-12 text-center text-sm text-ink-muted">{t("Tier list à venir")}</p>;
  }

  const groupBy = (entries: TierListData["entries"]) =>
    entries.reduce(
      (acc, entry) => {
        (acc[entry.tier] ??= []).push(entry);
        return acc;
      },
      {} as Record<string, TierListData["entries"]>,
    );

  const g = groupBy(active.entries);
  // Les noms courts portés par deux Légendes (les deux Master Yi) gardent leur nom entier.
  const courts = active.entries.map((e) => displayLegendName(e.legendName).split(",")[0]);
  const doublons = new Set(courts.filter((c, i) => courts.indexOf(c) !== i));
  const paliers = TIER_ORDER.filter((tier) => g[tier]?.length);

  return (
    <div>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-6">
        <div>
          {/* Titre volontairement différent de « Tier List » : l'accueil captait les
              requêtes à la place de /tier-list, qui porte le vrai classement commenté. */}
          <h2 className="text-[clamp(30px,3.6vw,46px)] font-extrabold leading-none tracking-tight" style={LARGE}>
            {t("Aperçu du méta")}
          </h2>
          <p className="mt-2.5 text-ink-secondary">
            {t("Mis à jour le")} {formatDate(active.updatedAt, etiquetteLocale(langue))}.{" "}
            <Link href="/tier-list" className="min-h-11 sm:min-h-6 inline-flex items-center font-semibold text-arcane underline underline-offset-4 hover:text-ink">
              {t("Tier list complète")}
            </Link>
          </p>
        </div>
        {tierLists.length > 1 && (
          <div className="grid w-full grid-cols-6 border border-hairline-strong sm:flex sm:w-auto" role="group" aria-label={t("Set")}>
            {tierLists.map((tl, i) => (
              <button
                key={tl.id}
                onClick={() => setActiveIdx(i)}
                aria-pressed={activeIdx === i}
                className={cn(
                  "h-10 text-sm transition-colors sm:px-4 [&+&]:border-l [&+&]:border-hairline-strong",
                  activeIdx === i ? "bg-arcane font-bold text-canvas" : "text-ink-secondary hover:text-ink",
                )}
              >
                {SET_SHORT[tl.setContext ?? ""] ?? tl.setContext ?? tl.title}
              </button>
            ))}
          </div>
        )}
      </div>

      {active.entries.length > 0 ? (
        // Seul l'onglet actif est rendu. Empilés dans la même cellule, les onglets
        // prenaient tous la hauteur du plus long (la liste « Tous » et ses 50
        // Légendes) : en colonnes, la Radiance flottait au-dessus d'un grand vide.
        <div key={active.id} className="grid border-t border-hairline lg:grid-cols-5">
                {paliers.map((tier) => (
                  <div key={tier} className="grid grid-cols-[48px_1fr] gap-3 border-b border-hairline py-5 sm:grid-cols-[72px_1fr] lg:block lg:border-b-0 lg:border-l lg:px-4 lg:first:border-l-0 lg:first:pl-0">
                    <div className="flex flex-col gap-1 lg:mb-4 lg:flex-row lg:items-baseline lg:gap-3">
                      <span className={cn("text-[52px] font-black leading-[.8] sm:text-[76px]", LETTRE[tier])} style={LARGE} aria-label={`Tier ${tier}`}>
                        {tier}
                      </span>
                      <span className="hidden text-xs text-ink-muted sm:inline">
                        {g[tier].length} {g[tier].length > 1 ? t("Légendes") : t("Légende")}
                      </span>
                    </div>
                    <ul className="grid grid-cols-2 gap-0.5 sm:grid-cols-[repeat(auto-fill,minmax(150px,1fr))] lg:grid-cols-1">
                      {g[tier].map((entry) => {
                        const card = legendMap.get(entry.legendId);
                        const court = displayLegendName(entry.legendName).split(",")[0];
                        const nom = doublons.has(court) ? displayLegendName(entry.legendName) : court;
                        const grand = tier === "S";
                        const contenu = (
                          <>
                            {card?.imageUrl ? (
                              <Image
                                src={card.imageUrl}
                                alt=""
                                width={grand ? 48 : 38}
                                height={grand ? 48 : 38}
                                suppressHydrationWarning
                                className={cn("shrink-0 object-cover transition-transform group-hover:scale-105", grand ? "h-12 w-12" : "h-[38px] w-[38px]")}
                              />
                            ) : (
                              <span className={cn("shrink-0 bg-surface-raised", grand ? "h-12 w-12" : "h-[38px] w-[38px]")} />
                            )}
                            <span className={cn("min-w-0 leading-tight", grand ? "text-[17px] font-semibold" : "text-[15px] font-medium")}>{nom}</span>
                          </>
                        );
                        const classe = "group flex items-center gap-3 py-1.5 pr-2";
                        const slug = pages[entry.legendId];
                        return (
                          <li key={entry.id}>
                            {slug ? (
                              <Link href={`/legendes/${slug}`} title={displayLegendName(entry.legendName)} className={cn(classe, "transition-colors hover:text-arcane focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arcane")}>
                                {contenu}
                              </Link>
                            ) : (
                              <div title={displayLegendName(entry.legendName)} className={classe}>{contenu}</div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
        </div>
      ) : (
        <p className="border-t border-hairline py-12 text-center text-sm text-ink-muted">{t("Tier list à venir")}</p>
      )}

      <Link href="/tier-list" className="mt-6 inline-flex items-center gap-1 font-semibold text-arcane underline underline-offset-4 hover:text-ink">
        {t("Tier list Riftbound complète, avec les decks")}
      </Link>
    </div>
  );
}
