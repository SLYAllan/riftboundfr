"use client";

import { useState, useMemo, useCallback } from "react";
import { RotateCcw, Plus, SlidersHorizontal, Eye, ChevronDown } from "lucide-react";
import { cn, resized, LARGEUR_VIGNETTE } from "@/lib/utils";
import { DOMAIN_COLORS, DOMAIN_ICONS, DOMAIN_LABELS_FR, TYPE_ICONS } from "@/lib/domains";
import { CardDetailModal } from "./card-detail-modal";
import { KeywordFilter } from "@/components/keyword-filter";
import { SearchBar } from "./search-bar";
import { parseSearchQuery, type ParsedSearch } from "../lib/search-parser";
import { codesDuSet } from "@/lib/sets-cartes";
import { dansLesDomaines } from "../lib/deck-rules";
import { filtrerParMotCle, listerMotsCles } from "@/lib/card-keywords";
import type { CardData, BuilderTab } from "@/types";
import { useT } from "@/components/i18n-provider";

interface CardBrowserProps {
  cards: CardData[];
  onAddCard: (card: CardData, toSide?: boolean) => void;
  deckCardCounts: Map<string, number>;
  legendDomains: string[];
  hasLegend: boolean;
  activeTab: BuilderTab;
  legendFirstName: string | null;
  /** Les onglets du constructeur, posés entre les filtres et les cartes (maquette du 6 décembre 2026). */
  onglets?: React.ReactNode;
}

const DOMAIN_ORDER = ["Fury", "Calm", "Order", "Chaos", "Mind", "Body"];

const SORT_OPTIONS = [
  { value: "energy", label: "Énergie" },
  { value: "power", label: "Pouvoir" },
  { value: "name", label: "Nom" },
  { value: "rarity", label: "Rareté" },
] as const;

type SortKey = (typeof SORT_OPTIONS)[number]["value"];

const RARITY_ORDER: Record<string, number> = { Common: 0, Uncommon: 1, Rare: 2, Epic: 3, Legendary: 4 };

function RangeSlider({
  label, min, max, valueLow, valueHigh, onChange,
}: {
  label: string; min: number; max: number; valueLow: number; valueHigh: number;
  onChange: (low: number, high: number) => void;
}) {
  const pctLow = ((valueLow - min) / (max - min)) * 100;
  const pctHigh = ((valueHigh - min) / (max - min)) * 100;
  const isDefault = valueLow === min && valueHigh === max;

  return (
    <div className="flex-1 min-w-[100px]">
      <div className="flex items-center justify-between mb-0.5">
        <span className="text-[10px] font-bold text-ink-muted">{label}</span>
        <span className="text-[10px] text-ink-muted">{isDefault ? "Tous" : `${valueLow}-${valueHigh}${valueHigh === max ? "+" : ""}`}</span>
      </div>
      <div className="relative h-4 flex items-center">
        <div className="absolute inset-x-0 h-1 rounded-full bg-surface-raised" />
        <div className="absolute h-1 rounded-full bg-corail" style={{ left: `${pctLow}%`, right: `${100 - pctHigh}%` }} />
        <input type="range" min={min} max={max} value={valueLow}
          onChange={(e) => onChange(Math.min(Number(e.target.value), valueHigh), valueHigh)}
          aria-label={`${label} minimum`}
          className="absolute inset-x-0 appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-corail [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-canvas [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-6 [&::-moz-range-thumb]:w-6"
        />
        <input type="range" min={min} max={max} value={valueHigh}
          onChange={(e) => onChange(valueLow, Math.max(Number(e.target.value), valueLow))}
          aria-label={`${label} maximum`}
          className="absolute inset-x-0 appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-corail [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-canvas [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-6 [&::-moz-range-thumb]:w-6"
        />
      </div>
    </div>
  );
}

