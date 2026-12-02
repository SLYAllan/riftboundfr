"use client";

import { useState } from "react";

export function BoutonAnnuler({ commande, cle }: { commande: string; cle: string }) {
  const [etat, setEtat] = useState<"repos" | "envoi" | "fait">("repos");
  const [erreur, setErreur] = useState<string | null>(null);
  async function annuler() {
    setEtat("envoi");
    try {
      const r = await fetch("/api/boutique/annuler", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ commande, cle }) });
      const data = await r.json().catch(() => null);
      if (!r.ok || data?.annulee !== true) {
        setEtat("repos");
        return setErreur(data?.error ?? `L'annulation a échoué (${r.status}).`);
      }
      setEtat("fait");
    } catch {
      setEtat("repos");
      setErreur("Le serveur ne répond pas. Réessaie dans un instant.");
    }
  }
  if (etat === "fait") return <p role="status" className="mt-6 font-semibold text-success">Précommande annulée. Le remboursement est parti.</p>;
  return (
    <div className="mt-6 space-y-2">
      <button onClick={annuler} disabled={etat === "envoi"} className="h-11 rounded-lg bg-error px-5 font-semibold text-canvas disabled:opacity-50">
        {etat === "envoi" ? "Annulation…" : "Annuler et être remboursé"}
      </button>
      {erreur && <p role="alert" className="text-sm text-error">{erreur}</p>}
    </div>
  );
}
