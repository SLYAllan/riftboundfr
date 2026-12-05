"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import qrcode from "qrcode-generator";
import { formatEuros, lireEuros } from "@/lib/boutique";
import { BOUTON, BOUTON_FORT, CHAMP, appel } from "./ui";

function Message({ texte }: { texte: string | null }) {
  return texte ? <p role="status" className="rounded-lg bg-surface-raised px-3 py-2 text-sm text-ink">{texte}</p> : null;
}

export function ActionsCommande({ id, statut, reste }: { id: string; statut: string; reste: number }) {
  const router = useRouter();
  const [suivi, setSuivi] = useState("");
  const [montant, setMontant] = useState("");
  const [stock, setStock] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);

  async function agir(corps: object, ok: string) {
    setOccupe(true);
    const r = await appel(`/api/admin/boutique/commandes/${id}`, { method: "POST", body: JSON.stringify(corps) });
    setOccupe(false);
    setMessage(r.ok ? ok : r.erreur);
    if (r.ok) router.refresh();
  }

  const payee = ["PAID", "PREORDER_PAID", "READY_TO_SHIP", "SHIPPED", "REFUNDED"].includes(statut);
  return (
    <div className="space-y-6">
      <Message texte={message} />
      {(statut === "PAID" || statut === "READY_TO_SHIP") && (
        <div className="flex flex-wrap items-end gap-2">
          <label className="flex flex-col gap-1 text-sm text-ink-muted">Numéro de suivi
            <input className={CHAMP} value={suivi} onChange={(e) => setSuivi(e.target.value)} />
          </label>
          <button className={BOUTON_FORT} disabled={occupe} onClick={() => agir({ action: "expedier", suivi }, "Marquée expédiée, mail envoyé.")}>
            Expédiée
          </button>
        </div>
      )}
      {payee && reste > 0 && (
        <div className="flex flex-wrap items-end gap-2">
          <label className="flex flex-col gap-1 text-sm text-ink-muted">Montant à rembourser (vide = {formatEuros(reste)})
            <input className={CHAMP} inputMode="decimal" value={montant} onChange={(e) => setMontant(e.target.value)} />
          </label>
          <label className="flex h-9 items-center gap-2 text-sm text-ink">
            <input type="checkbox" checked={stock} onChange={(e) => setStock(e.target.checked)} /> Remettre en stock
          </label>
          <button
            className={BOUTON}
            disabled={occupe}
            onClick={() => {
              const centimes = montant.trim() ? lireEuros(montant) : null;
              if (montant.trim() && centimes == null) return setMessage("Montant illisible.");
              if (!confirm(`Rembourser ${formatEuros(centimes ?? reste)} ? Le remboursement Stripe ne s'annule pas.`)) return;
              agir({ action: "rembourser", montant: centimes, remettreEnStock: stock }, "Remboursement envoyé à Stripe.");
            }}
          >
            Rembourser
          </button>
        </div>
      )}
    </div>
  );
}

export function ActionsPrecommande({ id, payees, unites }: { id: string; payees: number; unites: number }) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  async function agir(action: string, recus?: number) {
    setOccupe(true);
    const r = await appel<{ servies?: number; enAttente?: number; reste?: number; remboursees?: number; echecs?: string[] }>(`/api/admin/boutique/precommandes/${id}`, {
      method: "POST",
      body: JSON.stringify({ action, recus }),
    });
    setOccupe(false);
    if (!r.ok) return setMessage(r.erreur);
    const d = r.data;
    setMessage(
      action === "stock-recu"
        ? `${d.servies} commande(s) prête(s) à partir, acheteurs prévenus.` +
          (d.enAttente ? ` ${d.enAttente} en attente faute de stock (prévenues, avec un lien pour annuler) ; ${d.reste} exemplaire(s) gardé(s) pour elles.` : d.reste ? ` ${d.reste} exemplaire(s) passé(s) en vente normale.` : "")
        : `${d.remboursees} commande(s) remboursée(s).${d.echecs?.length ? ` Échecs : ${d.echecs.join(" ; ")}` : ""}`,
    );
    router.refresh();
  }
  function recevoir() {
    const saisie = prompt(`Combien d'exemplaires as-tu reçus ? ${unites} sont commandés. Les premiers payés sont servis d'abord.`, String(unites));
    if (saisie == null) return;
    const n = Number(saisie.trim());
    if (!Number.isInteger(n) || n < 0) return setMessage("Quantité illisible.");
    agir("stock-recu", n);
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button className={BOUTON_FORT} disabled={occupe || payees === 0} onClick={recevoir}>
        Stock reçu
      </button>
      <button className={BOUTON} disabled={occupe || payees === 0} onClick={() => confirm(`Annuler et rembourser les ${payees} précommande(s) ? C'est définitif.`) && agir("annuler-tout")}>
        Annuler et rembourser tout
      </button>
      <Message texte={message} />
    </div>
  );
}

