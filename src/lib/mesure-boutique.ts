"use client";

import { GA_ID, type IdsGa } from "@/lib/ga-ecommerce";
import { lireSourceVisite, sourceDeVisite, type SourceVisite } from "@/lib/source-visite";
import { consentement } from "@/lib/suivi-clics";

/**
 * La mesure de la boutique dans le navigateur. Rien ne part et rien ne s'écrit tant que le
 * visiteur n'a pas cliqué « Accepter » dans le bandeau : gtag n'est même pas chargé.
 */

type Gtag = (...args: unknown[]) => void;
const gtag = () => (window as typeof window & { gtag?: Gtag }).gtag;

/**
 * Un événement GA4. gtag se charge après la page (`afterInteractive`) : un événement lancé
 * au montage d'une fiche arrivait avant lui et se perdait. On l'attend trois secondes.
 */
export function envoyerGa(nom: string, params: Record<string, unknown>, essais = 15): void {
  if (consentement() !== true) return;
  const g = gtag();
  if (g) return g("event", nom, params);
  if (essais > 0) setTimeout(() => envoyerGa(nom, params, essais - 1), 200);
}

/** L'identifiant client et la session de GA, pour rattacher l'achat (envoyé par le serveur) à la visite. */
export function idsGa(): Promise<IdsGa | null> {
  const g = gtag();
  if (consentement() !== true || !g) return Promise.resolve(null);
  const lire = (champ: string) =>
    new Promise<string | null>((ok) => {
      const minuteur = setTimeout(() => ok(null), 800);
      g("get", GA_ID, champ, (v: unknown) => { clearTimeout(minuteur); ok(v == null ? null : String(v)); });
    });
  return Promise.all([lire("client_id"), lire("session_id")]).then(([clientId, sessionId]) => (clientId ? { clientId, sessionId } : null));
}

// La source de la visite reste le temps de l'onglet : la première arrivée compte.
const CLE_SOURCE = "boutique-source";

export function memoriserSource(): void {
  if (consentement() !== true) return;
  try {
    if (sessionStorage.getItem(CLE_SOURCE)) return;
    const s = sourceDeVisite(location.href, document.referrer, location.origin);
    if (s) sessionStorage.setItem(CLE_SOURCE, JSON.stringify(s));
  } catch {
    // Stockage refusé (navigation privée stricte) : la commande partira sans source.
  }
}

export function sourceMemorisee(): SourceVisite | null {
  if (consentement() !== true) return null;
  try {
    return lireSourceVisite(JSON.parse(sessionStorage.getItem(CLE_SOURCE) ?? "null"));
  } catch {
    return null;
  }
}

/** Le visiteur refuse : sa source est oubliée. */
export function oublierSource(): void {
  try {
    sessionStorage.removeItem(CLE_SOURCE);
  } catch {
    // Rien à oublier.
  }
}
