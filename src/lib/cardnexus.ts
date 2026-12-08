import { readFileSync } from "fs";
import { join } from "path";
import { VARIANT_SUFFIX } from "./card-printing";

// Passage unique vers CardNexus : prix des cartes et liens d'achat affiliés.
//
// Deux choses vivent ici et nulle part ailleurs :
//   - le choix du prix affiché (quelle source, quelle finition) ;
//   - la fabrication des liens, qui portent l'identifiant de partenaire et sont
//     la seule raison pour laquelle ce travail rapporte quelque chose. Un lien
//     écrit à la main ailleurs dans le code serait un lien non tracké, donc une
//     vente perdue en silence.

/** Identifiant de partenaire Impact d'Allan, lu dans le lien de parrainage fourni. */
const MP_ID = "7595319";

/** Page d'un produit, tracké. Le nom en fin d'URL sert de repli si l'id ne résout plus. */
export function lienProduit(productId: number, nom: string): string {
  return `https://af.cardnexus.link/${MP_ID}/cn/${productId}/${encodeURIComponent(nom)}`;
}

// CardNexus accepte « n'importe quelle langue », mais le Cart Wizard prendrait
// alors l'impression chinoise si elle est moins chère. Vendetta n'existe pas
// encore en français : `fr` rendrait les paniers récents incomplets. Repasser à
// `fr` quand tout le format sera disponible.
const LANGUE = "en";

/**
 * Le « Cart Wizard » pré-rempli : CardNexus compare tous les vendeurs et compose
 * le panier le moins cher, frais de port compris.
 *
 * Le lien porte les cartes lui-même (`{id}.{quantité}.{langue}`, lignes séparées
 * par `~`, format « product list links » de leur doc affiliés). Avant, il fallait
 * créer une liste publique sur le compte d'Allan à chaque achat, et CardNexus
 * plafonne à 200 listes par compte. La finition est laissée libre : le prix
 * affiché est déjà celui de la finition la moins chère du produit, et le Cart
 * Wizard la choisira de lui-même.
 */
export function lienPanier(lignes: LigneListe[]): string {
  const liste = lignes.map((l) => `${l.productId}.${l.quantity}.${LANGUE}`).join("~");
  return `https://af.cardnexus.link/${MP_ID}/products/cn/${liste}`;
}

/** Un produit désigné par son identifiant Cardmarket : CardNexus fait la correspondance. */
export function lienDepuisCardmarket(cardmarketProductId: number, nom: string): string {
  return `https://af.cardnexus.link/${MP_ID}/cm/${cardmarketProductId}/${encodeURIComponent(nom)}`;
}

/**
 * Le lien CardNexus d'un article de la boutique. L'annonce copiée depuis le tableau
 * de bord Impact passe d'abord : elle mène à l'exemplaire exact. Sinon le produit
 * par son identifiant Cardmarket, sinon une recherche sur le nom.
 */
export function lienArticleBoutique(article: {
  title: string;
  cardnexusUrl?: string | null;
  cardmarketProductId?: number | null;
}): string {
  if (article.cardnexusUrl) return article.cardnexusUrl;
  if (article.cardmarketProductId) return lienDepuisCardmarket(article.cardmarketProductId, article.title);
  return lienBoutique(article.title);
}

/** La boutique Riftbound, tracké. Sert de repli quand un deck n'a pas de liste. */
export function lienBoutique(recherche?: string): string {
  return recherche
    ? `https://af.cardnexus.link/${MP_ID}/${encodeURIComponent(recherche)}`
    : `https://af.cardnexus.link/${MP_ID}`;
}

export interface BlocPrix {
  cardmarket?: { currency: string; low?: number; mid?: number; marketValue?: number };
  cardnexus?: { regions?: Record<string, { currency: string; low: number }> };
}

