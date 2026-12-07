"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "@/components/lien";
import { CountryBadge } from "@/components/country-badge";
import { DeckLikeButton } from "@/components/deck-like-button";
import { PastilleInterdite } from "@/components/pastille-interdite";
import { getBannerUrl } from "@/lib/banners";
import { afficherPlacement, parametresDecks, type DeckListe, type FiltresDecks, type LotDecks } from "@/lib/deck-listing-params";
import { getTournamentCountryCode, getTournamentTier } from "@/lib/tournament-flags";
import { cn, displayLegendName } from "@/lib/utils";
import { useLangue, useT } from "@/components/i18n-provider";

const TIER_BG: Record<string, string> = {
  S: "bg-tier-s", A: "bg-tier-a", B: "bg-tier-b", C: "bg-tier-c", D: "bg-tier-d",
};

function CarteDeck({ deck }: { deck: DeckListe }) {
  const langue = useLangue();
  const bannerUrl = getBannerUrl(deck.legendName);
  const couverture = deck.coverage;
  const complet = couverture?.missing === 0;
  return (
    <article className="card-hover rounded-card border border-hairline overflow-hidden group relative">
      <Link href={`/decks/${deck.slug}`} className="absolute inset-0 z-10" aria-label={`Voir le deck ${displayLegendName(deck.legendName)}`} />
      <div className="relative flex aspect-[16/11] flex-col justify-end">
        {bannerUrl ? (
          <Image src={bannerUrl} alt="" fill className="object-cover object-[50%_22%] transition-[filter] duration-200 group-hover:brightness-110" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" quality={75} />
        ) : <div className="absolute inset-0 bg-surface-raised" />}
        <div className="absolute inset-0 bg-gradient-to-t from-canvas via-canvas/30 to-transparent transition-opacity duration-150 group-hover:opacity-55" />
        {deck.placement && <span className="pointer-events-none absolute left-4 top-3 z-20 text-3xl font-black leading-none text-ink [text-shadow:0_2px_10px_rgb(0_0_0/.6)]">{afficherPlacement(deck.placement, langue)}</span>}
        <PastilleInterdite cartes={deck.interdites} className={cn("absolute left-3 z-20 max-w-[55%]", deck.placement ? "top-14" : "top-3")} />
        {couverture && (
          <span className={cn("absolute right-3 top-3 z-20 px-2 py-0.5 text-xs font-bold", complet ? "bg-emerald-500 text-canvas" : "bg-canvas/85 text-ink ring-1 ring-hairline")} title={complet ? "Jouable avec votre collection" : `Il vous manque ${couverture.missing} carte${couverture.missing > 1 ? "s" : ""}`}>
            {complet ? "✓ Complet" : `${couverture.owned}/${couverture.required}`}
          </span>
        )}
        <div className="relative p-4 transition-transform duration-150 motion-safe:group-hover:-translate-y-1">
          <div className="flex items-end justify-between gap-2">
            <div className="min-w-0">
              <div className="line-clamp-2 text-2xl font-black leading-[1.05] text-ink drop-shadow-md">{displayLegendName(deck.legendName)}</div>
              <div className="texte-sur-art mt-2 space-y-1 text-xs">
                <div className="flex items-center gap-2">
                  {/* Même pastille que la première page de /decks : le tier du TOURNOI, pas `deck.tournamentTier` qui dit la qualité du résultat. Les deux rendus doivent montrer la même chose, sinon la pastille change au scroll. */}
                  {deck.tournamentContext && <span className={cn("inline-flex shrink-0 items-center px-1.5 py-0.5 text-[11px] font-black leading-none text-canvas ring-1 ring-black/20", TIER_BG[getTournamentTier(deck.tournamentContext)] ?? "bg-ink-muted")} style={{ textShadow: "none" }} title={`Tournoi tier ${getTournamentTier(deck.tournamentContext)}`}>Tier {getTournamentTier(deck.tournamentContext)}</span>}
                  {deck.tournamentContext && <span className="flex min-w-0 items-center gap-1 text-white/90">{getTournamentCountryCode(deck.tournamentContext) && <CountryBadge code={getTournamentCountryCode(deck.tournamentContext)!} />}<span className="truncate">{deck.tournamentContext}</span></span>}
                </div>
                {(deck.playerName || deck.authorName) && <div className="flex items-center gap-2"><span className="truncate font-semibold text-corail">par {deck.playerName || deck.authorName}</span></div>}
              </div>
            </div>
            <div className="relative z-20 flex shrink-0 items-center gap-1">
              <DeckLikeButton slug={deck.slug} initialLikes={deck.likes} compact />
              <span className="text-[11px] font-semibold text-white/70">{deck.setTag}</span>
              {deck.featured && <span className="bg-arcane px-2 py-0.5 text-[11px] font-bold text-canvas">Best of</span>}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export function DecksProgressifs({ initial, filtres }: { initial: LotDecks; filtres: FiltresDecks }) {
  const t = useT();
  const [decks, setDecks] = useState(initial.decks);
  const [suivant, setSuivant] = useState(initial.suivant);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");
  const verrou = useRef(false);
  const sentinelle = useRef<HTMLDivElement>(null);

  const charger = useCallback(async () => {
    if (suivant === null || verrou.current) return;
    verrou.current = true;
    setChargement(true);
    setErreur("");
    try {
      const query = parametresDecks({ ...filtres, offset: suivant });
      const response = await fetch(`/api/decks?${query}`);
      if (!response.ok) throw new Error();
      const lot = await response.json() as LotDecks;
      setDecks((courants) => [...courants, ...lot.decks]);
      setSuivant(lot.suivant);
    } catch {
      setErreur("Le chargement a échoué. Réessayez.");
    } finally {
      verrou.current = false;
      setChargement(false);
    }
  }, [filtres, suivant]);

  useEffect(() => {
    const element = sentinelle.current;
    if (!element || suivant === null) return;

    const observateur = new IntersectionObserver(
      ([entree]) => {
        if (entree.isIntersecting) void charger();
      },
      { rootMargin: "300px 0px" },
    );
    observateur.observe(element);
    return () => observateur.disconnect();
  }, [charger, suivant]);

  return (
    <>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {decks.map((deck) => <CarteDeck key={deck.id} deck={deck} />)}
      </div>
      <div ref={sentinelle} className="mt-6 flex min-h-11 flex-col items-center justify-center gap-2" aria-live="polite" aria-busy={chargement}>
        {suivant !== null && <button type="button" onClick={() => void charger()} disabled={chargement} className="min-h-11 border border-hairline bg-transparent px-6 py-2 text-sm font-bold text-ink hover:border-arcane disabled:cursor-wait disabled:opacity-60 focus-visible:ring-2 focus-visible:ring-arcane">{chargement ? t("Chargement…") : t("Charger plus de decks")}</button>}
        {erreur && <p role="alert" className="text-sm text-red-400">{erreur}</p>}
        {suivant === null && <p className="text-sm text-ink-muted">{t("Tous les decks sont affichés.")}</p>}
      </div>
    </>
  );
}
