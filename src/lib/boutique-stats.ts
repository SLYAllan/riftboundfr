// Relatif : Vitest tourne sans configuration, donc sans l'alias « @/ ».
import { formatEuros, rayonArticle, type StatutCommande, type TypeArticle } from "./boutique";
import { STATUTS_ENCAISSES } from "./boutique-commandes";

/**
 * Les habitudes des clients de la boutique, calculées sur les commandes en base (chantier 1
 * de la mission « Référence », 20 décembre 2026). La base est la seule source qui voit
 * toutes les commandes : Google Analytics ne voit que les visiteurs qui ont accepté le
 * bandeau. Chaque définition est écrite dans docs/croissance/01-stats-clients.md ; la
 * changer ici oblige à la changer là-bas.
 */

export type RayonStat = "cartes" | "scelle" | "accessoires" | "precommandes" | "deck";
export const NOM_RAYON_STAT: Record<RayonStat, string> = {
  cartes: "Cartes à l'unité",
  scelle: "Scellé",
  accessoires: "Accessoires",
  precommandes: "Précommandes",
  deck: "Decks montés",
};

/** Un deck monté est un scellé pour la vitrine ; ici il compte à part, c'est un service. */
export function rayonStat(l: { type: TypeArticle; isPreorder: boolean; accessory: boolean; deckSlug: string | null }): RayonStat {
  if (l.deckSlug) return "deck";
  return rayonArticle({ isPreorder: l.isPreorder, type: l.type, accessoire: l.accessory });
}

export interface LigneStat {
  listingId: string;
  titre: string;
  prixUnitaire: number;
  quantite: number;
  rayon: RayonStat;
}

export interface CommandeStat {
  id: string;
  statut: StatutCommande;
  email: string;
  creeeLe: Date;
  payeeLe: Date | null;
  expedieeLe: Date | null;
  total: number;
  port: number;
  reduction: number;
  code: string | null;
  codeFidelite: string | null;
  rembourse: number;
  livraison: string;
  retractations: number;
  /** D'où vient l'acheteur (table OrderSource) ; null quand rien n'a été relevé. */
  source: string | null;
  lignes: LigneStat[];
}

/** `du` compris, `au` exclu. */
export interface Periode {
  du: Date;
  au: Date;
}

const JOUR = 86_400_000;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * La période lue dans l'adresse : `?du=2026-12-01&au=2026-12-31` (bornes comprises), ou
 * `?jours=30`. Une valeur illisible retombe sur les 30 derniers jours, sans erreur : c'est
 * un tableau de bord, pas un formulaire.
 */
export function lirePeriode(p: Record<string, string | string[] | undefined>, maintenant: Date): Periode {
  const du = typeof p.du === "string" && DATE.test(p.du) ? new Date(`${p.du}T00:00:00Z`) : null;
  const au = typeof p.au === "string" && DATE.test(p.au) ? new Date(new Date(`${p.au}T00:00:00Z`).getTime() + JOUR) : null;
  if (du && !isNaN(du.getTime())) {
    const fin = au && !isNaN(au.getTime()) && au > du ? au : new Date(maintenant.getTime() + 1);
    return { du, au: fin };
  }
  const n = typeof p.jours === "string" ? Number(p.jours) : NaN;
  const jours = Number.isInteger(n) && n > 0 && n <= 3660 ? n : 30;
  return { du: new Date(maintenant.getTime() - jours * JOUR), au: new Date(maintenant.getTime() + 1) };
}

/** La période de même durée juste avant : pour dire si un chiffre monte ou descend. */
export function periodePrecedente(p: Periode): Periode {
  const duree = p.au.getTime() - p.du.getTime();
  return { du: new Date(p.du.getTime() - duree), au: p.du };
}

const dans = (d: Date | null, p: Periode) => d != null && d >= p.du && d < p.au;
export const estEncaissee = (c: CommandeStat) => c.payeeLe != null && STATUTS_ENCAISSES.includes(c.statut);
const cleClient = (email: string) => email.trim().toLowerCase();

