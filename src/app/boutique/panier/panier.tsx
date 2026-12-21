"use client";

import { useCallback, useEffect, useState } from "react";
import { Lock, Trash2 } from "lucide-react";
import Link from "@/components/lien";
import { formatEuros, type LignePanier, type PointRelais } from "@/lib/boutique";
import { ChoixPointRelais, pointEnregistre } from "./point-relais";
import { codeEnregistre, ecouterPanier, ecrirePanier, enregistrerCode, lirePanier } from "@/lib/panier";
import { resized } from "@/lib/utils";
import { itemGa, paramsArticles } from "@/lib/ga-ecommerce";
import { envoyerGa, idsGa, sourceMemorisee } from "@/lib/mesure-boutique";

interface ArticleServeur {
  id: string;
  title: string;
  details: string;
  price: number | null;
  image: string | null;
  isPreorder: boolean;
  releaseDate: string | null;
  disponible: number | null;
  maxPerOrder: number | null;
  enVente: boolean;
}
interface Reponse {
  articles: ArticleServeur[];
  erreur: string | null;
  mixte: boolean;
  sousTotal: number | null;
  livraisonDes: number | null;
  seuilLivraisonOfferte: number | null;
  reseauxRelais: string[];
  code: { code: string; reduction: number } | null;
  codeErreur: string | null;
  reduction: { source: "code" | "offre"; montant: number } | null;
  offrePrecommande: { seuil: number; libelle: string; atteinte: boolean; reste: number; reduction: number; cadeau: string | null } | null;
  fidelite: { offert: number; prochain: { seuil: number; offert: number } | null } | null;
}