export function FormulaireReglages({ initial }: {
  initial: {
    shopOpen: boolean; directSalesEnabled: boolean; preordersEnabled: boolean; showCardmarketItems: boolean; allowedCountries: string[];
    realPhotosThreshold: number; shippingDelay: string | null;
  };
}) {
  const router = useRouter();
  const [r, setR] = useState(initial);
  const euros = (c: number | null) => (c == null ? "" : (c / 100).toFixed(2).replace(".", ","));
  const [seuilPhotos, setSeuilPhotos] = useState(euros(initial.realPhotosThreshold));
  const [delai, setDelai] = useState(initial.shippingDelay ?? "");
  const [pays, setPays] = useState(initial.allowedCountries.join(", "));
  const [message, setMessage] = useState<string | null>(null);

  async function enregistrer() {
    const photos = lireEuros(seuilPhotos);
    if (photos == null) return setMessage("Le seuil des photos réelles est illisible.");
    const res = await appel("/api/admin/boutique/reglages", {
      method: "PATCH",
      body: JSON.stringify({
        shopOpen: r.shopOpen,
        directSalesEnabled: r.directSalesEnabled,
        preordersEnabled: r.preordersEnabled,
        showCardmarketItems: r.showCardmarketItems,
        allowedCountries: pays.split(/[\s,;]+/).map((p) => p.trim().toUpperCase()).filter(Boolean),
        realPhotosThreshold: photos,
        shippingDelay: delai,
      }),
    });
    setMessage(res.ok ? "Réglages enregistrés." : res.erreur);
    if (res.ok) router.refresh();
  }

  const interrupteur = (cle: "shopOpen" | "directSalesEnabled" | "preordersEnabled" | "showCardmarketItems", label: string, aide: string) => (
    <label className="flex items-start gap-3 text-sm">
      <input type="checkbox" className="mt-1" checked={r[cle]} onChange={(e) => setR((x) => ({ ...x, [cle]: e.target.checked }))} />
      <span><span className="font-semibold text-ink">{label}</span><br /><span className="text-ink-muted">{aide}</span></span>
    </label>
  );

  return (
    <div className="max-w-3xl space-y-6">
      <Message texte={message} />
      {interrupteur("shopOpen", "Boutique ouverte au public", "Fermée, seul l'admin la voit (avec un bandeau) et peut tout essayer, paiement compris : le public tombe sur une page introuvable et aucun lien du site n'y mène. Après une première vente, ne la referme pas : le lien de rétractation, obligatoire 14 jours, quitterait le pied de page.")}
      {interrupteur("directSalesEnabled", "Vente directe", "Coupée, les articles en vente directe renvoient vers CardNexus quand c'est possible, sinon affichent « Bientôt de retour ».")}
      {interrupteur("preordersEnabled", "Précommandes", "Coupées, le rayon Précommandes disparaît de la boutique.")}
      {interrupteur("showCardmarketItems", "Montrer les articles Cardmarket", "Avec un bouton « Voir sur Cardmarket ».")}

      <p className="text-sm text-ink-muted">Tarifs de livraison, poids et livraison offerte : onglet <a href="/admin/boutique/livraison" className="text-arcane underline">Livraison</a>.</p>

      <label className="flex flex-col gap-1 text-sm text-ink-muted">Pays livrés (codes à deux lettres)
        <input className={CHAMP} value={pays} onChange={(e) => setPays(e.target.value)} />
      </label>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="flex flex-col gap-1 text-sm text-ink-muted">Photos réelles exigées au-delà de (€)
          <input className={CHAMP} inputMode="decimal" value={seuilPhotos} onChange={(e) => setSeuilPhotos(e.target.value)} />
        </label>
        <label className="flex flex-col gap-1 text-sm text-ink-muted">Délai d&apos;expédition affiché
          <input className={CHAMP} value={delai} onChange={(e) => setDelai(e.target.value)} placeholder="vide : sous 5 jours ouvrés" />
        </label>
      </div>
      <button className={BOUTON_FORT} onClick={enregistrer}>Enregistrer les réglages</button>
    </div>
  );
}

function QrCode({ texte }: { texte: string }) {
  const qr = qrcode(0, "M");
  qr.addData(texte);
  qr.make();
  // Fond blanc obligatoire : un lecteur de QR ne lit pas un code clair sur fond sombre.
  return <div className="w-48 rounded-lg bg-white p-2" dangerouslySetInnerHTML={{ __html: qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true }) }} />;
}

