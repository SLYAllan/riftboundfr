/**
 * Règles de la boutique UwUTCG, sans base ni réseau : le navigateur (panier, scan)
 * et le serveur les lisent ici, et nulle part ailleurs. Montants en centimes.
 *
 * Les liens CardNexus vivent dans `cardnexus.ts` (le seul endroit qui porte
 * l'identifiant de partenaire), pas ici : ce module est aussi chargé par le
 * navigateur, et `cardnexus.ts` lit le disque.
 */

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

// ─── Ce que montre la carte d'un article ───────────────────────────────────────

export interface ReglagesVitrine {
  directSalesEnabled: boolean;
  preordersEnabled: boolean;
  showCardmarketItems: boolean;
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
  | { genre: "cardmarket"; url: string }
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
      // Sans adresse d'annonce, aucun lien honnête vers Cardmarket : l'article se tait.
      return r.showCardmarketItems && a.cardmarketUrl ? { genre: "cardmarket", url: a.cardmarketUrl } : null;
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

// ─── Livraison ─────────────────────────────────────────────────────────────────

export interface TarifLivraison {
  id: string;
  label: string;
  amount: number;
  pour: "SINGLE" | "SEALED" | "ALL";
}

/** Les tarifs lus dans ShopSettings ; une entrée mal formée est écartée et signalée. */
export function lireTarifs(json: unknown): { tarifs: TarifLivraison[]; rejets: number } {
  if (!Array.isArray(json)) return { tarifs: [], rejets: json == null ? 0 : 1 };
  const tarifs: TarifLivraison[] = [];
  let rejets = 0;
  for (const t of json) {
    const o = t as Partial<TarifLivraison>;
    if (
      typeof o?.id === "string" && o.id &&
      typeof o.label === "string" && o.label &&
      Number.isInteger(o.amount) && (o.amount as number) >= 0 &&
      (o.pour === "SINGLE" || o.pour === "SEALED" || o.pour === "ALL")
    ) {
      tarifs.push({ id: o.id, label: o.label, amount: o.amount as number, pour: o.pour });
    } else rejets++;
  }
  return { tarifs, rejets };
}

/** Un panier qui contient du scellé prend les tarifs du scellé : une lettre suivie n'y suffit pas. */
export function tarifsPourPanier(tarifs: TarifLivraison[], types: TypeArticle[]): TarifLivraison[] {
  const genre = types.includes("SEALED") ? "SEALED" : "SINGLE";
  return tarifs.filter((t) => t.pour === genre || t.pour === "ALL");
}

// ─── Factures ──────────────────────────────────────────────────────────────────

export function numeroFacture(n: number): string {
  return `F${String(n).padStart(6, "0")}`;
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

/** L'identifiant en base : `ogn-164a-298`, `unl-237*-219`. */
export function riftboundIdDuCode(c: CodeCollector): string {
  return `${c.set.toLowerCase()}-${String(c.numero).padStart(3, "0")}${c.suffixe}-${String(c.total).padStart(3, "0")}`;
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
    const s = v == null ? "" : String(v);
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
    if (a.images.some((u) => !/^(https:\/\/|\/api\/boutique\/images\/)/.test(u))) return { ok: false, erreur: "Image invalide." };
    if (a.isPreorder && a.channel !== "DIRECT") return { ok: false, erreur: "Une précommande se vend toujours en direct." };
    if (a.status === "AVAILABLE" && a.price == null) return { ok: false, erreur: "Un article en vente doit avoir un prix." };
    return { ok: true, article: a };
  } catch (e) {
    return { ok: false, erreur: e instanceof Error ? e.message : "Article invalide." };
  }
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