function CardTile({
  card, inDeck, maxQty, onAddMain, onAddSide, onDetail, activeTab,
}: {
  card: CardData; inDeck: number; maxQty: number;
  onAddMain: () => void; onAddSide: () => void; onDetail: () => void;
  activeTab: BuilderTab;
}) {
  const t = useT();
  const atMax = inDeck >= maxQty;
  const isSingleSlot = card.type === "Legend" || card.type === "Battlefield";
  const addLabel = card.type === "Legend" ? "Légende"
    : card.type === "Rune" ? "Ajouter"
    : card.type === "Battlefield" ? "Ajouter"
    : "Deck";
  const isBattlefield = card.type === "Battlefield";
  const showSideButton = activeTab === "main" && !isSingleSlot && !atMax;

  return (
    <div className="group relative">
      {/* Le nom du bouton venait de l'image : un lecteur d'écran annonçait
          « Vilemaw » sans dire que le bouton ajoute la carte. Et la carte
          assombrie « quantité maximale » restait cliquable, sans le dire. */}
      <button
        type="button"
        onClick={onAddMain}
        aria-label={atMax ? `${card.name} : ${t("quantité maximale atteinte")}` : `${t("Ajouter au deck")} : ${card.name}`}
        disabled={atMax}
        className="block w-full rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arcane disabled:cursor-not-allowed"
        draggable
        onDragStart={(e) => {
          e.dataTransfer.setData("card-id", card.id);
          e.dataTransfer.setData("source", "browser");
        }}
      >
        {card.imageUrl ? (
          <img
            src={resized(card.imageUrl, LARGEUR_VIGNETTE)}
            alt={card.name}
            className={cn(
              "w-full rounded-lg transition-colors duration-150",
              isBattlefield ? "aspect-[5/7] object-contain bg-surface-raised" : "aspect-[5/7] object-cover",
              atMax ? "brightness-50 saturate-50" : inDeck > 0 ? "ring-2 ring-arcane brightness-95" : "group-hover:brightness-110",
            )}
            loading="lazy"
          />
        ) : (
          <span className="flex w-full aspect-[5/7] rounded-lg bg-surface-raised items-center justify-center text-xs text-ink-muted p-2 text-center">
            {card.name}
          </span>
        )}
      </button>

      {inDeck > 0 && (
        <span className="absolute -right-1 -top-1 z-10 flex h-5 min-w-5 items-center justify-center bg-arcane px-1 text-[10px] font-bold text-canvas shadow-md">
          {inDeck}
        </span>
      )}

      <div className={cn(
        "absolute bottom-1 inset-x-1 z-20 flex gap-1 transition-colors duration-150",
        "opacity-0 translate-y-1 pointer-events-none",
        "group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto",
        "group-focus-within:opacity-100 group-focus-within:translate-y-0 group-focus-within:pointer-events-auto",
        "[@media(hover:none)]:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:pointer-events-auto",
      )}>
        {!atMax && (
          <button
            onClick={(e) => { e.stopPropagation(); onAddMain(); }}
            className="flex-1 rounded-md bg-arcane/90 py-1.5 text-xs font-semibold text-canvas hover:bg-arcane transition-colors flex items-center justify-center gap-1 shadow-lg [@media(hover:none)]:min-h-11"
          >
            <Plus size={12} /> {addLabel}
          </button>
        )}
        {showSideButton && (
          <button
            onClick={(e) => { e.stopPropagation(); onAddSide(); }}
            className="rounded-md bg-corail/90 px-2 py-1.5 text-xs font-semibold text-canvas hover:bg-corail transition-colors shadow-lg [@media(hover:none)]:min-h-11"
          >
            Side
          </button>
        )}
        <button
          onClick={(e) => { e.stopPropagation(); onDetail(); }}
          aria-label={t("Voir le détail de la carte")}
          className="rounded-md bg-surface/90 backdrop-blur-sm px-2 py-1.5 text-xs text-ink hover:bg-surface transition-colors shadow-lg border border-hairline [@media(hover:none)]:min-h-11 [@media(hover:none)]:min-w-11"
        >
          <Eye size={13} />
        </button>
      </div>

      <div className="mt-1 truncate text-xs text-ink-secondary leading-tight px-0.5">
        {card.name}
      </div>
    </div>
  );
}

const TYPES_FILTRE: { cle: string; label: string; icone: string | null }[] = [
  { cle: "Unit", label: "Unité", icone: TYPE_ICONS.Unit },
  { cle: "Spell", label: "Sort", icone: TYPE_ICONS.Spell },
  { cle: "Gear", label: "Équipement", icone: TYPE_ICONS.Gear },
  { cle: "Champion", label: "Champion", icone: TYPE_ICONS.Legend },
  { cle: "Signature", label: "Signature", icone: null },
];

