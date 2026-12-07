"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "@/components/lien";
import { CANAUX, NOM_CANAL, STATUTS, formatEuros, type Canal, type Statut } from "@/lib/boutique";
import { BOUTON, BOUTON_FORT, CHAMP, appel } from "./ui";

interface Ligne {
  id: string;
  title: string;
  type: "SEALED" | "SINGLE";
  setCode: string | null;
  language: string;
  condition: string | null;
  variant: string;
  price: number | null;
  quantity: number;
  reservedQuantity: number;
  channel: Canal;
  status: Statut;
  isPreorder: boolean;
  image: string | null;
}

type Consignes = { id: string; title: string; consignes: { texte: string; lien: string | null }[] }[];

const NOM_STATUT: Record<Statut, string> = { DRAFT: "Brouillon", AVAILABLE: "En vente", SOLD_OUT: "Épuisé", ARCHIVED: "Archivé" };

export function ArticlesAdmin({ articles, sansIdCardmarket }: { articles: Ligne[]; sansIdCardmarket: string[] }) {
  const router = useRouter();
  const [choisis, setChoisis] = useState<Set<string>>(new Set());
  const [consignes, setConsignes] = useState<Consignes>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);

  async function groupe(corps: { channel?: Canal; status?: Statut }, ids = [...choisis]) {
    if (ids.length === 0) return;
    setOccupe(true);
    const r = await appel<{ modifies: number; refus: string[]; consignes: Consignes }>("/api/admin/boutique/articles", {
      method: "PATCH",
      body: JSON.stringify({ ids, ...corps }),
    });
    setOccupe(false);
    if (!r.ok) return setMessage(r.erreur);
    setMessage(`${r.data.modifies} article(s) modifié(s).${r.data.refus.length ? ` Refusés : ${r.data.refus.join(" ; ")}` : ""}`);
    if (r.data.consignes.length) setConsignes(r.data.consignes);
    router.refresh();
  }

  async function quantite(a: Ligne, delta: number) {
    const r = await appel(`/api/admin/boutique/articles/${a.id}`, {
      method: "PATCH",
      body: JSON.stringify({ quantity: Math.max(0, a.quantity + delta), quantiteLue: a.quantity }),
    });
    if (!r.ok) return setMessage(r.erreur);
    router.refresh();
  }

  async function importer(fichier: File) {
    setOccupe(true);
    const r = await appel<{ crees: number; refus: string[] }>("/api/admin/boutique/import", {
      method: "POST",
      body: await fichier.text(),
      headers: { "Content-Type": "text/csv" },
    });
    setOccupe(false);
    if (!r.ok) return setMessage(r.erreur);
    setMessage(`${r.data.crees} article(s) importé(s).${r.data.refus.length ? ` Refus : ${r.data.refus.join(" ; ")}` : ""}`);
    router.refresh();
  }

  const basculer = (id: string) =>
    setChoisis((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Link href="/admin/boutique/article/nouveau" className={`${BOUTON_FORT} inline-flex items-center`}>Nouvel article</Link>
        <label className={`${BOUTON} inline-flex cursor-pointer items-center`}>
          Importer un CSV
          <input type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => e.target.files?.[0] && importer(e.target.files[0])} />
        </label>
        <a href="/api/admin/boutique/export?format=cardnexus" className={`${BOUTON} inline-flex items-center`}>Export CSV CardNexus</a>
      </div>
      {sansIdCardmarket.length > 0 && (
        <p className="text-sm text-warning">
          {sansIdCardmarket.length} article(s) CardNexus sans identifiant Cardmarket ne partiront pas dans l&apos;export :{" "}
          {sansIdCardmarket.slice(0, 8).join(", ")}{sansIdCardmarket.length > 8 ? "…" : ""}
        </p>
      )}
      <p className="text-xs text-ink-muted">
        Colonnes du CSV d&apos;import : nom, extension, numéro, langue, état, variante, prix, quantité, canal (séparateur virgule ou point-virgule).
      </p>

      {message && <p role="status" className="rounded-lg bg-surface-raised px-3 py-2 text-sm text-ink">{message}</p>}

      {consignes.length > 0 && (
        <div className="rounded-xl border border-warning p-4 text-sm">
          <div className="mb-2 flex items-center justify-between">
            <p className="font-semibold text-ink">À faire à la main</p>
            <button className="text-ink-muted hover:text-ink" onClick={() => setConsignes([])}>Fermer</button>
          </div>
          <ul className="space-y-1">
            {consignes.map((c) => c.consignes.map((x, i) => (
              <li key={c.id + i} className="text-ink-secondary">
                <span className="text-ink">{c.title}</span> : {x.texte}
                {x.lien && <> (<a href={x.lien} target="_blank" rel="noopener" className="text-arcane underline">ouvrir</a>)</>}
              </li>
            )))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-ink-muted">{choisis.size} sélectionné(s) :</span>
        <select className={CHAMP} defaultValue="" disabled={!choisis.size || occupe} onChange={(e) => { if (e.target.value) groupe({ channel: e.target.value as Canal }); e.target.value = ""; }}>
          <option value="">Passer en canal…</option>
          {CANAUX.map((c) => <option key={c} value={c}>{NOM_CANAL[c]}</option>)}
        </select>
        <select className={CHAMP} defaultValue="" disabled={!choisis.size || occupe} onChange={(e) => { if (e.target.value) groupe({ status: e.target.value as Statut }); e.target.value = ""; }}>
          <option value="">Passer en statut…</option>
          {STATUTS.map((s) => <option key={s} value={s}>{NOM_STATUT[s]}</option>)}
        </select>
      </div>

      <div tabIndex={0} role="region" aria-label="Articles de la boutique" className="overflow-x-auto rounded-xl border border-hairline bg-surface">
        <table className="w-full min-w-[900px] text-sm">
          <thead>
            <tr className="border-b border-hairline text-left text-ink-muted">
              <th className="px-3 py-2">
                <input
                  type="checkbox"
                  aria-label="Tout sélectionner"
                  checked={articles.length > 0 && choisis.size === articles.length}
                  onChange={(e) => setChoisis(e.target.checked ? new Set(articles.map((a) => a.id)) : new Set())}
                />
              </th>
              <th className="px-3 py-2">Article</th>
              <th className="px-3 py-2">Détails</th>
              <th className="px-3 py-2">Prix</th>
              <th className="px-3 py-2">Quantité</th>
              <th className="px-3 py-2">Canal</th>
              <th className="px-3 py-2">Statut</th>
            </tr>
          </thead>
          <tbody>
            {articles.map((a) => (
              <tr key={a.id} className="border-b border-hairline last:border-0 hover:bg-surface-raised">
                <td className="px-3 py-2">
                  <input type="checkbox" aria-label={`Sélectionner ${a.title}`} checked={choisis.has(a.id)} onChange={() => basculer(a.id)} />
                </td>
                <td className="px-3 py-2">
                  <div className="flex items-center gap-2">
                    {a.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={a.image} alt="" className="h-12 w-9 rounded object-cover" loading="lazy" />
                    ) : <span className="h-12 w-9 rounded bg-surface-overlay" />}
                    <Link href={`/admin/boutique/article/${a.id}`} className="text-ink hover:text-arcane">
                      {a.title}{a.isPreorder && <span className="ml-1 text-xs text-corail">précommande</span>}
                    </Link>
                  </div>
                </td>
                <td className="px-3 py-2 text-ink-secondary">
                  {[a.type === "SEALED" ? "Scellé" : null, a.setCode, a.language, a.condition, a.variant !== "NORMAL" ? a.variant : null].filter(Boolean).join(" · ")}
                </td>
                <td className={`px-3 py-2 ${a.price == null ? "text-warning" : "text-ink"}`}>{a.price == null ? "À pricer" : formatEuros(a.price)}</td>
                <td className="px-3 py-2">
                  <div className="flex items-center gap-1">
                    <button className="h-7 w-7 rounded bg-surface-raised text-ink" aria-label={`Retirer un ${a.title}`} onClick={() => quantite(a, -1)}>−</button>
                    <span className="w-8 text-center tabular-nums text-ink">{a.quantity}</span>
                    <button className="h-7 w-7 rounded bg-surface-raised text-ink" aria-label={`Ajouter un ${a.title}`} onClick={() => quantite(a, 1)}>+</button>
                    {a.reservedQuantity > 0 && <span className="text-xs text-ink-muted">({a.reservedQuantity} réservé)</span>}
                  </div>
                </td>
                <td className="px-3 py-2">
                  <select className={CHAMP} value={a.channel} aria-label={`Canal de ${a.title}`} onChange={(e) => groupe({ channel: e.target.value as Canal }, [a.id])}>
                    {CANAUX.map((c) => <option key={c} value={c}>{NOM_CANAL[c]}</option>)}
                  </select>
                </td>
                <td className="px-3 py-2">
                  <select className={CHAMP} value={a.status} aria-label={`Statut de ${a.title}`} onChange={(e) => groupe({ status: e.target.value as Statut }, [a.id])}>
                    {STATUTS.map((s) => <option key={s} value={s}>{NOM_STATUT[s]}</option>)}
                  </select>
                </td>
              </tr>
            ))}
            {articles.length === 0 && (
              <tr><td colSpan={7} className="px-3 py-8 text-center text-ink-muted">Aucun article</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