/**
 * Les clés possibles d'une carte dans le catalogue CardNexus, dans l'ordre.
 *
 * Nos identifiants s'écrivent `ogn-091-298` (extension, numéro, taille du set) ;
 * CardNexus indexe par code d'extension et `printNumber`. Le zéro de tête n'est
 * pas écrit pareil selon les sets (`ARC-001` mais `OGN-202a`), d'où plusieurs
 * candidats. Le suffixe de variante (`a`, `*`) est conservé : CardNexus le porte
 * aussi et c'est lui qui distingue une alt-art de la carte de base.
 */
export function cleCatalogue(riftboundId: string): string[] {
  const m = /^([a-z]+)-(\d+)([a-z*]?)-/i.exec(riftboundId);
  if (!m) return [];
  const [, set, numero, suffixe] = m;
  const nu = numero.replace(/^0+/, "") || "0";
  const suf = suffixe === "*" ? "*" : suffixe;
  return [...new Set([numero, nu, nu.padStart(3, "0")])].map((n) => `${set}-${n}${suf}`.toUpperCase());
}

/**
 * Le prix à afficher pour une carte : le moins cher parmi ses finitions.
 *
 * Deux sources en euros, dans cet ordre : le plancher réel du marché européen de
 * CardNexus (ce que le visiteur paiera en suivant notre lien), puis Cardmarket.
 * Les prix TCGPlayer sont ignorés : ils sont en dollars et sur un autre marché,
 * les convertir donnerait un chiffre inventé.
 */
export function prixRetenu(
  parFinition: Record<string, BlocPrix> | undefined,
): { eur: number; source: string; finition: string } | null {
  let retenu: { eur: number; source: string; finition: string } | null = null;
  for (const [finition, bloc] of Object.entries(parFinition ?? {})) {
    const eu = bloc.cardnexus?.regions?.eu;
    const candidat =
      eu && eu.currency === "EUR" && eu.low > 0
        ? { eur: eu.low, source: "cardnexus", finition }
        : bloc.cardmarket?.currency === "EUR" && (bloc.cardmarket.low || bloc.cardmarket.marketValue)
          ? { eur: (bloc.cardmarket.low || bloc.cardmarket.marketValue)!, source: "cardmarket", finition }
          : null;
    if (candidat && (!retenu || candidat.eur < retenu.eur)) retenu = candidat;
  }
  return retenu;
}

export interface PrixCarte {
  eur: number;
  productId: number;
  nom: string;
  source: string;
  /** La finition qui porte ce prix. */
  finition: string;
  /** Le prix de chaque finition (Standard, Foil) : la boutique vend une finition précise. */
  finitions?: Record<string, number>;
  /**
   * La carte n'est imprimée qu'en foil (champ `finishes` du catalogue) : rares, épiques,
   * promos. Lu sur le catalogue, pas sur les prix : « Bomb » existe en normale sans aucun
   * prix normal (relevé du 8 décembre 2026).
   */
  foilSeule?: boolean;
}

/** Le prix de chaque finition, selon la même règle que `prixRetenu`. */
export function prixParFinition(parFinition: Record<string, BlocPrix> | undefined): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [finition, bloc] of Object.entries(parFinition ?? {})) {
    const px = prixRetenu({ [finition]: bloc });
    if (px) out[finition] = px.eur;
  }
  return out;
}

export interface FichierPrix {
  source?: string;
  fetchedAt: string;
  currency?: string;
  cards: Record<string, PrixCarte>;
}

let cache: FichierPrix | null = null;

/**
 * Un relevé qui maigrit de plus de 10 % veut presque toujours dire que le
 * catalogue a mal répondu, pas que des cartes ont perdu leur prix. Sans ce
 * garde-fou, un relevé amputé remplaçait le bon et des decks s'affichaient sans
 * montant.
 */
export function releveAMaigri(avant: FichierPrix | null, apres: FichierPrix): boolean {
  const n = Object.keys(avant?.cards ?? {}).length;
  return n - Object.keys(apres.cards).length > n * 0.1;
}

/** Âge à partir duquel le serveur relève lui-même les prix. */
const RELEVE_AUTO_MS = 24 * 3_600_000;
/** Délai avant de retenter après un échec : ne pas marteler l'API à chaque visite. */
const RETENTE_MS = 3_600_000;
let derniereTentative = 0;

