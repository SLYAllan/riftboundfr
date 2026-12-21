"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Check, Plus, ShoppingCart, SlidersHorizontal, X } from "lucide-react";
import Link from "@/components/lien";
import { formatEuros } from "@/lib/boutique";
import { ajouterAuPanier, codeEnregistre, ecouterPanier, lirePanier } from "@/lib/panier";
import { itemGa, paramsArticles } from "@/lib/ga-ecommerce";
import { envoyerGa } from "@/lib/mesure-boutique";

/** Ce que le tiroir montre de l'article qu'on vient d'ajouter. */
export interface AjoutPanier {
  titre: string;
  details: string;
  prix: number | null;
  image: string | null;
  quantite: number;
}
const EVENEMENT_AJOUT = "boutique-ajout";

export function BoutonPanier({
  listingId, disponible, titre, verbe = "Ajouter au panier", choixQuantite = false, max = null, apercu, pleineLargeur = true,
}: {
  listingId: string;
  disponible: number | null;
  titre: string;
  verbe?: string;
  choixQuantite?: boolean;
  max?: number | null;
  apercu: Omit<AjoutPanier, "quantite">;
  pleineLargeur?: boolean;
}) {
  const [quantite, setQuantite] = useState(1);
  const [message, setMessage] = useState<string | null>(null);
  const plafond = Math.min(disponible ?? 99, max ?? 99, 20);

  function ajouter() {
    const deja = lirePanier().find((l) => l.listingId === listingId)?.quantity ?? 0;
    const voulu = Math.min(quantite, plafond - deja);
    if (voulu < 1) {
      setMessage(max != null && deja >= max ? `Limité à ${max} par commande` : "Tout le stock est déjà au panier");
      return;
    }
    ajouterAuPanier(listingId, voulu);
    envoyerGa("add_to_cart", paramsArticles([itemGa({ id: listingId, titre, prix: apercu.prix }, voulu)]));
    setMessage(null);
    window.dispatchEvent(new CustomEvent<AjoutPanier>(EVENEMENT_AJOUT, { detail: { ...apercu, quantite: voulu } }));
  }

  return (
    <div className={pleineLargeur ? "w-full" : ""}>
      <div className="flex gap-2">
        {choixQuantite && plafond > 1 && (
          <select
            aria-label={`Quantité de ${titre}`}
            value={quantite}
            onChange={(e) => setQuantite(Number(e.target.value))}
            className="h-11 border border-hairline-field bg-surface px-2 text-sm tabular-nums text-ink"
          >
            {Array.from({ length: plafond }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        )}
        <button
          type="button"
          onClick={ajouter}
          data-suivi="boutique_ajout_panier"
          className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 bg-corail px-4 text-sm font-bold text-canvas transition-colors hover:bg-corail-light"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          {verbe}
        </button>
      </div>
      {message && <p role="status" className="mt-1 text-xs text-ink-muted">{message}</p>}
    </div>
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
    <Link href="/boutique/panier" className="inline-flex h-11 items-center gap-2 border border-hairline-field px-3 text-sm font-semibold text-ink hover:bg-surface-raised">
      <ShoppingCart className="h-4 w-4" aria-hidden="true" />
      Panier
      {n > 0 && <span className="rounded-full bg-corail px-2 text-xs font-bold tabular-nums text-canvas">{n}</span>}
    </Link>
  );
}

/**
 * Le tiroir qui s'ouvre à chaque ajout : on reste sur la page, on voit ce qui est
 * parti au panier. Plein écran sur téléphone. Un <dialog> natif tient le focus et
 * la touche Échap.
 */
export function TiroirPanier() {
  const ref = useRef<HTMLDialogElement>(null);
  const [ajout, setAjout] = useState<AjoutPanier | null>(null);
  const [panier, setPanier] = useState<{ sousTotal: number | null; seuil: number | null } | null>(null);

  useEffect(() => {
    async function ouvrir(e: Event) {
      setAjout((e as CustomEvent<AjoutPanier>).detail);
      ref.current?.showModal();
      setPanier(null);
      try {
        const r = await fetch("/api/boutique/panier", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lignes: lirePanier(), code: codeEnregistre() || undefined }) });
        const d = await r.json().catch(() => null);
        // La livraison offerte se juge code déduit, comme au panier et au paiement.
        if (r.ok && d && "sousTotal" in d) {
          setPanier({ sousTotal: d.sousTotal == null ? null : d.sousTotal - (d.reduction?.montant ?? 0), seuil: d.seuilLivraisonOfferte ?? null });
        }
      } catch {
        // Sans réponse, le tiroir montre l'article ajouté sans la barre de livraison.
      }
    }
    window.addEventListener(EVENEMENT_AJOUT, ouvrir);
    return () => window.removeEventListener(EVENEMENT_AJOUT, ouvrir);
  }, []);

  const fermer = () => ref.current?.close();
  // Le tiroir vit dans le layout, qui reste monté d'une page de la boutique à l'autre :
  // « Voir le panier » changeait de page et laissait le volet ouvert par-dessus.
  const chemin = usePathname();
  useEffect(() => ref.current?.close(), [chemin]);
  const reste = panier?.seuil != null && panier.sousTotal != null ? panier.seuil - panier.sousTotal : null;

  return (
    <dialog
      ref={ref}
      aria-labelledby="tiroir-titre"
      onClick={(e) => e.target === ref.current && fermer()}
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-none bg-surface p-0 text-ink backdrop:bg-black/60 sm:w-[400px] sm:border-l sm:border-hairline"
    >
      <div className="flex h-full flex-col p-5">
        <div className="flex items-center justify-between">
          <p id="tiroir-titre" className="flex items-center gap-2 font-semibold text-ink">
            <Check className="h-5 w-5 text-success" aria-hidden="true" /> Ajouté au panier
          </p>
          <button onClick={fermer} aria-label="Fermer" className="flex h-11 w-11 items-center justify-center text-ink-muted hover:bg-surface-raised hover:text-ink">
            <X className="h-5 w-5" />
          </button>
        </div>
        {ajout && (
          <div className="mt-5 flex gap-4">
            <div className="h-28 w-20 shrink-0 overflow-hidden bg-surface-raised">
              {ajout.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={ajout.image} alt="" className="h-full w-full object-contain" />
              )}
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-ink">{ajout.titre}</p>
              <p className="text-sm text-ink-muted">{ajout.details}</p>
              <p className="mt-1 text-sm tabular-nums text-ink-secondary">
                {ajout.quantite} × {ajout.prix != null ? formatEuros(ajout.prix) : ""}
              </p>
            </div>
          </div>
        )}
        {reste != null && (
          <div className="mt-6">
            <p className="text-sm text-ink-secondary">
              {reste > 0 ? <>Plus que <strong className="tabular-nums text-ink">{formatEuros(reste)}</strong> pour la livraison offerte.</> : "La livraison est offerte."}
            </p>
            <div className="mt-2 h-1 overflow-hidden bg-surface-raised">
              <div className="h-full bg-arcane" style={{ width: `${Math.min(100, Math.round(((panier!.sousTotal ?? 0) / panier!.seuil!) * 100))}%` }} />
            </div>
          </div>
        )}
        <div className="mt-auto grid gap-2 pt-6">
          <Link href="/boutique/panier" className="flex h-12 items-center justify-center bg-arcane font-semibold text-canvas hover:bg-arcane-light">
            Voir le panier
          </Link>
          <button onClick={fermer} className="h-12 border border-hairline-field font-semibold text-ink hover:bg-surface-raised">
            Continuer mes achats
          </button>
        </div>
      </div>
    </dialog>
  );
}

