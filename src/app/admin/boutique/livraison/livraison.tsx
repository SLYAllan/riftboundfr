"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RESEAUX_RELAIS, formatEuros, lireEuros, lireGrammes, lireTarifs, simulerLivraison, type TarifLivraison } from "@/lib/boutique";
import { BOUTON, BOUTON_FORT, CHAMP, ChampUnite, appel } from "../ui";

export interface GrilleLaPoste {
  cle: string;
  nom: string;
  detail: string;
  /** [jusqu'à (g), prix (centimes)] */
  lignes: [number, number][];
}

interface TrancheSaisie { jusqua: string; cout: string; prix: string }
interface ModeSaisi {
  id: string; label: string; pour: TarifLivraison["pour"]; prixFixe: string;
  emballagePoids: string; emballageCout: string; tranches: TrancheSaisie[]; reseauRelais: string;
}

const enEuros = (c: number | null | undefined) => (c == null ? "" : (c / 100).toFixed(2).replace(".", ","));
const lireEntier = (s: string) => (s.trim() === "" ? null : /^\d+$/.test(s.trim()) ? Number(s.trim()) : NaN);
const POUR = { SINGLE: "Cartes seules", SEALED: "Paniers avec scellé", ALL: "Tous les paniers" } as const;

function versSaisie(t: TarifLivraison): ModeSaisi {
  return {
    id: t.id, label: t.label, pour: t.pour, prixFixe: t.tranches.length ? "" : enEuros(t.amount),
    emballagePoids: t.emballagePoids ? String(t.emballagePoids) : "", emballageCout: t.emballageCout ? enEuros(t.emballageCout) : "",
    tranches: t.tranches.map((x) => ({ jusqua: String(x.jusqua), cout: enEuros(x.cout), prix: enEuros(x.amount) })),
    reseauRelais: t.reseauRelais ?? "",
  };
}

/** La saisie relue ; une erreur dit quel champ ne passe pas, au lieu d'enregistrer un tarif faux. */
function lireSaisie(m: ModeSaisi): { tarif: TarifLivraison } | { erreur: string } {
  const nom = m.label || "un mode sans nom";
  if (!m.id.trim() || !m.label.trim()) return { erreur: `${nom} : nom et identifiant sont obligatoires.` };
  const emballagePoids = lireGrammes(m.emballagePoids);
  const emballageCout = m.emballageCout.trim() ? lireEuros(m.emballageCout) : 0;
  // Deux messages : « emballage illisible » ne disait pas lequel des deux champs refusait.
  if (Number.isNaN(emballagePoids)) return { erreur: `${nom} : poids de l'emballage illisible, en grammes (3 ou 3,5).` };
  if (emballageCout == null) return { erreur: `${nom} : coût de l'emballage illisible, en euros (0,40 ou 0.40).` };
  const tranches = [];
  for (const x of m.tranches) {
    const jusqua = lireGrammes(x.jusqua);
    const amount = lireEuros(x.prix);
    const cout = x.cout.trim() ? lireEuros(x.cout) : null;
    if (jusqua == null || Number.isNaN(jusqua) || jusqua < 1 || amount == null || (x.cout.trim() && cout == null)) {
      return { erreur: `${nom} : une tranche est illisible (poids en grammes, 1000 et non 1.000 ; prix en euros).` };
    }
    tranches.push({ jusqua, amount, cout });
  }
  const amount = tranches.length ? 0 : lireEuros(m.prixFixe);
  if (amount == null) return { erreur: `${nom} : sans tranches, il faut un prix fixe.` };
  const brut = { id: m.id.trim(), label: m.label.trim(), pour: m.pour, amount, tranches, emballagePoids: emballagePoids ?? 0, emballageCout, reseauRelais: m.reseauRelais || null };
  // La même lecture que le serveur : ce qui passe ici passera au paiement.
  const lu = lireTarifs([brut]);
  return lu.rejets ? { erreur: `${nom} : deux tranches ont le même poids.` } : { tarif: lu.tarifs[0] };
}