// Relevé en tâche de fond : la page en cours garde l'ancien relevé, les
// suivantes prennent le neuf. Il ne vit qu'en mémoire : le conteneur ne peut pas
// écrire dans /app, et un redémarrage repart du fichier puis se relève.
function releverEnFond(maintenant = Date.now()) {
  const cle = process.env.CARDNEXUS_API_KEY;
  if (!cle || process.env.NEXT_PHASE === "phase-production-build") return;
  if (maintenant - derniereTentative < RETENTE_MS) return;
  const age = cache?.fetchedAt ? maintenant - new Date(cache.fetchedAt).getTime() : Infinity;
  if (age < RELEVE_AUTO_MS) return;
  derniereTentative = maintenant;
  import("./cardnexus-releve")
    .then(({ releverPrix }) => releverPrix(cle))
    .then(({ prix }) => {
      if (releveAMaigri(cache, prix)) {
        console.warn(`[prix] relevé auto refusé : ${Object.keys(prix.cards).length} cartes tarifées, trop peu.`);
        return;
      }
      cache = prix;
    })
    .catch((e) => console.warn("[prix] relevé auto échoué :", e));
}

/**
 * Le relevé de prix produit par `scripts/sync-prices.mts`.
 *
 * Lu une fois par processus, puis relevé à nouveau en tâche de fond chaque jour
 * (voir `releverEnFond`) : une page deck ne doit pas attendre un appel réseau
 * pour afficher un montant. Un relevé absent n'est pas une erreur : le site rend
 * sans prix.
 */
/** Au-delà, le relevé est trop vieux pour qu'on affiche ses montants sans le dire. */
export const JOURS_PRIX_PERIMES = 14;

export function prixPerimes(prix: FichierPrix | null, maintenant = Date.now()): boolean {
  if (!prix?.fetchedAt) return false;
  const age = maintenant - new Date(prix.fetchedAt).getTime();
  return Number.isFinite(age) && age > JOURS_PRIX_PERIMES * 86_400_000;
}

/**
 * Relève les prix tout de suite et attend la réponse : le prix des cartes de la
 * boutique se recalcule chaque matin, et un relevé de la veille donnait le prix
 * d'hier. Sans clé, ou si le relevé échoue ou maigrit, rend le dernier connu et dit
 * pourquoi.
 */
export async function prixFrais(): Promise<{ prix: FichierPrix | null; avertissement: string | null }> {
  const cle = process.env.CARDNEXUS_API_KEY;
  if (!cle) return { prix: chargerPrix(), avertissement: "CARDNEXUS_API_KEY absente : prix du dernier relevé." };
  try {
    const { releverPrix } = await import("./cardnexus-releve");
    const { prix } = await releverPrix(cle);
    const ancien = chargerPrix();
    if (releveAMaigri(ancien, prix)) return { prix: ancien, avertissement: "Relevé CardNexus trop maigre : prix du dernier relevé." };
    cache = prix;
    return { prix, avertissement: null };
  } catch (e) {
    return { prix: chargerPrix(), avertissement: `Relevé CardNexus échoué (${e instanceof Error ? e.message : e}) : prix du dernier relevé.` };
  }
}

export function chargerPrix(): FichierPrix | null {
  if (!cache) {
    try {
      cache = JSON.parse(readFileSync(join(process.cwd(), "data", "prices", "card-prices.json"), "utf-8"));
      // La tâche de relevé peut s'arrêter sans bruit : le site continuait alors
      // d'afficher des prix de plusieurs semaines comme s'ils dataient du jour.
      if (prixPerimes(cache)) {
        console.warn(`[prix] relevé du ${cache!.fetchedAt} : plus de ${JOURS_PRIX_PERIMES} jours. Relancer « npm run sync-prices ».`);
      }
    } catch {
      // Pas de fichier : le site rend sans prix, et le relevé auto peut le combler.
    }
  }
  releverEnFond();
  return cache;
}

