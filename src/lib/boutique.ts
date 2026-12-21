/**
 * Règles de la boutique UwUTCG, sans base ni réseau : le navigateur (panier, scan)
 * et le serveur les lisent ici, et nulle part ailleurs. Montants en centimes.
 *
 * Les liens CardNexus vivent dans `cardnexus.ts` (le seul endroit qui porte
 * l'identifiant de partenaire), pas ici : ce module est aussi chargé par le
 * navigateur, et `cardnexus.ts` lit le disque.
 */

import { normalizeCardName } from "./card-printing";

export const TYPES = ["SEALED", "SINGLE"] as const;
export const LANGUES = ["FR", "EN", "CN"] as const;
export const ETATS = ["MT", "NM", "EX", "GD", "LP", "PL"] as const;
export const VARIANTES = ["NORMAL", "FOIL", "ALT_ART", "OVERNUMBERED", "SIGNED"] as const;
export const CANAUX = ["DIRECT", "CARDNEXUS", "CARDMARKET"] as const;
export const STATUTS = ["DRAFT", "AVAILABLE", "SOLD_OUT", "ARCHIVED"] as const;

export type TypeArticle = (typeof TYPES)[number];
export type Langue = (typeof LANGUES)[number];
export type Etat = (typeof ETATS)[number];
export type Variante = (typeof VARIANTES)[number];
export type Canal = (typeof CANAUX)[number];
export type Statut = (typeof STATUTS)[number];

// Les noms de Cardmarket : ce sont ceux que les acheteurs connaissent.
export const NOM_ETAT: Record<Etat, string> = {
  MT: "Mint",
  NM: "Near Mint",
  EX: "Excellent",
  GD: "Good",
  LP: "Light Played",
  PL: "Played",
};
export const NOM_VARIANTE: Record<Variante, string> = {
  NORMAL: "Normale",
  FOIL: "Foil",
  ALT_ART: "Alt-art",
  OVERNUMBERED: "Surnumérotée",
  SIGNED: "Signée",
};
export const NOM_LANGUE: Record<Langue, string> = { FR: "Français", EN: "Anglais", CN: "Chinois" };
export const NOM_CANAL: Record<Canal, string> = { DIRECT: "Vente directe", CARDNEXUS: "CardNexus", CARDMARKET: "Cardmarket" };

export type StatutCommande = "PENDING" | "PAID" | "PREORDER_PAID" | "READY_TO_SHIP" | "SHIPPED" | "CANCELLED" | "REFUNDED";
export const NOM_STATUT_COMMANDE: Record<StatutCommande, string> = {
  PENDING: "En attente de paiement",
  PAID: "Payée",
  PREORDER_PAID: "Précommande payée",
  READY_TO_SHIP: "Prête à partir",
  SHIPPED: "Expédiée",
  CANCELLED: "Annulée",
  REFUNDED: "Remboursée",
};

export function formatEuros(centimes: number): string {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(centimes / 100);
}

/** « 12,5 » ou « 12.50 » vers 1250 ; null si la saisie n'est pas un prix. */
export function lireEuros(saisie: string): number | null {
  const texte = saisie.trim().replace(/\s|€/g, "").replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(texte)) return null;
  return Math.round(Number(texte) * 100);
}

/**
 * Un poids saisi en grammes : « 3 », « 3,5 », « 3.5 », « 1 000 », « 120 g ». Arrondi au gramme
 * supérieur : un colis sous-pesé partirait dans une tranche trop basse. « 1.000 » est refusé,
 * il peut vouloir dire 1 g comme 1 000 g. Vide : null ; illisible : NaN.
 */
export function lireGrammes(saisie: string): number | null {
  const texte = saisie.replace(/\s|g$/gi, "");
  if (texte === "") return null;
  if (!/^\d+([.,]\d{1,2})?$/.test(texte)) return NaN;
  return Math.ceil(Number(texte.replace(",", ".")));
}

// ─── Stock ─────────────────────────────────────────────────────────────────────

export interface ArticleStock {
  quantity: number;
  reservedQuantity: number;
  isPreorder: boolean;
  preorderLimit: number | null;
}

/**
 * Ce qu'on peut encore vendre. Une précommande avec limite porte ses places dans
 * `quantity` (posées à la création), et se décompte comme du stock ; sans limite,
 * elle n'en manque jamais.
 */
export function stockDisponible(a: ArticleStock): number {
  if (a.isPreorder && a.preorderLimit == null) return Number.POSITIVE_INFINITY;
  return Math.max(0, a.quantity - a.reservedQuantity);
}

type EtatPrecommande = { isPreorder: boolean; preorderLimit: number | null; status: string };

/**
 * Précommande fermée par un arrivage partiel (`stockRecu`) : ses commandes attendent un
 * réassort et `quantity` est le stock en main, gardé pour elles. Une précommande sans
 * limite n'est jamais épuisée autrement : SOLD_OUT ne se pose sur elle qu'à cet arrivage.
 */
export function precommandeFermee(a: EtatPrecommande): boolean {
  return a.isPreorder && a.preorderLimit == null && a.status === "SOLD_OUT";
}

/**
 * Une précommande annulée rend sa place si les places se comptent (limite posée). Sans
 * limite, il n'y a rien à rendre ; fermée par un arrivage, ses exemplaires n'ont jamais
 * été reçus : les rendre la remettait en vente sans plafond (audit du 7 décembre 2026).
 */
export function placeRendueAAnnulation(a: EtatPrecommande): boolean {
  return a.isPreorder && a.preorderLimit != null;
}

/**
 * La fiche de l'admin envoie la quantité qu'elle affichait : si une vente l'a changée
 * depuis, enregistrer remettait l'ancienne et la carte se vendait deux fois.
 */
export function quantitePerimee(enBase: number, envoi: Record<string, unknown>): boolean {
  return envoi.quantity !== undefined && typeof envoi.quantiteLue === "number" && envoi.quantiteLue !== enBase;
}

// ─── Paiement et remboursement ─────────────────────────────────────────────────

/** Payée, ou rien à payer (code à 100 % et port offert) : Stripe dit alors no_payment_required. */
export function sessionPayee(s: { payment_status: string }): boolean {
  return s.payment_status === "paid" || s.payment_status === "no_payment_required";
}

/**
 * Ce que le filet d'une heure fait d'une session Stripe restée en attente. Une session
 * terminée mais pas payée est un prélèvement ou un virement en cours : la libérer rendait
 * le stock, puis le paiement arrivait et la carte était vendue deux fois.
 */
export function suiteSessionEnAttente(s: { status: string | null; payment_status: string }): "encaisser" | "attendre" | "expirer" | "liberer" {
  if (s.status === "complete") return sessionPayee(s) ? "encaisser" : "attendre";
  return s.status === "open" ? "expirer" : "liberer";
}

/**
 * Un remboursement de `somme` centimes sur une commande de `total`, dont `deja` est déjà
 * rendu. Seul celui qui solde la commande la passe en remboursée ; un remboursement
 * partiel la laisse partir. La remise en stock ne va qu'avec lui : un geste de 1 € remettait
 * toutes les cartes du colis en vente (audit du 7 décembre 2026).
 */
export function effetRemboursement(total: number, deja: number, somme: number, remettreEnStock: boolean):
  { ok: true; complet: boolean } | { ok: false; erreur: string } {
  const reste = total - deja;
  if (!Number.isInteger(somme) || somme < 1 || somme > reste) {
    return { ok: false, erreur: `Montant invalide : il reste ${formatEuros(reste)} remboursables.` };
  }
  const complet = deja + somme >= total;
  if (remettreEnStock && !complet) {
    return { ok: false, erreur: "La remise en stock ne va qu'avec le remboursement de toute la commande. Décoche-la, et ajuste le stock à la main si un article te revient." };
  }
  return { ok: true, complet };
}

// ─── Boutique fermée ───────────────────────────────────────────────────────────

// Elles servent une commande déjà passée : un lien reçu par mail doit marcher même
// si la boutique a été refermée depuis, et la rétractation reste joignable.
const PAGES_TOUJOURS_OUVERTES = ["/boutique/commande", "/boutique/retractation", "/boutique/annuler", "/boutique/merci"];

/** La boutique se montre-t-elle à ce visiteur, sur ce chemin (sans préfixe de langue) ? */
export function boutiqueVisible(ouverte: boolean, admin: boolean, chemin = "/boutique"): boolean {
  if (ouverte || admin) return true;
  return PAGES_TOUJOURS_OUVERTES.some((p) => chemin === p || chemin.startsWith(`${p}/`));
}

// ─── Ce que montre la carte d'un article ───────────────────────────────────────

export interface ReglagesVitrine {
  directSalesEnabled: boolean;
  preordersEnabled: boolean;
}

export interface ArticleVitrine extends ArticleStock {
  channel: Canal;
  status: Statut;
  price: number | null;
  cardnexusUrl: string | null;
  cardmarketUrl: string | null;
  cardmarketProductId: number | null;
}

export type ActionArticle =
  | { genre: "panier" }
  | { genre: "epuise" }
  | { genre: "cardnexus" }
  | { genre: "bientot" };

/**
 * Le bouton d'un article en vitrine, ou null s'il ne doit pas paraître du tout.
 * Le lien CardNexus se calcule côté serveur (`lienArticleBoutique`).
 */
export function actionArticle(a: ArticleVitrine, r: ReglagesVitrine): ActionArticle | null {
  if (a.status !== "AVAILABLE" && a.status !== "SOLD_OUT") return null;
  if (a.isPreorder) {
    // Une précommande se paie toujours ici : sans vente directe, elle n'a pas de bouton.
    if (!r.preordersEnabled) return null;
    if (!r.directSalesEnabled) return { genre: "bientot" };
    // Fermée par un arrivage partiel : sans limite, le stock vaut l'infini, et la fiche
    // affichait « Précommander » pour un paiement que le serveur refuse ensuite.
    if (a.status === "SOLD_OUT") return { genre: "epuise" };
    return stockDisponible(a) > 0 && a.price != null ? { genre: "panier" } : { genre: "epuise" };
  }
  switch (a.channel) {
    case "DIRECT":
      if (r.directSalesEnabled) {
        return stockDisponible(a) > 0 && a.price != null ? { genre: "panier" } : { genre: "epuise" };
      }
      return a.cardnexusUrl || a.cardmarketProductId ? { genre: "cardnexus" } : { genre: "bientot" };
    case "CARDNEXUS":
      return { genre: "cardnexus" };
    case "CARDMARKET":
      // Le site ne renvoie jamais vers Cardmarket (choix d'Allan, 14 décembre 2026) : un
      // article resté sur ce canal ne paraît pas en vitrine. L'extension importe en vente directe.
      return null;
  }
}

/** Ce qu'il faut faire à la main quand un article quitte un canal. */
export function consignesChangementCanal(
  avant: Canal,
  apres: Canal,
  a: { cardnexusUrl: string | null; cardmarketUrl: string | null; cardmarketListedAt: Date | string | null },
): { texte: string; lien: string | null }[] {
  if (avant === apres) return [];
  const consignes: { texte: string; lien: string | null }[] = [];
  if (avant === "CARDNEXUS") {
    consignes.push({ texte: "Retire l'annonce CardNexus", lien: a.cardnexusUrl });
  }
  if (avant === "CARDMARKET" && (a.cardmarketListedAt || a.cardmarketUrl)) {
    consignes.push({ texte: "Retire l'article de Cardmarket", lien: a.cardmarketUrl });
  }
  if (apres === "CARDNEXUS") {
    consignes.push({ texte: "Mets l'article en vente sur CardNexus (export CSV), puis colle le lien de l'annonce", lien: null });
  }
  if (apres === "CARDMARKET") {
    consignes.push({ texte: "Liste l'article sur Cardmarket avec l'extension (« Remplir depuis le site »)", lien: null });
  }
  return consignes;
}

// ─── Panier ────────────────────────────────────────────────────────────────────

export interface LignePanier {
  listingId: string;
  quantity: number;
}

export interface ArticlePanier extends ArticleVitrine {
  id: string;
  title: string;
  type: TypeArticle;
  maxPerOrder?: number | null;
  weightGrams?: number | null;
}

export type VerdictPanier =
  | { ok: true; type: "STANDARD" | "PREORDER"; lignes: { article: ArticlePanier; quantity: number }[]; sousTotal: number }
  | { ok: false; erreur: string };

