"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CANAUX, ETATS, LANGUES, NOM_CANAL, NOM_ETAT, NOM_LANGUE, NOM_VARIANTE, STATUTS, VARIANTES, lireEuros,
} from "@/lib/boutique";
import { BOUTON, BOUTON_FORT, CHAMP, ChampUnite, appel } from "../../ui";

interface Carte { id: string; name: string; set: string; riftboundId: string; imageUrl: string | null }

interface Initial {
  id: string;
  type: string;
  title: string;
  setCode: string | null;
  language: string;
  condition: string | null;
  variant: string;
  price: number | null;
  quantity: number;
  images: string[];
  channel: string;
  cardnexusUrl: string | null;
  cardmarketUrl: string | null;
  cardmarketProductId: number | null;
  cardmarketArticleId: string | null;
  ean: string | null;
  isPreorder: boolean;
  releaseDate: string;
  preorderLimit: number | null;
  status: string;
  notes: string | null;
  realPhotos: string[];
  maxPerOrder: number | null;
  weightGrams: number | null;
  deckSlug: string | null;
  accessory: boolean;
  complementIds: string[];
  description: string | null;
  autoPrice: boolean;
  carte: Carte | null;
}

const NOM_STATUT: Record<string, string> = { DRAFT: "Brouillon", AVAILABLE: "En vente", SOLD_OUT: "Épuisé", ARCHIVED: "Archivé" };

