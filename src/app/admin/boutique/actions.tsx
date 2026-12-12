"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import qrcode from "qrcode-generator";
import { formatEuros, lireEuros } from "@/lib/boutique";
import { BOUTON, BOUTON_FORT, CHAMP, ChampUnite, appel } from "./ui";

function Message({ texte }: { texte: string | null }) {
  return texte ? <p role="status" className="rounded-lg bg-surface-raised px-3 py-2 text-sm text-ink">{texte}</p> : null;
}

/** Copie un texte (l'adresse pour l'étiquette du colis) et dit si la copie a marché. */
export function BoutonCopier({ texte, libelle }: { texte: string; libelle: string }) {
  const [etat, setEtat] = useState<"" | "copie" | "echec">("");
  return (
    <button
      type="button"
      className={BOUTON}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(texte);
          setEtat("copie");
        } catch {
          // Presse-papiers refusé (page hors https, permission) : on le dit, le texte reste à l'écran.
          setEtat("echec");
        }
      }}
    >
      {etat === "copie" ? "Copiée" : etat === "echec" ? "Copie refusée, sélectionne le texte" : libelle}
    </button>
  );
}

export function ActionsCommande({ id, statut, reste }: { id: string; statut: string; reste: number }) {
  const router = useRouter();
  const [suivi, setSuivi] = useState("");
  const [montant, setMontant] = useState("");
  const [stock, setStock] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);

  async function agir(corps: object, ok: string | ((d: Record<string, unknown>) => string)) {
    setOccupe(true);
    const r = await appel<Record<string, unknown>>(`/api/admin/boutique/commandes/${id}`, { method: "POST", body: JSON.stringify(corps) });
    setOccupe(false);
    setMessage(r.ok ? (typeof ok === "string" ? ok : ok(r.data)) : r.erreur);
    if (r.ok) router.refresh();
  }

  const payee = ["PAID", "PREORDER_PAID", "READY_TO_SHIP", "SHIPPED", "REFUNDED"].includes(statut);
  const toutLeReste = !montant.trim() || lireEuros(montant) === reste;
  return (
    <div className="space-y-6">
      <Message texte={message} />
      {(statut === "PAID" || statut === "READY_TO_SHIP") && (
        <div className="flex flex-wrap items-end gap-2">
          <label className="flex flex-col gap-1 text-sm text-ink-muted">Numéro de suivi
            <input className={CHAMP} value={suivi} onChange={(e) => setSuivi(e.target.value)} />
          </label>
          <button className={BOUTON_FORT} disabled={occupe} onClick={() => agir({ action: "expedier", suivi }, (d) =>
            d.mailParti === true
              ? "Marquée expédiée, mail de suivi envoyé."
              : `Marquée expédiée, mais le mail de suivi n'est PAS parti${d.email ? ` : écris à ${d.email} avec le numéro de suivi` : " : la commande n'a pas d'adresse mail"}.`)}>
            Expédiée
          </button>
        </div>
      )}
      {payee && reste > 0 && (
        <div className="flex flex-wrap items-end gap-2">
          <label className="flex flex-col gap-1 text-sm text-ink-muted">Montant à rembourser (vide = {formatEuros(reste)})
            <ChampUnite unite="€" inputMode="decimal" value={montant} onChange={(e) => setMontant(e.target.value)} />
          </label>
          {/* La remise en stock ne va qu'avec le remboursement de tout le reste (effetRemboursement). */}
          {toutLeReste && (
            <label className="flex h-9 items-center gap-2 text-sm text-ink">
              <input type="checkbox" checked={stock} onChange={(e) => setStock(e.target.checked)} /> Remettre en stock
            </label>
          )}
          <button
            className={BOUTON}
            disabled={occupe}
            onClick={() => {
              const centimes = montant.trim() ? lireEuros(montant) : null;
              if (montant.trim() && centimes == null) return setMessage("Montant illisible.");
              if (!confirm(`Rembourser ${formatEuros(centimes ?? reste)} ? Le remboursement Stripe ne s'annule pas.`)) return;
              agir({ action: "rembourser", montant: centimes, remettreEnStock: toutLeReste && stock }, "Remboursement envoyé à Stripe.");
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
    const saisie = prompt(`Combien d'exemplaires viens-tu de recevoir (cet arrivage seulement) ? ${unites} sont commandés en attente. Les premiers payés sont servis d'abord.`, String(unites));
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