export const MESSAGE_PANIER_MIXTE =
  "Une commande ne peut pas mêler précommandes et articles en stock. Passe deux commandes.";

/**
 * Le panier tel que le serveur le relit : prix et stock viennent de la base, jamais
 * du navigateur. Toute ligne invalide refuse le panier entier, avec la raison.
 */
export function verifierPanier(
  lignes: LignePanier[],
  articles: ArticlePanier[],
  r: ReglagesVitrine,
): VerdictPanier {
  if (lignes.length === 0) return { ok: false, erreur: "Le panier est vide." };
  const parId = new Map(articles.map((a) => [a.id, a]));
  const fusion = new Map<string, number>();
  for (const l of lignes) {
    if (!Number.isInteger(l.quantity) || l.quantity < 1) return { ok: false, erreur: "Quantité invalide." };
    fusion.set(l.listingId, (fusion.get(l.listingId) ?? 0) + l.quantity);
  }
  const retenues: { article: ArticlePanier; quantity: number }[] = [];
  for (const [id, quantity] of fusion) {
    const article = parId.get(id);
    if (!article) return { ok: false, erreur: "Un article du panier n'existe plus." };
    const action = actionArticle(article, r);
    if (action?.genre !== "panier") return { ok: false, erreur: `« ${article.title} » n'est plus en vente ici.` };
    if (article.maxPerOrder != null && quantity > article.maxPerOrder) {
      return { ok: false, erreur: `« ${article.title} » est limité à ${article.maxPerOrder} par commande.` };
    }
    if (quantity > stockDisponible(article)) {
      return { ok: false, erreur: `Il ne reste que ${stockDisponible(article)} « ${article.title} ».` };
    }
    retenues.push({ article, quantity });
  }
  const precommandes = retenues.filter((l) => l.article.isPreorder).length;
  if (precommandes > 0 && precommandes < retenues.length) return { ok: false, erreur: MESSAGE_PANIER_MIXTE };
  const sousTotal = retenues.reduce((s, l) => s + (l.article.price ?? 0) * l.quantity, 0);
  return { ok: true, type: precommandes > 0 ? "PREORDER" : "STANDARD", lignes: retenues, sousTotal };
}

/** Les lignes d'un panier envoyé par le navigateur, ou null si la forme est fausse. */
export function lireLignes(d: unknown): LignePanier[] | null {
  const lignes = (d as { lignes?: unknown })?.lignes;
  if (!Array.isArray(lignes) || lignes.length > 100) return null;
  if (!lignes.every((l) => typeof l?.listingId === "string" && Number.isInteger(l?.quantity))) return null;
  return lignes.map((l) => ({ listingId: l.listingId, quantity: l.quantity }));
}

/**
 * Le panier qu'un navigateur envoie pour l'onglet « Paniers » de l'admin (demande d'Allan,
 * 8 décembre 2026). L'identifiant est tiré au hasard par le navigateur (`crypto.randomUUID`) :
 * rien d'autre ne relie le panier à une personne. Une liste vide dit « efface-le ».
 */
export function lirePanierSuivi(d: unknown): { id: string; lignes: LignePanier[] } | null {
  const id = (d as { id?: unknown })?.id;
  const lignes = lireLignes(d);
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/.test(id) || !lignes) return null;
  if (!lignes.every((l) => /^[A-Za-z0-9_-]{1,40}$/.test(l.listingId) && l.quantity >= 1 && l.quantity <= 999)) return null;
  return { id, lignes };
}

/** Un panier suivi sans changement depuis ces jours-là s'efface : durée écrite sur /confidentialite. */
export const JOURS_GARDE_PANIER = 30;

export function limiteGardePanier(maintenant = Date.now()): Date {
  return new Date(maintenant - JOURS_GARDE_PANIER * 86_400_000);
}

/** Les paniers suivis, chiffrés au prix du jour, et les articles qui y reviennent le plus. */
export function resumerPaniers(
  paniers: { id: string; lignes: LignePanier[]; majLe: Date }[],
  articles: Map<string, { title: string; price: number | null; dispo: number }>,
) {
  const lus = paniers.map((p) => {
    const lignes = p.lignes.map((l) => ({ ...l, article: articles.get(l.listingId) ?? null }));
    return {
      id: p.id,
      majLe: p.majLe,
      lignes,
      exemplaires: lignes.reduce((s, l) => s + l.quantity, 0),
      total: lignes.reduce((s, l) => s + (l.article?.price ?? 0) * l.quantity, 0),
    };
  });
  const parArticle = new Map<string, { listingId: string; title: string | null; paniers: number; exemplaires: number }>();
  for (const p of lus) {
    for (const l of p.lignes) {
      const a = parArticle.get(l.listingId) ?? { listingId: l.listingId, title: l.article?.title ?? null, paniers: 0, exemplaires: 0 };
      parArticle.set(l.listingId, { ...a, paniers: a.paniers + 1, exemplaires: a.exemplaires + l.quantity });
    }
  }
  return {
    paniers: lus,
    populaires: [...parArticle.values()].sort((a, b) => b.paniers - a.paniers || b.exemplaires - a.exemplaires),
  };
}

// ─── Vitrine : produits, filtres, recherche ────────────────────────────────────

/** Un exemplaire en vente : une ligne de ShopListing vue depuis la vitrine. */
export interface Exemplaire {
  id: string;
  language: Langue;
  condition: Etat | null;
  variant: Variante;
  price: number | null;
  dispo: number;
  action: ActionArticle;
  isPreorder: boolean;
  createdAt: number;
}

/**
 * Un produit = une tuile. Les cartes à l'unité se regroupent par carte de la base
 * (une alt-art est une autre carte, donc une autre tuile) ; scellé et précommandes
 * restent un article chacun.
 */
export interface Produit<E extends Exemplaire = Exemplaire> {
  cle: string;
  type: TypeArticle;
  titre: string;
  setCode: string | null;
  exemplaires: E[];
}

export function grouperProduits<E extends Exemplaire>(
  entrees: { cardId: string | null; type: TypeArticle; titre: string; setCode: string | null; exemplaire: E }[],
): Produit<E>[] {
  const parCle = new Map<string, Produit<E>>();
  for (const e of entrees) {
    const cle = e.type === "SINGLE" && e.cardId && !e.exemplaire.isPreorder ? e.cardId : e.exemplaire.id;
    const p = parCle.get(cle);
    if (p) p.exemplaires.push(e.exemplaire);
    else parCle.set(cle, { cle, type: e.type, titre: e.titre, setCode: e.setCode, exemplaires: [e.exemplaire] });
  }
  return [...parCle.values()];
}

const vendable = (e: Exemplaire) => e.action.genre === "panier" || e.action.genre === "cardnexus";

export function prixMin(p: Produit): number | null {
  const prix = p.exemplaires.filter(vendable).map((e) => e.price).filter((x): x is number => x != null);
  const tous = prix.length ? prix : p.exemplaires.map((e) => e.price).filter((x): x is number => x != null);
  return tous.length ? Math.min(...tous) : null;
}

// ─── Finition : normale ou foil ──────────────────────────────────────────────

export type Finition = "normale" | "foil";
export const FINITIONS: readonly Finition[] = ["normale", "foil"];

/** Null pour une version à part (art alternatif, surnumérotée, signée) : elle n'entre dans aucun des deux choix. */
export function finitionDe(e: { variant: Variante }): Finition | null {
  return e.variant === "FOIL" ? "foil" : e.variant === "NORMAL" ? "normale" : null;
}

/** Les finitions présentes sur une fiche, avec leur prix de départ ; le choix ne paraît qu'à partir de deux. */
export function finitionsProduit<E extends Exemplaire>(p: Produit<E>): { finition: Finition; prix: number | null }[] {
  return FINITIONS.flatMap((finition) => {
    const exemplaires = p.exemplaires.filter((e) => finitionDe(e) === finition);
    return exemplaires.length ? [{ finition, prix: prixMin({ ...p, exemplaires }) }] : [];
  });
}

/** Les exemplaires de la finition demandée ; une finition absente ou inconnue les montre tous. */
export function exemplairesDeFinition<E extends Exemplaire>(exemplaires: E[], demandee: unknown): E[] {
  if (!FINITIONS.includes(demandee as Finition)) return exemplaires;
  const gardes = exemplaires.filter((e) => finitionDe(e) === demandee);
  return gardes.length ? gardes : exemplaires;
}

export type RayonBoutique = "cartes" | "scelle" | "accessoires" | "precommandes";

/**
 * Le rayon d'un article. Un accessoire reste du scellé partout ailleurs (poids obligatoire,
 * livraison des paniers avec scellé, paiement) : seule sa place en vitrine change. Les
 * rayons Accessoires et Précommandes ne paraissent que s'ils ont un article.
 */
export function rayonArticle(p: { isPreorder: boolean; type: TypeArticle; accessoire: boolean }): RayonBoutique {
  if (p.isPreorder) return "precommandes";
  if (p.type === "SINGLE") return "cartes";
  return p.accessoire ? "accessoires" : "scelle";
}

/**
 * Plus aucun exemplaire, en vente ou non. À ne pas confondre avec un stock vendable nul : vente
 * directe coupée, un display à 6 exemplaires s'affichait « Épuisé » avec un mail de retour
 * qui ne partirait jamais, puisqu'il part quand l'article repasse en stock.
 */
export function enRupture(p: Produit): boolean {
  return !p.exemplaires.some((e) => e.dispo > 0);
}

/** Le stock vendable d'une tuile ; Infinity pour une précommande sans limite. */
export function stockProduit(p: Produit): number {
  return p.exemplaires.filter(vendable).reduce((s, e) => s + e.dispo, 0);
}

export function plusRecent(p: Produit): number {
  return Math.max(...p.exemplaires.map((e) => e.createdAt));
}

export interface Filtres {
  set: string[];
  langue: Langue[];
  variante: Variante[];
  etat: Etat[];
  prixMin: number | null;
  prixMax: number | null;
  stock: boolean;
  q: string;
}

const liste = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v.join(",") : v ?? "").split(",").map((x) => x.trim()).filter(Boolean);

/** Les filtres lus dans l'adresse ; une valeur inconnue est ignorée, pas acceptée. */
export function lireFiltres(p: Record<string, string | string[] | undefined>): Filtres {
  const euros = (v: string | string[] | undefined) => {
    const c = typeof v === "string" && v ? lireEuros(v) : null;
    return c;
  };
  return {
    set: liste(p.set).map((s) => s.toUpperCase()).filter((s) => /^[A-Z0-9]{2,5}$/.test(s)),
    langue: liste(p.langue).filter((x): x is Langue => (LANGUES as readonly string[]).includes(x)),
    variante: liste(p.variante).filter((x): x is Variante => (VARIANTES as readonly string[]).includes(x)),
    etat: liste(p.etat).filter((x): x is Etat => (ETATS as readonly string[]).includes(x)),
    prixMin: euros(p.prixMin),
    prixMax: euros(p.prixMax),
    stock: p.stock === "1",
    q: typeof p.q === "string" ? p.q.trim().slice(0, 80) : "",
  };
}

export type Facette = "set" | "langue" | "variante" | "etat";

function exemplaireRetenu(e: Exemplaire, f: Filtres, sauf?: Facette): boolean {
  if (sauf !== "langue" && f.langue.length && !f.langue.includes(e.language)) return false;
  if (sauf !== "variante" && f.variante.length && !f.variante.includes(e.variant)) return false;
  if (sauf !== "etat" && f.etat.length && (!e.condition || !f.etat.includes(e.condition))) return false;
  if (f.stock && !(vendable(e) && e.dispo > 0)) return false;
  if (f.prixMin != null && (e.price == null || e.price < f.prixMin)) return false;
  if (f.prixMax != null && (e.price == null || e.price > f.prixMax)) return false;
  return true;
}

/**
 * Les tuiles qui passent les filtres, réduites à leurs exemplaires retenus : le
 * « dès X € » d'une tuile filtrée sur le français est le prix du français.
 */
export function filtrerProduits<P extends Produit>(produits: P[], f: Filtres, sauf?: Facette): P[] {
  const sortie: P[] = [];
  for (const p of produits) {
    if (sauf !== "set" && f.set.length && (!p.setCode || !f.set.includes(p.setCode))) continue;
    if (f.q && !correspond(p.titre, f.q)) continue;
    const ex = p.exemplaires.filter((e) => exemplaireRetenu(e, f, sauf));
    if (ex.length) sortie.push({ ...p, exemplaires: ex });
  }
  return sortie;
}

