"use client";

import { useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { lignePointRelais, lirePointRelais, pointDepuisBoxtal, type PointRelais } from "@/lib/boutique";

// Le script hébergé du composant carte (developer.boxtal.com, « Initialiser le composant carte »).
// La politique de sécurité ne l'accepte que sur la page panier (src/proxy.ts).
const SCRIPT = "https://maps.boxtal.com/app/v3/assets/dependencies/@boxtal/parcel-point-map/dist/index.global.js";
const CLE = "boutique-point-relais";

interface CarteBoxtal {
  searchParcelPoints(adresse: { country: string; zipCode: string; city: string }, choisi: (p: unknown) => void): void;
}
declare global {
  interface Window {
    BoxtalParcelPointMap?: { BoxtalParcelPointMap: new (options: unknown) => CarteBoxtal };
  }
}

function chargerScript(): Promise<void> {
  if (window.BoxtalParcelPointMap) return Promise.resolve();
  return new Promise((ok, ko) => {
    const s = document.createElement("script");
    s.src = SCRIPT;
    s.async = true;
    s.onload = () => ok();
    s.onerror = () => ko(new Error("La carte des points relais ne se charge pas."));
    document.head.appendChild(s);
  });
}

/** Le point gardé sur l'appareil, s'il est d'un réseau encore proposé pour ce panier. */
export function pointEnregistre(reseaux: string[]): PointRelais | null {
  try {
    const p = lirePointRelais(JSON.parse(localStorage.getItem(CLE) ?? "null"));
    return p && reseaux.includes(p.reseau) ? p : null;
  } catch {
    return null;
  }
}

export function ChoixPointRelais({ reseaux, point, onChange }: { reseaux: string[]; point: PointRelais | null; onChange: (p: PointRelais | null) => void }) {
  const [ouvert, setOuvert] = useState(false);
  const [codePostal, setCodePostal] = useState("");
  const [ville, setVille] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [chargement, setChargement] = useState(false);
  const carte = useRef<CarteBoxtal | null>(null);

  function choisir(brut: unknown) {
    const p = pointDepuisBoxtal(brut);
    if (!p) return setErreur("Ce point relais est illisible : choisis-en un autre.");
    localStorage.setItem(CLE, JSON.stringify(p));
    setErreur(null);
    onChange(p);
  }

  async function chercher(e: React.FormEvent) {
    e.preventDefault();
    const adresse = { country: "FR", zipCode: codePostal.trim(), city: ville.trim() };
    if (!/^\d{5}$/.test(adresse.zipCode) || !adresse.city) return setErreur("Indique un code postal à 5 chiffres et une ville.");
    setErreur(null);
    if (carte.current) return carte.current.searchParcelPoints(adresse, choisir);
    setChargement(true);
    try {
      const [, r] = await Promise.all([chargerScript(), fetch("/api/boutique/relais/jeton")]);
      const d = await r.json().catch(() => null);
      if (!r.ok || typeof d?.accessToken !== "string") throw new Error(d?.error ?? `La carte ne répond pas (${r.status}).`);
      const Classe = window.BoxtalParcelPointMap?.BoxtalParcelPointMap;
      if (!Classe) throw new Error("La carte des points relais ne se charge pas.");
      const couleur = getComputedStyle(document.documentElement).getPropertyValue("--color-arcane").trim() || "#38bdf8";
      const instance: CarteBoxtal = new Classe({
        domToLoadMap: "#carte-points-relais",
        accessToken: d.accessToken,
        config: { locale: "fr", parcelPointNetworks: reseaux.map((code) => ({ code })), options: { primaryColor: couleur, autoSelectNearestParcelPoint: false } },
        onMapLoaded: () => instance.searchParcelPoints(adresse, choisir),
      });
      carte.current = instance;
    } catch (cause) {
      setErreur(cause instanceof Error ? cause.message : "La carte des points relais ne répond pas.");
    }
    setChargement(false);
  }

  return (
    <div className="space-y-2 rounded-lg border border-hairline p-3 text-sm">
      <p className="flex items-center gap-2 font-semibold text-ink"><MapPin className="size-4" aria-hidden="true" /> Livraison en point relais</p>
      {point ? (
        <p className="text-ink-secondary">{lignePointRelais(point)}</p>
      ) : (
        <p className="text-ink-muted">Choisis ton point ici pour le voir proposé au paiement.</p>
      )}
      {!ouvert ? (
        <button type="button" onClick={() => setOuvert(true)} className="h-10 rounded-lg border border-hairline-field px-3 font-semibold text-ink hover:bg-surface-raised">
          {point ? "Changer de point relais" : "Choisir mon point relais"}
        </button>
      ) : (
        <form onSubmit={chercher} className="space-y-2">
          <div className="flex gap-2">
            <input aria-label="Code postal" inputMode="numeric" autoComplete="postal-code" placeholder="Code postal" value={codePostal} onChange={(e) => setCodePostal(e.target.value)} className="h-10 w-28 rounded-lg border border-hairline-field bg-surface px-2 text-ink" />
            <input aria-label="Ville" autoComplete="address-level2" placeholder="Ville" value={ville} onChange={(e) => setVille(e.target.value)} className="h-10 min-w-0 flex-1 rounded-lg border border-hairline-field bg-surface px-2 text-ink" />
          </div>
          <button type="submit" disabled={chargement} className="h-10 w-full rounded-lg bg-arcane font-semibold text-canvas hover:bg-arcane-light disabled:opacity-50">
            {chargement ? "Chargement de la carte…" : "Chercher les points proches"}
          </button>
        </form>
      )}
      {erreur && <p role="alert" className="text-ink"><span className="mr-2 inline-block size-2 rounded-full bg-corail align-middle" aria-hidden="true" />{erreur}</p>}
      {/* La carte s'ouvre dans un cadre de maps.boxtal.com : il lui faut une hauteur fixe. */}
      <div id="carte-points-relais" className={ouvert ? "h-[420px] overflow-hidden rounded-lg" : "hidden"} />
    </div>
  );
}