/** Sur téléphone, le panier reste à portée du pouce dès qu'il n'est plus vide. */
export function BarrePanierMobile() {
  const n = useNombreAuPanier();
  if (n === 0) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-hairline bg-surface p-3 md:hidden" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
      <Link href="/boutique/panier" className="flex h-12 items-center justify-center gap-2 bg-arcane font-semibold text-canvas">
        <ShoppingCart className="h-5 w-5" aria-hidden="true" />
        Voir le panier ({n})
      </Link>
    </div>
  );
}

/** Les filtres sur téléphone : un bouton collé en haut ouvre une feuille par le bas. */
export function FiltresMobile({ actifs, resultats, children }: { actifs: number; resultats: number; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap border border-hairline-field bg-surface px-4 text-sm font-semibold text-ink md:hidden"
      >
        <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
        Filtres{actifs ? ` (${actifs})` : ""}
      </button>
      <dialog
        ref={ref}
        aria-label="Filtres"
        onClick={(e) => {
          if (e.target === ref.current) ref.current?.close();
          // Un filtre est un lien : il recharge la liste, la feuille se ferme avec.
          if ((e.target as HTMLElement).closest("a")) ref.current?.close();
        }}
        className="m-0 mt-auto max-h-[85dvh] w-full max-w-none bg-surface p-0 text-ink backdrop:bg-black/60"
      >
        <div className="flex items-center justify-between border-b border-hairline px-4 py-2">
          <p className="font-semibold">Filtres</p>
          <button onClick={() => ref.current?.close()} aria-label="Fermer" className="flex h-11 w-11 items-center justify-center text-ink-muted hover:text-ink">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="max-h-[60dvh] overflow-y-auto p-4">{children}</div>
        <div className="border-t border-hairline p-4" style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}>
          <button onClick={() => ref.current?.close()} className="h-12 w-full bg-arcane font-semibold text-canvas">
            Voir {resultats} résultat{resultats > 1 ? "s" : ""}
          </button>
        </div>
      </dialog>
    </>
  );
}