/** Combien de tuiles chaque valeur d'une facette donnerait, les autres filtres appliqués. */
export function compterFacette(produits: Produit[], f: Filtres, facette: Facette): Map<string, number> {
  const n = new Map<string, number>();
  for (const p of filtrerProduits(produits, f, facette)) {
    const valeurs = new Set<string>(
      facette === "set"
        ? [p.setCode ?? ""]
        : p.exemplaires.map((e) => (facette === "langue" ? e.language : facette === "variante" ? e.variant : e.condition ?? "")),
    );
    for (const v of valeurs) if (v) n.set(v, (n.get(v) ?? 0) + 1);
  }
  return n;
}

export const TRIS = ["nouveautes", "prix", "prix-desc", "ventes", "numero"] as const;
export type Tri = (typeof TRIS)[number];

export function trierProduits<P extends Produit>(
  produits: P[],
  tri: Tri,
  infos: { ventes?: (p: P) => number; numero?: (p: P) => string } = {},
): P[] {
  const copie = [...produits];
  const prix = (p: P) => prixMin(p) ?? Number.POSITIVE_INFINITY;
  switch (tri) {
    case "prix": return copie.sort((a, b) => prix(a) - prix(b));
    case "prix-desc": return copie.sort((a, b) => (prixMin(b) ?? -1) - (prixMin(a) ?? -1));
    case "ventes": return copie.sort((a, b) => (infos.ventes?.(b) ?? 0) - (infos.ventes?.(a) ?? 0) || plusRecent(b) - plusRecent(a));
    case "numero": {
      const n = (p: P) => infos.numero?.(p) ?? "";
      return copie.sort((a, b) => n(a).localeCompare(n(b), "fr", { numeric: true }));
    }
    default: return copie.sort((a, b) => plusRecent(b) - plusRecent(a));
  }
}

