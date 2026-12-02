"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "@/components/lien";
import { formatEuros, type LignePanier } from "@/lib/boutique";
import { ecouterPanier, ecrirePanier, lirePanier } from "@/lib/panier";
import { resized } from "@/lib/utils";

interface ArticleServeur {
  id: string;
  title: string;
  price: number | null;
  image: string | null;
  isPreorder: boolean;
  releaseDate: string | null;
  disponible: number | null;
  enVente: boolean;
}
interface Reponse { articles: ArticleServeur[]; erreur: string | null; sousTotal: number | null }

export function Panier() {
  // null tant que le localStorage n'est pas lu : le rendu serveur n'y a pas accès.
  const [lignes, setLignes] = useState<LignePanier[] | null>(null);
  const [serveur, setServeur] = useState<Reponse | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [paiement, setPaiement] = useState(false);

  const relire = useCallback(async () => {
    const actuelles = lirePanier();
    setLignes(actuelles);
    if (actuelles.length === 0) return setServeur({ articles: [], erreur: null, sousTotal: null });
    try {
      const r = await fetch("/api/boutique/panier", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lignes: actuelles }) });
      const data = await r.json().catch(() => null);
      if (!r.ok || !Array.isArray(data?.articles)) return setErreur(data?.error ?? `Le panier n'a pas pu être relu (${r.status}).`);
      setErreur(null);
      setServeur(data);
    } catch {
      setErreur("Le serveur ne répond pas. Réessaie dans un instant.");
    }
  }, []);

  useEffect(() => {
    relire();
    return ecouterPanier(relire);
  }, [relire]);

  function changer(id: string, quantite: number) {
    ecrirePanier(lirePanier().map((l) => (l.listingId === id ? { ...l, quantity: quantite } : l)));
  }

  async function payer() {
    setPaiement(true);
    setErreur(null);
    try {
      const r = await fetch("/api/boutique/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lignes: lirePanier() }) });
      const data = await r.json().catch(() => null);
      if (!r.ok || typeof data?.url !== "string") {
        setPaiement(false);
        return setErreur(data?.error ?? `Le paiement n'a pas pu démarrer (${r.status}).`);
      }
      // Même onglet : un nouvel onglet ouvert après un appel réseau reste vide sur iPhone.
      window.location.assign(data.url);
    } catch {
      setPaiement(false);
      setErreur("Le serveur ne répond pas. Réessaie dans un instant.");
    }
  }

  if (lignes === null) return <p className="mt-8 text-ink-muted">Chargement du panier…</p>;
  if (lignes.length === 0) {
    return (
      <p className="mt-8 text-ink-secondary">
        Ton panier est vide. <Link href="/boutique" className="font-semibold text-arcane underline">Retour à la boutique</Link>
      </p>
    );
  }

  const parId = new Map(serveur?.articles.map((a) => [a.id, a]));
  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
      <ul className="divide-y divide-hairline rounded-xl border border-hairline bg-surface">
        {lignes.map((l) => {
          const a = parId.get(l.listingId);
          return (
            <li key={l.listingId} className="flex items-center gap-4 p-4">
              <div className="h-20 w-14 shrink-0 overflow-hidden rounded bg-surface-raised">
                {a?.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={resized(a.image, 56)} alt="" className="h-full w-full object-contain" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">{a?.title ?? (serveur ? "Article retiré de la vente" : "…")}</p>
                {a?.isPreorder && <p className="text-xs text-gold">Précommande{a.releaseDate ? `, sortie prévue le ${new Date(a.releaseDate).toLocaleDateString("fr-FR")}` : ""}</p>}
                {a && !a.enVente && <p className="text-xs text-error">Plus en vente</p>}
                {a?.price != null && <p className="text-sm tabular-nums text-ink-secondary">{formatEuros(a.price)} l&apos;unité</p>}
              </div>
              <div className="flex items-center gap-1">
                <button className="h-9 w-9 rounded-lg bg-surface-raised text-ink" aria-label="Retirer un exemplaire" onClick={() => changer(l.listingId, l.quantity - 1)}>−</button>
                <span className="w-8 text-center tabular-nums text-ink">{l.quantity}</span>
                <button
                  className="h-9 w-9 rounded-lg bg-surface-raised text-ink disabled:opacity-40"
                  aria-label="Ajouter un exemplaire"
                  disabled={a?.disponible != null && l.quantity >= a.disponible}
                  onClick={() => changer(l.listingId, l.quantity + 1)}
                >+</button>
              </div>
            </li>
          );
        })}
      </ul>

      <aside className="h-fit space-y-4 rounded-xl border border-hairline bg-surface p-5">
        <div className="flex items-baseline justify-between">
          <span className="text-ink-secondary">Sous-total</span>
          <span className="text-xl font-bold tabular-nums text-ink">{serveur?.sousTotal != null ? formatEuros(serveur.sousTotal) : "…"}</span>
        </div>
        <p className="text-xs text-ink-muted">Les frais de port se choisissent à l&apos;étape suivante, avec ton adresse.</p>
        {(erreur || serveur?.erreur) && <p role="alert" className="text-sm text-error">{erreur ?? serveur?.erreur}</p>}
        <button
          className="h-11 w-full rounded-lg bg-arcane font-semibold text-canvas hover:bg-arcane-light disabled:opacity-50"
          disabled={paiement || !serveur || !!serveur.erreur}
          onClick={payer}
          data-suivi="boutique_paiement"
        >
          {paiement ? "Redirection vers le paiement…" : "Payer"}
        </button>
        <p className="text-xs text-ink-muted">
          Paiement sécurisé par Stripe. En payant, tu acceptes nos <Link href="/cgv" className="underline">conditions générales de vente</Link>.
        </p>
      </aside>
    </div>
  );
}
