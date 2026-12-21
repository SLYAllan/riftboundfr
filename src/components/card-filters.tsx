"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useLien, useT } from "@/components/i18n-provider";
import { ChevronDown, Link2 } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { CARD_TYPES, RARITIES } from "@/lib/utils";
import { DOMAIN_ICONS, DOMAIN_LABELS_FR, TYPE_LABELS_FR, RARITY_LABELS_FR } from "@/lib/domains";
import { KeywordFilter } from "@/components/keyword-filter";
import type { FiltreMotCle } from "@/lib/card-keywords";
import { SETS_CARTES } from "@/lib/sets-cartes";

// Ordre de la maquette Nuit : deux rangées de trois tuiles.
const DOMAIN_ORDER = ["Fury", "Calm", "Mind", "Body", "Chaos", "Order"];
const ENERGIES = ["0", "1", "2", "3", "4", "5", "6", "7+"];

const SET_LABELS: Record<string, string> = {
  ...Object.fromEntries(SETS_CARTES.map((s) => [s.cle, s.nom])),
  promo: "Promo",
};

const SORT_LABELS: Record<string, string> = {
  numero: "Numéro",
  nom: "Nom (A-Z)",
  "energie-asc": "Énergie croissante",
  "energie-desc": "Énergie décroissante",
};

// Pastille unie aqua sous un texte sombre quand le filtre est pris, fond neutre sinon.
function puce(actif: boolean) {
  return cn(
    "inline-flex min-h-11 items-center justify-center px-3 text-sm transition-colors sm:min-h-9",
    actif ? "bg-arcane font-bold text-canvas" : "bg-surface text-ink-secondary hover:text-ink",
  );
}

/** Lecture et écriture des filtres dans l'adresse : la page serveur les relit. */
function useFiltresCartes() {
  const router = useRouter();
  const lien = useLien();
  const searchParams = useSearchParams();
  const get = (key: string) => searchParams.get(key) ?? "all";
  function set(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== "all") params.set(key, value);
    else params.delete(key);
    params.delete("page");
    router.push(lien(`/cartes?${params.toString()}`));
  }
  const basculer = (key: string, value: string) => set(key, get(key) === value ? "all" : value);
  return { get, set, basculer, searchParams, effacerTout: () => router.push(lien("/cartes")) };
}

function Bloc({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2.5 text-[15px] font-bold text-ink">{titre}</legend>
      {children}
    </fieldset>
  );
}

/** Colonne de filtres de la maquette Nuit : domaines, type, énergie, rareté, mécanique, set. */
export function CardFilters({ mecaniques, sets }: { mecaniques: FiltreMotCle[]; sets: string[] }) {
  const t = useT();
  const { get, set, basculer } = useFiltresCartes();
  const mecanique = mecaniques.find(({ value }) => value === get("mechanic"));

  const contenu = (
    <div className="space-y-7">
      <Bloc titre={t("Domaines")}>
        <div className="grid grid-cols-3 gap-1.5">
          {DOMAIN_ORDER.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => basculer("domain", d)}
              aria-pressed={get("domain") === d}
              className={cn(
                "flex flex-col items-center gap-1.5 border py-3.5 text-[13px] transition-colors",
                get("domain") === d ? "border-arcane bg-surface-raised text-ink" : "border-transparent bg-surface text-ink-secondary hover:text-ink",
              )}
            >
              {DOMAIN_ICONS[d] && <Image src={DOMAIN_ICONS[d]} alt="" width={28} height={28} className="size-7" />}
              {t(DOMAIN_LABELS_FR[d] ?? d)}
            </button>
          ))}
        </div>
      </Bloc>

      <Bloc titre={t("Type")}>
        <div className="flex flex-wrap gap-1.5">
          {CARD_TYPES.map((ty) => (
            <button key={ty} type="button" onClick={() => basculer("type", ty)} aria-pressed={get("type") === ty} className={puce(get("type") === ty)}>
              {t(TYPE_LABELS_FR[ty] ?? ty)}
            </button>
          ))}
        </div>
      </Bloc>

      <Bloc titre={t("Énergie")}>
        <div className="grid grid-cols-8 gap-1">
          {ENERGIES.map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => basculer("energy", e)}
              aria-pressed={get("energy") === e}
              aria-label={`${t("Énergie")} ${e}`}
              className={cn(puce(get("energy") === e), "px-0 font-bold tabular-nums")}
            >
              {e}
            </button>
          ))}
        </div>
      </Bloc>

      <Bloc titre={t("Rareté")}>
        <div className="flex flex-wrap gap-1.5">
          {RARITIES.map((r) => (
            <button key={r} type="button" onClick={() => basculer("rarity", r)} aria-pressed={get("rarity") === r} className={puce(get("rarity") === r)}>
              {t(RARITY_LABELS_FR[r] ?? r)}
            </button>
          ))}
        </div>
      </Bloc>

      <Bloc titre={t("Mécanique")}>
        <KeywordFilter options={mecaniques} value={mecanique?.value ?? ""} onChange={(value) => set("mechanic", value)} />
      </Bloc>

      <Bloc titre={t("Set")}>
        <select
          aria-label={t("Filtrer par set")}
          className="h-11 w-full cursor-pointer border border-hairline-strong bg-surface px-3 text-[15px] text-ink focus:border-arcane"
          value={get("set")}
          onChange={(e) => set("set", e.target.value)}
        >
          <option value="all">{t("Tous les sets")}</option>
          {Object.entries(SET_LABELS).filter(([v]) => v === "promo" || sets.includes(v)).map(([v, l]) => (
            <option key={v} value={v}>{t(l)}</option>
          ))}
        </select>
      </Bloc>
    </div>
  );

  return (
    <>
      {/* Téléphone : panneau repliable, pour que les cartes restent au premier écran. */}
      <details className="group lg:hidden">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
          <ChevronDown size={16} className="transition-transform group-open:rotate-180" />
          {t("Filtres")}
        </summary>
        <div className="mt-4">{contenu}</div>
      </details>
      <div className="hidden lg:block">{contenu}</div>
    </>
  );
}