export function Panier() {
  // null tant que le localStorage n'est pas lu : le rendu serveur n'y a pas accès.
  const [lignes, setLignes] = useState<LignePanier[] | null>(null);
  const [serveur, setServeur] = useState<Reponse | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [paiement, setPaiement] = useState(false);
  const [point, setPoint] = useState<PointRelais | null>(null);
  const [saisieCode, setSaisieCode] = useState("");

  const relire = useCallback(async () => {
    const actuelles = lirePanier();
    setLignes(actuelles);
    if (actuelles.length === 0) return setServeur(null);
    try {
      const r = await fetch("/api/boutique/panier", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lignes: actuelles, code: codeEnregistre() || undefined }) });
      const data = await r.json().catch(() => null);
      if (!r.ok || !Array.isArray(data?.articles)) return setErreur(data?.error ?? `Le panier n'a pas pu être relu (${r.status}).`);
      setErreur(null);
      setServeur(data);
      setPoint(pointEnregistre(Array.isArray(data.reseauxRelais) ? data.reseauxRelais : []));
    } catch {
      setErreur("Le serveur ne répond pas. Réessaie dans un instant.");
    }
  }, []);

  // Une micro-tâche après le montage : le localStorage n'existe pas au rendu serveur,
  // et un setState dans le corps même de l'effet referait un rendu en cascade.
  useEffect(() => {
    void Promise.resolve().then(relire);
    return ecouterPanier(relire);
  }, [relire]);

  function appliquerCode(e: React.FormEvent) {
    e.preventDefault();
    enregistrerCode(saisieCode.trim());
    setSaisieCode("");
    void relire();
  }
  function retirerCode() {
    enregistrerCode(null);
    void relire();
  }

  function changer(id: string, quantite: number) {
    const avant = lirePanier().find((l) => l.listingId === id)?.quantity ?? 0;
    const a = serveur?.articles.find((x) => x.id === id);
    if (a && quantite !== avant) {
      const item = itemGa({ id, titre: a.title, prix: a.price }, Math.abs(quantite - avant));
      envoyerGa(quantite < avant ? "remove_from_cart" : "add_to_cart", paramsArticles([item]));
    }
    ecrirePanier(lirePanier().map((l) => (l.listingId === id ? { ...l, quantity: quantite } : l)));
  }

  /** Panier mixte : on garde l'une des deux moitiés, l'autre se commandera ensuite. */
  function garder(precommandes: boolean) {
    const parId = new Map(serveur?.articles.map((a) => [a.id, a]));
    ecrirePanier(lirePanier().filter((l) => (parId.get(l.listingId)?.isPreorder ?? false) === precommandes));
  }

  async function payer() {
    setPaiement(true);
    setErreur(null);
    try {
      const lues = lirePanier();
      const parId = new Map(serveur?.articles.map((a) => [a.id, a]));
      envoyerGa("begin_checkout", paramsArticles(
        lues.flatMap((l) => { const a = parId.get(l.listingId); return a ? [itemGa({ id: a.id, titre: a.title, prix: a.price }, l.quantity)] : []; }),
        serveur?.code?.code ? { coupon: serveur.code.code } : {},
      ));
      // Source de la visite et identifiants GA : vides sans l'accord du bandeau.
      const mesure = { source: sourceMemorisee(), ga: await idsGa() };
      const r = await fetch("/api/boutique/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lignes: lues, pointRelais: point, code: serveur?.code?.code, ...mesure }) });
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
      <div className="mt-8 border border-dashed border-hairline-field p-8 text-center">
        <p className="text-ink">Ton panier est vide.</p>
        <Link href="/boutique" className="mt-4 inline-flex h-11 items-center bg-arcane px-4 text-sm font-semibold text-canvas">Voir la boutique</Link>
      </div>
    );
  }

  const parId = new Map(serveur?.articles.map((a) => [a.id, a]));
  // La livraison offerte se juge code déduit, comme au paiement.
  const paye = serveur?.sousTotal != null ? serveur.sousTotal - (serveur.reduction?.montant ?? 0) : null;
  const reste = serveur?.seuilLivraisonOfferte != null && paye != null ? serveur.seuilLivraisonOfferte - paye : null;
  const total = serveur?.sousTotal != null && serveur.livraisonDes != null ? serveur.sousTotal - (serveur.reduction?.montant ?? 0) + serveur.livraisonDes : null;

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
      <div className="space-y-4">
        {serveur?.mixte && (
          <div role="alert" className="border border-corail p-4 text-sm">
            <p className="text-ink">
              Une précommande se paie à part : elle part à sa date de sortie, le reste part tout de suite. Garde une moitié, tu commanderas l&apos;autre ensuite.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button onClick={() => garder(false)} className="h-11 bg-surface-raised px-4 font-semibold text-ink">Garder les articles en stock</button>
              <button onClick={() => garder(true)} className="h-11 bg-surface-raised px-4 font-semibold text-ink">Garder les précommandes</button>
            </div>
          </div>
        )}
        <ul className="divide-y divide-hairline border border-hairline bg-surface">
          {lignes.map((l) => {
            const a = parId.get(l.listingId);
            const plafond = Math.min(a?.disponible ?? 99, a?.maxPerOrder ?? 99);
            return (
              <li key={l.listingId} className="flex gap-4 p-4">
                <div className="h-24 w-[68px] shrink-0 overflow-hidden bg-surface-raised">
                  {a?.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={resized(a.image, 68)} alt="" className="h-full w-full object-contain" />
                  )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <p className="font-semibold text-ink">{a?.title ?? (serveur ? "Article retiré de la vente" : "…")}</p>
                  {a && <p className="text-sm text-ink-muted">{a.details}</p>}
                  {a?.isPreorder && <p className="text-sm text-corail">Précommande{a.releaseDate ? `, sortie prévue le ${new Date(a.releaseDate).toLocaleDateString("fr-FR", { timeZone: "UTC" })}` : ""}</p>}
                  {a && !a.enVente && <p className="text-sm text-error">Plus en vente : retire-le pour continuer.</p>}
                  <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                    <div className="flex items-center gap-1">
                      <button className="h-11 w-11 bg-surface-raised text-ink" aria-label="Retirer un exemplaire" onClick={() => changer(l.listingId, l.quantity - 1)}>−</button>
                      <span className="w-8 text-center tabular-nums text-ink" aria-label="Quantité">{l.quantity}</span>
                      <button className="h-11 w-11 bg-surface-raised text-ink disabled:opacity-40" aria-label="Ajouter un exemplaire" disabled={l.quantity >= plafond} onClick={() => changer(l.listingId, l.quantity + 1)}>+</button>
                      <button className="ml-1 flex h-11 w-11 items-center justify-center text-ink-muted hover:text-error" aria-label="Supprimer du panier" onClick={() => changer(l.listingId, 0)}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    {a?.price != null && <span className="font-bold tabular-nums text-ink">{formatEuros(a.price * l.quantity)}</span>}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <aside className="h-fit space-y-4 border border-hairline bg-surface p-5 lg:sticky lg:top-24">
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between"><dt className="text-ink-secondary">Sous-total</dt><dd className="tabular-nums text-ink">{serveur?.sousTotal != null ? formatEuros(serveur.sousTotal) : "…"}</dd></div>
          {serveur?.code && (
            <div className="flex justify-between">
              <dt className="text-ink-secondary">
                Code {serveur.code.code}{" "}
                <button type="button" onClick={retirerCode} className="text-xs text-ink-muted underline hover:text-ink">retirer</button>
              </dt>
              <dd className="tabular-nums text-ink">{serveur.reduction?.source === "code" ? `-${formatEuros(serveur.code.reduction)}` : "non cumulé"}</dd>
            </div>
          )}
          {serveur?.reduction?.source === "offre" && (
            <div className="flex justify-between">
              <dt className="text-ink-secondary">Offre précommande</dt>
              <dd className="tabular-nums text-ink">-{formatEuros(serveur.reduction.montant)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-ink-secondary">Livraison estimée</dt>
            <dd className="tabular-nums text-ink">{serveur?.livraisonDes != null ? (serveur.livraisonDes === 0 ? "Offerte" : `dès ${formatEuros(serveur.livraisonDes)}`) : "…"}</dd>
          </div>
          <div className="flex justify-between border-t border-hairline pt-2 text-base font-bold">
            <dt className="text-ink">Total estimé</dt><dd className="tabular-nums text-ink">{total != null ? formatEuros(total) : "…"}</dd>
          </div>
        </dl>
        {serveur?.offrePrecommande && (
          <div className="border border-hairline p-3 text-sm">
            <p className="text-ink">
              {serveur.offrePrecommande.atteinte
                ? <>Offert : <strong>{serveur.offrePrecommande.libelle}</strong></>
                : <>Plus que <strong className="tabular-nums">{formatEuros(serveur.offrePrecommande.reste)}</strong> de précommandes pour <strong>{serveur.offrePrecommande.libelle}</strong></>}
            </p>
            <div className="mt-2 h-1 overflow-hidden bg-surface-raised">
              <div className="h-full bg-arcane" style={{ width: `${Math.min(100, Math.round(((serveur.sousTotal ?? 0) / serveur.offrePrecommande.seuil) * 100))}%` }} />
            </div>
            {serveur.code && serveur.reduction?.source === "offre" && <p className="mt-2 text-xs text-ink-muted">L&apos;offre est plus forte que ton code : c&apos;est elle qui s&apos;applique.</p>}
          </div>
        )}
        {serveur?.fidelite && (serveur.fidelite.offert > 0 || serveur.fidelite.prochain) && (
          <p className="text-sm text-ink-secondary">
            {serveur.fidelite.offert > 0 && <>Cette commande te rapporte <strong className="tabular-nums text-ink">{formatEuros(serveur.fidelite.offert)}</strong> sur la prochaine. </>}
            {serveur.fidelite.prochain && <>Dès {formatEuros(serveur.fidelite.prochain.seuil)} d&apos;articles : {formatEuros(serveur.fidelite.prochain.offert)} offerts.</>}
          </p>
        )}
        {reste != null && reste > 0 && (
          <div>
            <p className="text-sm text-ink-secondary">Plus que <strong className="tabular-nums text-ink">{formatEuros(reste)}</strong> pour la livraison offerte.</p>
            <div className="mt-2 h-1 overflow-hidden bg-surface-raised">
              <div className="h-full bg-arcane" style={{ width: `${Math.round(((paye ?? 0) / serveur!.seuilLivraisonOfferte!) * 100)}%` }} />
            </div>
          </div>
        )}
        {!serveur?.code && (
          <form onSubmit={appliquerCode} className="flex gap-2">
            <input aria-label="Code de réduction" placeholder="Code de réduction" autoCapitalize="characters" value={saisieCode} onChange={(e) => setSaisieCode(e.target.value)} className="h-10 min-w-0 flex-1 border border-hairline-field bg-surface px-3 text-sm uppercase text-ink placeholder:normal-case" />
            <button type="submit" disabled={!saisieCode.trim()} className="h-10 border border-hairline-field px-3 text-sm font-semibold text-ink hover:bg-surface-raised disabled:opacity-50">Appliquer</button>
          </form>
        )}
        {serveur?.codeErreur && (
          <p role="alert" className="text-sm text-ink">
            <span className="mr-2 inline-block size-2 rounded-full bg-corail align-middle" aria-hidden="true" />{serveur.codeErreur}{" "}
            <button type="button" onClick={retirerCode} className="underline">Retirer le code</button>
          </p>
        )}
        {serveur && serveur.reseauxRelais?.length > 0 && <ChoixPointRelais reseaux={serveur.reseauxRelais} point={point} onChange={setPoint} />}
        <p className="text-xs text-ink-muted">Lettre suivie pour les cartes seules, colis dès qu&apos;il y a du scellé. Tu choisis le mode à l&apos;étape suivante.</p>
        {(erreur || (serveur?.erreur && !serveur.mixte)) && <p role="alert" className="text-sm text-error">{erreur ?? serveur?.erreur}</p>}
        <button
          className="flex h-12 w-full items-center justify-center gap-2 bg-corail font-bold text-canvas hover:bg-corail-light disabled:opacity-50"
          // Un code refusé bloque le paiement : sinon l'acheteur paierait plein tarif sans s'en rendre compte.
          disabled={paiement || !serveur || !!serveur.erreur || !!serveur.codeErreur}
          onClick={payer}
          data-suivi="boutique_paiement"
        >
          <Lock className="h-4 w-4" aria-hidden="true" />
          {paiement ? "Redirection vers le paiement…" : "Payer"}
        </button>
        <div className="space-y-2 text-xs text-ink-muted">
          {/* Stripe demande de lier sa mention à stripe.com, et seulement près du paiement (stripe.com/legal/marks). */}
          <p>Paiement sécurisé par <a href="https://stripe.com" target="_blank" rel="noopener" className="underline">Stripe</a> : ton numéro de carte ne passe jamais par nous.</p>
          <ul className="flex flex-wrap gap-1.5" aria-label="Moyens de paiement">
            {["Carte bancaire", "Apple Pay", "Google Pay"].map((m) => (
              <li key={m} className="border border-hairline-field px-2 py-1 text-ink-secondary">{m}</li>
            ))}
          </ul>
          <p>En payant, tu acceptes les <Link href="/cgv" className="underline">conditions générales de vente</Link>.</p>
        </div>
      </aside>
    </div>
  );
}