export function FormulaireArticle({ initial, candidats }: { initial: Initial | null; candidats: { id: string; title: string; price: number | null; status: string }[] }) {
  const router = useRouter();
  const [f, setF] = useState(() => ({
    type: initial?.type ?? "SINGLE",
    title: initial?.title ?? "",
    setCode: initial?.setCode ?? "",
    language: initial?.language ?? "FR",
    condition: initial?.condition ?? "NM",
    variant: initial?.variant ?? "NORMAL",
    prix: initial?.price != null ? (initial.price / 100).toFixed(2).replace(".", ",") : "",
    quantity: String(initial?.quantity ?? 1),
    images: initial?.images ?? [],
    channel: initial?.channel ?? "DIRECT",
    cardnexusUrl: initial?.cardnexusUrl ?? "",
    cardmarketUrl: initial?.cardmarketUrl ?? "",
    cardmarketProductId: initial?.cardmarketProductId?.toString() ?? "",
    cardmarketArticleId: initial?.cardmarketArticleId ?? "",
    ean: initial?.ean ?? "",
    isPreorder: initial?.isPreorder ?? false,
    releaseDate: initial?.releaseDate ?? "",
    preorderLimit: initial?.preorderLimit?.toString() ?? "",
    status: initial?.status ?? "DRAFT",
    notes: initial?.notes ?? "",
    realPhotos: initial?.realPhotos ?? [],
    maxPerOrder: initial?.maxPerOrder?.toString() ?? "",
    weightGrams: initial?.weightGrams?.toString() ?? "",
    deckSlug: initial?.deckSlug ?? "",
    accessory: initial?.accessory ?? false,
    complementIds: initial?.complementIds ?? [],
    description: initial?.description ?? "",
    autoPrice: initial?.autoPrice ?? true,
  }));
  const [carte, setCarte] = useState<Carte | null>(initial?.carte ?? null);
  const [recherche, setRecherche] = useState("");
  const [resultats, setResultats] = useState<Carte[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const maj = (cle: keyof typeof f) => (e: { target: { value: string } }) => setF((x) => ({ ...x, [cle]: e.target.value }));

  useEffect(() => {
    if (recherche.trim().length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      const r = await fetch(`/api/boutique/cartes?q=${encodeURIComponent(recherche)}`, { signal: ctrl.signal }).catch(() => null);
      if (!r) return;
      if (!r.ok) return setMessage(`Recherche impossible (${r.status})`);
      const data = await r.json().catch(() => null);
      if (Array.isArray(data)) setResultats(data);
    }, 250);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [recherche]);

  function choisirCarte(c: Carte) {
    setCarte(c);
    setResultats([]);
    setRecherche("");
    setF((x) => ({
      ...x,
      title: c.name,
      setCode: c.set,
      images: x.images.length ? x.images : c.imageUrl ? [c.imageUrl] : [],
      variant: /a-\d+$/.test(c.riftboundId) ? "ALT_ART" : c.riftboundId.includes("*") ? "SIGNED" : x.variant,
    }));
  }

  async function envoyerImage(fichier: File, champ: "images" | "realPhotos" = "images") {
    const donnees = new FormData();
    donnees.append("image", fichier);
    const r = await appel<{ url: string }>("/api/admin/boutique/images", { method: "POST", body: donnees });
    if (!r.ok) return setMessage(r.erreur);
    setF((x) => ({ ...x, [champ]: [...x[champ], r.data.url] }));
  }

  async function enregistrer() {
    const price = f.prix.trim() ? lireEuros(f.prix) : null;
    if (f.prix.trim() && price == null) return setMessage("Prix illisible : écris par exemple 12,50.");
    const corps = {
      type: f.type, cardId: f.type === "SINGLE" ? carte?.id ?? null : null, title: f.title, setCode: f.setCode,
      language: f.language, condition: f.type === "SINGLE" ? f.condition : null, variant: f.variant, price,
      quantity: Number(f.quantity), images: f.images, channel: f.isPreorder ? "DIRECT" : f.channel,
      cardnexusUrl: f.cardnexusUrl, cardmarketUrl: f.cardmarketUrl, cardmarketProductId: f.cardmarketProductId,
      cardmarketArticleId: f.cardmarketArticleId, ean: f.ean, isPreorder: f.isPreorder, releaseDate: f.releaseDate,
      preorderLimit: f.preorderLimit, status: f.status, notes: f.notes,
      realPhotos: f.realPhotos, maxPerOrder: f.maxPerOrder, description: f.description, autoPrice: f.autoPrice,
      weightGrams: f.weightGrams,
      deckSlug: f.type === "SEALED" ? f.deckSlug : null,
      accessory: f.type === "SEALED" && f.accessory,
      complementIds: f.complementIds,
      // La quantité en base quand la page a été rendue (rendue à nouveau après chaque
      // enregistrement) : le serveur refuse si une vente l'a changée entre-temps.
      ...(initial ? { quantiteLue: initial.quantity } : {}),
    };
    setOccupe(true);
    const r = initial
      ? await appel<{ consignes: { texte: string; lien: string | null }[]; prevenus: number }>(`/api/admin/boutique/articles/${initial.id}`, { method: "PATCH", body: JSON.stringify(corps) })
      : await appel<{ id: string }>("/api/admin/boutique/articles", { method: "POST", body: JSON.stringify(corps) });
    setOccupe(false);
    if (!r.ok) return setMessage(r.erreur);
    if (!initial) return router.push(`/admin/boutique/article/${(r.data as { id: string }).id}`);
    const d = r.data as { consignes: { texte: string; lien: string | null }[]; prevenus: number };
    setMessage(
      ["Enregistré.", d.prevenus ? `${d.prevenus} acheteur(s) prévenu(s) de la nouvelle date.` : "", ...d.consignes.map((c) => `À faire : ${c.texte}${c.lien ? ` (${c.lien})` : ""}`)]
        .filter(Boolean).join(" "),
    );
    router.refresh();
  }

  async function supprimer() {
    if (!initial || !confirm("Supprimer cet article ? Un article déjà commandé est archivé à la place.")) return;
    const r = await appel(`/api/admin/boutique/articles/${initial.id}`, { method: "DELETE" });
    if (!r.ok) return setMessage(r.erreur);
    router.push("/admin/boutique");
  }

  const champ = (label: string, enfant: React.ReactNode) => (
    <label className="flex flex-col gap-1 text-sm text-ink-muted">{label}{enfant}</label>
  );

  return (
    <div className="max-w-4xl space-y-6">
      {message && <p role="status" className="rounded-lg bg-surface-raised px-3 py-2 text-sm text-ink">{message}</p>}

      <fieldset className="grid gap-4 sm:grid-cols-3">
        {champ("Type", (
          <select className={CHAMP} value={f.type} onChange={maj("type")}>
            <option value="SINGLE">Carte à l&apos;unité</option><option value="SEALED">Scellé</option>
          </select>
        ))}
        {champ("Statut", (
          <select className={CHAMP} value={f.status} onChange={maj("status")}>
            {STATUTS.map((s) => <option key={s} value={s}>{NOM_STATUT[s]}</option>)}
          </select>
        ))}
        {champ("Canal", (
          <select className={CHAMP} value={f.isPreorder ? "DIRECT" : f.channel} onChange={maj("channel")} disabled={f.isPreorder}>
            {CANAUX.map((c) => <option key={c} value={c}>{NOM_CANAL[c]}</option>)}
          </select>
        ))}
      </fieldset>

      {f.type === "SINGLE" && (
        <div className="space-y-2">
          <p className="text-sm text-ink-muted">
            Carte en base : {carte ? <span className="text-ink">{carte.name} ({carte.riftboundId})</span> : "aucune"}
            {carte && <button className="ml-2 text-arcane underline" onClick={() => setCarte(null)}>retirer</button>}
          </p>
          <input className={`${CHAMP} w-full`} placeholder="Chercher une carte par son nom anglais…" value={recherche} onChange={(e) => setRecherche(e.target.value)} />
          {resultats.length > 0 && (
            <ul className="max-h-64 overflow-y-auto rounded-lg border border-hairline bg-surface">
              {resultats.map((c) => (
                <li key={c.id}>
                  <button className="w-full px-3 py-2 text-left text-sm text-ink hover:bg-surface-raised" onClick={() => choisirCarte(c)}>
                    {c.name} <span className="text-ink-muted">{c.riftboundId}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <fieldset className="grid gap-4 sm:grid-cols-3">
        {champ("Titre", <input className={CHAMP} value={f.title} onChange={maj("title")} />)}
        {champ("Extension", <input className={CHAMP} value={f.setCode} onChange={maj("setCode")} placeholder="OGN, VEN…" />)}
        {champ("Langue", (
          <select className={CHAMP} value={f.language} onChange={maj("language")}>
            {LANGUES.map((l) => <option key={l} value={l}>{NOM_LANGUE[l]}</option>)}
          </select>
        ))}
        {f.type === "SINGLE" && champ("État", (
          <select className={CHAMP} value={f.condition} onChange={maj("condition")}>
            {ETATS.map((e) => <option key={e} value={e}>{e} · {NOM_ETAT[e]}</option>)}
          </select>
        ))}
        {champ("Variante", (
          <select className={CHAMP} value={f.variant} onChange={maj("variant")}>
            {VARIANTES.map((v) => <option key={v} value={v}>{NOM_VARIANTE[v]}</option>)}
          </select>
        ))}
        {champ("Prix (€)", (
          <ChampUnite
            unite="€"
            inputMode="decimal"
            value={f.prix}
            // Un prix tapé à la main serait écrasé le lendemain matin : il coupe le calcul.
            onChange={(e) => setF((x) => ({ ...x, prix: e.target.value, autoPrice: false }))}
            placeholder={f.type === "SINGLE" && f.autoPrice ? "calculé chaque matin" : "vide = à pricer"}
          />
        ))}
        {f.type === "SINGLE" && (
          <label className="flex items-center gap-2 self-end pb-2 text-sm text-ink">
            <input type="checkbox" checked={f.autoPrice} onChange={(e) => setF((x) => ({ ...x, autoPrice: e.target.checked }))} />
            Prix auto (20 % sous CardNexus)
          </label>
        )}
        {champ(f.isPreorder && f.preorderLimit ? "Places restantes" : "Quantité", <input className={CHAMP} type="number" min={0} value={f.quantity} onChange={maj("quantity")} />)}
        {f.type === "SEALED" && champ("EAN (code-barres)", <input className={CHAMP} value={f.ean} onChange={maj("ean")} />)}
        {f.type === "SEALED" && (
          <label className="flex items-center gap-2 self-end pb-2 text-sm text-ink">
            <input type="checkbox" checked={f.accessory} onChange={(e) => setF((x) => ({ ...x, accessory: e.target.checked }))} />
            Accessoire (sleeves, deckbox, tapis) : rangé au rayon Accessoires
          </label>
        )}
      </fieldset>

      <fieldset className="space-y-3 rounded-xl border border-hairline p-4">
        <label className="flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" checked={f.isPreorder} onChange={(e) => setF((x) => ({ ...x, isPreorder: e.target.checked }))} />
          Précommande (payée en entier à la commande, toujours en vente directe)
        </label>
        {f.isPreorder && (
          <div className="grid gap-4 sm:grid-cols-2">
            {champ("Sortie prévue", <input className={CHAMP} type="date" value={f.releaseDate} onChange={maj("releaseDate")} />)}
            {champ("Nombre de places (vide = sans limite)", <input className={CHAMP} type="number" min={1} value={f.preorderLimit} onChange={maj("preorderLimit")} />)}
          </div>
        )}
        {initial?.isPreorder && <p className="text-xs text-ink-muted">Changer la date prévient chaque acheteur par mail, avec un lien pour annuler et être remboursé.</p>}
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        {champ("Lien CardNexus (copié depuis Impact)", <input className={CHAMP} value={f.cardnexusUrl} onChange={maj("cardnexusUrl")} placeholder="https://af.cardnexus.link/…" />)}
        {champ("Lien de l'annonce Cardmarket", <input className={CHAMP} value={f.cardmarketUrl} onChange={maj("cardmarketUrl")} placeholder="https://www.cardmarket.com/…" />)}
        {champ("Cardmarket idProduct", <input className={CHAMP} inputMode="numeric" value={f.cardmarketProductId} onChange={maj("cardmarketProductId")} />)}
        {champ("Cardmarket idArticle", <input className={CHAMP} value={f.cardmarketArticleId} onChange={maj("cardmarketArticleId")} />)}
      </fieldset>

      <div className="space-y-2">
        <p className="text-sm text-ink-muted">
          Photos
          {f.type === "SEALED" && (
            <> · même fond pour tout le scellé : pars du <a href="/img/boutique/gabarits/gabarit-produit.psd" download className="text-arcane underline">gabarit Photoshop</a> (1488 × 2078, le format des tuiles)</>
          )}
        </p>
        <div className="flex flex-wrap gap-2">
          {f.images.map((src) => (
            <div key={src} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-28 w-20 rounded object-cover" />
              <button
                className="absolute right-1 top-1 rounded bg-canvas/80 px-1 text-xs text-ink"
                aria-label="Retirer la photo"
                onClick={() => setF((x) => ({ ...x, images: x.images.filter((i) => i !== src) }))}
              >×</button>
            </div>
          ))}
          <label className={`${BOUTON} inline-flex h-28 w-20 cursor-pointer items-center justify-center text-center text-xs`}>
            Ajouter
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => e.target.files?.[0] && envoyerImage(e.target.files[0])} />
          </label>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-sm text-ink-muted">Photos réelles de l&apos;exemplaire (recto puis verso), obligatoires pour mettre en vente au-delà du seuil réglé</p>
        <div className="flex flex-wrap gap-2">
          {f.realPhotos.map((src) => (
            <div key={src} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-28 w-20 rounded object-cover" />
              <button
                className="absolute right-1 top-1 rounded bg-canvas/80 px-1 text-xs text-ink"
                aria-label="Retirer la photo"
                onClick={() => setF((x) => ({ ...x, realPhotos: x.realPhotos.filter((i) => i !== src) }))}
              >×</button>
            </div>
          ))}
          <label className={`${BOUTON} inline-flex h-28 w-20 cursor-pointer items-center justify-center text-center text-xs`}>
            Ajouter
            <input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="sr-only" onChange={(e) => e.target.files?.[0] && envoyerImage(e.target.files[0], "realPhotos")} />
          </label>
        </div>
      </div>

      <fieldset className="grid gap-4 sm:grid-cols-3">
        {champ("Limite par commande (vide = aucune)", <input className={CHAMP} type="number" min={1} value={f.maxPerOrder} onChange={maj("maxPerOrder")} />)}
        {champ(f.type === "SEALED" ? "Poids en grammes (obligatoire pour la vente)" : "Poids en grammes (vide = poids d'une carte)", <ChampUnite unite="g" type="number" min={1} value={f.weightGrams} onChange={maj("weightGrams")} />)}
      </fieldset>
      {f.type === "SEALED" && champ(
        "Deck monté : fin de l'adresse du deck sur le site (/decks/…), sinon vide. La fiche montrera sa liste.",
        <input className={CHAMP} value={f.deckSlug} onChange={maj("deckSlug")} placeholder="viktor-herald-of-the-arcane-top-8-rq-singapour" />,
      )}
      {f.type === "SEALED" && /^[a-z0-9-]+$/.test(f.deckSlug) && f.images.length === 0 && (
        <div className="space-y-1 text-sm text-ink-muted">
          <p>Sans photo, la fiche et la vitrine montrent l&apos;image du deck :</p>
          {/* eslint-disable-next-line @next/next/no-img-element -- image rendue par notre route, pas d'optimisation à attendre */}
          <img src={`/api/decklist-image?slug=${f.deckSlug}&format=apercu`} alt="" width={600} height={315} className="rounded-lg border border-hairline" loading="lazy" />
        </div>
      )}
      <ProduitsComplementaires
        candidats={candidats}
        choisis={f.complementIds}
        onChange={(complementIds) => setF((x) => ({ ...x, complementIds }))}
      />
      {champ("Description publique (contenu d'un scellé, taux de tirage…)", <textarea className={`${CHAMP} h-24 py-1`} value={f.description} onChange={maj("description")} />)}
      {champ("Notes (privées)", <textarea className={`${CHAMP} h-20 py-1`} value={f.notes} onChange={maj("notes")} />)}

      <div className="flex gap-2">
        <button className={BOUTON_FORT} disabled={occupe} onClick={enregistrer}>{initial ? "Enregistrer" : "Créer l'article"}</button>
        {initial && <button className={BOUTON} onClick={supprimer}>Supprimer</button>}
      </div>
    </div>
  );
}

/** Six articles au plus, conseillés sur la fiche dans l'ordre où ils sont cochés. Vide : le bloc ne paraît pas. */
function ProduitsComplementaires({ candidats, choisis, onChange }: {
  candidats: { id: string; title: string; price: number | null; status: string }[];
  choisis: string[];
  onChange: (ids: string[]) => void;
}) {
  const [filtre, setFiltre] = useState("");
  const visibles = candidats.filter((c) => choisis.includes(c.id) || c.title.toLowerCase().includes(filtre.trim().toLowerCase())).slice(0, 40);
  const basculer = (id: string) => onChange(choisis.includes(id) ? choisis.filter((x) => x !== id) : choisis.length >= 6 ? choisis : [...choisis, id]);
  return (
    <fieldset className="space-y-2 rounded-xl border border-hairline p-3">
      <legend className="px-1 text-sm font-semibold text-ink">Produits complémentaires ({choisis.length}/6)</legend>
      <p className="text-xs text-ink-muted">Conseillés sur la fiche, avec un bouton « Ajouter ». Aucun coché : le bloc ne paraît pas.</p>
      <input className={CHAMP} placeholder="Chercher un scellé ou un accessoire" value={filtre} onChange={(e) => setFiltre(e.target.value)} />
      <ul className="max-h-56 space-y-1 overflow-y-auto text-sm">
        {visibles.map((c) => (
          <li key={c.id}>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={choisis.includes(c.id)} onChange={() => basculer(c.id)} disabled={!choisis.includes(c.id) && choisis.length >= 6} />
              <span className="text-ink">{c.title}</span>
              <span className="text-ink-muted">{c.price != null ? `${(c.price / 100).toFixed(2).replace(".", ",")} €` : "sans prix"}{c.status !== "AVAILABLE" ? " · pas en vente" : ""}</span>
            </label>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}