const normaliser = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Distance d'édition (Levenshtein), bornée : au-delà de `max`, la valeur exacte n'importe pas. */
export function distance(a: string, b: string, max = 3): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prec = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cour = [i];
    for (let j = 1; j <= b.length; j++) {
      cour[j] = Math.min(prec[j] + 1, cour[j - 1] + 1, prec[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prec = cour;
  }
  return prec[b.length];
}

/**
 * La recherche accepte une faute de frappe par mot de quatre lettres ou plus,
 * deux à partir de huit : « jimx » trouve Jinx, « kaisa » trouve Kai'Sa.
 */
export function correspond(titre: string, requete: string): boolean {
  const t = normaliser(titre);
  const q = normaliser(requete);
  if (!q) return true;
  if (t.includes(q) || t.replace(/ /g, "").includes(q.replace(/ /g, ""))) return true;
  const mots = t.split(" ");
  return q.split(" ").every((m) => {
    if (mots.some((w) => w.startsWith(m))) return true;
    const tolere = m.length >= 8 ? 2 : m.length >= 4 ? 1 : 0;
    return tolere > 0 && mots.some((w) => distance(w, m, tolere) <= tolere || distance(w.slice(0, m.length), m, tolere) <= tolere);
  });
}

/**
 * La phrase de la méta-description, reprise par le schéma Product quand l'article n'a pas la
 * sienne. Le titre d'un scellé porte déjà le nom du jeu : l'ajouter devant donnait
 * « Produit scellé Riftbound Riftbound Origines » dans Google (21 décembre 2026).
 */
export function descriptionCourte(p: { titre: string; type: TypeArticle; isPreorder: boolean }, prix: number | null): string {
  const genre = p.isPreorder ? "Précommande" : p.type === "SEALED" ? "Produit scellé" : "Carte à l'unité";
  const jeu = /riftbound/i.test(p.titre) ? " :" : " Riftbound";
  return `${genre}${jeu} ${p.titre}${prix != null ? `, à partir de ${formatEuros(prix)}` : ""}. Vendu par UwUTCG, expédié depuis la France.`;
}

/** L'adresse d'une fiche : un nom lisible, puis la clé après « -- ». */
export function slugProduit(titre: string, cle: string): string {
  const nom = titre.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  return `${nom || "article"}--${cle}`;
}

export function cleDuSlug(slug: string): string | null {
  const i = slug.lastIndexOf("--");
  const cle = i >= 0 ? slug.slice(i + 2) : "";
  // Les cartes de Radiance, créées par sync-set-riot, ont pour clé leur riftboundId
  // (« rad-029-167 ») : sans le tiret ici, toutes leurs fiches répondaient 404.
  return /^[a-z0-9][a-z0-9-]{7,39}$/i.test(cle) ? cle : null;
}

// ─── Extension Cardmarket ──────────────────────────────────────────────────────

/** Une ligne de stock lue sur une page Cardmarket par l'extension. Prix en centimes. */
export interface LigneCardmarket {
  idProduct: number | null;
  idArticle: string | null;
  nom: string;
  extension: string | null;
  numero: string | null;
  langue: Langue;
  etat: Etat;
  foil: boolean;
  signe: boolean;
  prix: number;
  quantite: number;
  url: string | null;
}

/** Une vente lue sur une page Ventes de Cardmarket. */
export interface VenteCardmarket {
  commande: string;
  idArticle: string | null;
  idProduct: number | null;
  quantite: number;
  langue?: Langue;
  etat?: Etat;
}

/**
 * Le nom anglais d'une carte, lu dans son adresse Cardmarket : « …/Singles/Origins/Pouty-Poro »
 * donne « Pouty-Poro ». L'adresse reste en anglais quelle que soit la langue du compte,
 * alors que le lien affiche « Poro ronchon » sur un compte en français.
 */
export function slugCardmarket(url: string | null): string | null {
  const m = url?.match(/\/Products\/Singles\/[^/]+\/([^/?#]+)/i);
  if (!m) return null;
  try {
    return decodeURIComponent(m[1]);
  } catch {
    return null;
  }
}

/** Lettres et chiffres seuls, en minuscules : « Pouty-Poro » et « Pouty Poro » se rejoignent. */
export const cleNomCardmarket = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");

const texteCourt = (v: unknown, max = 200) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);
const entierPositif = (v: unknown) => (Number.isInteger(v) && (v as number) > 0 ? (v as number) : null);

/**
 * Relit ce que l'extension envoie : elle tourne dans un navigateur, sur des pages
 * qui changent ; une ligne mal lue est refusée avec sa raison, jamais devinée.
 */
export function lireLignesCardmarket(d: unknown): { lignes: LigneCardmarket[]; refus: string[] } {
  const brutes = (d as { lignes?: unknown })?.lignes;
  if (!Array.isArray(brutes) || brutes.length > 5000) return { lignes: [], refus: ["Liste de lignes absente ou trop longue"] };
  const lignes: LigneCardmarket[] = [];
  const refus: string[] = [];
  brutes.forEach((b, i) => {
    const o = (b ?? {}) as Record<string, unknown>;
    const nom = texteCourt(o.nom) ?? `ligne ${i + 1}`;
    if (!(LANGUES as readonly string[]).includes(o.langue as string)) return refus.push(`${nom} : langue illisible`);
    if (!(ETATS as readonly string[]).includes(o.etat as string)) return refus.push(`${nom} : état illisible`);
    if (!Number.isInteger(o.prix) || (o.prix as number) < 0) return refus.push(`${nom} : prix illisible`);
    if (!Number.isInteger(o.quantite) || (o.quantite as number) < 0) return refus.push(`${nom} : quantité illisible`);
    const idProduct = entierPositif(o.idProduct);
    const extension = texteCourt(o.extension, 8)?.toUpperCase() ?? null;
    const numero = texteCourt(o.numero, 8);
    if (!idProduct && !(extension && numero)) return refus.push(`${nom} : ni identifiant produit, ni extension et numéro`);
    const url = texteCourt(o.url, 500);
    lignes.push({
      idProduct, idArticle: texteCourt(o.idArticle, 40), nom, extension, numero,
      langue: o.langue as Langue, etat: o.etat as Etat, foil: o.foil === true, signe: o.signe === true,
      prix: o.prix as number, quantite: o.quantite as number,
      url: url && /^https:\/\/www\.cardmarket\.com\//.test(url) ? url : null,
    });
  });
  return { lignes, refus };
}

export function lireVentesCardmarket(d: unknown): VenteCardmarket[] | null {
  const brutes = (d as { ventes?: unknown })?.ventes;
  if (!Array.isArray(brutes) || brutes.length > 2000) return null;
  const ventes: VenteCardmarket[] = [];
  for (const b of brutes) {
    const o = (b ?? {}) as Record<string, unknown>;
    const commande = texteCourt(o.commande, 40);
    const quantite = entierPositif(o.quantite);
    const idArticle = texteCourt(o.idArticle, 40);
    const idProduct = entierPositif(o.idProduct);
    if (!commande || !quantite || (!idArticle && !idProduct)) return null;
    ventes.push({
      commande, quantite, idArticle, idProduct,
      langue: (LANGUES as readonly string[]).includes(o.langue as string) ? (o.langue as Langue) : undefined,
      etat: (ETATS as readonly string[]).includes(o.etat as string) ? (o.etat as Etat) : undefined,
    });
  }
  return ventes;
}

// ─── Acheter un deck ───────────────────────────────────────────────────────────

/** Du meilleur au moins bon : « état minimum NM » accepte MT et NM. */
export function etatAuMoins(e: Etat | null, minimum: Etat): boolean {
  return e != null && ETATS.indexOf(e) <= ETATS.indexOf(minimum);
}

export interface CarteDeck {
  cardId: string;
  riftboundId: string;
  name: string;
  quantity: number;
}

export interface OffreDeck {
  id: string;
  cardId: string;
  /** Nom de la carte en base : il dit si c'est une rune, et de quelle couleur. */
  name: string;
  condition: Etat | null;
  language: Langue;
  variant: Variante;
  price: number;
  dispo: number;
  maxPerOrder: number | null;
}

const COULEURS_RUNE = /^(Fury|Calm|Mind|Body|Chaos|Order) Rune(?: \(|$)/;

/** « Fury Rune », « Fury Rune (Alternate Art) » : Fury. Null pour tout ce qui n'est pas une rune. */
export function couleurRune(nom: string): string | null {
  return COULEURS_RUNE.exec(nom)?.[1] ?? null;
}

// Chaque extension imprime ses six runes : une rune se range à sa couleur, une autre carte
// à son NOM, quelle que soit l'impression (normale, foil, alt-art, surnumérotée, réédition).
// Rangée à son impression exacte, une alt-art en stock passait pour manquante sur la page
// d'un deck, alors que les prébuilds de l'admin la comptaient (demande d'Allan, 14 décembre 2026).
const cleDeck = (c: { name: string }) => {
  const couleur = couleurRune(c.name);
  return couleur ? `rune:${couleur}` : `nom:${normalizeCardName(c.name)}`;
};

/**
 * Ce que la boutique couvre d'un deck, le moins cher d'abord, et ce qui reste à
 * acheter ailleurs. Les lignes d'une même carte sont additionnées avant tout ; les runes
 * d'une même couleur aussi, de quelque extension qu'elles soient.
 */
export function repartirDeck(cartes: CarteDeck[], offres: OffreDeck[], etatMin: Etat) {
  const besoin = new Map<string, CarteDeck>();
  for (const c of cartes) {
    const deja = besoin.get(cleDeck(c));
    besoin.set(cleDeck(c), deja ? { ...deja, quantity: deja.quantity + c.quantity } : { ...c });
  }
  const enStock: { carte: CarteDeck; offre: OffreDeck; quantite: number }[] = [];
  const manquantes: CarteDeck[] = [];
  for (const c of besoin.values()) {
    let reste = c.quantity;
    const possibles = offres
      .filter((o) => cleDeck(o) === cleDeck(c) && o.dispo > 0 && etatAuMoins(o.condition, etatMin))
      .sort((a, b) => a.price - b.price);
    for (const o of possibles) {
      if (reste === 0) break;
      const q = Math.min(reste, o.dispo, o.maxPerOrder ?? Infinity);
      if (q > 0) { enStock.push({ carte: c, offre: o, quantite: q }); reste -= q; }
    }
    if (reste > 0) manquantes.push({ ...c, quantity: reste });
  }
  return { enStock, manquantes };
}

/**
 * Les decks qu'on peut monter avec le stock, pour les prébuilds de l'admin. Une carte compte
 * à son NOM, quelle que soit l'impression, la moins chère d'abord (choix d'Allan, 8 décembre
 * 2026) : sinon une réimpression ou une alt-art en stock passait pour manquante. Les complets
 * d'abord, puis par cartes manquantes ; à égalité, l'ordre reçu.
 */
export function prebuildsDuStock<D extends { cartes: { riftboundId: string; name: string; quantity: number }[] }>(
  decks: D[],
  offres: OffreDeck[],
  etatMin: Etat,
) {
  // Chaque deck ne regarde que le stock de ses cartes : filtrer tout le stock carte par carte
  // coûtait des millions de comparaisons sur un millier de listes.
  const stock = new Map<string, OffreDeck[]>();
  for (const o of offres) stock.set(cleDeck(o), [...(stock.get(cleDeck(o)) ?? []), o]);
  return decks
    .map((deck) => {
      // `repartirDeck` ne lit que le nom : l'identifiant d'une carte de liste n'a pas cours ici.
      const cartes = deck.cartes.map((c) => ({ ...c, cardId: c.riftboundId }));
      const utiles = [...new Set(cartes.map(cleDeck))].flatMap((k) => stock.get(k) ?? []);
      const { enStock, manquantes } = repartirDeck(cartes, utiles, etatMin);
      return {
        deck,
        enStock,
        manquantes,
        total: cartes.reduce((s, c) => s + c.quantity, 0),
        manque: manquantes.reduce((s, c) => s + c.quantity, 0),
        valeur: enStock.reduce((s, l) => s + l.offre.price * l.quantite, 0),
      };
    })
    .sort((a, b) => a.manque - b.manque);
}

/**
 * Le brouillon d'un prébuild monté : la langue de la majorité des cartes prises, et une note
 * privée qui dit quels exemplaires ont quitté le stock à l'unité (pour les y remettre à la
 * main si le deck se défait) et ce qui reste à acheter.
 */
export function brouillonDeckMonte(
  r: { enStock: { offre: OffreDeck; quantite: number }[]; manquantes: { name: string; quantity: number }[]; valeur: number },
  jour: string,
): { language: Langue; notes: string } {
  const parLangue = new Map<Langue, number>();
  for (const l of r.enStock) parLangue.set(l.offre.language, (parLangue.get(l.offre.language) ?? 0) + l.quantite);
  const manque = r.manquantes.reduce((s, c) => s + c.quantity, 0);
  return {
    language: [...parLangue].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "FR",
    notes: [
      `Monté depuis Prébuilds le ${jour}.`,
      `Pris au stock à l'unité (${formatEuros(r.valeur)} au prix boutique) :`,
      ...r.enStock.map((l) => `${l.quantite} × ${l.offre.name} (${l.offre.condition ?? "sans état"}, ${NOM_LANGUE[l.offre.language]}, ${NOM_VARIANTE[l.offre.variant]})`),
      ...(manque ? [`À acheter (${manque}) :`, ...r.manquantes.map((c) => `${c.quantity} × ${c.name}`)] : []),
    ].join("\n"),
  };
}

/**
 * Ce qu'affiche le stock d'un article. L'urgence (« Plus que 2 ») ne vaut que pour le scellé
 * et les accessoires : une carte à l'unité a souvent un ou deux exemplaires, la pastille y
 * était partout (demande d'Allan, 7 décembre 2026). Null : une précommande sans limite.
 */
export function texteStock(n: number, { type, precommande = false }: { type: TypeArticle; precommande?: boolean }): { texte: string; urgent: boolean } | null {
  if (!Number.isFinite(n)) return null;
  if (n <= 0) return { texte: "Épuisé", urgent: false };
  if (type !== "SINGLE" && n === 1) return { texte: precommande ? "Dernière place" : "Dernier exemplaire", urgent: true };
  if (type !== "SINGLE" && n <= 3) return { texte: `Plus que ${n}`, urgent: true };
  return { texte: `${n} ${precommande ? "places" : "en stock"}`, urgent: false };
}

/** L'état minimum que la page « Acheter un deck » retient d'office. */
export const ETAT_DECK_DEFAUT: Etat = "EX";

/**
 * Sous cette part de cartes en stock, la page d'un deck ne propose pas la boutique :
 * l'acheteur passerait deux commandes et paierait deux ports pour quelques cartes,
 * quand CardNexus seul lui revient moins cher.
 */
export const COUVERTURE_MIN_DECK = 0.8;

/**
 * Combien de cartes du deck partent de chez nous, et si ça vaut un bouton sur sa page. Le
 * seuil se juge hors runes : toujours en stock, elles feraient passer la boutique avec les
 * trois quarts des autres cartes, et l'acheteur paierait deux ports.
 */
export function couvertureDeck({ enStock, manquantes }: ReturnType<typeof repartirDeck>) {
  const horsRunes = (c: CarteDeck) => couleurRune(c.name) == null;
  const somme = (lignes: { n: number; carte: CarteDeck }[], filtre: (c: CarteDeck) => boolean = () => true) =>
    lignes.reduce((s, l) => s + (filtre(l.carte) ? l.n : 0), 0);
  const servies = enStock.map((x) => ({ n: x.quantite, carte: x.carte }));
  const reste = manquantes.map((c) => ({ n: c.quantity, carte: c }));
  const chezNous = somme(servies);
  const total = chezNous + somme(reste);
  const nous = somme(servies, horsRunes);
  const tout = nous + somme(reste, horsRunes);
  return { chezNous, total, suffisante: tout > 0 && nous >= tout * COUVERTURE_MIN_DECK };
}

// ─── Livraison ─────────────────────────────────────────────────────────────────

/** Une tranche de poids : jusqu'à `jusqua` grammes, emballage compris. */
export interface TrancheLivraison {
  jusqua: number;
  /** Ce que paie l'acheteur, en centimes. */
  amount: number;
  /** Ce que coûte l'envoi chez La Poste, en centimes : pour le calcul des frais, jamais montré. */
  cout: number | null;
}

export interface TarifLivraison {
  id: string;
  label: string;
  /** Prix fixe, quand le mode n'a pas de tranches de poids. */
  amount: number;
  pour: "SINGLE" | "SEALED" | "ALL";
  /** Vide : prix fixe. Sinon le prix suit le poids du colis, et au-delà de la dernière tranche le mode disparaît. */
  tranches: TrancheLivraison[];
  /** Enveloppe, carton, calage : ajouté au poids des articles. */
  emballagePoids: number;
  /** Coût de cet emballage, en centimes, pour le calcul des frais. */
  emballageCout: number;
  /**
   * Livraison en point relais : le réseau Boxtal dont l'acheteur choisit un point dans
   * le panier. Ce mode n'est proposé qu'avec un point choisi dans ce réseau.
   */
  reseauRelais: string | null;
}

/** Les réseaux de points relais de Boxtal (help.boxtal.com, « Quel réseau de points colis activer », 5 décembre 2026). */
export const RESEAUX_RELAIS: readonly { code: string; nom: string }[] = [
  { code: "MONR_LOCKERS_EXCLUDED_UP_TO_30_KG_NETWORK", nom: "Mondial Relay, points relais sans lockers (30 kg)" },
  { code: "MONR_NETWORK", nom: "Mondial Relay, tout le réseau, lockers compris" },
  { code: "POFR_UP_TO_10_KG_NETWORK", nom: "Colissimo, points de retrait (10 kg)" },
  { code: "CHRP_SHOP_ONLY_NETWORK", nom: "Chronopost, relais hors bureaux de poste" },
  { code: "SOGP_NETWORK", nom: "Relais Colis" },
];

/** Le point relais choisi par l'acheteur, tel qu'il part avec la commande. */
export interface PointRelais {
  code: string;
  reseau: string;
  nom: string;
  rue: string;
  codePostal: string;
  ville: string;
  pays: string;
}


/** Un point relais envoyé par le navigateur : relu champ par champ, refusé s'il manque l'essentiel. */
export function lirePointRelais(d: unknown): PointRelais | null {
  if (!d || typeof d !== "object") return null;
  const o = d as Record<string, unknown>;
  const p: PointRelais = {
    // `ligne` : la règle du formulaire de contact, une seule ligne et une longueur bornée.
    code: ligne(o.code, 40), reseau: ligne(o.reseau, 60), nom: ligne(o.nom, 120), rue: ligne(o.rue, 200),
    codePostal: ligne(o.codePostal, 12), ville: ligne(o.ville, 80), pays: ligne(o.pays, 3).toUpperCase(),
  };
  if (!/^[A-Za-z0-9_-]+$/.test(p.code) || !/^[A-Z0-9_]+$/.test(p.reseau) || !p.nom || !p.codePostal || !p.ville || !/^[A-Z]{2}$/.test(p.pays)) {
    return null;
  }
  return p;
}

/** Le point que rend la carte Boxtal (type ParcelPoint du paquet @boxtal/parcel-point-map), au format de la boutique. */
export function pointDepuisBoxtal(p: unknown): PointRelais | null {
  const o = (p ?? {}) as { code?: unknown; name?: unknown; network?: unknown; location?: { street?: unknown; zipCode?: unknown; city?: unknown; country?: unknown } };
  return lirePointRelais({
    code: o.code, reseau: o.network, nom: o.name,
    rue: o.location?.street ?? "", codePostal: o.location?.zipCode, ville: o.location?.city, pays: o.location?.country,
  });
}

/** « ou en point relais (Mondial Relay) » pour les CGV et la page Livraison, vide sans mode relais proposé. */
export function phraseRelais(tarifs: TarifLivraison[], boxtal: boolean): string {
  if (!boxtal) return "";
  const noms = [...new Set(tarifs.flatMap((t) => {
    const r = RESEAUX_RELAIS.find((x) => x.code === t.reseauRelais);
    return r ? [r.nom.split(",")[0]] : [];
  }))];
  return noms.length ? `, ou en point relais (${noms.join(", ")}), choisi dans le panier` : "";
}

/** Une ligne pour le mail, l'admin et l'étiquette. */
export function lignePointRelais(p: PointRelais): string {
  return `${p.nom}, ${[p.rue, `${p.codePostal} ${p.ville}`].filter(Boolean).join(", ")} (point ${p.code})`;
}

const entierOuZero = (v: unknown) => Number.isInteger(v) && (v as number) >= 0;

function lireTranches(v: unknown): TrancheLivraison[] | null {
  if (v == null) return [];
  if (!Array.isArray(v)) return null;
  const tranches: TrancheLivraison[] = [];
  for (const x of v) {
    const o = x as Partial<TrancheLivraison>;
    if (!entierOuZero(o?.jusqua) || (o.jusqua as number) === 0 || !entierOuZero(o.amount)) return null;
    if (o.cout != null && !entierOuZero(o.cout)) return null;
    tranches.push({ jusqua: o.jusqua as number, amount: o.amount as number, cout: o.cout ?? null });
  }
  tranches.sort((a, b) => a.jusqua - b.jusqua);
  // Deux tranches au même poids : laquelle vaut ? Refusé plutôt que deviné.
  return tranches.every((x, i) => i === 0 || x.jusqua > tranches[i - 1].jusqua) ? tranches : null;
}

/** Les tarifs lus dans ShopSettings ; une entrée mal formée est écartée et signalée. */
export function lireTarifs(json: unknown): { tarifs: TarifLivraison[]; rejets: number } {
  if (!Array.isArray(json)) return { tarifs: [], rejets: json == null ? 0 : 1 };
  const tarifs: TarifLivraison[] = [];
  let rejets = 0;
  for (const t of json) {
    const o = t as Partial<TarifLivraison>;
    const tranches = lireTranches(o?.tranches);
    if (
      typeof o?.id === "string" && o.id &&
      typeof o.label === "string" && o.label &&
      entierOuZero(o.amount) &&
      (o.pour === "SINGLE" || o.pour === "SEALED" || o.pour === "ALL") &&
      tranches &&
      (o.emballagePoids == null || entierOuZero(o.emballagePoids)) &&
      (o.emballageCout == null || entierOuZero(o.emballageCout)) &&
      (o.reseauRelais == null || (typeof o.reseauRelais === "string" && /^[A-Z0-9_]+$/.test(o.reseauRelais)))
    ) {
      tarifs.push({
        id: o.id, label: o.label, amount: o.amount as number, pour: o.pour, tranches,
        emballagePoids: o.emballagePoids ?? 0, emballageCout: o.emballageCout ?? 0, reseauRelais: o.reseauRelais ?? null,
      });
    } else rejets++;
  }
  return { tarifs, rejets };
}

/** La tranche d'un colis de ce poids (articles seuls, l'emballage du mode s'ajoute), ou null s'il est trop lourd. */
export function trancheDuPoids(t: TarifLivraison, poidsArticles: number): TrancheLivraison | null {
  const poids = poidsArticles + t.emballagePoids;
  return t.tranches.find((x) => poids <= x.jusqua) ?? null;
}

/**
 * Le poids des articles d'un panier, en grammes. Une carte sans poids prend celui du
 * réglage ; un scellé sans poids, ou une carte quand le réglage est vide, rend le
 * poids inconnu (null) : le port ne se devine pas.
 */
export function poidsPanier(
  lignes: { article: { type: TypeArticle; weightGrams?: number | null; title: string }; quantity: number }[],
  poidsCarte: number | null,
): { grammes: number | null; sansPoids: string[] } {
  let grammes = 0;
  const sansPoids: string[] = [];
  for (const { article, quantity } of lignes) {
    const unite = article.weightGrams ?? (article.type === "SINGLE" ? poidsCarte : null);
    if (unite == null) sansPoids.push(article.title);
    else grammes += unite * quantity;
  }
  return { grammes: sansPoids.length ? null : grammes, sansPoids };
}

/**
 * Les modes proposés pour un panier. Un panier qui contient du scellé prend les tarifs
 * du scellé : une lettre suivie n'y suffit pas. Un mode à tranches prend le prix de son
 * poids, et disparaît si le colis est trop lourd ou si son poids est inconnu. Au-delà
 * du seuil de livraison offerte, chaque mode devient gratuit.
 *
 * Un mode en point relais demande un point choisi : `reseauChoisi` est le réseau de ce
 * point (seuls ses modes restent), null sans point (aucun mode relais), « tous » pour
 * l'estimation du panier, avant le choix.
 */
export function tarifsPourPanier(
  tarifs: TarifLivraison[],
  types: TypeArticle[],
  sousTotal = 0,
  seuilGratuit: number | null = null,
  poidsArticles: number | null = null,
  reseauChoisi: string | null = "tous",
): TarifLivraison[] {
  const genre = types.includes("SEALED") ? "SEALED" : "SINGLE";
  const gratuit = seuilGratuit != null && sousTotal >= seuilGratuit;
  const proposes: TarifLivraison[] = [];
  for (const t of tarifs) {
    if (t.pour !== genre && t.pour !== "ALL") continue;
    if (t.reseauRelais && reseauChoisi !== "tous" && t.reseauRelais !== reseauChoisi) continue;
    let amount = t.amount;
    if (t.tranches.length) {
      const tranche = poidsArticles == null ? null : trancheDuPoids(t, poidsArticles);
      if (!tranche) continue;
      amount = tranche.amount;
    }
    proposes.push(gratuit ? { ...t, amount: 0, label: `${t.label} (offerte)` } : { ...t, amount });
  }
  return proposes;
}

/**
 * Le port le moins cher d'un article commandé seul, en centimes, ou null s'il ne se calcule
 * pas (poids inconnu, aucun mode pour ce type). Les règles sont celles du panier : c'est ce
 * que la fiche annonce à Google (`shippingDetails`), qui le compare au paiement.
 */
export function portArticleSeul(
  tarifs: TarifLivraison[],
  article: { type: TypeArticle; weightGrams?: number | null; title: string },
  prix: number,
  seuilGratuit: number | null,
  poidsCarte: number | null,
): number | null {
  const { grammes } = poidsPanier([{ article, quantity: 1 }], poidsCarte);
  const montants = tarifsPourPanier(tarifs, [article.type], prix, seuilGratuit, grammes).map((t) => t.amount);
  return montants.length ? Math.min(...montants) : null;
}

/**
 * Commission Stripe d'un paiement par carte standard de l'Espace économique européen :
 * 1,5 % + 0,25 € (stripe.com/fr/pricing, relevé le 5 décembre 2026). Une carte premium
 * coûte 2,8 % + 0,25 €, une carte britannique 2,5 % + 0,25 €.
 */
export function fraisStripe(montant: number): number {
  return montant <= 0 ? 0 : Math.round(montant * 0.015) + 25;
}

export interface SimulationLivraison {
  tarif: TarifLivraison;
  poids: number;
  /** Null : colis trop lourd pour ce mode. */
  tranche: TrancheLivraison | null;
  /** Ce que l'acheteur paie pour le port (0 au-delà du seuil). */
  portFacture: number | null;
  /** La Poste + emballage. Null si le coût La Poste de la tranche n'est pas rempli. */
  coutEnvoi: number | null;
  /** Commission Stripe sur toute la commande, articles et port. */
  stripe: number | null;
  /** Port facturé, moins l'envoi et la part de commission due au port. Négatif : le port te coûte. */
  resteSurPort: number | null;
}

/** Ce que coûte et rapporte l'envoi d'un panier, pour chaque mode : l'écran « Frais de livraison » de l'admin. */
export function simulerLivraison(
  tarifs: TarifLivraison[],
  poidsArticles: number,
  sousTotal: number,
  seuilGratuit: number | null,
): SimulationLivraison[] {
  const gratuit = seuilGratuit != null && sousTotal >= seuilGratuit;
  return tarifs.map((tarif) => {
    const tranche = tarif.tranches.length ? trancheDuPoids(tarif, poidsArticles) : null;
    const poids = poidsArticles + tarif.emballagePoids;
    if (tarif.tranches.length && !tranche) {
      return { tarif, poids, tranche, portFacture: null, coutEnvoi: null, stripe: null, resteSurPort: null };
    }
    const portFacture = gratuit ? 0 : tranche ? tranche.amount : tarif.amount;
    const cout = tranche ? tranche.cout : null;
    const coutEnvoi = cout == null ? null : cout + tarif.emballageCout;
    const stripe = fraisStripe(sousTotal + portFacture);
    // La commission sur le port seul : ce qu'elle ajoute à celle des articles.
    const stripePort = stripe - fraisStripe(sousTotal);
    return {
      tarif, poids, tranche, portFacture, coutEnvoi, stripe,
      resteSurPort: coutEnvoi == null ? null : portFacture - coutEnvoi - stripePort,
    };
  });
}

// ─── Précommandes ──────────────────────────────────────────────────────────────

/**
 * Le stock reçu servi dans l'ordre des paiements : le premier payé est le premier
 * servi. Une commande ne se coupe pas ; celle qui ne tient plus dans le reste attend,
 * et une plus petite derrière elle peut encore passer.
 */
export function repartirStockPrecommandes(
  commandes: { id: string; unites: number; payeeLe: Date | null }[],
  recus: number,
): { servies: string[]; enAttente: string[]; reste: number } {
  const ordre = [...commandes].sort((a, b) => (a.payeeLe?.getTime() ?? Infinity) - (b.payeeLe?.getTime() ?? Infinity));
  const servies: string[] = [];
  const enAttente: string[] = [];
  let reste = recus;
  for (const c of ordre) {
    if (c.unites <= reste) {
      servies.push(c.id);
      reste -= c.unites;
    } else enAttente.push(c.id);
  }
  return { servies, enAttente, reste };
}

/**
 * Plusieurs moyens de paiement de Stripe (PayPal, SEPA, iDEAL, Zip) ne se remboursent
 * plus 180 jours après le paiement (docs.stripe.com, relevé le 5 décembre 2026). Au-delà
 * de 150 jours, l'admin est prévenu tant qu'il reste de la marge.
 */
export const JOURS_ALERTE_REMBOURSEMENT = 150;

/** Ce qui demande une décision sur une précommande payée : date passée, remboursement bientôt impossible. */
export function alertesPrecommande(
  a: { releaseDate: Date | null },
  enAttente: { payeeLe: Date | null }[],
  maintenant = new Date(),
): string[] {
  if (enAttente.length === 0) return [];
  const alertes: string[] = [];
  if (a.releaseDate && a.releaseDate.getTime() < maintenant.getTime()) {
    alertes.push(
      "La date de sortie est passée et des commandes attendent : marque le stock reçu, ou change la date (les acheteurs sont prévenus et peuvent annuler).",
    );
  }
  const limite = maintenant.getTime() - JOURS_ALERTE_REMBOURSEMENT * 86_400_000;
  const anciennes = enAttente.filter((c) => c.payeeLe && c.payeeLe.getTime() < limite).length;
  if (anciennes) {
    alertes.push(
      `${anciennes} commande(s) payée(s) il y a plus de ${JOURS_ALERTE_REMBOURSEMENT} jours : payées par PayPal, SEPA ou iDEAL, elles ne se remboursent plus après 180 jours.`,
    );
  }
  return alertes;
}

// ─── Codes de réduction et fidélité ────────────────────────────────────────────

/** Le code tel que l'acheteur le tape : majuscules, lettres, chiffres et tirets (la règle de Stripe). */
export function lireCodePromo(saisie: unknown): string | null {
  const c = typeof saisie === "string" ? saisie.trim().toUpperCase() : "";
  return /^[A-Z0-9-]{3,40}$/.test(c) ? c : null;
}

/** Un code promo Stripe, réduit à ce que la boutique en lit. */
export interface CodeReduction {
  id: string;
  code: string;
  /** Pourcentage du montant des articles, ou montant fixe en centimes : l'un ou l'autre. */
  pourcentage: number | null;
  montant: number | null;
  /** Montant des articles exigé, en centimes. */
  minimum: number | null;
}

/**
 * Ce qu'un code retire du montant des articles (jamais de la livraison), ou pourquoi il
 * ne s'applique pas. Un montant fixe ne descend pas sous zéro. Stripe refait ce calcul
 * au paiement : c'est son chiffre qui fait foi.
 */
export function reductionCode(c: CodeReduction, sousTotal: number): { reduction: number } | { erreur: string } {
  if (c.minimum != null && sousTotal < c.minimum) return { erreur: `Ce code demande au moins ${formatEuros(c.minimum)} d'articles.` };
  if (c.pourcentage != null) return { reduction: Math.round((sousTotal * c.pourcentage) / 100) };
  if (c.montant != null) return { reduction: Math.min(c.montant, sousTotal) };
  return { erreur: "Ce code n'est pas valable." };
}

/** Un palier de fidélité : dès `seuil` centimes d'articles commandés, `offert` centimes sur la prochaine commande. */
export interface PalierFidelite {
  seuil: number;
  offert: number;
}

/** Les paliers enregistrés, rangés par seuil ; null si l'un est faux (seuils en double, cadeau plus gros que l'achat). */
export function lirePaliers(json: unknown): PalierFidelite[] | null {
  if (!Array.isArray(json)) return json == null ? [] : null;
  const paliers: PalierFidelite[] = [];
  for (const x of json) {
    const o = x as Partial<PalierFidelite>;
    if (!Number.isInteger(o?.seuil) || !Number.isInteger(o?.offert) || (o.offert as number) < 1 || (o.offert as number) >= (o.seuil as number)) return null;
    paliers.push({ seuil: o.seuil as number, offert: o.offert as number });
  }
  paliers.sort((a, b) => a.seuil - b.seuil);
  return paliers.every((p, i) => i === 0 || p.seuil > paliers[i - 1].seuil) ? paliers : null;
}

/** Ce que rapporte une commande (le plus haut palier atteint), et le palier suivant à viser. */
export function recompenseFidelite(sousTotal: number, paliers: PalierFidelite[]): { offert: number; prochain: PalierFidelite | null } {
  const atteint = paliers.filter((p) => sousTotal >= p.seuil).at(-1);
  return { offert: atteint?.offert ?? 0, prochain: paliers.find((p) => p.seuil > sousTotal) ?? null };
}

/**
 * Stripe n'applique qu'une réduction par paiement : entre le code saisi et l'offre de
 * précommande, la plus forte est gardée, l'autre est dite à l'acheteur.
 */
export function reductionRetenue(code: number, offre: number): "code" | "offre" | null {
  if (code <= 0 && offre <= 0) return null;
  return offre > code ? "offre" : "code";
}

// ─── Offre de précommande ──────────────────────────────────────────────────────

/** Dès `seuil` centimes de précommandes dans le panier : une réduction (montant ou pourcentage) ou un cadeau. */
export interface OffrePrecommande {
  actif: boolean;
  seuil: number;
  genre: "montant" | "pourcentage" | "cadeau";
  /** Centimes pour un montant, pourcentage entier pour un pourcentage, ignoré pour un cadeau. */
  valeur: number;
  /** Ce qui est offert, dit à l'acheteur : « un booster Origins », « des sleeves officielles ». */
  cadeau: string;
}

export function lireOffrePrecommande(json: unknown): OffrePrecommande | null {
  if (!json || typeof json !== "object") return null;
  const o = json as Partial<OffrePrecommande>;
  const genre = o.genre === "montant" || o.genre === "pourcentage" || o.genre === "cadeau" ? o.genre : null;
  if (!genre || !Number.isInteger(o.seuil) || (o.seuil as number) < 1) return null;
  const valeur = Number.isInteger(o.valeur) ? (o.valeur as number) : 0;
  const cadeau = ligne(o.cadeau, 120);
  if (genre === "montant" && (valeur < 1 || valeur >= (o.seuil as number))) return null;
  if (genre === "pourcentage" && (valeur < 1 || valeur > 50)) return null;
  if (genre === "cadeau" && !cadeau) return null;
  return { actif: o.actif === true, seuil: o.seuil as number, genre, valeur, cadeau };
}

/** « 5 € de réduction », « 10 % de réduction » ou le cadeau : la phrase de la barre et du récapitulatif. */
export function libelleOffre(o: OffrePrecommande): string {
  return o.genre === "montant" ? `${formatEuros(o.valeur)} de réduction` : o.genre === "pourcentage" ? `${o.valeur} % de réduction` : o.cadeau;
}

/** Où en est un panier de précommandes : ce qu'il reste à ajouter, et ce que l'offre donne une fois atteinte. */
export function etatOffrePrecommande(o: OffrePrecommande, sousTotal: number): { atteinte: boolean; reste: number; reduction: number; cadeau: string | null } {
  const atteinte = sousTotal >= o.seuil;
  const reduction = !atteinte ? 0 : o.genre === "montant" ? Math.min(o.valeur, sousTotal) : o.genre === "pourcentage" ? Math.round((sousTotal * o.valeur) / 100) : 0;
  return { atteinte, reste: Math.max(0, o.seuil - sousTotal), reduction, cadeau: atteinte && o.genre === "cadeau" ? o.cadeau : null };
}

// ─── Service client ────────────────────────────────────────────────────────────

/**
 * Dit une fois, repris sur le guide des états, le service client et les fiches des
 * cartes anglaises (demande d'Allan, 5 décembre 2026) : trois rédactions finiraient
 * par se contredire.
 */
export const BLANC_IMPRESSION =
  "Sur les cartes imprimées en anglais, de petits points blancs apparaissent parfois sur les bords dès l'ouverture du booster. Ils viennent de l'impression, pas d'une usure : une carte qui n'a que ce défaut est classée Near Mint (NM).";
export const BLANC_IMPRESSION_COURT = "Carte anglaise : des points blancs d'impression sur les bords sont possibles, sans changer son état.";

export const SUJETS_CONTACT = ["Une commande", "La livraison", "L'état d'une carte", "Un retour ou une rétractation", "Un deck monté sur mesure", "Autre chose"] as const;

export interface MessageContact {
  nom: string;
  email: string;
  commande: string | null;
  sujet: (typeof SUJETS_CONTACT)[number];
  message: string;
}

// Une seule ligne : un retour à la ligne dans le nom ou la commande finirait dans l'en-tête du mail.
const ligne = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\r\n]+/g, " ").trim().slice(0, max) : "");

/** Le formulaire du service client relu côté serveur ; l'erreur dit quel champ corriger. */
export function lireMessageContact(d: unknown): { ok: true; m: MessageContact } | { ok: false; erreur: string } {
  const o = (d ?? {}) as Record<string, unknown>;
  const nom = ligne(o.nom, 100);
  const email = ligne(o.email, 200).toLowerCase();
  const commande = ligne(o.commande, 40) || null;
  const message = typeof o.message === "string" ? o.message.trim() : "";
  if (!nom) return { ok: false, erreur: "Indique ton nom." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, erreur: "Adresse mail invalide." };
  if (!(SUJETS_CONTACT as readonly string[]).includes(o.sujet as string)) return { ok: false, erreur: "Choisis un sujet." };
  if (message.length < 10) return { ok: false, erreur: "Ton message est trop court." };
  if (message.length > 5000) return { ok: false, erreur: "Ton message dépasse 5 000 caractères." };
  return { ok: true, m: { nom, email, commande, sujet: o.sujet as MessageContact["sujet"], message } };
}

// ─── Expédition ────────────────────────────────────────────────────────────────

/**
 * Le délai annoncé, le même sur la fiche, la page livraison et les CGV : celui du
 * réglage de l'admin, ou 5 jours ouvrés (choix d'Allan, 3 décembre 2026) tant qu'il
 * est vide. Un contrat de vente doit donner un délai : un vide n'en est pas un.
 */
export function delaiExpedition(reglage: string | null | undefined): string {
  return reglage?.trim() || "sous 5 jours ouvrés";
}

// ─── Rétractation en ligne ─────────────────────────────────────────────────────

/** Il faut une commande payée à laquelle il reste quelque chose à rembourser. */
export function retractationPossible(c: { status: StatutCommande; total: number; refundedAmount: number }): boolean {
  if (c.status === "PENDING" || c.status === "CANCELLED") return false;
  return !(c.status === "REFUNDED" && c.refundedAmount >= c.total);
}

export interface SaisieRetractation {
  nom: string;
  email: string;
  articles: string[];
}

/**
 * Ce que l'art. D. 221-5 demande de pouvoir fournir ou confirmer : nom et prénom, le
 * contrat visé (la commande et ses articles) et l'adresse de l'accusé de réception.
 * Aucun texte libre sur plusieurs lignes : il repart dans un mail signé de la boutique.
 */
export function lireRetractation(
  d: unknown,
  items: { id: string }[],
): { ok: true; saisie: SaisieRetractation } | { ok: false; erreur: string } {
  const o = (d ?? {}) as Record<string, unknown>;
  const nom = typeof o.nom === "string" ? o.nom.replace(/\s+/g, " ").trim() : "";
  if (!nom || nom.length > 100) return { ok: false, erreur: "Écris ton nom et ton prénom (100 caractères au plus)." };
  const email = typeof o.email === "string" ? o.email.trim() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
    return { ok: false, erreur: "Adresse mail invalide pour l'accusé de réception." };
  }
  const voulus = Array.isArray(o.articles) ? o.articles : [];
  const articles = items.map((i) => i.id).filter((id) => voulus.includes(id));
  if (articles.length === 0) return { ok: false, erreur: "Choisis au moins un article." };
  return { ok: true, saisie: { nom, email, articles } };
}

