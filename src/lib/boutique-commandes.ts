// Relatif : Vitest tourne sans configuration, donc sans l'alias « @/ ».
import { formatEuros, type StatutCommande } from "./boutique";

/**
 * Ce que l'admin des commandes affiche en plus de la commande elle-même : chiffres du
 * mois, âge d'une commande à préparer, historique, lien vers le paiement chez Stripe.
 * Demandé par Allan le 12 décembre 2026, après la première commande : la partie
 * Commandes ne disait que la date, le client, le nombre d'articles et le total.
 */

/** Payée, même remboursée ensuite : elle compte dans le chiffre (net du remboursement). */
export const STATUTS_ENCAISSES: readonly StatutCommande[] = ["PAID", "PREORDER_PAID", "READY_TO_SHIP", "SHIPPED", "REFUNDED"];
/** À mettre au colis. Une précommande payée attend sa date de sortie : elle n'y est pas. */
export const STATUTS_A_EXPEDIER: readonly StatutCommande[] = ["PAID", "READY_TO_SHIP"];

const FUSEAU = "Europe/Paris";
const moisDe = (d: Date) => new Intl.DateTimeFormat("fr-FR", { timeZone: FUSEAU, year: "numeric", month: "2-digit" }).format(d);

export interface CommandeResumee {
  status: StatutCommande;
  total: number;
  refundedAmount: number;
  paidAt: Date | null;
}

/** Au-delà, une commande payée qui attend son colis passe en alerte dans la liste. */
export const ATTENTE_ALERTE_HEURES = 48;

/**
 * Les chiffres en tête de liste. Le mois est celui de Paris : le serveur tourne en UTC.
 * Le mois dernier se compte jusqu'à la même date, pour comparer deux périodes de même
 * durée : le mois entier aurait fait passer chaque début de mois pour une chute.
 */
export function resumeCommandes(commandes: CommandeResumee[], maintenant: Date) {
  const aExpedier = commandes.filter((c) => STATUTS_A_EXPEDIER.includes(c.status));
  const plusAncienne = aExpedier.reduce<Date | null>((min, c) => (c.paidAt && (!min || c.paidAt < min) ? c.paidAt : min), null);
  const encaissees = commandes.filter((c) => c.paidAt && STATUTS_ENCAISSES.includes(c.status));
  const ilYAUnMois = new Date(maintenant);
  ilYAUnMois.setUTCMonth(ilYAUnMois.getUTCMonth() - 1);
  const duMois = encaissees.filter((c) => moisDe(c.paidAt!) === moisDe(maintenant));
  const duMoisDernier = encaissees.filter((c) => moisDe(c.paidAt!) === moisDe(ilYAUnMois) && c.paidAt! <= ilYAUnMois);
  const net = (l: CommandeResumee[]) => l.reduce((s, c) => s + c.total - c.refundedAmount, 0);
  const chiffre = net(duMois);
  const chiffreAvant = net(duMoisDernier);
  return {
    aExpedier: aExpedier.length,
    plusAncienne,
    enRetard: plusAncienne != null && maintenant.getTime() - plusAncienne.getTime() > ATTENTE_ALERTE_HEURES * 3_600_000,
    nombreMois: duMois.length,
    chiffreMois: chiffre,
    panierMoyen: duMois.length ? Math.round(chiffre / duMois.length) : null,
    nombreMoisDernier: duMoisDernier.length,
    chiffreMoisDernier: chiffreAvant,
    panierMoyenMoisDernier: duMoisDernier.length ? Math.round(chiffreAvant / duMoisDernier.length) : null,
  };
}

/** « 3 h », « 2 j » : depuis quand une commande attend. Moins d'une heure : « moins d'1 h ». */
export function depuis(date: Date, maintenant: Date): string {
  const heures = Math.floor((maintenant.getTime() - date.getTime()) / 3_600_000);
  if (heures < 1) return "moins d'1 h";
  if (heures < 48) return `${heures} h`;
  return `${Math.floor(heures / 24)} j`;
}

/** « Display Origines, Jinx +3 » : les premiers articles, puis le nombre de ceux qui restent. */
export function resumeArticles(items: { titleSnapshot: string; quantity: number }[], montres = 2): string {
  const noms = items.slice(0, montres).map((i) => `${i.quantity > 1 ? `${i.quantity} × ` : ""}${i.titleSnapshot}`);
  const reste = items.length - montres;
  return reste > 0 ? `${noms.join(", ")} +${reste}` : noms.join(", ");
}

export interface CommandeHistorique {
  createdAt: Date;
  paidAt: Date | null;
  shippedAt: Date | null;
  trackingNumber: string | null;
  refundedAmount: number;
  total: number;
  status: StatutCommande;
  withdrawals?: { createdAt: Date }[];
}

/**
 * Les étapes datées, de la plus ancienne à la plus récente. Le remboursement n'a pas
 * de date en base : il vient en dernier, sans date, plutôt qu'avec une date inventée.
 */
export function historiqueCommande(c: CommandeHistorique): { date: Date | null; texte: string }[] {
  const etapes: { date: Date | null; texte: string }[] = [{ date: c.createdAt, texte: "Panier passé au paiement" }];
  if (c.paidAt) etapes.push({ date: c.paidAt, texte: "Payée" });
  else if (c.status === "CANCELLED") etapes.push({ date: null, texte: "Annulée sans paiement" });
  if (c.shippedAt) etapes.push({ date: c.shippedAt, texte: c.trackingNumber ? `Expédiée, suivi ${c.trackingNumber}` : "Expédiée, sans numéro de suivi" });
  for (const w of c.withdrawals ?? []) etapes.push({ date: w.createdAt, texte: "Rétractation reçue" });
  const datees = etapes.filter((e) => e.date).sort((a, b) => a.date!.getTime() - b.date!.getTime());
  const sansDate = etapes.filter((e) => !e.date);
  if (c.refundedAmount > 0) {
    sansDate.push({ date: null, texte: c.refundedAmount >= c.total ? `Remboursée en entier (${formatEuros(c.refundedAmount)})` : `Remboursée en partie (${formatEuros(c.refundedAmount)})` });
  }
  return [...datees, ...sansDate];
}

/**
 * Le paiement dans le tableau de bord Stripe. Le mode se lit sur l'identifiant de la
 * session (`cs_live_…`, `cs_test_…`) : celui du paiement ne le dit pas.
 */
export function lienPaiementStripe(paymentIntentId: string | null, sessionId: string | null): string | null {
  if (!paymentIntentId || !/^pi_[A-Za-z0-9]+$/.test(paymentIntentId)) return null;
  const test = sessionId?.startsWith("cs_test_") ?? false;
  return `https://dashboard.stripe.com/${test ? "test/" : ""}payments/${paymentIntentId}`;
}

/** L'adresse telle qu'on la recopie sur une étiquette : nom, lignes, téléphone. */
export function texteEtiquette(nom: string, lignes: string[], telephone: string | null): string {
  return [nom, ...lignes, telephone ?? ""].filter((l) => l.trim()).join("\n");
}