export interface LigneChiffree {
  riftboundId: string;
  /** Le nom tel que notre base l'écrit, pour recouper avec la couverture de collection. */
  nom: string;
  quantite: number;
  /** Prix de la ligne entière. */
  eur: number | null;
  /** Prix d'un exemplaire, pour chiffrer ce qui manque à un joueur. */
  eurUnitaire: number | null;
  lien: string | null;
}

export interface DeckChiffre {
  total: number;
  lignes: LigneChiffree[];
  /** Exemplaires sans prix connu. Affiché : un total muet serait un total faux. */
  exemplairesSansPrix: number;
  releveLe: string | null;
}

export interface LigneListe {
  productId: number;
  quantity: number;
}

export interface Carte {
  riftboundId: string;
  name: string;
  quantity: number;
}

interface Regroupee extends Carte {
  prix: PrixCarte | null;
}

/**
 * Pour chaque nom de catalogue, l'impression la moins chère.
 *
 * Une carte est souvent imprimée plusieurs fois : l'édition ordinaire, et une
 * édition « overnumbered » ou alt-art numérotée au-delà du set. À la table elles
 * sont la MÊME carte, et le règlement les accepte toutes ; au marché, l'écart est
 * énorme (Kennen, Heart of the Tempest : 1280 EUR contre 0,05 EUR).
 *
 * Une decklist de tournoi note l'impression que le joueur a enregistrée. Chiffrer
 * dessus affichait un prix que personne ne paie, et le panier envoyait acheter la
 * carte à 1280 EUR. Relevé sur la base : 410 decks affichaient un prix trop haut,
 * de 225 EUR en moyenne pour un deck qui en vaut 114.
 *
 * CardNexus ajoute parfois le type d'impression au nom. On retire ces suffixes
 * cosmétiques avant le choix : une Légende et son Champion restent distincts.
 */
function nomSansVariante(nom: string): string {
  return nom.replace(VARIANT_SUFFIX, "");
}

function parNomMoinsCher(prix: FichierPrix): Map<string, PrixCarte> {
  const index = new Map<string, PrixCarte>();
  for (const p of Object.values(prix.cards)) {
    const nom = nomSansVariante(p.nom);
    const deja = index.get(nom);
    if (!deja || p.eur < deja.eur) index.set(nom, p);
  }
  return index;
}

/** Les impressions connues et celle à conseiller pour chaque carte. */
export function impressionsAchat(prix: FichierPrix | null = chargerPrix()): { connues: string[]; conseillees: string[] } {
  if (!prix) return { connues: [], conseillees: [] };
  const moinsCheres = new Set(parNomMoinsCher(prix).values());
  const connues = Object.keys(prix.cards);
  return {
    connues,
    conseillees: connues.filter((id) => moinsCheres.has(prix.cards[id])),
  };
}

// Calculé une fois par relevé, comme les prix eux-mêmes.
const indexParRelevé = new WeakMap<FichierPrix, Map<string, PrixCarte>>();

/** L'impression la moins chère de la même carte, ou celle d'origine si elle est seule. */
function laMoinsChere(p: PrixCarte, prix: FichierPrix): PrixCarte {
  let index = indexParRelevé.get(prix);
  if (!index) {
    index = parNomMoinsCher(prix);
    indexParRelevé.set(prix, index);
  }
  return index.get(nomSansVariante(p.nom)) ?? p;
}

/**
 * Une ligne par article acheté, quantités additionnées.
 *
 * Deux regroupements en un, parce qu'une même carte arrive ici plusieurs fois
 * pour deux raisons distinctes :
 *   - un deck stocke une ligne par carte ET par section, donc la carte jouée au
 *     deck principal et en réserve compte double ;
 *   - notre base porte parfois deux impressions de la même carte sous deux
 *     préfixes (OGS et OPP, 14 cartes concernées), qui pointent sur un seul
 *     produit CardNexus.
 * Le regroupement se fait donc sur le produit dès qu'il est connu. Sans lui,
 * CardNexus — qui REMPLACE la quantité d'une ligne déjà présente au lieu de
 * l'ajouter — ne mettait qu'une partie des exemplaires au panier.
 */
