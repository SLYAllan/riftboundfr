"use client";

import type { InputHTMLAttributes } from "react";
import Link from "@/components/lien";

export const CHAMP =
  "h-9 rounded-lg border border-hairline-field bg-surface px-2 text-sm text-ink focus:outline-2 focus:outline-offset-1 focus:outline-arcane";
export const BOUTON =
  "h-9 rounded-lg border border-hairline-field bg-surface-raised px-3 text-sm text-ink hover:bg-surface-overlay disabled:opacity-50";
export const BOUTON_FORT =
  "h-9 rounded-lg bg-arcane px-3 text-sm font-semibold text-canvas hover:bg-arcane-light disabled:opacity-50";

/**
 * Un champ de mesure, son unité écrite dedans, à droite : « Poids en grammes » au-dessus du
 * champ ne se lisait pas, Allan se demandait si c'étaient des grammes ou des kilos. Le libellé
 * garde l'unité pour les lecteurs d'écran ; celle du champ leur est cachée. `className`
 * règle la largeur.
 */
export function ChampUnite({ unite, className = "", style, ...props }: InputHTMLAttributes<HTMLInputElement> & { unite: string }) {
  return (
    <span className={`relative flex ${className}`}>
      <input {...props} className={`${CHAMP} w-full min-w-0`} style={{ paddingRight: `calc(${unite.length}ch + 1rem)`, ...style }} />
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-sm text-ink-muted">{unite}</span>
    </span>
  );
}

/**
 * Un appel d'API de l'admin. Vérifie `r.ok` puis la forme, et rend l'erreur en
 * clair : un `.json()` aveugle mettait `{ error }` dans l'état et cassait le rendu.
 */
export async function appel<T>(url: string, init?: RequestInit): Promise<{ ok: true; data: T } | { ok: false; erreur: string }> {
  try {
    const r = await fetch(url, {
      ...init,
      headers: init?.body && typeof init.body === "string" ? { "Content-Type": "application/json", ...init.headers } : init?.headers,
    });
    const data = await r.json().catch(() => null);
    if (!r.ok) return { ok: false, erreur: (data && typeof data.error === "string" && data.error) || `Erreur ${r.status}` };
    if (data === null || typeof data !== "object") return { ok: false, erreur: "Réponse illisible du serveur" };
    return { ok: true, data: data as T };
  } catch {
    return { ok: false, erreur: "Le serveur ne répond pas" };
  }
}

const ONGLETS = [
  { href: "/admin/boutique", label: "Articles" },
  { href: "/admin/boutique/commandes", label: "Commandes" },
  { href: "/admin/boutique/paniers", label: "Paniers" },
  { href: "/admin/boutique/stats", label: "Stats" },
  { href: "/admin/boutique/precommandes", label: "Précommandes" },
  { href: "/admin/boutique/prebuilds", label: "Prébuilds" },
  { href: "/admin/boutique/livraison", label: "Livraison" },
  { href: "/admin/boutique/codes", label: "Codes et fidélité" },
  { href: "/admin/boutique/reglages", label: "Réglages et accès" },
];

export function OngletsBoutique({ actif }: { actif: string }) {
  return (
    <nav className="flex flex-wrap gap-2" aria-label="Boutique">
      {ONGLETS.map((o) => (
        <Link
          key={o.href}
          href={o.href}
          aria-current={o.href === actif ? "page" : undefined}
          className={`rounded-lg px-3 py-1.5 text-sm ${o.href === actif ? "bg-arcane text-canvas" : "bg-surface-raised text-ink-secondary hover:text-ink"}`}
        >
          {o.label}
        </Link>
      ))}
    </nav>
  );
}
