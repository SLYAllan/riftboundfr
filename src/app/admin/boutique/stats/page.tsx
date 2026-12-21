export const dynamic = "force-dynamic";

import Link from "@/components/lien";
import { verifyAdmin } from "@/lib/auth";
import { formatEuros } from "@/lib/boutique";
import { NOM_RAYON_STAT, lirePeriode, type RayonStat } from "@/lib/boutique-stats";
import { chargerStats } from "@/lib/boutique-stats-serveur";
import { OngletsBoutique } from "../ui";

const h2 = "text-xl font-bold text-ink";
const cadre = "overflow-x-auto rounded-xl border border-hairline bg-surface";
const th = "px-3 py-2";
const td = "px-3 py-2 tabular-nums text-ink";
const jour = (d: Date) => d.toISOString().slice(0, 10);
const pourcent = (x: number | null) => (x == null ? "n.d." : `${Math.round(x * 100)} %`);
const euros = (c: number | null) => (c == null ? "n.d." : formatEuros(c));

function Ecart({ a, b }: { a: number; b: number }) {
  if (b === 0) return <span className="text-ink-muted">{a === 0 ? "comme avant" : "rien avant"}</span>;
  const e = Math.round(((a - b) / b) * 100);
  return <span className="text-ink-muted">{e >= 0 ? "+" : ""}{e} % sur la période d&apos;avant</span>;
}

function Tuile({ titre, valeur, detail }: { titre: string; valeur: string; detail?: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-hairline bg-surface p-4">
      <p className="text-sm text-ink-secondary">{titre}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums text-ink">{valeur}</p>
      {detail && <p className="mt-1 text-xs">{detail}</p>}
    </div>
  );
}

