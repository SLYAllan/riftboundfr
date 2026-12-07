"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatEuros, lireEuros, type PalierFidelite } from "@/lib/boutique";
import type { CodeAdmin } from "@/lib/boutique-codes";
import { BOUTON, BOUTON_FORT, CHAMP, ChampUnite, appel } from "../ui";

function Message({ texte }: { texte: string | null }) {
  return texte ? <p role="status" className="rounded-lg bg-surface-raised px-3 py-2 text-sm text-ink">{texte}</p> : null;
}

const valeurCode = (c: CodeAdmin) => (c.pourcentage != null ? `${c.pourcentage} %` : c.montant != null ? formatEuros(c.montant) : "?");

const enEuros = (c: number) => (c / 100).toFixed(2).replace(".", ",");

export function FormulaireFidelite({ initial }: { initial: { paliers: PalierFidelite[]; minimum: number | null; jours: number } }) {
  const router = useRouter();
  const [paliers, setPaliers] = useState(initial.paliers.map((p) => ({ seuil: enEuros(p.seuil), offert: enEuros(p.offert) })));
  const [minimum, setMinimum] = useState(initial.minimum == null ? "" : enEuros(initial.minimum));
  const [jours, setJours] = useState(String(initial.jours));
  const [message, setMessage] = useState<string | null>(null);
  const majPalier = (i: number, cle: "seuil" | "offert", v: string) => setPaliers((x) => x.map((p, j) => (j === i ? { ...p, [cle]: v } : p)));

  async function enregistrer() {
    const lus = paliers.map((p) => ({ seuil: lireEuros(p.seuil), offert: lireEuros(p.offert) }));
    if (lus.some((p) => p.seuil == null || p.offert == null)) return setMessage("Un palier est illisible (montants en euros).");
    const j = Number(jours);
    const m = minimum.trim() ? lireEuros(minimum) : null;
    if (!Number.isInteger(j) || j < 1 || j > 365) return setMessage("Durée : de 1 à 365 jours.");
    if (minimum.trim() && m == null) return setMessage("Montant minimum illisible.");
    const r = await appel("/api/admin/boutique/reglages", {
      method: "PATCH",
      body: JSON.stringify({ loyaltyTiers: lus, loyaltyMinOrder: m, loyaltyDays: j }),
    });
    setMessage(r.ok ? (lus.length ? "Fidélité enregistrée." : "Fidélité coupée : aucun palier.") : r.erreur);
    if (r.ok) router.refresh();
  }

  return (
    <section className="max-w-3xl space-y-3">
      <h2 className="text-xl font-bold text-ink">Fidélité</h2>
      <p className="text-sm text-ink-muted">
        Quand tu marques une commande expédiée, l&apos;acheteur reçoit par mail un code du palier atteint par ses articles
        (code de réduction déduit), valable une fois, pour une commande suivante. Le panier lui montre ce que sa commande
        rapporte. Aucun palier : rien ne part.
      </p>
      {paliers.map((p, i) => (
        <div key={i} className="flex flex-wrap items-end gap-2">
          <label className="flex flex-col gap-1 text-sm text-ink-muted">Commande dès (€)
            <ChampUnite unite="€" className="w-32" inputMode="decimal" value={p.seuil} onChange={(e) => majPalier(i, "seuil", e.target.value)} />
          </label>
          <label className="flex flex-col gap-1 text-sm text-ink-muted">Offert sur la suivante (€)
            <ChampUnite unite="€" className="w-32" inputMode="decimal" value={p.offert} onChange={(e) => majPalier(i, "offert", e.target.value)} />
          </label>
          <button className={BOUTON} aria-label="Retirer ce palier" onClick={() => setPaliers((x) => x.filter((_, j) => j !== i))}>×</button>
        </div>
      ))}
      <button className={BOUTON} onClick={() => setPaliers((x) => [...x, { seuil: "", offert: "" }])}>Ajouter un palier</button>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm text-ink-muted">Code utilisable dès (€ d&apos;articles, vide = toujours)
          <ChampUnite unite="€" inputMode="decimal" value={minimum} onChange={(e) => setMinimum(e.target.value)} />
        </label>
        <label className="flex flex-col gap-1 text-sm text-ink-muted">Code valable (jours)
          <ChampUnite unite="jours" inputMode="numeric" value={jours} onChange={(e) => setJours(e.target.value)} />
        </label>
      </div>
      <button className={BOUTON_FORT} onClick={enregistrer}>Enregistrer la fidélité</button>
      <Message texte={message} />
    </section>
  );
}