/** Le contenu de la déclaration, avec la date et l'heure de son envoi : l'accusé le reprend tel quel. */
export function texteRetractation(d: {
  numero: string;
  nom: string;
  email: string;
  articles: { titleSnapshot: string; quantity: number }[];
  envoyeeLe: Date;
}): string {
  const quand = d.envoyeeLe.toLocaleString("fr-FR", { timeZone: "Europe/Paris", dateStyle: "long", timeStyle: "medium" });
  return [
    "Je vous notifie par la présente ma rétractation du contrat de vente portant sur les articles ci-dessous.",
    "",
    `Commande : ${d.numero}`,
    `Nom et prénom : ${d.nom}`,
    "Articles :",
    ...d.articles.map((a) => `- ${a.quantity} x ${a.titleSnapshot}`),
    `Accusé de réception demandé à : ${d.email}`,
    `Déclaration envoyée le ${quand} (heure de Paris).`,
  ].join("\n");
}

// ─── Factures ──────────────────────────────────────────────────────────────────

export function numeroFacture(n: number): string {
  return `F${String(n).padStart(6, "0")}`;
}

// ─── Prix automatique (CardNexus) ──────────────────────────────────────────────

// Choix d'Allan du 3 décembre 2026 : 20 % sous CardNexus, jamais sous 0,05 €,
// arrondi aux 50 centimes (46 € donne 36,80 €, vendu 37 €). Sous 5 €, aux 10 centimes
// (choix d'Allan du 9 décembre 2026, au lieu de 5) : à 50 centimes près, une carte à
// 0,24 € tombait à 0 ou montait à 0,50 €. Le minimum reste 0,05 €.
export const REMISE_CARDNEXUS = 0.2;
export const PRIX_PLANCHER = 5;
// ponytail: seuil fixe, à déplacer dans les réglages si Allan veut le changer souvent.
const SEUIL_GROS_ARRONDI = 500;
// ponytail: seuils fixes. Gelé si le prix bouge d'au moins 50 % ET d'au moins 1 € :
// sans le second, une carte à 0,10 € gelait pour 5 centimes.
const GEL_RELATIF = 0.5;
const GEL_ABSOLU = 100;