export function mediane(valeurs: number[]): number | null {
  if (!valeurs.length) return null;
  const v = [...valeurs].sort((a, b) => a - b);
  const m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
}

const RAYONS: RayonStat[] = ["cartes", "scelle", "accessoires", "precommandes", "deck"];

/** Chiffre, commandes, panier moyen, articles par commande, part de chaque rayon. */
export function statsVentes(commandes: CommandeStat[], p: Periode) {
  const payees = commandes.filter((c) => estEncaissee(c) && dans(c.payeeLe, p));
  const chiffre = payees.reduce((s, c) => s + c.total - c.rembourse, 0);
  const articles = payees.reduce((s, c) => s + c.lignes.reduce((t, l) => t + l.quantite, 0), 0);
  const parRayon = Object.fromEntries(RAYONS.map((r) => [r, { ventes: 0, articles: 0 }])) as Record<RayonStat, { ventes: number; articles: number }>;
  for (const c of payees) {
    for (const l of c.lignes) {
      parRayon[l.rayon].ventes += l.prixUnitaire * l.quantite;
      parRayon[l.rayon].articles += l.quantite;
    }
  }
  const ventesArticles = RAYONS.reduce((s, r) => s + parRayon[r].ventes, 0);
  return {
    commandes: payees.length,
    chiffre,
    rembourse: payees.reduce((s, c) => s + c.rembourse, 0),
    port: payees.reduce((s, c) => s + c.port, 0),
    reductions: payees.reduce((s, c) => s + c.reduction, 0),
    panierMoyen: payees.length ? Math.round(chiffre / payees.length) : null,
    articlesParCommande: payees.length ? articles / payees.length : null,
    ventesArticles,
    parRayon,
  };
}

/**
 * Réachat, sur tout l'historique (une période de 30 jours ne voit presque jamais deux
 * commandes du même client). Un client = une adresse mail, en minuscules.
 */
export function statsReachat(commandes: CommandeStat[]) {
  const parClient = new Map<string, CommandeStat[]>();
  for (const c of commandes) {
    if (!estEncaissee(c) || !c.email.trim()) continue;
    const k = cleClient(c.email);
    parClient.set(k, [...(parClient.get(k) ?? []), c]);
  }
  const delais: number[] = [];
  const cohortes = new Map<string, { clients: number; revenus: number; chiffre: number }>();
  let chiffre = 0;
  for (const liste of parClient.values()) {
    liste.sort((a, b) => a.payeeLe!.getTime() - b.payeeLe!.getTime());
    if (liste.length > 1) delais.push((liste[1].payeeLe!.getTime() - liste[0].payeeLe!.getTime()) / JOUR);
    const mois = liste[0].payeeLe!.toISOString().slice(0, 7);
    const co = cohortes.get(mois) ?? { clients: 0, revenus: 0, chiffre: 0 };
    const net = liste.reduce((s, c) => s + c.total - c.rembourse, 0);
    co.clients++;
    if (liste.length > 1) co.revenus++;
    co.chiffre += net;
    cohortes.set(mois, co);
    chiffre += net;
  }
  const clients = parClient.size;
  const recurrents = [...parClient.values()].filter((l) => l.length > 1).length;
  return {
    clients,
    recurrents,
    partRecurrents: clients ? recurrents / clients : null,
    delaiMedianJours: mediane(delais),
    valeurClient: clients ? Math.round(chiffre / clients) : null,
    cohortes: [...cohortes.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([mois, v]) => ({ mois, ...v })),
  };
}

/**
 * Le paiement : chaque passage chez Stripe crée une commande en attente, payée ou annulée
 * ensuite. Un début de paiement compte dans la période où il a commencé.
 */
export function statsPaiement(commandes: CommandeStat[], p: Periode) {
  const debuts = commandes.filter((c) => dans(c.creeeLe, p));
  const payes = debuts.filter((c) => c.payeeLe != null).length;
  const enCours = debuts.filter((c) => c.statut === "PENDING").length;
  const abandons = debuts.length - payes - enCours;
  return { debuts: debuts.length, payes, enCours, abandons, tauxAbandon: debuts.length - enCours ? abandons / (debuts.length - enCours) : null };
}