export function FormulaireLivraison({ initial, grilles, releveLe, boxtal }: {
  initial: { tarifs: TarifLivraison[]; poidsCarte: number | null; seuilOffert: number | null };
  grilles: GrilleLaPoste[];
  releveLe: string;
  /** Les clés Boxtal sont posées : un mode en point relais peut être proposé. */
  boxtal: boolean;
}) {
  const router = useRouter();
  const [modes, setModes] = useState<ModeSaisi[]>(initial.tarifs.map(versSaisie));
  const [poidsCarte, setPoidsCarte] = useState(initial.poidsCarte?.toString() ?? "");
  const [seuilOffert, setSeuilOffert] = useState(enEuros(initial.seuilOffert));
  const [message, setMessage] = useState<string | null>(null);
  const [simu, setSimu] = useState({ cartes: "1", scelle: "", sousTotal: "10,00" });

  const majMode = (i: number, p: Partial<ModeSaisi>) => setModes((x) => x.map((m, j) => (j === i ? { ...m, ...p } : m)));
  const majTranche = (i: number, k: number, p: Partial<TrancheSaisie>) =>
    setModes((x) => x.map((m, j) => (j === i ? { ...m, tranches: m.tranches.map((t, l) => (l === k ? { ...t, ...p } : t)) } : m)));

  function remplir(i: number, cle: string, majoration: string) {
    const g = grilles.find((x) => x.cle === cle);
    const plus = majoration.trim() ? lireEuros(majoration) : 0;
    if (!g || plus == null) return setMessage("Grille ou majoration illisible.");
    majMode(i, { tranches: g.lignes.map(([jusqua, cout]) => ({ jusqua: String(jusqua), cout: enEuros(cout), prix: enEuros(cout + plus) })) });
  }

  async function enregistrer() {
    const lus = modes.map(lireSaisie);
    const erreur = lus.find((x) => "erreur" in x);
    if (erreur && "erreur" in erreur) return setMessage(erreur.erreur);
    const carte = lireGrammes(poidsCarte);
    if (Number.isNaN(carte) || carte === 0) return setMessage("Poids d'une carte illisible, en grammes (4 ou 4,5).");
    const offert = seuilOffert.trim() ? lireEuros(seuilOffert) : null;
    if (seuilOffert.trim() && offert == null) return setMessage("Seuil de livraison offerte illisible.");
    const tarifs = lus.map((x) => ("tarif" in x ? x.tarif : null)).filter((x): x is TarifLivraison => x != null);
    if (new Set(tarifs.map((t) => t.id)).size !== tarifs.length) return setMessage("Deux modes ont le même identifiant.");
    const r = await appel("/api/admin/boutique/reglages", {
      method: "PATCH",
      body: JSON.stringify({ shippingRates: tarifs, singleWeightGrams: carte, freeShippingThreshold: offert }),
    });
    setMessage(r.ok ? "Livraison enregistrée." : r.erreur);
    if (r.ok) router.refresh();
  }

  // Le calcul suit la saisie en cours, même pas encore enregistrée.
  const tarifsSaisis = modes.map(lireSaisie).flatMap((x) => ("tarif" in x ? [x.tarif] : []));
  const nbCartes = lireEntier(simu.cartes);
  const scelle = lireGrammes(simu.scelle);
  const carte = lireGrammes(poidsCarte);
  const sousTotal = lireEuros(simu.sousTotal);
  const offert = seuilOffert.trim() ? lireEuros(seuilOffert) : null;
  const poidsArticles =
    nbCartes == null || Number.isNaN(nbCartes) || Number.isNaN(scelle) || (nbCartes > 0 && (carte == null || Number.isNaN(carte)))
      ? null
      : nbCartes * (carte ?? 0) + (scelle ?? 0);
  const simulation = poidsArticles != null && sousTotal != null ? simulerLivraison(tarifsSaisis, poidsArticles, sousTotal, offert) : null;

  return (
    <div className="space-y-8">
      {message && <p role="status" className="rounded-lg bg-surface-raised px-3 py-2 text-sm text-ink">{message}</p>}

      <section className="grid gap-4 sm:grid-cols-2 lg:max-w-3xl">
        <label className="flex flex-col gap-1 text-sm text-ink-muted">Poids d&apos;une carte protégée, en grammes (sleeve, toploader)
          <ChampUnite unite="g" inputMode="numeric" value={poidsCarte} onChange={(e) => setPoidsCarte(e.target.value)} placeholder="à peser" />
          <span className="text-xs">Sert aux cartes sans poids propre. Le scellé a toujours le sien, sur sa fiche.</span>
        </label>
        <label className="flex flex-col gap-1 text-sm text-ink-muted">Livraison offerte dès (€, vide = jamais)
          <ChampUnite unite="€" inputMode="decimal" value={seuilOffert} onChange={(e) => setSeuilOffert(e.target.value)} />
        </label>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-ink">Modes de livraison</h2>
        <p className="max-w-3xl text-sm text-ink-muted">
          Le prix suit le poids du colis : articles plus emballage. Au-delà de la dernière tranche, le mode n&apos;est pas proposé.
          Un panier avec du scellé ne voit que les modes « Paniers avec scellé » et « Tous ». Stripe en montre cinq au plus.
          Grilles La Poste relevées le {new Date(releveLe).toLocaleDateString("fr-FR")} sur laposte.fr, au guichet et au tarif pro.
        </p>
        {modes.map((m, i) => (
          <ModeLivraison key={i} m={m} grilles={grilles} boxtal={boxtal} onMaj={(p) => majMode(i, p)} onTranche={(k, p) => majTranche(i, k, p)}
            onRemplir={(cle, plus) => remplir(i, cle, plus)} onRetirer={() => setModes((x) => x.filter((_, j) => j !== i))} />
        ))}
        <button className={BOUTON} onClick={() => setModes((x) => [...x, { id: "", label: "", pour: "SINGLE", prixFixe: "", emballagePoids: "", emballageCout: "", tranches: [], reseauRelais: "" }])}>
          Ajouter un mode
        </button>
      </section>

      <button className={BOUTON_FORT} onClick={enregistrer}>Enregistrer la livraison</button>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-ink">Calculer mes frais</h2>
        <p className="max-w-3xl text-sm text-ink-muted">
          Un panier fictif, avec la saisie ci-dessus, même pas enregistrée. La commission Stripe est celle d&apos;une carte standard
          européenne (1,5 % + 0,25 €), sur toute la commande ; « reste sur le port » retire l&apos;envoi et la part de commission due au port.
        </p>
        <div className="grid gap-4 sm:grid-cols-3 lg:max-w-3xl">
          <label className="flex flex-col gap-1 text-sm text-ink-muted">Nombre de cartes
            <input className={CHAMP} inputMode="numeric" value={simu.cartes} onChange={(e) => setSimu((s) => ({ ...s, cartes: e.target.value }))} />
          </label>
          <label className="flex flex-col gap-1 text-sm text-ink-muted">Scellé, poids total (g)
            <ChampUnite unite="g" inputMode="numeric" value={simu.scelle} onChange={(e) => setSimu((s) => ({ ...s, scelle: e.target.value }))} />
          </label>
          <label className="flex flex-col gap-1 text-sm text-ink-muted">Montant des articles (€)
            <ChampUnite unite="€" inputMode="decimal" value={simu.sousTotal} onChange={(e) => setSimu((s) => ({ ...s, sousTotal: e.target.value }))} />
          </label>
        </div>
        {!simulation ? (
          <p className="text-sm text-ink-secondary">
            {nbCartes != null && nbCartes > 0 && (carte == null || Number.isNaN(carte)) ? "Remplis le poids d'une carte pour calculer." : "Panier illisible."}
          </p>
        ) : simulation.length === 0 ? (
          <p className="text-sm text-ink-secondary">Aucun mode de livraison saisi.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[44rem] text-sm">
              <thead className="text-left text-ink-muted">
                <tr>
                  <th className="py-2 pr-4 font-medium">Mode</th>
                  <th className="py-2 pr-4 text-right font-medium">Colis</th>
                  <th className="py-2 pr-4 text-right font-medium">Port facturé</th>
                  <th className="py-2 pr-4 text-right font-medium">Envoi (La Poste + emballage)</th>
                  <th className="py-2 pr-4 text-right font-medium">Commission Stripe</th>
                  <th className="py-2 text-right font-medium">Reste sur le port</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline tabular-nums">
                {simulation.map((s) => (
                  <tr key={s.tarif.id}>
                    <td className="py-2 pr-4 text-ink">{s.tarif.label} <span className="text-ink-muted">· {POUR[s.tarif.pour]}</span></td>
                    <td className="py-2 pr-4 text-right text-ink-secondary">{s.poids} g{s.tranche ? ` (≤ ${s.tranche.jusqua} g)` : ""}</td>
                    {s.portFacture == null ? (
                      <td colSpan={4} className="py-2 text-right text-ink-secondary">Trop lourd pour ce mode : pas proposé</td>
                    ) : (
                      <>
                        <td className="py-2 pr-4 text-right text-ink">{s.portFacture === 0 ? "Offert" : formatEuros(s.portFacture)}</td>
                        <td className="py-2 pr-4 text-right text-ink">{s.coutEnvoi == null ? "coût La Poste à remplir" : formatEuros(s.coutEnvoi)}</td>
                        <td className="py-2 pr-4 text-right text-ink">{formatEuros(s.stripe ?? 0)}</td>
                        <td className={`py-2 text-right font-semibold ${s.resteSurPort != null && s.resteSurPort < 0 ? "text-corail" : "text-ink"}`}>
                          {s.resteSurPort == null ? "—" : formatEuros(s.resteSurPort)}
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function ModeLivraison({ m, grilles, boxtal, onMaj, onTranche, onRemplir, onRetirer }: {
  m: ModeSaisi;
  grilles: GrilleLaPoste[];
  boxtal: boolean;
  onMaj: (p: Partial<ModeSaisi>) => void;
  onTranche: (k: number, p: Partial<TrancheSaisie>) => void;
  onRemplir: (cle: string, majoration: string) => void;
  onRetirer: () => void;
}) {
  const [grille, setGrille] = useState(grilles.find((g) => g.cle.endsWith("2027"))?.cle ?? "");
  const [majoration, setMajoration] = useState("");
  return (
    <fieldset className="space-y-3 rounded-xl border border-hairline bg-surface p-4">
      <legend className="sr-only">{m.label || "Nouveau mode"}</legend>
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-1 flex-col gap-1 text-sm text-ink-muted">Nom affiché
          <input className={CHAMP} value={m.label} placeholder="Lettre suivie" onChange={(e) => onMaj({ label: e.target.value })} />
        </label>
        <label className="flex w-32 flex-col gap-1 text-sm text-ink-muted">Identifiant
          <input className={CHAMP} value={m.id} placeholder="lettre" onChange={(e) => onMaj({ id: e.target.value })} />
        </label>
        <label className="flex flex-col gap-1 text-sm text-ink-muted">Pour
          <select className={CHAMP} value={m.pour} onChange={(e) => onMaj({ pour: e.target.value as TarifLivraison["pour"] })}>
            {Object.entries(POUR).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <button className={BOUTON} onClick={onRetirer}>Retirer ce mode</button>
      </div>
      <div className="flex flex-wrap gap-2">
        <label className="flex w-40 flex-col gap-1 text-sm text-ink-muted">Emballage (g)
          <ChampUnite unite="g" inputMode="numeric" value={m.emballagePoids} onChange={(e) => onMaj({ emballagePoids: e.target.value })} />
        </label>
        <label className="flex w-40 flex-col gap-1 text-sm text-ink-muted">Coût de l&apos;emballage (€)
          <ChampUnite unite="€" inputMode="decimal" value={m.emballageCout} onChange={(e) => onMaj({ emballageCout: e.target.value })} />
        </label>
        <label className="flex flex-col gap-1 text-sm text-ink-muted">Point relais (Boxtal)
          <select className={CHAMP} value={m.reseauRelais} onChange={(e) => onMaj({ reseauRelais: e.target.value })}>
            <option value="">Non : livraison à l&apos;adresse</option>
            {RESEAUX_RELAIS.map((r) => <option key={r.code} value={r.code}>{r.nom}</option>)}
          </select>
          {m.reseauRelais && !boxtal && <span className="text-xs text-ink">Clés Boxtal absentes : ce mode ne sera pas proposé.</span>}
          {m.reseauRelais && boxtal && <span className="text-xs">L&apos;acheteur choisit son point dans le panier.</span>}
        </label>
        {m.tranches.length === 0 && (
          <label className="flex w-40 flex-col gap-1 text-sm text-ink-muted">Prix fixe (€)
            <ChampUnite unite="€" inputMode="decimal" value={m.prixFixe} onChange={(e) => onMaj({ prixFixe: e.target.value })} />
          </label>
        )}
      </div>

      {m.tranches.length > 0 && (
        <table className="text-sm">
          <thead className="text-left text-ink-muted">
            <tr><th className="pr-2 font-medium">Jusqu&apos;à (g)</th><th className="pr-2 font-medium">Coût La Poste (€)</th><th className="pr-2 font-medium">Prix acheteur (€)</th><th /></tr>
          </thead>
          <tbody>
            {m.tranches.map((t, k) => (
              <tr key={k}>
                <td className="py-1 pr-2"><ChampUnite unite="g" className="w-24" aria-label="Jusqu'à, en grammes" inputMode="numeric" value={t.jusqua} onChange={(e) => onTranche(k, { jusqua: e.target.value })} /></td>
                <td className="py-1 pr-2"><ChampUnite unite="€" className="w-24" aria-label="Coût La Poste, en euros" inputMode="decimal" value={t.cout} onChange={(e) => onTranche(k, { cout: e.target.value })} /></td>
                <td className="py-1 pr-2"><ChampUnite unite="€" className="w-24" aria-label="Prix payé par l'acheteur, en euros" inputMode="decimal" value={t.prix} onChange={(e) => onTranche(k, { prix: e.target.value })} /></td>
                <td className="py-1">
                  <button className={BOUTON} aria-label="Retirer cette tranche" onClick={() => onMaj({ tranches: m.tranches.filter((_, l) => l !== k) })}>×</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <div className="flex flex-wrap items-end gap-2">
        <button className={BOUTON} onClick={() => onMaj({ tranches: [...m.tranches, { jusqua: "", cout: "", prix: "" }] })}>Ajouter une tranche</button>
        {grilles.length > 0 && (
          <>
            <select className={CHAMP} aria-label="Grille La Poste" value={grille} onChange={(e) => setGrille(e.target.value)}>
              {grilles.map((g) => <option key={g.cle} value={g.cle} title={g.detail}>{g.nom}</option>)}
            </select>
            <ChampUnite unite="€" className="w-36" aria-label="Ajouter au prix acheteur (€)" placeholder="+ 0,00 par envoi" inputMode="decimal" value={majoration} onChange={(e) => setMajoration(e.target.value)} />
            <button className={BOUTON} onClick={() => onRemplir(grille, majoration)}>Remplir avec cette grille</button>
          </>
        )}
      </div>
    </fieldset>
  );
}
