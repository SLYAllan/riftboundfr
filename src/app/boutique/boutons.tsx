"use client";

import { useEffect, useState } from "react";
import { Check, Plus, ShoppingCart } from "lucide-react";
import Link from "@/components/lien";
import { ajouterAuPanier, ecouterPanier, lirePanier } from "@/lib/panier";

export function BoutonPanier({
  listingId, disponible, titre, large = false, verbe = "Ajouter",
}: { listingId: string; disponible: number | null; titre: string; large?: boolean; verbe?: string }) {
  const [etat, setEtat] = useState<"repos" | "ajoute" | "plein">("repos");
  function ajouter() {
    const deja = lirePanier().find((l) => l.listingId === listingId)?.quantity ?? 0;
    if (disponible != null && deja >= disponible) return setEtat("plein");
    ajouterAuPanier(listingId);
    setEtat("ajoute");
    setTimeout(() => setEtat("repos"), 1500);
  }
  const texte = etat === "ajoute" ? "Ajouté" : etat === "plein" ? "Stock au panier" : verbe;
  return (
    <button
      type="button"
      onClick={ajouter}
      aria-label={etat === "repos" ? `Ajouter ${titre} au panier` : texte}
      aria-live="polite"
      data-suivi="boutique_ajout_panier"
      className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-semibold transition-colors ${
        etat === "repos" ? "bg-arcane text-canvas hover:bg-arcane-light" : "bg-surface-raised text-ink"
      } ${large ? "w-full" : "min-w-28"}`}
    >
      {etat === "ajoute" ? <Check className="h-4 w-4" aria-hidden="true" /> : etat === "repos" ? <Plus className="h-4 w-4" aria-hidden="true" /> : null}
      {texte}
    </button>
  );
}

function useNombreAuPanier(): number {
  const [n, setN] = useState(0);
  useEffect(() => {
    const maj = () => setN(lirePanier().reduce((s, l) => s + l.quantity, 0));
    maj();
    return ecouterPanier(maj);
  }, []);
  return n;
}

export function LienPanier() {
  const n = useNombreAuPanier();
  return (
    <Link href="/boutique/panier" className="inline-flex h-10 items-center gap-2 rounded-lg border border-hairline-field px-3 text-sm font-semibold text-ink hover:bg-surface-raised">
      <ShoppingCart className="h-4 w-4" aria-hidden="true" />
      Panier
      {n > 0 && <span className="rounded-full bg-gold px-2 text-xs font-bold tabular-nums text-canvas">{n}</span>}
    </Link>
  );
}

/** Sur téléphone, le panier reste à portée du pouce dès qu'il n'est plus vide. */
export function BarrePanierMobile() {
  const n = useNombreAuPanier();
  if (n === 0) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-hairline bg-surface/95 p-3 backdrop-blur md:hidden" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
      <Link href="/boutique/panier" className="flex h-12 items-center justify-center gap-2 rounded-lg bg-arcane font-semibold text-canvas">
        <ShoppingCart className="h-5 w-5" aria-hidden="true" />
        Voir le panier ({n})
      </Link>
    </div>
  );
}