/** Le prix de vente (centimes) tiré d'un prix CardNexus en euros. */
export function prixDepuisCardnexus(eur: number): number {
  const brut = eur * 100 * (1 - REMISE_CARDNEXUS);
  const pas = brut >= SEUIL_GROS_ARRONDI ? 50 : 10;
  return Math.max(PRIX_PLANCHER, Math.round(brut / pas) * pas);
}

/**
 * Le prix CardNexus (euros) qui vaut pour un exemplaire. Une carte normale prend le
 * prix « Standard », une foil le prix « Foil » : le relevé ne garde sinon que la
 * finition la moins chère, et une foil partait au prix de la normale. Une signée
 * n'a pas de prix de marché : elle reste à la main. Une carte qui n'existe qu'en foil
 * passe d'abord par `varianteReelle`.
 */
export function prixCardnexusExemplaire(
  p: { eur: number; finition: string; finitions?: Record<string, number> } | undefined,
  variante: Variante,
): number | null {
  if (!p || variante === "SIGNED") return null;
  const voulue = variante === "NORMAL" ? "Standard" : variante === "FOIL" ? "Foil" : null;
  if (!voulue) return p.eur;
  return p.finitions?.[voulue] ?? (p.finition === voulue ? p.eur : null);
}

/**
 * Une carte imprimée seulement en foil (rares, épiques, promos) est une foil, même rangée
 * « normale » au scan : sinon elle n'avait pas de prix, et sa fiche disait « Normale »
 * (demande d'Allan, 8 décembre 2026). Sans relevé du catalogue, rien ne change : on ne
 * devine pas la finition sur la rareté, une commune promo n'existe aussi qu'en foil.
 */
export function varianteReelle(variante: Variante, p: { foilSeule?: boolean } | undefined): Variante {
  return variante === "NORMAL" && p?.foilSeule ? "FOIL" : variante;
}

/** Que faire du prix calculé : l'appliquer, le geler pour validation, ou rien. */
export function decisionPrix(actuel: number | null, cible: number): "appliquer" | "geler" | "rien" {
  if (actuel === cible) return "rien";
  if (actuel == null) return "appliquer";
  const ecart = Math.abs(cible - actuel);
  return ecart >= GEL_ABSOLU && ecart >= actuel * GEL_RELATIF ? "geler" : "appliquer";
}

// ─── Suivi d'une commande ──────────────────────────────────────────────────────

export interface EtapeCommande {
  titre: string;
  detail: string;
  etat: "fait" | "en_cours" | "a_venir";
}

const PAIEMENT = { titre: "Paiement reçu", detail: "Le récapitulatif et la facture partent par mail." };
const PREPARATION = {
  titre: "Vérification et préparation",
  detail:
    "Je contrôle chaque carte (état, langue, édition) avant de l'emballer. Si l'une d'elles ne correspond pas à sa fiche, je t'écris avant l'envoi.",
};
const EXPEDITION = { titre: "Expédition", detail: "Le numéro de suivi part par mail et s'affiche sur la page de ta commande." };
const SORTIE = {
  titre: "Attente de la sortie",
  detail: "Je t'écris dès que le stock arrive. Si la date de sortie change, tu peux annuler et être remboursé.",
};

