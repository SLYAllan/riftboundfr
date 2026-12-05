"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { Bouton } from "@/components/bouton";
import { SUJETS_CONTACT } from "@/lib/boutique";

const champ = "mt-1 h-11 w-full rounded-lg border border-hairline-field bg-surface px-3 text-ink";

export function FormulaireContact({ initial }: { initial?: { sujet: string; message: string } }) {
  const [saisie, setSaisie] = useState({ nom: "", email: "", commande: "", sujet: initial?.sujet ?? "", message: initial?.message ?? "", site: "" });
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [parti, setParti] = useState(false);
  const maj = (cle: keyof typeof saisie) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setSaisie((s) => ({ ...s, [cle]: e.target.value }));

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    setEnvoi(true);
    setErreur(null);
    try {
      const r = await fetch("/api/boutique/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(saisie) });
      const d = await r.json().catch(() => null);
      if (!r.ok || d?.ok !== true) setErreur(d?.error ?? `L'envoi a échoué (${r.status}).`);
      else setParti(true);
    } catch {
      setErreur("Le serveur ne répond pas. Réessaie dans un instant.");
    }
    setEnvoi(false);
  }

  if (parti) {
    return (
      <p role="status" className="mt-6 max-w-2xl rounded-xl border border-hairline bg-surface p-5 text-ink">
        Message envoyé. La réponse arrivera à <strong>{saisie.email}</strong>.
      </p>
    );
  }

  return (
    <form onSubmit={envoyer} className="mt-6 grid max-w-2xl gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm text-ink-secondary">Nom
          <input required maxLength={100} autoComplete="name" value={saisie.nom} onChange={maj("nom")} className={champ} />
        </label>
        <label className="text-sm text-ink-secondary">Adresse mail
          <input required type="email" maxLength={200} autoComplete="email" value={saisie.email} onChange={maj("email")} className={champ} />
        </label>
        <label className="text-sm text-ink-secondary">Sujet
          <select required value={saisie.sujet} onChange={maj("sujet")} className={champ}>
            <option value="" disabled>Choisir</option>
            {SUJETS_CONTACT.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label className="text-sm text-ink-secondary">Numéro de commande (si tu en as un)
          <input maxLength={40} value={saisie.commande} onChange={maj("commande")} placeholder="F000123" className={champ} />
        </label>
      </div>
      <label className="text-sm text-ink-secondary">Message
        <textarea required minLength={10} maxLength={5000} rows={6} value={saisie.message} onChange={maj("message")} className={`${champ} h-auto py-2`} />
      </label>
      {/* Invisible pour un humain, rempli par les robots : la route l'écarte. */}
      <input type="text" name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" value={saisie.site} onChange={maj("site")} className="hidden" />
      {erreur && <p role="alert" className="text-sm text-ink"><span className="mr-2 inline-block size-2 rounded-full bg-corail align-middle" aria-hidden="true" />{erreur}</p>}
      <div>
        <Bouton type="submit" disabled={envoi} icone={<Send />}>{envoi ? "Envoi…" : "Envoyer"}</Bouton>
      </div>
    </form>
  );
}