/** Mode de livraison, délai entre paiement et expédition, rétractations. */
export function statsLivraison(commandes: CommandeStat[], p: Periode) {
  const payees = commandes.filter((c) => estEncaissee(c) && dans(c.payeeLe, p));
  const modes = new Map<string, number>();
  for (const c of payees) modes.set(c.livraison || "Non précisé", (modes.get(c.livraison || "Non précisé") ?? 0) + 1);
  const delais = payees.filter((c) => c.expedieeLe).map((c) => (c.expedieeLe!.getTime() - c.payeeLe!.getTime()) / 3_600_000);
  return {
    modes: [...modes.entries()].map(([nom, n]) => ({ nom, n })).sort((a, b) => b.n - a.n),
    expediees: delais.length,
    delaiExpeditionMedianHeures: mediane(delais),
    retractations: payees.reduce((s, c) => s + c.retractations, 0),
    remboursees: payees.filter((c) => c.rembourse > 0).length,
  };
}

/** Codes promo utilisés et codes de fidélité envoyés à l'expédition. */
export function statsCodes(commandes: CommandeStat[], p: Periode) {
  const payees = commandes.filter((c) => estEncaissee(c) && dans(c.payeeLe, p));
  const codes = new Map<string, { n: number; reduction: number; chiffre: number }>();
  for (const c of payees) {
    if (!c.code) continue;
    const k = c.code.toUpperCase();
    const v = codes.get(k) ?? { n: 0, reduction: 0, chiffre: 0 };
    v.n++;
    v.reduction += c.reduction;
    v.chiffre += c.total - c.rembourse;
    codes.set(k, v);
  }
  return {
    avecCode: payees.filter((c) => c.code).length,
    codes: [...codes.entries()].map(([code, v]) => ({ code, ...v })).sort((a, b) => b.n - a.n),
    fidelitesEnvoyees: payees.filter((c) => c.codeFidelite).length,
  };
}

/** D'où viennent les commandes payées. « Inconnue » : rien de relevé (pas d'accord au bandeau, ou avant la mesure). */
export function statsSources(commandes: CommandeStat[], p: Periode) {
  const m = new Map<string, { commandes: number; chiffre: number }>();
  for (const c of commandes) {
    if (!estEncaissee(c) || !dans(c.payeeLe, p)) continue;
    const k = c.source || "inconnue";
    const v = m.get(k) ?? { commandes: 0, chiffre: 0 };
    v.commandes++;
    v.chiffre += c.total - c.rembourse;
    m.set(k, v);
  }
  return [...m.entries()].map(([source, v]) => ({ source, ...v })).sort((a, b) => b.chiffre - a.chiffre);
}

/** Les articles les plus vendus, au titre figé de la commande. */
export function meilleuresVentes(commandes: CommandeStat[], p: Periode, n = 15) {
  const m = new Map<string, { titre: string; rayon: RayonStat; quantite: number; ventes: number }>();
  for (const c of commandes) {
    if (!estEncaissee(c) || !dans(c.payeeLe, p)) continue;
    for (const l of c.lignes) {
      const v = m.get(l.listingId) ?? { titre: l.titre, rayon: l.rayon, quantite: 0, ventes: 0 };
      v.quantite += l.quantite;
      v.ventes += l.prixUnitaire * l.quantite;
      m.set(l.listingId, v);
    }
  }
  return [...m.entries()].map(([listingId, v]) => ({ listingId, ...v })).sort((a, b) => b.ventes - a.ventes).slice(0, n);
}

/** Lundi (UTC) de la semaine d'une date, en AAAA-MM-JJ. */
export function semaineDe(d: Date): string {
  const lundi = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  lundi.setUTCDate(lundi.getUTCDate() - ((lundi.getUTCDay() + 6) % 7));
  return lundi.toISOString().slice(0, 10);
}