// Les gemmes de rareté réduites de la boutique (`public/img/boutique/`) : l'original de
// `public/icons/` pèse jusqu'à 120 Ko pour une icône de 16 px.
const RARETES_FILTRE = [
  { cle: "Common", label: "Commune", icone: "/img/boutique/rarete-commune.webp" },
  { cle: "Uncommon", label: "Peu commune", icone: "/img/boutique/rarete-peu-commune.webp" },
  { cle: "Rare", label: "Rare", icone: "/img/boutique/rarete-rare.webp" },
  { cle: "Epic", label: "Épique", icone: "/img/boutique/rarete-epique.webp" },
];

function basculer<T>(ensemble: Set<T>, v: T): Set<T> {
  const n = new Set(ensemble);
  if (n.has(v)) n.delete(v);
  else n.add(v);
  return n;
}

function LigneFiltre({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-1">
      <span className="w-full text-xs text-ink-muted sm:w-[64px] sm:shrink-0 sm:text-[13px]">{titre}</span>
      {children}
    </div>
  );
}

function BoutonFiltre({ actif, onClick, children }: { actif: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={actif}
      className={cn(
        "inline-flex min-h-11 items-center gap-1.5 border px-2.5 text-sm transition-colors sm:min-h-[30px] sm:text-[13px]",
        actif ? "border-arcane bg-surface-raised text-ink" : "border-hairline bg-surface text-ink-secondary hover:border-hairline-strong hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}

export function CardBrowserV2({ cards, onAddCard, deckCardCounts, legendDomains, hasLegend, activeTab, legendFirstName, onglets }: CardBrowserProps) {
  const t = useT();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDomains, setSelectedDomains] = useState<Set<string>>(new Set());
  const [energyLow, setEnergyLow] = useState(0);
  // Plafonds tirés des cartes, jamais écrits en dur : le curseur Puissance
  // s'arrêtait à 10 alors que la base monte à 12, donc Baron Nashor et Master
  // Yi, Unstoppable étaient introuvables dans le deckbuilder.
  const capE = useMemo(() => Math.max(1, ...cards.map((c) => c.energy ?? 0)), [cards]);
  const capP = useMemo(() => Math.max(1, ...cards.map((c) => c.power ?? 0)), [cards]);
  const capM = useMemo(() => Math.max(1, ...cards.map((c) => c.might ?? 0)), [cards]);
  const [energyHigh, setEnergyHigh] = useState(capE);
  const [powerLow, setPowerLow] = useState(0);
  const [powerHigh, setPowerHigh] = useState(capP);
  const [mightLow, setMightLow] = useState(0);
  const [mightHigh, setMightHigh] = useState(capM);
  const [showSliders, setShowSliders] = useState(false);
  // Au telephone, les domaines, le tri et les mots-cles pesaient 253 px des
  // 775 px de la page : il ne restait que 261 px pour les cartes, soit une
  // rangee et demie. Ils se replient derriere un bouton ; sur ecran large ils
  // restent deplies, la place ne manque pas.
  const [filtresOuverts, setFiltresOuverts] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>("energy");
  // Filtres de la maquette validée (6 décembre 2026) : type, rareté et coût s'ajoutent aux
  // domaines. Le coût 8 vaut « 8 et plus ».
  const [types, setTypes] = useState<Set<string>>(new Set());
  const [raretes, setRaretes] = useState<Set<string>>(new Set());
  const [couts, setCouts] = useState<Set<number>>(new Set());
  const [selectedKeyword, setSelectedKeyword] = useState("");
  const [detailCard, setDetailCard] = useState<CardData | null>(null);

  const parsed = useMemo(() => parseSearchQuery(searchQuery), [searchQuery]);

  const tabCards = useMemo(() => {
    return cards.filter((c) => {
      if (activeTab === "legend") return c.type === "Legend";
      if (activeTab === "main") return c.type === "Unit" || c.type === "Spell" || c.type === "Gear";
      if (activeTab === "rune") return c.type === "Rune";
      if (activeTab === "battlefield") return c.type === "Battlefield";
      return true;
    });
  }, [cards, activeTab]);

  const toggleDomain = useCallback((d: string) => {
    setSelectedDomains((prev) => {
      const next = new Set(prev);
      if (next.has(d)) next.delete(d);
      else next.add(d);
      return next;
    });
  }, []);

  const filteredWithoutKeyword = useMemo(() => {
    const freeText = parsed.freeText.toLowerCase();
    const seenRuneNames = new Set<string>();

    const result = tabCards.filter((c) => {
      if (freeText && !c.name.toLowerCase().includes(freeText) && !c.textPlain?.toLowerCase().includes(freeText)) return false;

      for (const token of parsed.tokens) {
        switch (token.type) {
          case "type":
            if (c.type.toLowerCase() !== token.value) return false;
            break;
          case "domain":
            if (!c.domains.some((d) => d.toLowerCase() === token.value)) return false;
            break;
          case "set": {
            const setCodes = codesDuSet(token.value);
            if (!setCodes.includes(c.set)) return false;
            break;
          }
          case "energy":
            if (c.energy == null) break;
            if (token.rangeMin != null && c.energy < token.rangeMin) return false;
            if (token.rangeMax != null && c.energy > token.rangeMax) return false;
            break;
          case "power":
            if (c.power == null) break;
            if (token.rangeMin != null && c.power < token.rangeMin) return false;
            if (token.rangeMax != null && c.power > token.rangeMax) return false;
            break;
          case "might":
            if (c.might == null) break;
            if (token.rangeMin != null && c.might < token.rangeMin) return false;
            if (token.rangeMax != null && c.might > token.rangeMax) return false;
            break;
          case "rarity":
            if (c.rarity.toLowerCase() !== token.value) return false;
            break;
          case "tag":
            if (!c.tags.some((t) => t.toLowerCase().includes(token.value))) return false;
            break;
        }
      }

      if (selectedDomains.size > 0 && !c.domains.some((d) => selectedDomains.has(d))) return false;
      if (types.size > 0 && !(types.has(c.type) || (c.supertype != null && types.has(c.supertype)))) return false;
      if (raretes.size > 0 && !raretes.has(c.rarity)) return false;
      if (couts.size > 0 && (c.energy == null || !couts.has(Math.min(c.energy, 8)))) return false;

      if (activeTab !== "legend") {
        if (c.energy != null && (c.energy < energyLow || c.energy > energyHigh)) return false;
        if (c.power != null && (c.power < powerLow || c.power > powerHigh)) return false;
        if (c.might != null && (c.might < mightLow || c.might > mightHigh)) return false;
      }

      if (c.supertype === "Signature") {
        if (!legendFirstName || !c.tags.some((t) => t.toLowerCase() === legendFirstName.toLowerCase())) return false;
      }

      if (hasLegend && legendDomains.length > 0 && (activeTab === "main" || activeTab === "rune")) {
        if (!dansLesDomaines(c.domains, legendDomains)) return false;
      }

      if (c.type === "Rune") {
        const key = c.name.toLowerCase();
        if (seenRuneNames.has(key)) return false;
        seenRuneNames.add(key);
      }

      return true;
    });

    result.sort((a, b) => {
      if (activeTab === "legend") {
        const aL = a.type === "Legend" ? 0 : 1;
        const bL = b.type === "Legend" ? 0 : 1;
        if (aL !== bL) return aL - bL;
      }
      if (sortBy === "energy") return (a.energy ?? 0) - (b.energy ?? 0) || a.name.localeCompare(b.name);
      if (sortBy === "power") return (b.power ?? 0) - (a.power ?? 0) || a.name.localeCompare(b.name);
      if (sortBy === "rarity") return (RARITY_ORDER[b.rarity] ?? 0) - (RARITY_ORDER[a.rarity] ?? 0) || a.name.localeCompare(b.name);
      return a.name.localeCompare(b.name);
    });

    return result;
  }, [tabCards, parsed, selectedDomains, types, raretes, couts, activeTab, sortBy, energyLow, energyHigh, powerLow, powerHigh, mightLow, mightHigh, hasLegend, legendDomains, legendFirstName]);

  const keywords = useMemo(() => listerMotsCles(filteredWithoutKeyword), [filteredWithoutKeyword]);
  const activeKeyword = keywords.some(({ value }) => value === selectedKeyword) ? selectedKeyword : "";
  const filtered = useMemo(() => filtrerParMotCle(filteredWithoutKeyword, activeKeyword), [filteredWithoutKeyword, activeKeyword]);

  const hasFilters =
    selectedDomains.size > 0 || types.size > 0 || raretes.size > 0 || couts.size > 0 || activeKeyword !== "" || searchQuery.trim() !== "" ||
    energyLow > 0 || energyHigh < capE || powerLow > 0 || powerHigh < capP || mightLow > 0 || mightHigh < capM;

  function resetFilters() {
    setSearchQuery(""); setSelectedDomains(new Set()); setSelectedKeyword(""); setTypes(new Set()); setRaretes(new Set()); setCouts(new Set());
    setEnergyLow(0); setEnergyHigh(capE);
    setPowerLow(0); setPowerHigh(capP); setMightLow(0); setMightHigh(capM);
  }

  const selectClass = "min-h-11 sm:min-h-8 sm:h-8 rounded-lg border border-hairline-strong bg-surface px-2.5 text-xs text-ink focus:border-arcane cursor-pointer";
  const showSliderToggle = activeTab === "main" || activeTab === "rune";

  // Tri sur téléphone (au bureau il est dans la ligne de recherche), mécaniques,
  // curseurs, remise à zéro et compteur : le bout de la dernière ligne de filtres.
  const outils = (
    <>
      <select aria-label={t("Trier les cartes")} className={cn(selectClass, "sm:hidden")} value={sortBy} onChange={(e) => setSortBy(e.target.value as SortKey)}>
        {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <span className="sm:ml-2"><KeywordFilter options={keywords} value={activeKeyword} onChange={setSelectedKeyword} /></span>
      {showSliderToggle && (
        <button
          onClick={() => setShowSliders(!showSliders)}
          aria-label={t("Filtres")}
          aria-expanded={showSliders}
          className={cn("min-h-11 min-w-11 sm:min-h-[30px] sm:min-w-[30px] p-1.5 border transition-colors", showSliders ? "border-arcane text-arcane" : "border-hairline text-ink-muted hover:text-ink")}
        >
          <SlidersHorizontal size={14} />
        </button>
      )}
      {hasFilters && (
        <button onClick={resetFilters} className="flex min-h-11 items-center gap-1 text-xs text-ink-muted hover:text-ink sm:min-h-0">
          <RotateCcw size={12} /> {t("Réinit.")}
        </button>
      )}
      <span className="ml-auto text-xs text-ink-muted">
        <span className="font-semibold text-arcane">{filtered.length}</span> carte{filtered.length !== 1 ? "s" : ""}
      </span>
    </>
  );

  return (
    <div className="flex flex-col h-full">
      {/* Bloc resserré comme la maquette : le tri dans la ligne de recherche, les
          mécaniques et le compteur au bout de la ligne du coût. Il prenait 300 px de
          haut et repoussait les cartes sous le pli (mesuré le 7 décembre 2026). */}
      <div className="shrink-0 space-y-2 border-b border-hairline px-3 py-2.5">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1"><SearchBar value={searchQuery} onChange={setSearchQuery} parsed={parsed} /></div>
          <select aria-label={t("Trier les cartes")} className={cn(selectClass, "hidden sm:block")} value={sortBy} onChange={(e) => setSortBy(e.target.value as SortKey)}>
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        <button
          type="button"
          onClick={() => setFiltresOuverts(!filtresOuverts)}
          aria-expanded={filtresOuverts}
          className="flex min-h-11 w-full items-center justify-between rounded-lg border border-hairline px-3 text-xs font-semibold text-ink-secondary sm:hidden"
        >
          <span className="flex items-center gap-2">
            <SlidersHorizontal size={14} /> {t("Filtres")}
            {hasFilters && <span className="bg-arcane px-1.5 text-[10px] text-canvas">!</span>}
          </span>
          <ChevronDown size={14} className={cn("transition-transform", filtresOuverts && "rotate-180")} />
        </button>

        <div className={cn("flex-col gap-1", filtresOuverts ? "flex" : "hidden sm:flex")}>
          {activeTab === "main" && (
            <LigneFiltre titre={t("Type")}>
              {TYPES_FILTRE.map((ty) => (
                <BoutonFiltre key={ty.cle} actif={types.has(ty.cle)} onClick={() => setTypes(basculer(types, ty.cle))}>
                  {ty.icone && <img src={ty.icone} alt="" className="size-4" />}{t(ty.label)}
                </BoutonFiltre>
              ))}
            </LigneFiltre>
          )}
          <LigneFiltre titre={t("Domaine")}>
            {DOMAIN_ORDER.map((d) => {
              const active = selectedDomains.has(d);
              const isLegendDomain = legendDomains.includes(d);
              return (
                <button
                  key={d}
                  onClick={() => toggleDomain(d)}
                  aria-pressed={active}
                  aria-label={DOMAIN_LABELS_FR[d] ?? d}
                  title={DOMAIN_LABELS_FR[d] ?? d}
                  // Le logo du domaine, comme la maquette : grisé au repos, en couleur
                  // une fois choisi. Les domaines de la Légende gardent un filet corail.
                  className={cn(
                    "flex size-11 sm:size-[30px] items-center justify-center border transition-colors",
                    active ? "border-arcane bg-surface-raised" : isLegendDomain ? "border-corail/40" : "border-hairline hover:border-hairline-strong",
                  )}
                >
                  {DOMAIN_ICONS[d] ? (
                    <img src={DOMAIN_ICONS[d]} alt="" className={cn("size-[18px] transition", active ? "" : "opacity-50 grayscale-[60%]")} />
                  ) : (
                    <span className="size-2.5 rounded-full" style={{ backgroundColor: DOMAIN_COLORS[d] ?? "#6b7280" }} />
                  )}
                </button>
              );
            })}
          </LigneFiltre>
          {activeTab === "main" && (
            <LigneFiltre titre={t("Rareté")}>
              {RARETES_FILTRE.map((r) => (
                <BoutonFiltre key={r.cle} actif={raretes.has(r.cle)} onClick={() => setRaretes(basculer(raretes, r.cle))}>
                  <img src={r.icone} alt="" className="size-4" />{t(r.label)}
                </BoutonFiltre>
              ))}
            </LigneFiltre>
          )}
          {(activeTab === "main" || activeTab === "rune") ? (
            <LigneFiltre titre={t("Coût")}>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <button
                  key={n}
                  onClick={() => setCouts(basculer(couts, n))}
                  aria-pressed={couts.has(n)}
                  aria-label={`${t("Coût")} ${n === 8 ? "8 et plus" : n}`}
                  className={cn(
                    "flex size-11 sm:size-[30px] items-center justify-center rounded-full border text-[13px] font-bold tabular-nums transition-colors",
                    couts.has(n) ? "border-arcane bg-arcane text-canvas" : "border-hairline text-ink-secondary hover:border-arcane hover:text-ink",
                  )}
                >
                  {n === 8 ? "8+" : n}
                </button>
              ))}
              {outils}
            </LigneFiltre>
          ) : (
            <div className="flex flex-wrap items-center gap-1 sm:pl-[68px]">{outils}</div>
          )}
        </div>

        {showSliders && showSliderToggle && (
          <div className={cn("gap-4", filtresOuverts ? "flex" : "hidden sm:flex")}>
            <RangeSlider label={t("Énergie")} min={0} max={capE} valueLow={energyLow} valueHigh={energyHigh} onChange={(l, h) => { setEnergyLow(l); setEnergyHigh(h); }} />
            <RangeSlider label="Pouvoir" min={0} max={capP} valueLow={powerLow} valueHigh={powerHigh} onChange={(l, h) => { setPowerLow(l); setPowerHigh(h); }} />
            <RangeSlider label="Puissance" min={0} max={capM} valueLow={mightLow} valueHigh={mightHigh} onChange={(l, h) => { setMightLow(l); setMightHigh(h); }} />
          </div>
        )}

      </div>

      {onglets}
      <div className="flex-1 overflow-y-auto thin-scrollbar p-3">
        {activeTab === "legend" && !hasLegend && !searchQuery && selectedDomains.size === 0 && (
          <div className="mb-3 rounded-lg bg-surface-raised border border-corail/20 p-2.5 text-center text-sm text-corail">
            {t("Choisissez une Légende pour commencer votre deck")}
          </div>
        )}

        {activeTab !== "legend" && !hasLegend && (
          <div className="mb-3 rounded-lg bg-surface-raised border border-corail/20 p-2.5 text-center text-sm text-corail">
            {t("Sélectionnez d’abord une Légende dans l’onglet Légende")}
          </div>
        )}

        <div className="grid gap-2 grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8">
          {filtered.map((card) => (
            <CardTile
              key={card.id}
              card={card}
              inDeck={deckCardCounts.get(card.id) ?? 0}
              maxQty={card.type === "Legend" || card.type === "Battlefield" ? 1 : card.type === "Rune" ? 12 : 3}
              onAddMain={() => onAddCard(card, false)}
              onAddSide={() => onAddCard(card, true)}
              onDetail={() => setDetailCard(card)}
              activeTab={activeTab}
            />
          ))}
        </div>
        {filtered.length === 0 && (
          <div className="py-12 text-center text-sm text-ink-muted">{t("Aucune carte ne correspond à votre recherche. Modifiez vos filtres.")}</div>
        )}
      </div>

      {detailCard && <CardDetailModal card={detailCard} onClose={() => setDetailCard(null)} />}
    </div>
  );
}
