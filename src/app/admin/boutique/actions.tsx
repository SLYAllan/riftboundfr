"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import qrcode from "qrcode-generator";
import { formatEuros, lireEuros, type TarifLivraison } from "@/lib/boutique";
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

export function ActionsPrecommande({ id, payees }: { id: string; payees: number }) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  async function agir(action: string) {
    setOccupe(true);
    const r = await appel<{ prevenues?: number; remboursees?: number; echecs?: string[] }>(`/api/admin/boutique/precommandes/${id}`, {
      method: "POST",
      body: JSON.stringify({ action }),
    });
    setOccupe(false);
    if (!r.ok) return setMessage(r.erreur);
    setMessage(
      action === "stock-recu"
        ? `${r.data.prevenues} commande(s) passée(s) en « prête à partir », acheteurs prévenus.`
        : `${r.data.remboursees} commande(s) remboursée(s).${r.data.echecs?.length ? ` Échecs : ${r.data.echecs.join(" ; ")}` : ""}`,
    );
    router.refresh();
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button className={BOUTON_FORT} disabled={occupe || payees === 0} onClick={() => confirm("Le stock est arrivé : prévenir les acheteurs ?") && agir("stock-recu")}>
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
    shopOpen: boolean; directSalesEnabled: boolean; preordersEnabled: boolean; showCardmarketItems: boolean; shippingRates: TarifLivraison[]; allowedCountries: string[];
    freeShippingThreshold: number | null; realPhotosThreshold: number; shippingDelay: string | null;
  };
}) {
  const router = useRouter();
  const [r, setR] = useState(initial);
  const euros = (c: number | null) => (c == null ? "" : (c / 100).toFixed(2).replace(".", ","));
  const [seuilOffert, setSeuilOffert] = useState(euros(initial.freeShippingThreshold));
  const [seuilPhotos, setSeuilPhotos] = useState(euros(initial.realPhotosThreshold));
  const [delai, setDelai] = useState(initial.shippingDelay ?? "");
  const [tarifs, setTarifs] = useState(initial.shippingRates.map((t) => ({ ...t, prix: (t.amount / 100).toFixed(2).replace(".", ",") })));
  const [pays, setPays] = useState(initial.allowedCountries.join(", "));
  const [message, setMessage] = useState<string | null>(null);

  async function enregistrer() {
    const lus = tarifs.map((t) => ({ id: t.id, label: t.label, pour: t.pour, amount: lireEuros(t.prix) }));
    if (lus.some((t) => t.amount == null)) return setMessage("Un montant de livraison est illisible.");
    const offert = seuilOffert.trim() ? lireEuros(seuilOffert) : null;
    const photos = lireEuros(seuilPhotos);
    if ((seuilOffert.trim() && offert == null) || photos == null) return setMessage("Un seuil est illisible.");
    const res = await appel("/api/admin/boutique/reglages", {
      method: "PATCH",
      body: JSON.stringify({
        shopOpen: r.shopOpen,
        directSalesEnabled: r.directSalesEnabled,
        preordersEnabled: r.preordersEnabled,
        showCardmarketItems: r.showCardmarketItems,
        shippingRates: lus,
        allowedCountries: pays.split(/[\s,;]+/).map((p) => p.trim().toUpperCase()).filter(Boolean),
        freeShippingThreshold: offert,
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

      <div className="space-y-2">
        <p className="font-semibold text-ink">Tarifs de livraison</p>
        <p className="text-sm text-ink-muted">Un panier qui contient du scellé prend les tarifs « Scellé » et « Tous » ; sinon « Cartes » et « Tous ». Stripe en montre cinq au plus.</p>
        {tarifs.map((t, i) => (
          <div key={i} className="flex flex-wrap gap-2">
            <input className={`${CHAMP} w-28`} aria-label="Identifiant" placeholder="lettre" value={t.id} onChange={(e) => setTarifs((x) => x.map((y, j) => (j === i ? { ...y, id: e.target.value } : y)))} />
            <input className={`${CHAMP} flex-1`} aria-label="Nom affiché" placeholder="Lettre suivie" value={t.label} onChange={(e) => setTarifs((x) => x.map((y, j) => (j === i ? { ...y, label: e.target.value } : y)))} />
            <input className={`${CHAMP} w-24`} aria-label="Prix en euros" inputMode="decimal" value={t.prix} onChange={(e) => setTarifs((x) => x.map((y, j) => (j === i ? { ...y, prix: e.target.value } : y)))} />
            <select className={CHAMP} aria-label="Pour" value={t.pour} onChange={(e) => setTarifs((x) => x.map((y, j) => (j === i ? { ...y, pour: e.target.value as TarifLivraison["pour"] } : y)))}>
              <option value="SINGLE">Cartes</option><option value="SEALED">Scellé</option><option value="ALL">Tous</option>
            </select>
            <button className={BOUTON} aria-label="Retirer ce tarif" onClick={() => setTarifs((x) => x.filter((_, j) => j !== i))}>×</button>
          </div>
        ))}
        <button className={BOUTON} onClick={() => setTarifs((x) => [...x, { id: "", label: "", amount: 0, prix: "", pour: "SINGLE" }])}>Ajouter un tarif</button>
      </div>

      <label className="flex flex-col gap-1 text-sm text-ink-muted">Pays livrés (codes à deux lettres)
        <input className={CHAMP} value={pays} onChange={(e) => setPays(e.target.value)} />
      </label>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="flex flex-col gap-1 text-sm text-ink-muted">Livraison offerte dès (€, vide = jamais)
          <input className={CHAMP} inputMode="decimal" value={seuilOffert} onChange={(e) => setSeuilOffert(e.target.value)} />
        </label>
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