export function TriCartes() {
  const t = useT();
  const { searchParams, set } = useFiltresCartes();
  return (
    <select
      aria-label={t("Trier")}
      className="h-12 shrink-0 cursor-pointer border border-hairline-strong bg-surface px-3 text-[15px] text-ink focus:border-arcane"
      value={searchParams.get("sort") ?? "numero"}
      onChange={(e) => set("sort", e.target.value === "numero" ? "all" : e.target.value)}
    >
      {Object.entries(SORT_LABELS).map(([v, l]) => (
        <option key={v} value={v}>{t(l)}</option>
      ))}
    </select>
  );
}

/** Nombre de cartes, filtres pris, remise à zéro et lien à partager. */
export function ResumeFiltres({ total, mecaniques }: { total: number; mecaniques: FiltreMotCle[] }) {
  const t = useT();
  const { get, searchParams, effacerTout } = useFiltresCartes();
  const [copie, setCopie] = useState<"ok" | "erreur" | null>(null);
  const mecanique = mecaniques.find(({ value }) => value === get("mechanic"));

  async function copierLien() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopie("ok");
    } catch {
      setCopie("erreur");
    }
  }

  const actifs = [
    get("domain") !== "all" && t(DOMAIN_LABELS_FR[get("domain")] ?? get("domain")),
    get("type") !== "all" && t(TYPE_LABELS_FR[get("type")] ?? get("type")),
    get("energy") !== "all" && `${t("Énergie")} ${get("energy")}`,
    get("set") !== "all" && (SET_LABELS[get("set")] ?? get("set")),
    get("rarity") !== "all" && t(RARITY_LABELS_FR[get("rarity")] ?? get("rarity")),
    mecanique && t(mecanique.label),
    searchParams.get("q") && `« ${searchParams.get("q")} »`,
  ].filter(Boolean) as string[];

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-secondary">
      <span><strong className="font-bold text-ink tabular-nums">{total}</strong> {total !== 1 ? t("cartes") : t("carte")}</span>
      {actifs.length > 0 && (
        <>
          <span aria-hidden="true">&middot;</span>
          <span>{actifs.join(" · ")}</span>
          <button type="button" onClick={effacerTout} className="inline-flex min-h-11 items-center text-arcane hover:underline sm:min-h-6">
            {t("Tout effacer")}
          </button>
          <button type="button" onClick={copierLien} className="inline-flex min-h-11 items-center gap-1 text-arcane hover:underline sm:min-h-6">
            <Link2 size={14} aria-hidden="true" /> {t("Copier le lien")}
          </button>
          <span aria-live="polite" className="sr-only">
            {copie === "ok" ? t("Lien copié") : copie === "erreur" ? t("Impossible de copier le lien") : ""}
          </span>
        </>
      )}
    </div>
  );
}
