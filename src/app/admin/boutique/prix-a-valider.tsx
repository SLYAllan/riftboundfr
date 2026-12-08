"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "@/components/lien";
import { formatEuros } from "@/lib/boutique";
import { BOUTON, BOUTON_FORT, appel } from "./ui";

interface Gele {
  id: string;
  title: string;
  price: number | null;
  pricePending: number;
}

type Bilan = { modifies: number; geles: number; passeesEnFoil: number; sansPrix: string[]; releve: string; avertissement: string | null };

export function PrixAValider({ geles }: { geles: Gele[] }) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);

  async function recalculer() {
    setOccupe(true);
    const r = await appel<Bilan>("/api/admin/boutique/prix", { method: "POST", body: JSON.stringify({ recalculer: true }) });
    setOccupe(false);
    if (!r.ok) return setMessage(r.erreur);
    const b = r.data;
    setMessage(
      [
        `${b.modifies} prix mis à jour, ${b.geles} gelé(s) à valider (relevé du ${new Date(b.releve).toLocaleString("fr-FR")}).`,
        b.passeesEnFoil ? `${b.passeesEnFoil} carte(s) rangée(s) en foil : elles n'existent qu'en foil.` : "",
        b.sansPrix.length ? `Sans prix CardNexus pour cette finition : ${b.sansPrix.join(", ")}.` : "",
        b.avertissement ?? "",
      ].filter(Boolean).join(" "),
    );
    router.refresh();
  }

  async function trancher(id: string, choix: "appliquer" | "garder") {
    const r = await appel("/api/admin/boutique/prix", { method: "POST", body: JSON.stringify({ id, choix }) });
    if (!r.ok) return setMessage(r.erreur);
    router.refresh();
  }

  return (
    <section className="space-y-3 rounded-xl border border-hairline bg-surface p-4" aria-labelledby="prix-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="prix-auto" className="titre-bloc text-base font-semibold text-ink">
            Prix automatiques
            {geles.length > 0 && <span className="ml-2 rounded-full bg-corail px-2 py-0.5 text-xs font-bold text-canvas">{geles.length} à valider</span>}
          </h2>
          <p className="text-sm text-ink-muted">
            Chaque matin : 20 % sous CardNexus, arrondi aux 50 centimes (aux 10 centimes sous 5 €), 0,05 € minimum.
            Les cartes en vente sur CardNexus n&apos;y passent pas. Un prix qui bouge d&apos;au moins 50 % et 1 € reste gelé ici.
          </p>
        </div>
        <button className={BOUTON} disabled={occupe} onClick={recalculer}>{occupe ? "Calcul…" : "Recalculer maintenant"}</button>
      </div>
      {message && <p role="status" className="text-sm text-ink-secondary">{message}</p>}
      {geles.length > 0 && (
        <ul className="divide-y divide-hairline rounded-lg border border-hairline">
          {geles.map((g) => (
            <li key={g.id} className="flex flex-wrap items-center gap-3 px-3 py-2 text-sm">
              <Link href={`/admin/boutique/article/${g.id}`} className="min-w-0 flex-1 truncate text-ink hover:underline">{g.title}</Link>
              <span className="tabular-nums text-ink-secondary">
                {g.price != null ? formatEuros(g.price) : "sans prix"} → <span className="font-semibold text-ink">{formatEuros(g.pricePending)}</span>
              </span>
              <button className={BOUTON_FORT} onClick={() => trancher(g.id, "appliquer")}>Appliquer</button>
              <button className={BOUTON} onClick={() => trancher(g.id, "garder")} title="Garde le prix actuel et coupe le calcul automatique pour cet article">
                Garder mon prix
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