/**
 * Le parcours d'une commande payée, tel que le client le suit (page de
 * remerciement et page de suivi). `null` quand il n'y a rien à suivre : paiement
 * pas encore confirmé, commande annulée ou remboursée.
 */
export function etapesCommande(type: "STANDARD" | "PREORDER", statut: StatutCommande): EtapeCommande[] | null {
  const etapes = type === "PREORDER" ? [PAIEMENT, SORTIE, PREPARATION, EXPEDITION] : [PAIEMENT, PREPARATION, EXPEDITION];
  const position: Partial<Record<StatutCommande, number>> =
    type === "PREORDER"
      ? { PREORDER_PAID: 1, READY_TO_SHIP: 2, SHIPPED: etapes.length }
      : { PAID: 1, READY_TO_SHIP: 1, SHIPPED: etapes.length };
  const i = position[statut];
  if (i === undefined) return null;
  return etapes.map((e, k) => ({ ...e, etat: k < i ? "fait" : k === i ? "en_cours" : "a_venir" }));
}

// ─── Code collector (scan) ─────────────────────────────────────────────────────

export interface CodeCollector {
  set: string;
  numero: number;
  suffixe: "" | "a" | "*";
  total: number;
  langue: Langue | null;
}

// Imprimé en bas à gauche : « VEN • 110/166 • EN », « OGN • 164a/298 », « UNL • 237*/219 ».
// L'OCR confond les chiffres et les lettres voisines : on les remet en chiffres
// dans la partie numérique seulement.
const MOTIF_CODE = /\b([A-Z]{3})\s*[•·.\-,:*]?\s*([0-9OIlSB|]{1,3})\s*([a*]?)\s*\/\s*([0-9OIlSB|]{2,3})(?:\s*[•·.\-,:]?\s*(FR|EN|CN|ZH)\b)?/i;

function chiffres(texte: string): number {
  return Number(texte.replace(/[Oo]/g, "0").replace(/[Il|]/g, "1").replace(/[Ss]/g, "5").replace(/[Bb]/g, "8"));
}

export function lireCodeCollector(texte: string): CodeCollector | null {
  const m = MOTIF_CODE.exec(texte);
  if (!m) return null;
  const numero = chiffres(m[2]);
  const total = chiffres(m[4]);
  if (!Number.isInteger(numero) || !Number.isInteger(total) || numero < 1 || total < 1) return null;
  const code = m[5]?.toUpperCase();
  const langue = code === "ZH" ? "CN" : ((code as Langue | undefined) ?? null);
  return { set: m[1].toUpperCase(), numero, suffixe: m[3] === "*" ? "*" : m[3] ? "a" : "", total, langue };
}

/**
 * Le numéro et le total seuls, quand l'OCR a perdu les lettres de l'extension
 * (« GN 310/298 ») : le total suffit presque à retrouver l'extension en base.
 */
export function lireNumeroSeul(texte: string): { numero: number; suffixe: "" | "a" | "*"; total: number } | null {
  const m = /([0-9OIlSB|]{1,3})\s*([a*]?)\s*\/\s*([0-9OIlSB|]{3})/i.exec(texte);
  if (!m) return null;
  const numero = chiffres(m[1]);
  const total = chiffres(m[3]);
  if (!Number.isInteger(numero) || !Number.isInteger(total) || numero < 1 || total < 1) return null;
  return { numero, suffixe: m[2] === "*" ? "*" : m[2] ? "a" : "", total };
}

/** L'identifiant en base : `ogn-164a-298`, `unl-237*-219`. */
export function riftboundIdDuCode(c: CodeCollector): string {
  return `${c.set.toLowerCase()}-${String(c.numero).padStart(3, "0")}${c.suffixe}-${String(c.total).padStart(3, "0")}`;
}

/** La variante d'une carte de la base, lue dans son identifiant (`ogn-164a-298`, `unl-238-219`). */
export function varianteDeCarte(riftboundId: string): Variante {
  const m = /^([a-z]+)-(\d{3})([a*]?)-(\d{3})$/.exec(riftboundId);
  if (!m) return "NORMAL";
  return varianteDuCode({ set: m[1].toUpperCase(), numero: Number(m[2]), suffixe: m[3] as "" | "a" | "*", total: Number(m[4]), langue: null });
}

export function varianteDuCode(c: CodeCollector): Variante {
  if (c.suffixe === "*") return "SIGNED";
  if (c.suffixe === "a") return "ALT_ART";
  if (c.numero > c.total) return "OVERNUMBERED";
  return "NORMAL";
}

// ─── Lot de scan ───────────────────────────────────────────────────────────────

/** Deux articles identiques se fusionnent en ajoutant leur quantité. */
export function cleFusion(a: {
  type: TypeArticle;
  cardId: string | null;
  ean?: string | null;
  title: string;
  language: Langue;
  condition: Etat | null;
  variant: Variante;
  channel: Canal;
}): string {
  const objet = a.type === "SINGLE" ? a.cardId ?? `titre:${a.title}` : a.ean || `titre:${a.title}`;
  return [a.type, objet, a.language, a.condition ?? "", a.variant, a.channel].join("|");
}

// ─── CSV ───────────────────────────────────────────────────────────────────────

/** Lecture CSV (RFC 4180) : guillemets, virgules et retours dans un champ. Séparateur `,` ou `;`. */
export function lireCsv(texte: string): string[][] {
  const premiere = texte.split(/\r?\n/, 1)[0] ?? "";
  const sep = (premiere.match(/;/g)?.length ?? 0) > (premiere.match(/,/g)?.length ?? 0) ? ";" : ",";
  const lignes: string[][] = [];
  let champ = "";
  let ligne: string[] = [];
  let guillemets = false;
  const t = texte.replace(/^﻿/, "");
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (guillemets) {
      if (c === '"' && t[i + 1] === '"') { champ += '"'; i++; }
      else if (c === '"') guillemets = false;
      else champ += c;
    } else if (c === '"') guillemets = true;
    else if (c === sep) { ligne.push(champ); champ = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && t[i + 1] === "\n") i++;
      ligne.push(champ);
      if (ligne.some((x) => x !== "")) lignes.push(ligne);
      ligne = []; champ = "";
    } else champ += c;
  }
  ligne.push(champ);
  if (ligne.some((x) => x !== "")) lignes.push(ligne);
  return lignes;
}

