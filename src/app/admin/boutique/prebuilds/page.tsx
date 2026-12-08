export const dynamic = "force-dynamic";

import Link from "@/components/lien";
import { verifyAdmin } from "@/lib/auth";
import { ETATS, ETAT_DECK_DEFAUT, NOM_ETAT, prebuildsDuStock, type Etat } from "@/lib/boutique";
import { offresDuDeck } from "@/lib/boutique-vitrine";
import { chargerPrix, chiffrerDeck } from "@/lib/cardnexus";
import { rangPlacement } from "@/lib/card-play";
import { afficherPlacement } from "@/lib/deck-listing-params";
import { dernierBanAnnonce, listesApresBan } from "@/lib/listes-classees";
import { listesClassees } from "@/lib/listes-classees-serveur";
import { SET_EN_COURS } from "@/lib/tournament-order";
import { displayLegendName, formatDate } from "@/lib/utils";
import { OngletsBoutique } from "../ui";

const euros = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
// Sans limite : avec peu de stock, aucun deck n'approche, et la page montre alors les plus proches.
const MANQUE_MAX = [0, 5, 10, 20, Infinity] as const;
const LIGNES_MAX = 100;
const CHAMP = "h-9 rounded-lg border border-hairline-field bg-surface px-2 text-sm text-ink";

/**
 * Les decks à monter avec le stock en vente directe (demande d'Allan, 8 décembre 2026) : les
 * listes de tournoi du set en cours d'après le dernier ban, comparées au stock. Pas de lien
 * d'achat des manquantes : tous les liens CardNexus du site portent l'identifiant de
 * partenaire, et racheter son propre stock par son lien affilié irait contre les règles
 * d'Impact. Le prix des manquantes suffit à chiffrer le prébuild.
 */