function regrouper(cartes: Carte[], prix: FichierPrix | null): Regroupee[] {
  const parArticle = new Map<string, Regroupee>();
  for (const c of cartes) {
    const brut = prix?.cards[c.riftboundId] ?? null;
    // On chiffre et on vend l'impression la moins chère de la carte, pas celle que
    // la decklist a notée : c'est la même carte, et c'est celle que le lecteur va
    // acheter. C'est aussi ce que promet le « À partir de » affiché au-dessus.
    const p = brut && prix ? laMoinsChere(brut, prix) : brut;
    const cle = p ? `p${p.productId}` : c.riftboundId;
    const deja = parArticle.get(cle);
    if (deja) deja.quantity += c.quantity;
    else parArticle.set(cle, { ...c, prix: p });
  }
  return [...parArticle.values()];
}

/**
 * Les lignes du panier CardNexus pour un deck, et ce qui n'a pas pu y entrer.
 *
 * Une carte absente du relevé n'a pas d'identifiant produit : elle ne peut pas
 * être achetée et on le dit, plutôt que de livrer un panier incomplet sans le
 * signaler.
 */
export function lignesListe(
  cartes: Carte[],
  prix: FichierPrix | null = chargerPrix(),
): { items: LigneListe[]; absentes: string[] } {
  const items: LigneListe[] = [];
  const absentes: string[] = [];
  for (const c of regrouper(cartes, prix)) {
    if (!c.prix) absentes.push(c.name);
    else items.push({ productId: c.prix.productId, quantity: c.quantity });
  }
  return { items, absentes };
}

/**
 * Le lien du Cart Wizard pour ces cartes, écrit tel quel dans la page.
 *
 * Un vrai lien marche partout. Le formulaire qui passait par /api/cardnexus/panier
 * ouvrait un onglet puis attendait le serveur : sur iPhone, Safari met en pause la
 * page qui l'a ouvert, et l'onglet restait vide. `null` si une carte manque au
 * catalogue : un panier incomplet ne s'appelle pas « Acheter ce deck ».
 */
export function lienAchatDeck(cartes: Carte[], prix: FichierPrix | null = chargerPrix()): string | null {
  const { items, absentes } = lignesListe(cartes, prix);
  return absentes.length === 0 && items.length > 0 ? lienPanier(items) : null;
}

/** Les cartes d'un deck en base, sous la forme que lisent le prix et le panier. */
export function cartesDeck(lignes: { quantity: number; card: { riftboundId: string; name: string } }[]): Carte[] {
  return lignes.map((l) => ({ riftboundId: l.card.riftboundId, name: l.card.name, quantity: l.quantity }));
}

/**
 * Faux si AUCUNE de ces listes n'a de lien d'achat.
 *
 * Une liste peut perdre le sien pour une seule carte absente du catalogue. Toutes à
 * la fois, c'est le relevé qui a lâché (clé morte, API tombée) : `lienAchatDeck` rend
 * `null`, le bouton disparaît, et rien ne le signale. Sans liste, rien à perdre.
 */
export function achatDisponible(listes: Carte[][], prix: FichierPrix | null = chargerPrix()): boolean {
  return listes.length === 0 || listes.some((cartes) => lienAchatDeck(cartes, prix) !== null);
}

/** Chiffre un deck à partir du relevé. Les cartes sans prix ne sont jamais escamotées. */
export function chiffrerDeck(cartes: Carte[], prix: FichierPrix | null = chargerPrix()): DeckChiffre {
  let total = 0;
  let exemplairesSansPrix = 0;
  const lignes: LigneChiffree[] = regrouper(cartes, prix).map(({ prix: p, ...c }) => {
    if (p) total += p.eur * c.quantity;
    else exemplairesSansPrix += c.quantity;
    return {
      riftboundId: c.riftboundId,
      nom: c.name,
      quantite: c.quantity,
      eur: p ? p.eur * c.quantity : null,
      eurUnitaire: p ? p.eur : null,
      lien: p ? lienProduit(p.productId, p.nom) : null,
    };
  });
  return { total, lignes, exemplairesSansPrix, releveLe: prix?.fetchedAt ?? null };
}
