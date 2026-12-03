"use client";

import { useState } from "react";
import { Bouton } from "@/components/bouton";
import { Check } from "lucide-react";

interface Props {
  commande: string;
  cle: string;
  numero: string;
  nom: string;
  email: string;
  articles: { id: string; libelle: string }[];
}

type Recu = { texte: string; email: string; accuseEnvoye: boolean };

const champ = "mt-1 h-11 w-full rounded-lg border border-hairline-field bg-surface px-3 text-ink";

export function FormulaireRetractation({ commande, cle, numero, nom, email, articles }: Props) {
  const [saisie, setSaisie] = useState({ nom, email, articles: articles.map((a) => a.id) });
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [recu, setRecu] = useState<Recu | null>(null);

  async function confirmer(e: React.FormEvent) {
    e.preventDefault();
    setEnvoi(true);
    setErreur(null);
    try {
      const r = await fetch("/api/boutique/retractation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ commande, cle, ...saisie }),
      });
      const d = await r.json().catch(() => null);
      if (!r.ok || typeof d?.texte !== "string") {
        setErreur(d?.error ?? `L'envoi a échoué (${r.status}).`);
      } else {
        setRecu(d as Recu);
      }
    } catch {
      setErreur("Le serveur ne répond pas. Réessaie dans un instant.");
    }
    setEnvoi(false);
  }

  if (recu) {
    return (
      <div role="status" className="mt-8 max-w-2xl">
        <p className="font-semibold text-success">Ta rétractation est enregistrée.</p>
        <p className="mt-2 text-ink-secondary">
          {recu.accuseEnvoye
            ? `L'accusé de réception vient de partir à ${recu.email}.`
            : `Le mail d'accusé de réception à ${recu.email} n'est pas parti. Garde une copie du texte ci-dessous : nous te l'enverrons.`}
        </p>
        <p className="mt-4 whitespace-pre-line rounded-xl border border-hairline bg-surface p-5 text-sm text-ink">{recu.texte}</p>
      </div>
    );
  }

  return (
    <form onSubmit={confirmer} className="mt-8 grid max-w-2xl gap-4">
      <p className="text-ink">Commande {numero}</p>
      <fieldset className="rounded-xl border border-hairline bg-surface p-4">
        <legend className="px-1 text-sm font-medium text-ink">Articles concernés</legend>
        {articles.map((a) => (
          <label key={a.id} className="flex min-h-11 items-center gap-3 text-sm text-ink">
            <input
              type="checkbox"
              checked={saisie.articles.includes(a.id)}
              onChange={(e) =>
                setSaisie((s) => ({ ...s, articles: e.target.checked ? [...s.articles, a.id] : s.articles.filter((x) => x !== a.id) }))
              }
            />
            {a.libelle}
          </label>
        ))}
      </fieldset>
      <label className="text-sm font-medium text-ink">
        Nom et prénom
        <input required maxLength={100} autoComplete="name" value={saisie.nom} onChange={(e) => setSaisie((s) => ({ ...s, nom: e.target.value }))} className={champ} />
      </label>
      <label className="text-sm font-medium text-ink">
        Mail où recevoir l&apos;accusé de réception
        <input required type="email" maxLength={200} autoComplete="email" value={saisie.email} onChange={(e) => setSaisie((s) => ({ ...s, email: e.target.value }))} className={champ} />
      </label>
      {erreur && <p role="alert" className="text-sm text-corail">{erreur}</p>}
      <div>
        <Bouton type="submit" disabled={envoi} icone={<Check />}>{envoi ? "Envoi…" : "Confirmer la rétractation"}</Bouton>
      </div>
    </form>
  );
}