/** Le grand visuel d'une fiche : un clic l'ouvre en plein écran. */
export function ZoomImage({ src, grand, alt, holo }: { src: string; grand: string; alt: string; holo: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" onClick={() => ref.current?.showModal()} aria-label={`Agrandir ${alt}`} className={`tuile-produit mx-auto block w-full max-w-[440px] ${holo ? "tuile-holo" : ""}`}>
        <span className="tuile-visuel block overflow-hidden bg-surface-raised">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={alt} fetchPriority="high" className="aspect-[744/1039] h-auto w-full object-contain" />
        </span>
      </button>
      <dialog ref={ref} onClick={() => ref.current?.close()} aria-label={alt} className="m-auto max-h-[95dvh] max-w-[95vw] bg-transparent p-0 backdrop:bg-black/85">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={grand} alt={alt} className="max-h-[95dvh] w-auto object-contain" />
      </dialog>
    </>
  );
}

/**
 * Le filtre de prix : deux curseurs liés à deux champs. Les champs portent les noms
 * envoyés par le formulaire ; sans JavaScript, ils marchent seuls.
 */
export function FiltrePrix({ min, max, plafond }: { min: string; max: string; plafond: number }) {
  const [bas, setBas] = useState(min);
  const [haut, setHaut] = useState(max);
  const nombre = (v: string, defaut: number) => {
    const n = Number(v.replace(",", "."));
    return v.trim() && Number.isFinite(n) ? n : defaut;
  };
  const champ = "h-11 w-full min-w-0 border border-hairline-field bg-surface px-2 text-sm text-ink md:h-9";
  return (
    <div className="space-y-2">
      <div className="space-y-1">
        <input
          type="range" min={0} max={plafond} step={1} aria-label="Prix minimum (curseur)" className="w-full accent-arcane"
          value={Math.min(nombre(bas, 0), plafond)}
          onChange={(e) => setBas(String(Math.min(Number(e.target.value), nombre(haut, plafond))))}
        />
        <input
          type="range" min={0} max={plafond} step={1} aria-label="Prix maximum (curseur)" className="w-full accent-arcane"
          value={Math.min(nombre(haut, plafond), plafond)}
          onChange={(e) => setHaut(String(Math.max(Number(e.target.value), nombre(bas, 0))))}
        />
      </div>
      <div className="flex items-center gap-2">
        <input name="prixMin" inputMode="decimal" value={bas} onChange={(e) => setBas(e.target.value)} placeholder="min" aria-label="Prix minimum" className={champ} />
        <span className="text-ink-muted" aria-hidden="true">à</span>
        <input name="prixMax" inputMode="decimal" value={haut} onChange={(e) => setHaut(e.target.value)} placeholder="max" aria-label="Prix maximum" className={champ} />
        <button className="h-11 shrink-0 bg-surface-raised px-3 text-sm text-ink md:h-9">OK</button>
      </div>
    </div>
  );
}

export function AlerteStock({ listingId }: { listingId: string }) {
  const [email, setEmail] = useState("");
  const [etat, setEtat] = useState<"repos" | "envoi" | "ok">("repos");
  const [erreur, setErreur] = useState<string | null>(null);
  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    setEtat("envoi");
    try {
      const r = await fetch("/api/boutique/alerte", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ listingId, email }) });
      const d = await r.json().catch(() => null);
      if (!r.ok || d?.ok !== true) {
        setEtat("repos");
        return setErreur(d?.error ?? `Inscription impossible (${r.status}).`);
      }
      setEtat("ok");
    } catch {
      setEtat("repos");
      setErreur("Le serveur ne répond pas. Réessaie dans un instant.");
    }
  }
  if (etat === "ok") return <p role="status" className="text-sm text-success">C&apos;est noté : tu recevras un mail dès son retour.</p>;
  return (
    <form onSubmit={envoyer} className="space-y-2">
      <label htmlFor="alerte-email" className="text-sm text-ink-secondary">Épuisé. Laisse ton mail, on te prévient dès son retour.</label>
      <div className="flex gap-2">
        <input
          id="alerte-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="h-11 min-w-0 flex-1 border border-hairline-field bg-surface px-3 text-ink"
          placeholder="ton@mail.fr"
        />
        <button disabled={etat === "envoi"} className="h-11 shrink-0 bg-arcane px-4 text-sm font-semibold text-canvas disabled:opacity-50">
          Me prévenir du retour
        </button>
      </div>
      {erreur && <p role="alert" className="text-sm text-error">{erreur}</p>}
    </form>
  );
}