export function Jetons({ jetons }: { jetons: { id: string; name: string; scope: string; expiresAt: string | null; lastUsedAt: string | null; revokedAt: string | null }[] }) {
  const router = useRouter();
  const [nom, setNom] = useState("");
  const [nouveau, setNouveau] = useState<{ jeton: string; lien: string | null } | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function creer(scope: "SCAN" | "EXTENSION", envoyer = false) {
    const r = await appel<{ jeton: string; lien: string | null; envoye?: boolean; erreur?: string }>("/api/admin/boutique/jetons", {
      method: "POST",
      body: JSON.stringify({ nom: nom || (scope === "SCAN" ? "Téléphone" : "Extension Chrome"), scope, envoyer }),
    });
    if (!r.ok) return setMessage(r.erreur);
    setNouveau({ jeton: r.data.jeton, lien: r.data.lien });
    setMessage(r.data.erreur ?? (r.data.envoye ? "Lien envoyé par mail." : "Copie-le maintenant : il ne sera plus affiché."));
    router.refresh();
  }

  async function revoquer(id: string) {
    if (!confirm("Révoquer cet accès ? L'appareil qui l'utilise est coupé tout de suite.")) return;
    const r = await appel(`/api/admin/boutique/jetons?id=${id}`, { method: "DELETE" });
    setMessage(r.ok ? "Accès révoqué." : r.erreur);
    router.refresh();
  }

  const date = (d: string | null) => (d ? new Date(d).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }) : "jamais");

  return (
    <div className="space-y-4">
      <Message texte={message} />
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-1 text-sm text-ink-muted">Nom de l&apos;accès
          <input className={CHAMP} value={nom} onChange={(e) => setNom(e.target.value)} placeholder="iPhone, Chrome du bureau…" />
        </label>
        <button className={BOUTON_FORT} onClick={() => creer("SCAN")}>Créer un lien de scan</button>
        <button className={BOUTON} onClick={() => creer("SCAN", true)}>Lien de scan, envoyé par mail</button>
        <button className={BOUTON} onClick={() => creer("EXTENSION")}>Jeton pour l&apos;extension</button>
      </div>
      {nouveau && (
        <div className="flex flex-wrap gap-6 rounded-xl border border-arcane p-4">
          {nouveau.lien && <QrCode texte={nouveau.lien} />}
          <div className="min-w-0 flex-1 space-y-2 text-sm">
            <p className="text-ink">{nouveau.lien ? "Lien à ouvrir sur le téléphone :" : "Jeton à coller dans les options de l'extension :"}</p>
            <code className="block break-all rounded bg-surface-raised p-2 text-ink">{nouveau.lien ?? nouveau.jeton}</code>
            <button className={BOUTON} onClick={() => navigator.clipboard.writeText(nouveau.lien ?? nouveau.jeton).then(() => setMessage("Copié."), () => setMessage("Copie refusée par le navigateur : sélectionne le texte."))}>
              Copier
            </button>
          </div>
        </div>
      )}
      <div tabIndex={0} role="region" aria-label="Accès" className="overflow-x-auto rounded-xl border border-hairline bg-surface">
        <table className="w-full min-w-[640px] text-sm">
          <thead><tr className="border-b border-hairline text-left text-ink-muted">
            <th className="px-3 py-2">Nom</th><th className="px-3 py-2">Type</th><th className="px-3 py-2">Dernière utilisation</th><th className="px-3 py-2">Expire</th><th className="px-3 py-2" />
          </tr></thead>
          <tbody>
            {jetons.map((j) => (
              <tr key={j.id} className="border-b border-hairline last:border-0">
                <td className="px-3 py-2 text-ink">{j.name}</td>
                <td className="px-3 py-2 text-ink-secondary">{j.scope === "SCAN" ? "Scan" : "Extension"}</td>
                <td className="px-3 py-2 text-ink-secondary">{date(j.lastUsedAt)}</td>
                <td className="px-3 py-2 text-ink-secondary">{j.expiresAt ? date(j.expiresAt) : "jamais"}</td>
                <td className="px-3 py-2 text-right">
                  {j.revokedAt ? <span className="text-ink-muted">Révoqué</span> : <button className="text-error underline" onClick={() => revoquer(j.id)}>Révoquer</button>}
                </td>
              </tr>
            ))}
            {jetons.length === 0 && <tr><td colSpan={5} className="px-3 py-6 text-center text-ink-muted">Aucun accès créé</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