export function FormulaireCodes({ codes, fidelite, erreur }: { codes: CodeAdmin[]; fidelite: CodeAdmin[]; erreur: string | null }) {
  const router = useRouter();
  const [f, setF] = useState({ code: "", genre: "pourcentage", valeur: "", minimum: "", plafond: "", expire: "" });
  const [message, setMessage] = useState<string | null>(null);
  const maj = (cle: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((x) => ({ ...x, [cle]: e.target.value }));

  async function creer() {
    const valeur = f.genre === "pourcentage" ? Number(f.valeur) : lireEuros(f.valeur);
    const minimum = f.minimum.trim() ? lireEuros(f.minimum) : null;
    if (valeur == null || Number.isNaN(valeur)) return setMessage("Valeur illisible.");
    if (f.minimum.trim() && minimum == null) return setMessage("Montant minimum illisible.");
    const r = await appel("/api/admin/boutique/codes", {
      method: "POST",
      body: JSON.stringify({
        code: f.code, minimum, plafond: f.plafond.trim() || null, expire: f.expire || null,
        ...(f.genre === "pourcentage" ? { pourcentage: valeur } : { montant: valeur }),
      }),
    });
    setMessage(r.ok ? `Code ${f.code.toUpperCase()} créé.` : r.erreur);
    if (r.ok) {
      setF({ code: "", genre: "pourcentage", valeur: "", minimum: "", plafond: "", expire: "" });
      router.refresh();
    }
  }

  async function couper(c: CodeAdmin) {
    if (!confirm(`Couper le code ${c.code} ? Il ne marchera plus.`)) return;
    const r = await appel("/api/admin/boutique/codes", { method: "PATCH", body: JSON.stringify({ id: c.id }) });
    setMessage(r.ok ? `Code ${c.code} coupé.` : r.erreur);
    if (r.ok) router.refresh();
  }

  const tableau = (liste: CodeAdmin[]) => (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[40rem] text-sm">
        <thead className="text-left text-ink-muted">
          <tr>
            <th className="py-2 pr-3 font-medium">Code</th><th className="py-2 pr-3 font-medium">Réduction</th>
            <th className="py-2 pr-3 font-medium">Dès</th><th className="py-2 pr-3 font-medium">Utilisé</th>
            <th className="py-2 pr-3 font-medium">Jusqu&apos;au</th><th />
          </tr>
        </thead>
        <tbody className="divide-y divide-hairline">
          {liste.map((c) => (
            <tr key={c.id} className={c.actif ? "" : "text-ink-muted"}>
              <td className="py-2 pr-3 font-semibold">{c.code}{!c.actif && " (coupé)"}</td>
              <td className="py-2 pr-3 tabular-nums">{valeurCode(c)}</td>
              <td className="py-2 pr-3 tabular-nums">{c.minimum != null ? formatEuros(c.minimum) : "-"}</td>
              <td className="py-2 pr-3 tabular-nums">{c.utilisations}{c.plafond != null ? ` / ${c.plafond}` : ""}</td>
              <td className="py-2 pr-3">{c.expire ? new Date(c.expire).toLocaleDateString("fr-FR") : "-"}</td>
              <td className="py-2 text-right">{c.actif && <button className={BOUTON} onClick={() => couper(c)}>Couper</button>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold text-ink">Codes de réduction</h2>
      <p className="max-w-3xl text-sm text-ink-muted">
        Un code retire un pourcentage ou un montant des articles, jamais de la livraison, une seule fois par commande. Ils
        vivent chez Stripe, qui tient le plafond, la date de fin et le décompte. L&apos;acheteur le saisit dans le panier.
      </p>
      <Message texte={erreur ?? message} />
      <div className="grid max-w-4xl gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <label className="flex flex-col gap-1 text-sm text-ink-muted">Code
          <input className={`${CHAMP} uppercase`} value={f.code} onChange={maj("code")} placeholder="BIENVENUE" />
        </label>
        <label className="flex flex-col gap-1 text-sm text-ink-muted">Type
          <select className={CHAMP} value={f.genre} onChange={maj("genre")}><option value="pourcentage">Pourcentage</option><option value="montant">Montant (€)</option></select>
        </label>
        <label className="flex flex-col gap-1 text-sm text-ink-muted">{f.genre === "pourcentage" ? "Pourcentage" : "Montant (€)"}
          <ChampUnite unite={f.genre === "pourcentage" ? "%" : "€"} inputMode="decimal" value={f.valeur} onChange={maj("valeur")} />
        </label>
        <label className="flex flex-col gap-1 text-sm text-ink-muted">Dès (€, optionnel)
          <ChampUnite unite="€" inputMode="decimal" value={f.minimum} onChange={maj("minimum")} />
        </label>
        <label className="flex flex-col gap-1 text-sm text-ink-muted">Utilisations max
          <input className={CHAMP} inputMode="numeric" value={f.plafond} onChange={maj("plafond")} />
        </label>
        <label className="flex flex-col gap-1 text-sm text-ink-muted">Jusqu&apos;au
          <input className={CHAMP} type="date" value={f.expire} onChange={maj("expire")} />
        </label>
      </div>
      <button className={BOUTON_FORT} onClick={creer} disabled={!f.code.trim() || !f.valeur.trim()}>Créer le code</button>
      {codes.length === 0 ? <p className="text-sm text-ink-secondary">Aucun code.</p> : tableau(codes)}
      {fidelite.length > 0 && (
        <details className="text-sm">
          <summary className="cursor-pointer text-ink-secondary">Codes de fidélité envoyés ({fidelite.length})</summary>
          <div className="mt-2">{tableau(fidelite)}</div>
        </details>
      )}
    </section>
  );
}