export function ecrireCsv(lignes: (string | number | null | undefined)[][]): string {
  const champ = (v: string | number | null | undefined) => {
    // Un texte qui commence par = + - @ s'exécute comme une formule dans Excel : le nom
    // de livraison, tapé par l'acheteur chez Stripe, part dans l'export compta.
    const s = v == null ? "" : typeof v === "string" && /^[=+\-@\t\r]/.test(v) ? `'${v}` : String(v);
    return /[",;\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return lignes.map((l) => l.map(champ).join(",")).join("\r\n") + "\r\n";
}

// L'échelle de CardNexus est celle de TCGplayer (NM, LP, MP, HP, DMG), plus courte
// que celle de Cardmarket : un « Light Played » Cardmarket y vaut un MP.
const ETAT_CARDNEXUS: Record<Etat, string> = { MT: "NM", NM: "NM", EX: "LP", GD: "MP", LP: "MP", PL: "HP" };

export interface ArticleExport {
  id: string;
  title: string;
  setCode: string | null;
  numero: string | null;
  cardmarketProductId: number | null;
  language: Langue;
  condition: Etat | null;
  variant: Variante;
  price: number | null;
  quantity: number;
}

/**
 * CSV d'import CardNexus (docs.cardnexus.com/inventory/bulk : en-têtes reconnus
 * par leur nom, produit désigné par `cardmarketId`). Une ligne sans identifiant
 * Cardmarket ne peut pas être reconnue chez eux : elle part dans `ecartes`.
 */
export function csvCardnexus(articles: ArticleExport[]): { csv: string; ecartes: string[] } {
  const ecartes: string[] = [];
  const lignes: (string | number | null)[][] = [
    ["cardmarketId", "finish", "condition", "language", "quantity", "listingPrice", "listingCurrency", "customId", "comment"],
  ];
  for (const a of articles) {
    if (!a.cardmarketProductId) { ecartes.push(a.title); continue; }
    lignes.push([
      a.cardmarketProductId,
      a.variant === "FOIL" ? "Foil" : "Standard",
      ETAT_CARDNEXUS[a.condition ?? "NM"],
      a.language === "CN" ? "zh" : a.language.toLowerCase(),
      a.quantity,
      a.price != null ? (a.price / 100).toFixed(2) : null,
      "EUR",
      a.id,
      [a.title, a.setCode, a.numero].filter(Boolean).join(" "),
    ]);
  }
  return { csv: ecrireCsv(lignes), ecartes };
}

// ─── Saisie d'un article (admin) ───────────────────────────────────────────────

export interface ArticleSaisi {
  type: TypeArticle;
  cardId: string | null;
  title: string;
  setCode: string | null;
  language: Langue;
  condition: Etat | null;
  variant: Variante;
  price: number | null;
  quantity: number;
  images: string[];
  channel: Canal;
  cardnexusUrl: string | null;
  cardmarketUrl: string | null;
  cardmarketProductId: number | null;
  cardmarketArticleId: string | null;
  ean: string | null;
  isPreorder: boolean;
  releaseDate: Date | null;
  preorderLimit: number | null;
  status: Statut;
  notes: string | null;
  realPhotos: string[];
  maxPerOrder: number | null;
  description: string | null;
  autoPrice: boolean;
  /** Grammes, protection comprise (sleeve, toploader). Vide pour une carte : le poids du réglage. */
  weightGrams: number | null;
  /** Deck monté : le slug du deck du site dont la liste est vendue. */
  deckSlug: string | null;
  /** Articles conseillés sur la fiche, dans l'ordre choisi. */
  complementIds: string[];
  /** Un scellé rangé au rayon Accessoires (sleeves, deckbox, tapis) ; toujours faux pour une carte. */
  accessory: boolean;
}

const texteOuNull = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
const entierOuNull = (v: unknown) => (v === null || v === undefined || v === "" ? null : Number(v));

/** Relit un article envoyé par l'admin (création, ou fiche existante + modification). */
export function validerArticle(d: Record<string, unknown>): { ok: true; article: ArticleSaisi } | { ok: false; erreur: string } {
  const choix = <T extends string>(v: unknown, liste: readonly T[], nom: string): T => {
    if (typeof v !== "string" || !(liste as readonly string[]).includes(v)) throw new Error(`${nom} invalide`);
    return v as T;
  };
  try {
    const a: ArticleSaisi = {
      type: choix(d.type, TYPES, "Type"),
      cardId: texteOuNull(d.cardId),
      title: texteOuNull(d.title) ?? "",
      setCode: texteOuNull(d.setCode)?.toUpperCase() ?? null,
      language: choix(d.language ?? "FR", LANGUES, "Langue"),
      condition: d.condition == null || d.condition === "" ? null : choix(d.condition, ETATS, "État"),
      variant: choix(d.variant ?? "NORMAL", VARIANTES, "Variante"),
      price: entierOuNull(d.price),
      quantity: Number(d.quantity ?? 0),
      images: Array.isArray(d.images) ? d.images.filter((x): x is string => typeof x === "string" && x.length > 0) : [],
      channel: choix(d.channel ?? "DIRECT", CANAUX, "Canal"),
      cardnexusUrl: texteOuNull(d.cardnexusUrl),
      cardmarketUrl: texteOuNull(d.cardmarketUrl),
      cardmarketProductId: entierOuNull(d.cardmarketProductId),
      cardmarketArticleId: texteOuNull(d.cardmarketArticleId),
      ean: texteOuNull(d.ean),
      isPreorder: d.isPreorder === true,
      releaseDate: texteOuNull(d.releaseDate) ? new Date(String(d.releaseDate)) : d.releaseDate instanceof Date ? d.releaseDate : null,
      preorderLimit: entierOuNull(d.preorderLimit),
      status: choix(d.status ?? "DRAFT", STATUTS, "Statut"),
      notes: texteOuNull(d.notes),
      realPhotos: Array.isArray(d.realPhotos) ? d.realPhotos.filter((x): x is string => typeof x === "string" && x.length > 0) : [],
      maxPerOrder: entierOuNull(d.maxPerOrder),
      description: texteOuNull(d.description),
      autoPrice: d.autoPrice !== false,
      weightGrams: entierOuNull(d.weightGrams),
      deckSlug: texteOuNull(d.deckSlug),
      accessory: d.type === "SEALED" && d.accessory === true,
      complementIds: Array.isArray(d.complementIds) ? [...new Set(d.complementIds.filter((x): x is string => typeof x === "string" && /^[A-Za-z0-9_-]{1,40}$/.test(x)))] : [],
    };
    if (!a.title) return { ok: false, erreur: "Le titre est obligatoire." };
    if (a.price != null && (!Number.isInteger(a.price) || a.price < 0)) return { ok: false, erreur: "Prix invalide." };
    if (!Number.isInteger(a.quantity) || a.quantity < 0) return { ok: false, erreur: "Quantité invalide." };
    if (a.cardmarketProductId != null && (!Number.isInteger(a.cardmarketProductId) || a.cardmarketProductId < 1)) {
      return { ok: false, erreur: "Identifiant Cardmarket invalide." };
    }
    if (a.preorderLimit != null && (!Number.isInteger(a.preorderLimit) || a.preorderLimit < 1)) {
      return { ok: false, erreur: "Limite de précommande invalide." };
    }
    if (a.releaseDate && Number.isNaN(a.releaseDate.getTime())) return { ok: false, erreur: "Date de sortie invalide." };
    for (const [nom, url] of [["CardNexus", a.cardnexusUrl], ["Cardmarket", a.cardmarketUrl]] as const) {
      if (url && !/^https:\/\//.test(url)) return { ok: false, erreur: `Le lien ${nom} doit commencer par https://.` };
    }
    if ([...a.images, ...a.realPhotos].some((u) => !/^(https:\/\/|\/api\/boutique\/images\/)/.test(u))) return { ok: false, erreur: "Image invalide." };
    if (a.maxPerOrder != null && (!Number.isInteger(a.maxPerOrder) || a.maxPerOrder < 1)) return { ok: false, erreur: "Limite par commande invalide." };
    if (a.weightGrams != null && (!Number.isInteger(a.weightGrams) || a.weightGrams < 1)) return { ok: false, erreur: "Poids invalide (en grammes)." };
    // Sans poids, le port d'un panier qui le contient ne se calcule pas : mieux vaut le savoir à la mise en vente qu'au paiement.
    if (a.type === "SEALED" && a.status === "AVAILABLE" && a.weightGrams == null) return { ok: false, erreur: "Un scellé en vente doit avoir son poids : il fixe le prix du port." };
    if (a.deckSlug && (a.type !== "SEALED" || a.isPreorder)) return { ok: false, erreur: "Un deck monté se vend comme un scellé, hors précommande." };
    if (a.complementIds.length > 6) return { ok: false, erreur: "Six produits complémentaires au plus." };
    if (a.deckSlug && !/^[a-z0-9-]+$/.test(a.deckSlug)) return { ok: false, erreur: "Slug de deck invalide : la fin de l'adresse /decks/…" };
    if (a.isPreorder && a.channel !== "DIRECT") return { ok: false, erreur: "Une précommande se vend toujours en direct." };
    if (a.status === "AVAILABLE" && a.price == null) return { ok: false, erreur: "Un article en vente doit avoir un prix." };
    return { ok: true, article: a };
  } catch (e) {
    return { ok: false, erreur: e instanceof Error ? e.message : "Article invalide." };
  }
}

/**
 * Une carte chère ne se met en vente qu'avec ses photos réelles, recto et verso :
 * l'acheteur doit voir l'exemplaire, pas l'illustration officielle.
 */
export function photosManquantes(a: Pick<ArticleSaisi, "type" | "status" | "price" | "realPhotos">, seuil: number): string | null {
  if (a.type !== "SINGLE" || a.status !== "AVAILABLE" || a.price == null || a.price <= seuil) return null;
  return a.realPhotos.length >= 2 ? null : `Au-delà de ${formatEuros(seuil)}, ajoute deux photos réelles (recto et verso) avant la mise en vente.`;
}

/** Une ligne d'inventaire importée : les en-têtes sont reconnus sans casse ni accents. */
export interface LigneInventaire {
  nom: string;
  extension: string;
  numero: string;
  langue: Langue;
  etat: Etat | null;
  variante: Variante;
  prix: number | null;
  quantite: number;
  canal: Canal;
}

const sansAccent = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

const COLONNES: Record<keyof LigneInventaire, string[]> = {
  nom: ["nom", "name", "titre", "title"],
  extension: ["extension", "set", "setcode", "set code"],
  numero: ["numero", "number", "collector number", "n°", "no"],
  langue: ["langue", "language"],
  etat: ["etat", "condition"],
  variante: ["variante", "variant", "finition"],
  prix: ["prix", "price"],
  quantite: ["quantite", "quantity", "qte", "qty"],
  canal: ["canal", "channel"],
};

function versEnum<T extends string>(valeur: string, liste: readonly T[], alias: Record<string, T> = {}): T | null {
  const v = sansAccent(valeur).replace(/[\s-]/g, "_").toUpperCase();
  if ((liste as readonly string[]).includes(v)) return v as T;
  return alias[sansAccent(valeur)] ?? null;
}

const ALIAS_VARIANTE: Record<string, Variante> = {
  "": "NORMAL", normal: "NORMAL", normale: "NORMAL", foil: "FOIL", "alt-art": "ALT_ART", "alt art": "ALT_ART",
  alternate: "ALT_ART", overnumbered: "OVERNUMBERED", surnumerotee: "OVERNUMBERED", signee: "SIGNED", signed: "SIGNED",
};
const ALIAS_LANGUE: Record<string, Langue> = { francais: "FR", french: "FR", anglais: "EN", english: "EN", chinois: "CN", chinese: "CN", zh: "CN" };
const ALIAS_ETAT: Record<string, Etat> = {
  mint: "MT", "near mint": "NM", excellent: "EX", good: "GD", "light played": "LP", played: "PL",
};

/** Les lignes valides, et pour chaque refus la ligne (numérotée depuis 2, l'en-tête étant 1) et la raison. */
export function lireInventaire(texte: string): { lignes: LigneInventaire[]; refus: { ligne: number; raison: string }[] } {
  const [entete, ...corps] = lireCsv(texte);
  if (!entete) return { lignes: [], refus: [{ ligne: 1, raison: "Fichier vide" }] };
  const index = {} as Record<keyof LigneInventaire, number>;
  const noms = entete.map(sansAccent);
  for (const [cle, alias] of Object.entries(COLONNES) as [keyof LigneInventaire, string[]][]) {
    index[cle] = noms.findIndex((n) => alias.includes(n));
  }
  if (index.nom < 0 && (index.extension < 0 || index.numero < 0)) {
    return { lignes: [], refus: [{ ligne: 1, raison: "Il faut une colonne « nom », ou « extension » et « numéro »" }] };
  }
  const lignes: LigneInventaire[] = [];
  const refus: { ligne: number; raison: string }[] = [];
  corps.forEach((cols, i) => {
    const lire = (cle: keyof LigneInventaire) => (index[cle] >= 0 ? (cols[index[cle]] ?? "").trim() : "");
    const n = i + 2;
    const langue = lire("langue") ? versEnum(lire("langue"), LANGUES, ALIAS_LANGUE) : "FR";
    const etat = lire("etat") ? versEnum(lire("etat"), ETATS, ALIAS_ETAT) : null;
    const variante = versEnum(lire("variante"), VARIANTES, ALIAS_VARIANTE);
    const canal = lire("canal") ? versEnum(lire("canal"), CANAUX) : "DIRECT";
    const prix = lire("prix") ? lireEuros(lire("prix")) : null;
    const quantite = lire("quantite") ? Number(lire("quantite")) : 1;
    if (!langue) return refus.push({ ligne: n, raison: `Langue inconnue : ${lire("langue")}` });
    if (lire("etat") && !etat) return refus.push({ ligne: n, raison: `État inconnu : ${lire("etat")}` });
    if (!variante) return refus.push({ ligne: n, raison: `Variante inconnue : ${lire("variante")}` });
    if (!canal) return refus.push({ ligne: n, raison: `Canal inconnu : ${lire("canal")}` });
    if (lire("prix") && prix == null) return refus.push({ ligne: n, raison: `Prix illisible : ${lire("prix")}` });
    if (!Number.isInteger(quantite) || quantite < 1) return refus.push({ ligne: n, raison: `Quantité invalide : ${lire("quantite")}` });
    lignes.push({ nom: lire("nom"), extension: lire("extension").toUpperCase(), numero: lire("numero"), langue, etat, variante, prix, quantite, canal });
  });
  return { lignes, refus };
}

// Codes de deux lettres qui ont un nom mais ne sont pas un pays : Stripe les refuse.
const NON_PAYS = new Set(["EU", "EZ", "UN", "ZZ", "QO", "XA", "XB"]);
const NOMS_REGIONS = new Intl.DisplayNames(["fr"], { type: "region" });

/**
 * Un code qu'on peut passer à Stripe (`allowed_countries`). `Intl.Locale` ramène un ancien
 * code à l'actuel (UK donne GB, FX donne FR) : un code qui change n'est pas le bon.
 */
export function paysLivrable(code: string): boolean {
  if (!/^[A-Z]{2}$/.test(code) || NON_PAYS.has(code)) return false;
  return new Intl.Locale(`und-${code}`).region === code && NOMS_REGIONS.of(code) !== code;
}

/** La bannière en tête de la vitrine (`ShopSettings.banner`). Le titre est du texte posé sur l'image, jamais écrit dedans. */
export interface Banniere {
  image: string;
  titre: string;
  texte: string | null;
  lien: string;
  active: boolean;
}

export const LIMITES_BANNIERE = { titre: 80, texte: 160 } as const;

/**
 * Visuels fournis avec le site (`scripts/gen-visuels-boutique.py`), proposés dans l'admin
 * avec un texte de départ : choisir un visuel remplit les champs, Allan les réécrit.
 */
export const VISUELS_BANNIERE = [
  {
    image: "/img/boutique/bannieres/cartes.webp", nom: "Cartes à l'unité", lien: "/boutique/cartes",
    titre: "Les cartes à l'unité", texte: "Chaque exemplaire avec son état et sa langue, expédié depuis la France.",
  },
  {
    image: "/img/boutique/bannieres/precommandes.webp", nom: "Précommandes", lien: "/boutique/precommandes",
    titre: "Les précommandes sont ouvertes", texte: "Réserve les prochaines sorties : elles partent dès leur arrivée chez nous.",
  },
  {
    image: "/img/boutique/bannieres/decks-montes.webp", nom: "Decks montés", lien: "/boutique/scelle",
    titre: "Des decks de tournoi, montés pour toi", texte: "Une liste jouée en tournoi, livrée prête à jouer.",
  },
] as const;

// Une image de la base (envoyée dans l'admin) ou un visuel fourni : une adresse d'un autre
// site ferait charger la vitrine depuis n'importe où.
const IMAGE_BANNIERE = /^(\/api\/boutique\/images\/[A-Za-z0-9_-]+|\/img\/boutique\/bannieres\/[a-z0-9-]+\.(webp|png|jpg))$/;
// Lien interne seulement : « //site.fr » et « /\site.fr » partent ailleurs dans un navigateur.
const LIEN_BANNIERE = /^\/(?![/\\])[^\s\\]*$/;

/** `null` si la forme ne tient pas : la vitrine n'affiche alors rien, la route refuse. */
export function lireBanniere(v: unknown): Banniere | null {
  if (!v || typeof v !== "object") return null;
  const b = v as Record<string, unknown>;
  if (typeof b.image !== "string" || !IMAGE_BANNIERE.test(b.image)) return null;
  if (typeof b.lien !== "string" || !LIEN_BANNIERE.test(b.lien.trim())) return null;
  if (typeof b.titre !== "string" || typeof b.active !== "boolean") return null;
  if (b.texte != null && typeof b.texte !== "string") return null;
  const titre = b.titre.trim();
  const texte = typeof b.texte === "string" ? b.texte.trim() : "";
  if (!titre || titre.length > LIMITES_BANNIERE.titre || texte.length > LIMITES_BANNIERE.texte) return null;
  return { image: b.image, titre, texte: texte || null, lien: b.lien.trim(), active: b.active };
}