function Tableau({ titre, entetes, lignes, vide }: { titre: string; entetes: string[]; lignes: React.ReactNode[][]; vide: string }) {
  return (
    <section className="space-y-3">
      <h2 className={h2}>{titre}</h2>
      {lignes.length === 0 ? (
        <p className="text-sm text-ink-muted">{vide}</p>
      ) : (
        <div tabIndex={0} role="region" aria-label={titre} className={cadre}>
          <table className="w-full min-w-[420px] text-sm">
            <thead>
              <tr className="border-b border-hairline text-left text-ink-muted">
                {entetes.map((e, i) => <th key={e} className={`${th} ${i ? "text-right" : ""}`}>{e}</th>)}
              </tr>
            </thead>
            <tbody>
              {lignes.map((l, i) => (
                <tr key={i} className="border-b border-hairline last:border-0">
                  {l.map((c, j) => <td key={j} className={`${td} ${j ? "text-right" : ""}`}>{c}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

/**
 * Les habitudes des clients (mission « Référence », chantier 1, 20 décembre 2026). Tout est
 * lu dans la base : chaque commande y est, accord au bandeau ou non. Ce que la base ne voit
 * pas (vues de produits, ajouts au panier) est dans Google Analytics, et seulement pour les
 * visiteurs qui ont accepté. Définitions : docs/croissance/01-stats-clients.md.
 */
export default async function Stats({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await verifyAdmin();
  const p = await searchParams;
  const periode = lirePeriode(p, new Date());
  const s = await chargerStats(periode);
  const v = s.ventes;
  const rayons = Object.keys(NOM_RAYON_STAT) as RayonStat[];
  const fin = new Date(periode.au.getTime() - 1);

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-ink">Statistiques</h1>
      <OngletsBoutique actif="/admin/boutique/stats" />

      <form className="flex flex-wrap items-end gap-3 text-sm" method="get">
        {[7, 30, 90, 365].map((n) => (
          <Link key={n} href={`/admin/boutique/stats?jours=${n}`} className="rounded-lg bg-surface-raised px-3 py-1.5 text-ink-secondary hover:text-ink">
            {n} jours
          </Link>
        ))}
        <label className="flex flex-col gap-1 text-ink-secondary">Du<input type="date" name="du" defaultValue={jour(periode.du)} className="h-9 border border-hairline-field bg-surface px-2 text-ink" /></label>
        <label className="flex flex-col gap-1 text-ink-secondary">Au<input type="date" name="au" defaultValue={jour(fin)} className="h-9 border border-hairline-field bg-surface px-2 text-ink" /></label>
        <button className="h-9 rounded-lg bg-arcane px-3 font-semibold text-canvas">Voir</button>
      </form>
      <p className="text-sm text-ink-secondary">
        Du {jour(periode.du)} au {jour(fin)}. Une période de quelques commandes ne dit rien : un écart ne compte qu&apos;avec des dizaines de commandes de chaque côté.
      </p>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Tuile titre="Chiffre encaissé" valeur={formatEuros(v.chiffre)} detail={<Ecart a={v.chiffre} b={s.avant.chiffre} />} />
        <Tuile titre="Commandes payées" valeur={String(v.commandes)} detail={<Ecart a={v.commandes} b={s.avant.commandes} />} />
        <Tuile titre="Panier moyen" valeur={euros(v.panierMoyen)} detail={v.articlesParCommande == null ? undefined : `${v.articlesParCommande.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} articles par commande`} />
        <Tuile titre="Paiements abandonnés" valeur={pourcent(s.paiement.tauxAbandon)} detail={`${s.paiement.abandons} sur ${s.paiement.debuts - s.paiement.enCours} paiements commencés`} />
        <Tuile titre="Clients revenus" valeur={pourcent(s.reachat.partRecurrents)} detail={`${s.reachat.recurrents} sur ${s.reachat.clients} clients depuis l'ouverture`} />
        <Tuile titre="Avant la 2e commande" valeur={s.reachat.delaiMedianJours == null ? "n.d." : `${Math.round(s.reachat.delaiMedianJours)} j`} detail="délai médian" />
        <Tuile titre="Valeur d'un client" valeur={euros(s.reachat.valeurClient)} detail="chiffre moyen par client, depuis l'ouverture" />
        <Tuile titre="Délai d'expédition" valeur={s.livraison.delaiExpeditionMedianHeures == null ? "n.d." : `${Math.round(s.livraison.delaiExpeditionMedianHeures)} h`} detail={`médian, sur ${s.livraison.expediees} colis`} />
      </div>
      <p className="text-sm text-ink-secondary">
        Chiffre encaissé : ce que les clients ont payé, port compris, remboursements déduits ({formatEuros(v.rembourse)} remboursés, {formatEuros(v.port)} de port, {formatEuros(v.reductions)} de réductions).
      </p>

      <div className="grid gap-8 lg:grid-cols-2">
        <Tableau
          titre="Par rayon"
          entetes={["Rayon", "Articles", "Ventes", "Part"]}
          vide="Aucune vente sur la période."
          lignes={v.ventesArticles ? rayons.map((r) => [NOM_RAYON_STAT[r], v.parRayon[r].articles, formatEuros(v.parRayon[r].ventes), pourcent(v.parRayon[r].ventes / v.ventesArticles)]) : []}
        />
        <Tableau
          titre="D'où viennent les commandes"
          entetes={["Source", "Commandes", "Chiffre"]}
          vide={s.sourcesLues ? "Aucune commande sur la période." : "La table OrderSource manque en base : passe le SQL du 20 décembre (fin de prisma/boutique.sql)."}
          lignes={s.sources.map((x) => [x.source === "inconnue" ? "Inconnue (pas d'accord au bandeau)" : x.source, x.commandes, formatEuros(x.chiffre)])}
        />
        <Tableau
          titre="Meilleures ventes"
          entetes={["Article", "Quantité", "Ventes"]}
          vide="Aucune vente sur la période."
          lignes={s.meilleures.map((m) => [<Link key={m.listingId} href={`/admin/boutique/article/${m.listingId}`} className="text-arcane underline">{m.titre}</Link>, m.quantite, formatEuros(m.ventes)])}
        />
        <Tableau
          titre="Codes promo"
          entetes={["Code", "Commandes", "Réduction", "Chiffre"]}
          vide={`Aucun code utilisé. ${s.codes.fidelitesEnvoyees} code(s) de fidélité envoyé(s).`}
          lignes={s.codes.codes.map((c) => [c.code, c.n, formatEuros(c.reduction), formatEuros(c.chiffre)])}
        />
        <Tableau
          titre="Livraison"
          entetes={["Mode", "Commandes"]}
          vide="Aucune commande sur la période."
          lignes={s.livraison.modes.map((m) => [m.nom, m.n])}
        />
        <Tableau
          titre="Ce qu'on cherche sans le trouver"
          entetes={["Recherche", "Fois"]}
          vide={s.recherchesVides === null ? "La table ShopSearchMiss manque en base : passe le SQL du 20 décembre." : "Aucune recherche vide sur la période."}
          lignes={(s.recherchesVides ?? []).slice(0, 20).map((r) => [r.requete, r.n])}
        />
      </div>

      <p className="text-sm text-ink-secondary">
        Alertes « Me prévenir du retour » posées sur la période : {s.alertes.posees}, prévenues {s.alertes.notifiees}, converties en commande {s.alertes.converties}.
        {" "}{s.alertes.enAttente.length} article(s) attendent un retour en stock. Rétractations : {s.livraison.retractations}, commandes remboursées : {s.livraison.remboursees}.
      </p>

      <div className="grid gap-8 lg:grid-cols-2">
        <Tableau
          titre="Par semaine"
          entetes={["Semaine du", "Commandes", "Chiffre"]}
          vide="Aucune vente sur la période."
          lignes={s.semaines.map((w) => [w.semaine, w.commandes, formatEuros(w.chiffre)])}
        />
        <Tableau
          titre="Tournois et tier lists de la période"
          entetes={["Date", "Quoi"]}
          vide="Aucun article de tournoi ni tier list publiés sur la période."
          lignes={s.evenements.map((e) => [jour(e.date), e.titre])}
        />
      </div>

      <Tableau
        titre="Clients par mois de première commande"
        entetes={["Mois", "Clients", "Revenus", "Chiffre"]}
        vide="Aucun client encore."
        lignes={s.reachat.cohortes.map((c) => [c.mois, c.clients, `${c.revenus} (${pourcent(c.clients ? c.revenus / c.clients : null)})`, formatEuros(c.chiffre)])}
      />
    </div>
  );
}
