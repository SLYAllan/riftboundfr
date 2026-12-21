"use client";

import { useState } from "react";
import { formatEuros } from "@/lib/boutique";
import { ajouterAuPanier } from "@/lib/panier";
import { itemGa, paramsArticles } from "@/lib/ga-ecommerce";
import { envoyerGa } from "@/lib/mesure-boutique";

interface Ligne { listingId: string; nom: string; details: string; prix: number; quantite: number; max: number; image: string | null }

/** Le bloc « En stock chez nous » : quantités ajustables, un seul bouton pour tout ajouter. */
export function AjoutDeck({ lignes }: { lignes: Ligne[] }) {
  const [q, setQ] = useState(() => Object.fromEntries(lignes.map((l) => [l.listingId, l.quantite])));
  const total = lignes.reduce((s, l) => s + l.prix * (q[l.listingId] ?? 0), 0);
  const nombre = lignes.reduce((s, l) => s + (q[l.listingId] ?? 0), 0);

  function toutAjouter() {
    for (const l of lignes) if (q[l.listingId] > 0) ajouterAuPanier(l.listingId, q[l.listingId]);
    // Le deck entier en un clic : la liste porte ce nom dans GA, pour le distinguer d'un ajout seul.
    envoyerGa("add_to_cart", paramsArticles(
      lignes.filter((l) => q[l.listingId] > 0).map((l) => itemGa({ id: l.listingId, titre: l.nom, prix: l.prix }, q[l.listingId])),
      { item_list_name: "Deck complet" },
    ));
    window.dispatchEvent(new CustomEvent("boutique-ajout", {
      detail: { titre: `${nombre} carte${nombre > 1 ? "s" : ""} du deck`, details: "Ajoutées en une fois", prix: total, image: lignes[0]?.image ?? null, quantite: 1 },
    }));
  }

  return (
    <div className="mt-4 border border-hairline bg-surface">
      <ul className="divide-y divide-hairline">
        {lignes.map((l) => (
          <li key={l.listingId} className="flex items-center gap-3 p-3">
            <div className="h-[67px] w-12 shrink-0 overflow-hidden bg-surface-raised">
              {l.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={l.image} alt="" className="h-full w-full object-contain" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-ink">{l.nom}</p>
              <p className="text-sm text-ink-muted">{l.details}, {formatEuros(l.prix)} l&apos;unité</p>
            </div>
            <div className="flex items-center gap-1">
              <button className="h-11 w-11 bg-surface-raised text-ink" aria-label={`Une de moins : ${l.nom}`} onClick={() => setQ((x) => ({ ...x, [l.listingId]: Math.max(0, x[l.listingId] - 1) }))}>−</button>
              <span className="w-7 text-center tabular-nums text-ink">{q[l.listingId]}</span>
              <button className="h-11 w-11 bg-surface-raised text-ink disabled:opacity-40" aria-label={`Une de plus : ${l.nom}`} disabled={q[l.listingId] >= l.max} onClick={() => setQ((x) => ({ ...x, [l.listingId]: Math.min(l.max, x[l.listingId] + 1) }))}>+</button>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline p-4">
        <p className="text-ink"><span className="font-bold tabular-nums">{formatEuros(total)}</span> <span className="text-sm text-ink-muted">pour {nombre} carte{nombre > 1 ? "s" : ""}</span></p>
        <button onClick={toutAjouter} disabled={nombre === 0} className="h-12 bg-arcane px-5 font-semibold text-canvas hover:bg-arcane-light disabled:opacity-50" data-suivi="boutique_ajout_deck">
          Tout ajouter au panier
        </button>
      </div>
    </div>
  );
}
