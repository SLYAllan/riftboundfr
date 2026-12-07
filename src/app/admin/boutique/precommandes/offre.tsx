"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { lireEuros, type OffrePrecommande } from "@/lib/boutique";
import { BOUTON_FORT, CHAMP, ChampUnite, appel } from "../ui";

const enEuros = (c: number) => (c / 100).toFixed(2).replace(".", ",");

/** L'offre des précommandes : une barre dans le panier, puis une réduction ou un cadeau dès le seuil. */
export function FormulaireOffrePrecommande({ initial }: { initial: OffrePrecommande | null }) {
  const router = useRouter();
  const [f, setF] = useState({
    actif: initial?.actif ?? false,
    seuil: initial ? enEuros(initial.seuil) : "",
    genre: initial?.genre ?? "cadeau",
    valeur: initial ? (initial.genre === "montant" ? enEuros(initial.valeur) : initial.genre === "pourcentage" ? String(initial.valeur) : "") : "",
    cadeau: initial?.cadeau ?? "",
  });
  const [message, setMessage] = useState<string | null>(null);

  async function enregistrer() {
    const seuil = lireEuros(f.seuil);
    const valeur = f.genre === "montant" ? lireEuros(f.valeur) : f.genre === "pourcentage" ? Number(f.valeur) : 0;
    if (seuil == null) return setMessage("Seuil illisible (en euros).");
    if (valeur == null || Number.isNaN(valeur)) return setMessage("Réduction illisible.");
    const r = await appel("/api/admin/boutique/reglages", {
      method: "PATCH",
      body: JSON.stringify({ preorderOffer: { actif: f.actif, seuil, genre: f.genre, valeur, cadeau: f.cadeau } }),
    });
    setMessage(r.ok ? (f.actif ? "Offre enregistrée et affichée." : "Offre enregistrée, coupée.") : r.erreur);
    if (r.ok) router.refresh();
  }

  return (
    <section className="max-w-3xl space-y-3 rounded-xl border border-hairline bg-surface p-4">
      <h2 className="text-lg font-bold text-ink">Offre des précommandes</h2>
      <p className="text-sm text-ink-muted">
        Dans un panier de précommandes, une barre montre ce qu&apos;il reste à ajouter. Le seuil atteint, la réduction
        s&apos;applique au paiement, ou le cadeau s&apos;ajoute à la commande (tu le vois sur la commande, à glisser dans le
        colis). Un code de réduction et l&apos;offre ne se cumulent pas : la plus forte est gardée.
      </p>
      <label className="flex items-center gap-2 text-sm text-ink">
        <input type="checkbox" checked={f.actif} onChange={(e) => setF((x) => ({ ...x, actif: e.target.checked }))} />
        Afficher l&apos;offre
      </label>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="flex flex-col gap-1 text-sm text-ink-muted">Dès (€ de précommandes)
          <ChampUnite unite="€" inputMode="decimal" value={f.seuil} onChange={(e) => setF((x) => ({ ...x, seuil: e.target.value }))} />
        </label>
        <label className="flex flex-col gap-1 text-sm text-ink-muted">Ce qui est offert
          <select className={CHAMP} value={f.genre} onChange={(e) => setF((x) => ({ ...x, genre: e.target.value as OffrePrecommande["genre"] }))}>
            <option value="cadeau">Un cadeau</option>
            <option value="montant">Une réduction en euros</option>
            <option value="pourcentage">Une réduction en pourcentage</option>
          </select>
        </label>
        {f.genre === "cadeau" ? (
          <label className="flex flex-col gap-1 text-sm text-ink-muted">Le cadeau
            <input className={CHAMP} value={f.cadeau} onChange={(e) => setF((x) => ({ ...x, cadeau: e.target.value }))} placeholder="un booster Origins" />
          </label>
        ) : (
          <label className="flex flex-col gap-1 text-sm text-ink-muted">{f.genre === "montant" ? "Réduction (€)" : "Réduction (%)"}
            <ChampUnite unite={f.genre === "montant" ? "€" : "%"} inputMode="decimal" value={f.valeur} onChange={(e) => setF((x) => ({ ...x, valeur: e.target.value }))} />
          </label>
        )}
      </div>
      <button className={BOUTON_FORT} onClick={enregistrer}>Enregistrer l&apos;offre</button>
      {message && <p role="status" className="rounded-lg bg-surface-raised px-3 py-2 text-sm text-ink">{message}</p>}
    </section>
  );
}