/** Les ventes semaine par semaine, à lire à côté des tournois et des tier lists de la période. */
export function ventesParSemaine(commandes: CommandeStat[], p: Periode) {
  const m = new Map<string, { commandes: number; chiffre: number }>();
  for (const c of commandes) {
    if (!estEncaissee(c) || !dans(c.payeeLe, p)) continue;
    const k = semaineDe(c.payeeLe!);
    const v = m.get(k) ?? { commandes: 0, chiffre: 0 };
    v.commandes++;
    v.chiffre += c.total - c.rembourse;
    m.set(k, v);
  }
  return [...m.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([semaine, v]) => ({ semaine, ...v }));
}

export interface AlerteStat {
  listingId: string;
  email: string;
  creeeLe: Date;
  notifieeLe: Date | null;
}

/**
 * « Me prévenir du retour » : posées dans la période, prévenues, puis converties. Une alerte
 * est convertie quand la même adresse paie une commande qui contient l'article, après le mail.
 */
export function statsAlertes(alertes: AlerteStat[], commandes: CommandeStat[], p: Periode) {
  const duPeriode = alertes.filter((a) => dans(a.creeeLe, p));
  const notifiees = duPeriode.filter((a) => a.notifieeLe);
  const converties = notifiees.filter((a) =>
    commandes.some((c) =>
      estEncaissee(c) && cleClient(c.email) === cleClient(a.email) && c.payeeLe! >= a.notifieeLe! && c.lignes.some((l) => l.listingId === a.listingId),
    ),
  ).length;
  const attente = new Map<string, number>();
  for (const a of alertes) if (!a.notifieeLe) attente.set(a.listingId, (attente.get(a.listingId) ?? 0) + 1);
  return {
    posees: duPeriode.length,
    notifiees: notifiees.length,
    converties,
    enAttente: [...attente.entries()].map(([listingId, n]) => ({ listingId, n })).sort((a, b) => b.n - a.n),
  };
}

/** Une recherche de la boutique, rangée sans casse ni espaces en trop : « Jinx » et « jinx  » ne font qu'une. */
export function normaliserRecherche(q: string): string | null {
  const n = q.normalize("NFC").trim().toLowerCase().replace(/\s+/g, " ").slice(0, 80);
  return n.length >= 2 ? n : null;
}

const pourcent = (x: number | null) => (x == null ? "n.d." : `${Math.round(x * 100)} %`);
const euros = (c: number | null) => (c == null ? "n.d." : formatEuros(c));
const ecart = (a: number, b: number) => (b === 0 ? (a === 0 ? "=" : "nouveau") : `${a >= b ? "+" : ""}${Math.round(((a - b) / b) * 100)} %`);

export interface StatsBoutique {
  periode: Periode;
  ventes: ReturnType<typeof statsVentes>;
  avant: ReturnType<typeof statsVentes>;
  reachat: ReturnType<typeof statsReachat>;
  paiement: ReturnType<typeof statsPaiement>;
  livraison: ReturnType<typeof statsLivraison>;
  codes: ReturnType<typeof statsCodes>;
  sources: ReturnType<typeof statsSources>;
  meilleures: ReturnType<typeof meilleuresVentes>;
  semaines: ReturnType<typeof ventesParSemaine>;
  alertes: ReturnType<typeof statsAlertes>;
  recherchesVides: { requete: string; n: number }[] | null;
  evenements: { titre: string; date: Date }[];
}

export function calculerStats(
  commandes: CommandeStat[],
  alertes: AlerteStat[],
  periode: Periode,
  extra: { recherchesVides: StatsBoutique["recherchesVides"]; evenements: StatsBoutique["evenements"] },
): StatsBoutique {
  return {
    periode,
    ventes: statsVentes(commandes, periode),
    avant: statsVentes(commandes, periodePrecedente(periode)),
    reachat: statsReachat(commandes),
    paiement: statsPaiement(commandes, periode),
    livraison: statsLivraison(commandes, periode),
    codes: statsCodes(commandes, periode),
    sources: statsSources(commandes, periode),
    meilleures: meilleuresVentes(commandes, periode),
    semaines: ventesParSemaine(commandes, periode),
    alertes: statsAlertes(alertes, commandes, periode),
    ...extra,
  };
}