export default async function Prebuilds({ searchParams }: { searchParams: Promise<{ etat?: string; manque?: string; erreur?: string }> }) {
  await verifyAdmin();
  const p = await searchParams;
  const etatMin: Etat = (ETATS as readonly string[]).includes(p.etat ?? "") ? (p.etat as Etat) : ETAT_DECK_DEFAUT;
  const manqueMax = MANQUE_MAX.find((n) => String(n) === p.manque) ?? 10;

  const ban = dernierBanAnnonce();
  const [listes, offres] = await Promise.all([listesClassees(SET_EN_COURS), offresDuDeck(null, { forcerVenteDirecte: true })]);
  // Les meilleures places d'abord, puis les plus récentes : `prebuildsDuStock` garde cet ordre à égalité.
  const apres = listesApresBan(listes, ban.effet, new Date().toISOString().slice(0, 10)).sort(
    (a, b) => rangPlacement(a.placement) - rangPlacement(b.placement) || (b.date ?? "").localeCompare(a.date ?? ""),
  );
  const resultats = offres ? prebuildsDuStock(apres, offres, etatMin) : [];
  const retenus = resultats.filter((r) => r.manque <= manqueMax);
  const complets = resultats.filter((r) => r.manque === 0).length;
  const prix = chargerPrix();

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-ink">Prébuilds</h1>
      <OngletsBoutique actif="/admin/boutique/prebuilds" />
      <p className="max-w-3xl text-sm text-ink-secondary">
        Les listes de tournoi {SET_EN_COURS} jouées depuis le ban du {formatDate(ban.effet)}, sans carte interdite, comparées
        à ton stock en vente directe (cartes avec un prix). Une carte compte à son nom, quelle que soit l&apos;impression, la
        moins chère d&apos;abord. Les runes d&apos;une couleur comptent toutes ensemble.
      </p>
      <p className="max-w-3xl text-sm text-ink">
        Chaque deck est comparé seul à tout le stock : deux decks « complets » peuvent demander les mêmes cartes. Quand tu
        montes un deck, « Je monte celui-là » retire ses cartes du stock à l&apos;unité, et les autres decks se recomptent sans elles.
      </p>

      {p.erreur && <p role="alert" className="text-error">{p.erreur}</p>}

      {offres === null && <p role="alert" className="text-error">Le stock n&apos;a pas pu être lu : la liste ci-dessous serait fausse.</p>}

      <form method="get" className="flex flex-wrap items-end gap-2 text-sm">
        <label className="flex flex-col gap-1 text-ink-muted">État minimum
          <select name="etat" defaultValue={etatMin} className={CHAMP}>
            {ETATS.map((e) => <option key={e} value={e}>{e} : {NOM_ETAT[e]}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-ink-muted">Cartes manquantes, au plus
          <select name="manque" defaultValue={String(manqueMax)} className={CHAMP}>
            {MANQUE_MAX.map((n) => <option key={n} value={n}>{n === 0 ? "aucune (complets)" : n === Infinity ? "peu importe" : n}</option>)}
          </select>
        </label>
        <button className="h-9 rounded-lg bg-arcane px-3 font-semibold text-canvas">Filtrer</button>
      </form>

      <p className="text-sm text-ink">
        {apres.length} listes depuis le ban, <strong>{complets}</strong> complète{complets > 1 ? "s" : ""} avec le stock,{" "}
        {manqueMax === Infinity
          ? "les plus proches d'abord"
          : `${retenus.length} à ${manqueMax} carte${manqueMax > 1 ? "s" : ""} manquante${manqueMax > 1 ? "s" : ""} au plus`}
        {retenus.length > LIGNES_MAX ? ` (les ${LIGNES_MAX} premières ci-dessous)` : ""}.
      </p>
      {apres.length === 0 && <p className="text-ink-secondary">Aucune liste jouée depuis le ban pour le moment.</p>}

      <ul className="space-y-3">
        {retenus.slice(0, LIGNES_MAX).map((r) => {
          const d = r.deck;
          const chiffre = r.manque > 0 ? chiffrerDeck(r.manquantes, prix) : null;
          return (
            <li key={d.slug} className="space-y-2 rounded-xl border border-hairline bg-surface p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <div className="min-w-0">
                  <Link href={`/decks/${d.slug}`} className="font-semibold text-ink hover:text-arcane">{displayLegendName(d.legende)}</Link>
                  <span className="text-sm text-ink-muted">
                    {" "}· {afficherPlacement(d.placement, "fr")}{d.joueur ? `, ${d.joueur}` : ""} · {d.tournoi}
                  </span>
                </div>
                <p className="text-sm tabular-nums text-ink">
                  {r.total - r.manque}/{r.total} cartes en stock · {euros.format(r.valeur / 100)} au prix boutique
                </p>
              </div>
              {r.manque === 0 ? (
                <p className="text-sm font-semibold text-arcane">Complet avec le stock</p>
              ) : (
                <details className="text-sm">
                  <summary className="cursor-pointer text-ink">
                    Il manque {r.manque} carte{r.manque > 1 ? "s" : ""}
                    {chiffre && chiffre.total > 0 ? `, environ ${euros.format(chiffre.total)} sur CardNexus` : ""}
                    {chiffre && chiffre.exemplairesSansPrix > 0 ? ` (${chiffre.exemplairesSansPrix} sans prix connu)` : ""}
                  </summary>
                  <ul className="mt-2 columns-1 gap-6 text-ink-secondary sm:columns-2">
                    {r.manquantes.map((c) => <li key={c.cardId}>{c.quantity} × {c.name}</li>)}
                  </ul>
                </details>
              )}
              {r.total > r.manque && (
                <details className="text-sm">
                  <summary className="cursor-pointer font-semibold text-arcane">Je monte celui-là</summary>
                  <form method="post" action="/api/admin/boutique/prebuilds" className="mt-2 flex flex-wrap items-center gap-3">
                    <input type="hidden" name="slug" value={d.slug} />
                    <input type="hidden" name="etat" value={etatMin} />
                    <input type="hidden" name="manque" value={String(manqueMax)} />
                    <p className="max-w-xl text-ink-secondary">
                      Retire du stock à l&apos;unité les {r.total - r.manque} cartes trouvées, et crée le deck monté en brouillon avec
                      l&apos;image du deck. Tu fixes ensuite son prix et son poids, puis tu le mets en vente.
                    </p>
                    <button className="h-9 rounded-lg bg-arcane px-3 font-semibold text-canvas">Retirer les cartes et créer le brouillon</button>
                  </form>
                </details>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