/** Le résumé de `npm run stats:boutique`, en markdown, à coller où Allan veut. */
export function resumeMarkdown(s: StatsBoutique): string {
  const j = (d: Date) => d.toISOString().slice(0, 10);
  const v = s.ventes;
  const lignes = [
    `# Boutique : du ${j(s.periode.du)} au ${j(new Date(s.periode.au.getTime() - 1))}`,
    "",
    `- Chiffre encaissé, port compris, remboursements déduits : **${euros(v.chiffre)}** (${ecart(v.chiffre, s.avant.chiffre)} sur la période d'avant)`,
    `- Commandes payées : **${v.commandes}** (${ecart(v.commandes, s.avant.commandes)}), panier moyen ${euros(v.panierMoyen)}, ${v.articlesParCommande == null ? "n.d." : v.articlesParCommande.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} articles par commande`,
    `- Paiements commencés : ${s.paiement.debuts}, payés ${s.paiement.payes}, abandonnés ${s.paiement.abandons} (taux d'abandon ${pourcent(s.paiement.tauxAbandon)})`,
    `- Clients depuis l'ouverture : ${s.reachat.clients}, dont ${s.reachat.recurrents} revenus (${pourcent(s.reachat.partRecurrents)}) ; délai médian avant la 2e commande : ${s.reachat.delaiMedianJours == null ? "n.d." : `${Math.round(s.reachat.delaiMedianJours)} j`} ; valeur moyenne d'un client : ${euros(s.reachat.valeurClient)}`,
    `- Expédition : ${s.livraison.expediees} colis, délai médian ${s.livraison.delaiExpeditionMedianHeures == null ? "n.d." : `${Math.round(s.livraison.delaiExpeditionMedianHeures)} h`} après le paiement ; ${s.livraison.retractations} rétractation(s), ${s.livraison.remboursees} commande(s) remboursée(s)`,
    `- Codes : ${s.codes.avecCode} commande(s) avec un code, ${s.codes.fidelitesEnvoyees} code(s) de fidélité envoyé(s)`,
    `- Alertes de retour en stock : ${s.alertes.posees} posées, ${s.alertes.notifiees} prévenues, ${s.alertes.converties} converties`,
    "",
    "## Par rayon",
    "",
    "| Rayon | Articles | Ventes |",
    "|---|---:|---:|",
    ...RAYONS.map((r) => `| ${NOM_RAYON_STAT[r]} | ${v.parRayon[r].articles} | ${formatEuros(v.parRayon[r].ventes)} |`),
  ];
  if (s.sources.length) {
    lignes.push("", "## Sources des commandes", "", "| Source | Commandes | Chiffre |", "|---|---:|---:|", ...s.sources.map((x) => `| ${x.source} | ${x.commandes} | ${formatEuros(x.chiffre)} |`));
  }
  if (s.meilleures.length) {
    lignes.push("", "## Meilleures ventes", "", "| Article | Quantité | Ventes |", "|---|---:|---:|", ...s.meilleures.map((m) => `| ${m.titre.replace(/\|/g, "/")} | ${m.quantite} | ${formatEuros(m.ventes)} |`));
  }
  if (s.recherchesVides?.length) {
    lignes.push("", "## Recherches sans résultat", "", ...s.recherchesVides.slice(0, 15).map((r) => `- « ${r.requete} » : ${r.n} fois`));
  }
  if (s.evenements.length) {
    lignes.push("", "## Tournois et tier lists de la période (à lire à côté des ventes par semaine)", "", ...s.evenements.map((e) => `- ${j(e.date)} : ${e.titre}`));
  }
  if (s.semaines.length) {
    lignes.push("", "## Par semaine", "", "| Semaine du | Commandes | Chiffre |", "|---|---:|---:|", ...s.semaines.map((w) => `| ${w.semaine} | ${w.commandes} | ${formatEuros(w.chiffre)} |`));
  }
  return lignes.join("\n") + "\n";
}
