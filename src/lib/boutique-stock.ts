import crypto from "node:crypto";
import { cookies } from "next/headers";
import { isAdmin } from "@/lib/auth";
import { Prisma, type ApiTokenScope, type ShopListing } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { chargerPrix, type FichierPrix } from "@/lib/cardnexus";
import { ErreurBoutique, erreurDeckMonte } from "@/lib/boutique-serveur";
import { offresDuDeck } from "@/lib/boutique-vitrine";
import { afficherPlacement } from "@/lib/deck-listing-params";
import { listesClassees } from "@/lib/listes-classees-serveur";
import { SET_EN_COURS } from "@/lib/tournament-order";
import { displayLegendName, formatDate } from "@/lib/utils";
import {
  cleFusion, cleNomCardmarket, brouillonDeckMonte, decisionPrix, prebuildsDuStock, slugCardmarket, prixCardnexusExemplaire, prixDepuisCardnexus, varianteReelle, type Canal, type Etat, type Langue, type LigneCardmarket, type LigneInventaire, type Variante, type VenteCardmarket,
} from "@/lib/boutique";

/**
 * Le stock de la boutique hors paiement : jetons de l'extension et du scan, lot
 * de scan, import d'inventaire, échanges avec l'extension Cardmarket.
 */

// ─── Jetons ────────────────────────────────────────────────────────────────────

export function empreinteJeton(jeton: string): string {
  return crypto.createHash("sha256").update(jeton).digest("hex");
}

/** Le jeton en clair n'existe qu'ici et dans la réponse : la base n'en garde que l'empreinte. */
export async function creerJeton(nom: string, scope: ApiTokenScope, joursValidite: number | null) {
  const jeton = `${scope === "SCAN" ? "rbs" : "rbx"}_${crypto.randomBytes(32).toString("base64url")}`;
  const ligne = await prisma.apiToken.create({
    data: {
      name: nom,
      scope,
      tokenHash: empreinteJeton(jeton),
      expiresAt: joursValidite ? new Date(Date.now() + joursValidite * 86_400_000) : null,
    },
  });
  return { jeton, id: ligne.id, expiresAt: ligne.expiresAt };
}

export async function jetonValide(jeton: string | null | undefined, scope: ApiTokenScope) {
  if (!jeton) return null;
  const ligne = await prisma.apiToken.findUnique({ where: { tokenHash: empreinteJeton(jeton) } });
  if (!ligne || ligne.scope !== scope || ligne.revokedAt) return null;
  if (ligne.expiresAt && ligne.expiresAt.getTime() < Date.now()) return null;
  await prisma.apiToken.update({ where: { id: ligne.id }, data: { lastUsedAt: new Date() } });
  return ligne;
}

export function jetonBearer(req: Request): string | null {
  const h = req.headers.get("authorization") ?? "";
  return h.startsWith("Bearer ") ? h.slice(7).trim() : null;
}

export const COOKIE_SCAN = "riftbound_scan";

/**
 * La page de scan garde le jeton lui-même dans un cookie httpOnly : il est revérifié
 * à chaque requête, donc une révocation dans l'admin coupe le téléphone aussitôt.
 */
export async function lireSessionScan() {
  return jetonValide((await cookies()).get(COOKIE_SCAN)?.value, "SCAN");
}

/** Le téléphone avec son lien de scan, ou l'admin connecté (pour essayer depuis l'ordinateur). */
export async function autoriseScan(): Promise<boolean> {
  return !!(await lireSessionScan()) || (await isAdmin());
}

// ─── Cartes ────────────────────────────────────────────────────────────────────

/** Une carte par extension et numéro imprimé (« 164a », « 237* », « 12 »). */
export async function carteParNumero(set: string, numero: string) {
  const m = /^0*(\d{1,3})([a*]?)$/i.exec(numero.trim());
  if (!set || !m) return null;
  const prefixe = `${set.toLowerCase()}-${m[1].padStart(3, "0")}${m[2].toLowerCase()}-`;
  const cartes = await prisma.card.findMany({ where: { riftboundId: { startsWith: prefixe } }, take: 2 });
  // Deux cartes sous le même préfixe : on ne choisit pas au hasard.
  return cartes.length === 1 ? cartes[0] : null;
}

/**
 * Repli de l'extension Cardmarket : la page du stock ne montre pas le numéro, et sur
 * une boutique vide l'identifiant produit ne désigne encore aucun article. Le code
 * d'extension et le nom anglais de l'adresse désignent la carte ; une seule carte ou
 * rien, jamais un choix au hasard. Les cartes d'un set sont lues une fois par import.
 */
export async function carteParAdresse(set: string, url: string | null, cache: Map<string, Awaited<ReturnType<typeof prisma.card.findMany>>>) {
  const slug = slugCardmarket(url);
  if (!set || !slug) return null;
  const prefixe = `${set.toLowerCase()}-`;
  if (!cache.has(prefixe)) cache.set(prefixe, await prisma.card.findMany({ where: { riftboundId: { startsWith: prefixe } } }));
  const cle = cleNomCardmarket(slug);
  const memes = cache.get(prefixe)!.filter((c) => cleNomCardmarket(c.name) === cle);
  return memes.length === 1 ? memes[0] : null;
}

/**
 * Les cartes que désigne un code lu par le scan : la carte exacte d'abord, puis
 * les autres impressions du même numéro (alt-art, signée), pour corriger d'un geste
 * une lettre perdue par l'OCR. Sans extension, le total la remplace.
 */
export async function cartesDuCode(code: { set: string | null; numero: number; suffixe: string; total: number | null }) {
  const num = String(code.numero).padStart(3, "0");
  const total = code.total != null ? String(code.total).padStart(3, "0") : null;
  const cartes = await prisma.card.findMany({
    where: code.set
      ? { riftboundId: { startsWith: `${code.set.toLowerCase()}-${num}` } }
      : { riftboundId: { contains: `-${num}` }, ...(total ? { AND: [{ riftboundId: { endsWith: `-${total}` } }] } : {}) },
    select: { id: true, name: true, set: true, riftboundId: true, collectorNumber: true, imageUrl: true },
    take: 12,
  });
  // `contains` laisserait passer « -1640… » : on garde le numéro exact, suffixe libre.
  const motif = new RegExp(`^[a-z]+-${num}[a*]?-`);
  const exacte = `-${num}${code.suffixe}-`;
  return cartes
    .filter((c) => motif.test(c.riftboundId) && (!total || c.riftboundId.endsWith(`-${total}`)))
    .sort((a, b) => Number(b.riftboundId.includes(exacte)) - Number(a.riftboundId.includes(exacte)));
}

/** Recherche par nom pour l'autocomplétion : la base ne connaît que les noms anglais. */
export function chercherCartes(texte: string, set?: string) {
  return prisma.card.findMany({
    where: {
      name: { contains: texte, mode: "insensitive" },
      ...(set ? { set: set.toUpperCase() } : {}),
      type: { not: "Rune" },
    },
    select: { id: true, name: true, set: true, riftboundId: true, collectorNumber: true, imageUrl: true },
    orderBy: [{ set: "asc" }, { collectorNumber: "asc" }],
    take: 20,
  });
}

// ─── Fusion des doublons ───────────────────────────────────────────────────────

type ArticleFusion = Pick<
  ShopListing,
  "id" | "type" | "cardId" | "ean" | "title" | "language" | "condition" | "variant" | "channel" | "price" | "quantity" | "status"
>;

function cle(a: ArticleFusion) {
  return cleFusion({ ...a, condition: a.condition as Etat | null });
}

/**
 * Valide un lot de scan : chaque brouillon rejoint un article identique déjà en
 * stock (quantité ajoutée), sinon il devient un article. Un article sans prix
 * reste en brouillon : il paraît dans le filtre « À pricer » de l'admin.
 */
export async function validerLot(batchId: string): Promise<{ fusionnes: number; crees: number; aPricer: number; reapprovisionnes: string[] }> {
  return prisma.$transaction(async (tx) => {
    const reapprovisionnes: string[] = [];
    const lot = await tx.scanBatch.findUnique({ where: { id: batchId } });
    if (!lot || lot.status !== "OPEN") throw new Error("Lot introuvable ou déjà validé.");
    const brouillons = await tx.shopListing.findMany({ where: { batchId, status: "DRAFT" } });
    const candidats = await tx.shopListing.findMany({
      where: {
        batchId: { not: batchId },
        status: { not: "ARCHIVED" },
        OR: [
          { cardId: { in: brouillons.map((b) => b.cardId).filter((x): x is string => !!x) } },
          { ean: { in: brouillons.map((b) => b.ean).filter((x): x is string => !!x) } },
        ],
      },
    });
    const existants = new Map(candidats.map((c) => [cle(c), c]));
    let fusionnes = 0, crees = 0, aPricer = 0;
    for (const b of brouillons) {
      const cible = existants.get(cle(b));
      if (cible) {
        await tx.shopListing.update({
          where: { id: cible.id },
          data: {
            quantity: { increment: b.quantity },
            price: cible.price ?? b.price,
            status: cible.status === "SOLD_OUT" ? "AVAILABLE" : undefined,
          },
        });
        await tx.shopListing.delete({ where: { id: b.id } });
        reapprovisionnes.push(cible.id);
        fusionnes++;
      } else {
        const statut = b.price != null ? "AVAILABLE" : "DRAFT";
        if (statut === "DRAFT") aPricer++;
        await tx.shopListing.update({ where: { id: b.id }, data: { status: statut } });
        existants.set(cle(b), { ...b, status: statut });
        crees++;
      }
    }
    await tx.scanBatch.update({ where: { id: batchId }, data: { status: "VALIDATED" } });
    return { fusionnes, crees, aPricer, reapprovisionnes };
  });
}

/** Ajoute une carte scannée au lot : la même carte scannée deux fois augmente la quantité. */
export async function ajouterAuLot(
  batchId: string,
  a: {
    type: "SINGLE" | "SEALED";
    cardId: string | null;
    ean: string | null;
    title: string;
    setCode: string | null;
    language: Langue;
    condition: Etat | null;
    variant: Variante;
    channel: Canal;
    price: number | null;
    quantity: number;
    images: string[];
  },
): Promise<ShopListing> {
  return prisma.$transaction(async (tx) => {
    const lot = await tx.scanBatch.findUnique({ where: { id: batchId } });
    if (!lot || lot.status !== "OPEN") throw new Error("Lot introuvable ou déjà validé.");
    const dansLeLot = await tx.shopListing.findMany({ where: { batchId, status: "DRAFT" } });
    const cible = dansLeLot.find((d) => cle(d) === cleFusion(a));
    if (cible) {
      return tx.shopListing.update({
        where: { id: cible.id },
        data: { quantity: { increment: a.quantity }, price: a.price ?? cible.price },
      });
    }
    return tx.shopListing.create({ data: { ...a, batchId, status: "DRAFT" } });
  });
}

// ─── Import CSV de l'admin ─────────────────────────────────────────────────────

export async function importerInventaire(lignes: LigneInventaire[]) {
  const prix = chargerPrix();
  const refus: string[] = [];
  let crees = 0;
  for (const [i, l] of lignes.entries()) {
    const carte = l.extension && l.numero ? await carteParNumero(l.extension, l.numero) : null;
    if (l.extension && l.numero && !carte) {
      refus.push(`Ligne ${i + 2} : aucune carte ${l.extension} ${l.numero} en base`);
      continue;
    }
    if (!carte && !l.nom) {
      refus.push(`Ligne ${i + 2} : ni nom, ni carte reconnue`);
      continue;
    }
    await prisma.shopListing.create({
      data: {
        type: "SINGLE",
        cardId: carte?.id ?? null,
        title: carte?.name ?? l.nom,
        setCode: carte?.set ?? (l.extension || null),
        language: l.langue,
        condition: l.etat ?? "NM",
        variant: varianteReelle(l.variante, carte ? prix?.cards[carte.riftboundId] : undefined),
        price: l.prix,
        quantity: l.quantite,
        channel: l.canal,
        images: carte?.imageUrl ? [carte.imageUrl] : [],
        status: l.prix != null ? "AVAILABLE" : "DRAFT",
      },
    });
    crees++;
  }
  return { crees, refus };
}

// ─── Extension Cardmarket ──────────────────────────────────────────────────────

function varianteCardmarket(l: LigneCardmarket): Variante {
  if (l.signe) return "SIGNED";
  if (l.foil) return "FOIL";
  return "NORMAL";
}

/**
 * Ce que le site a vendu, par article, depuis la dernière fois où Cardmarket et le site
 * étaient d'accord (`cardmarketListedAt` : l'import qui l'a créé, ou le dernier « Retiré »
 * de l'extension). Cardmarket affiche encore ces exemplaires tant qu'Allan ne les y a pas
 * retirés : un import qui recopiait sa quantité les remettait en vente sur le site.
 */
async function vendusDepuisAccord(ids: string[]): Promise<Map<string, number>> {
  if (ids.length === 0) return new Map();
  const lignes = await prisma.$queryRaw<{ id: string; n: bigint }[]>`
    SELECT l.id, SUM(oi.quantity) AS n
    FROM "ShopListing" l
    JOIN "OrderItem" oi ON oi."listingId" = l.id
    JOIN "Order" o ON o.id = oi."orderId"
    WHERE l.id IN (${Prisma.join(ids)}) AND l."cardmarketListedAt" IS NOT NULL
      AND o.status NOT IN ('PENDING', 'CANCELLED') AND o."paidAt" > l."cardmarketListedAt"
    GROUP BY l.id`;
  return new Map(lignes.map((l) => [l.id, Number(l.n)]));
}

/**
 * Le stock lu sur Cardmarket par l'extension, en vente directe sur le site (choix d'Allan,
 * 14 décembre 2026 : la même carte reste en vente des deux côtés). `appliquer` à false ne
 * fait que compter (l'aperçu de la popup). Rattachement : l'article Cardmarket s'il est
 * connu ; sinon la carte, retrouvée par l'identifiant produit d'un article déjà
 * rattaché, par extension et numéro, ou par extension et nom anglais de l'adresse,
 * avec la même langue, le même état et la même variante, parmi les articles venus de
 * Cardmarket : un exemplaire scanné, qui n'y est pas, garde sa quantité.
 */
export async function importerStockCardmarket(lignes: LigneCardmarket[], appliquer: boolean) {
  const bilan = { nouveaux: 0, misAJour: 0, inchanges: 0, sansCarte: [] as string[] };
  const cartesDuSet = new Map<string, Awaited<ReturnType<typeof prisma.card.findMany>>>();
  for (const l of lignes) {
    const variante = varianteCardmarket(l);
    const parProduit = l.idProduct
      ? await prisma.shopListing.findFirst({ where: { cardmarketProductId: l.idProduct, cardId: { not: null } } })
      : null;
    const carte = parProduit
      ? await prisma.card.findUnique({ where: { id: parProduit.cardId! } })
      : (l.extension && l.numero ? await carteParNumero(l.extension, l.numero) : null) ??
        (l.extension ? await carteParAdresse(l.extension, l.url, cartesDuSet) : null);
    const memeArticle = { language: l.langue, condition: l.etat, variant: variante, cardmarketListedAt: { not: null }, status: { not: "ARCHIVED" as const } };
    const existant =
      (l.idArticle && (await prisma.shopListing.findFirst({ where: { cardmarketArticleId: l.idArticle } }))) ||
      (l.idProduct && (await prisma.shopListing.findFirst({ where: { cardmarketProductId: l.idProduct, ...memeArticle } }))) ||
      (carte && (await prisma.shopListing.findFirst({ where: { cardId: carte.id, ...memeArticle } }))) ||
      null;
    if (existant) {
      const quantite = Math.max(0, l.quantite - ((await vendusDepuisAccord([existant.id])).get(existant.id) ?? 0));
      const change = existant.price !== l.prix || existant.quantity !== quantite || existant.channel !== "DIRECT" || (l.idArticle && existant.cardmarketArticleId !== l.idArticle);
      if (!change) { bilan.inchanges++; continue; }
      bilan.misAJour++;
      if (appliquer) {
        await prisma.shopListing.update({
          where: { id: existant.id },
          data: {
            price: l.prix, quantity: quantite, cardmarketArticleId: l.idArticle ?? existant.cardmarketArticleId,
            cardmarketProductId: l.idProduct ?? existant.cardmarketProductId,
            cardmarketUrl: l.url ?? existant.cardmarketUrl, cardmarketListedAt: existant.cardmarketListedAt ?? new Date(),
            // Un article importé avant le 14 décembre restait sur le canal Cardmarket, invisible.
            channel: "DIRECT", autoPrice: false,
            status: quantite > 0 ? "AVAILABLE" : "SOLD_OUT",
          },
        });
      }
      continue;
    }
    if (!carte) bilan.sansCarte.push(`${l.nom}${l.extension ? ` (${l.extension} ${l.numero ?? "?"})` : ""}`);
    bilan.nouveaux++;
    if (appliquer) {
      await prisma.shopListing.create({
        data: {
          type: "SINGLE", cardId: carte?.id ?? null, title: carte?.name ?? l.nom, setCode: carte?.set ?? l.extension,
          language: l.langue, condition: l.etat, variant: variante, price: l.prix, quantity: l.quantite,
          // Prix de Cardmarket, recopié à chaque import : le relevé CardNexus n'y touche pas.
          images: carte?.imageUrl ? [carte.imageUrl] : [], channel: "DIRECT", autoPrice: false,
          cardmarketProductId: l.idProduct, cardmarketArticleId: l.idArticle, cardmarketUrl: l.url,
          cardmarketListedAt: new Date(), status: l.quantite > 0 ? "AVAILABLE" : "SOLD_OUT",
        },
      });
    }
  }
  return bilan;
}

/** Les articles CARDMARKET pas encore mis en vente là-bas. */
export function articlesAMettreEnVente(set: string | null) {
  return prisma.shopListing.findMany({
    where: {
      channel: "CARDMARKET", cardmarketListedAt: null, quantity: { gt: 0 },
      status: { in: ["AVAILABLE", "DRAFT"] }, price: { not: null },
      ...(set ? { setCode: set.toUpperCase() } : {}),
    },
    include: { card: { select: { name: true, set: true, collectorNumber: true, riftboundId: true } } },
    orderBy: [{ setCode: "asc" }, { title: "asc" }],
  });
}

// Toute l'annonce Cardmarket est à retirer : plus rien en stock, article archivé, ou passé chez CardNexus.
const ANNONCE_ENTIERE: Prisma.ShopListingWhereInput = { OR: [{ quantity: { lte: 0 } }, { status: "ARCHIVED" }, { channel: "CARDNEXUS" }] };

/**
 * À retirer de Cardmarket : l'annonce entière, ou les exemplaires vendus sur le site depuis
 * le dernier accord. `raison` est le texte que la popup affiche.
 */
export async function articlesARetirer() {
  const listes = await prisma.shopListing.findMany({
    where: { cardmarketListedAt: { not: null } },
    select: { id: true, title: true, cardmarketUrl: true, quantity: true, channel: true, status: true, language: true, condition: true },
  });
  const vendus = await vendusDepuisAccord(listes.map((l) => l.id));
  return listes.flatMap(({ status, ...l }) => {
    const entiere = l.quantity <= 0 || status === "ARCHIVED" || l.channel === "CARDNEXUS";
    const n = vendus.get(l.id) ?? 0;
    if (!entiere && n === 0) return [];
    return [{ ...l, raison: entiere ? "toute l'annonce" : `retirer ${n} exemplaire${n > 1 ? "s" : ""}, vendu${n > 1 ? "s" : ""} sur le site` }];
  });
}

/**
 * « Retiré » dans la popup : l'annonce entière sort de la liste ; sinon Cardmarket et le
 * site sont de nouveau d'accord, et le décompte des ventes du site repart de maintenant.
 * ponytail: une vente payée entre l'affichage de la liste et le clic n'est pas comptée ;
 * Allan relit la quantité sur l'annonce au moment de la retirer.
 */
export async function marquerRetires(ids: string[]) {
  const [entieres, partielles] = await prisma.$transaction([
    prisma.shopListing.updateMany({ where: { id: { in: ids }, ...ANNONCE_ENTIERE }, data: { cardmarketListedAt: null } }),
    prisma.shopListing.updateMany({ where: { id: { in: ids }, cardmarketListedAt: { not: null }, NOT: ANNONCE_ENTIERE }, data: { cardmarketListedAt: new Date() } }),
  ]);
  return entieres.count + partielles.count;
}


/** Décompte les ventes Cardmarket lues par l'extension. Une vente déjà vue ne recompte jamais. */
export async function synchroniserVentes(ventes: VenteCardmarket[]) {
  const bilan = { decomptees: 0, dejaVues: 0, introuvables: [] as string[] };
  for (const v of ventes) {
    const id = `${v.commande}-${v.idArticle ?? `p${v.idProduct}`}`;
    if (await prisma.externalSale.findUnique({ where: { id } })) { bilan.dejaVues++; continue; }
    const where: Prisma.ShopListingWhereInput | null = v.idArticle
      ? { cardmarketArticleId: v.idArticle }
      : v.idProduct ? { cardmarketProductId: v.idProduct, ...(v.langue ? { language: v.langue } : {}), ...(v.etat ? { condition: v.etat } : {}) } : null;
    const article = where ? await prisma.shopListing.findFirst({ where, orderBy: { quantity: "desc" } }) : null;
    if (!article) { bilan.introuvables.push(id); continue; }
    await prisma.$transaction(async (tx) => {
      await tx.externalSale.create({ data: { id, listingId: article.id, quantity: v.quantite } });
      await tx.$executeRaw`
        UPDATE "ShopListing" SET "quantity" = GREATEST("quantity" - ${v.quantite}, 0),
          "status" = CASE WHEN "quantity" - ${v.quantite} <= 0 AND status = 'AVAILABLE' THEN 'SOLD_OUT'::"ShopListingStatus" ELSE status END
        WHERE id = ${article.id}`;
    });
    bilan.decomptees++;
  }
  return bilan;
}

// ─── Prébuilds ─────────────────────────────────────────────────────────────────

/**
 * « Je monte celui-là » (demande d'Allan, 8 décembre 2026) : les cartes du deck quittent le
 * stock à l'unité, et le deck devient un deck monté en brouillon, sans prix : c'est Allan qui
 * le fixe. L'image est celle de `/api/decklist-image`, que la vitrine prend faute de photo.
 * Le partage est refait ici, comme sur la page Prébuilds : le stock a pu bouger depuis.
 */
export async function monterDeck(slug: string, etatMin: Etat): Promise<string> {
  const deckFaux = await erreurDeckMonte(slug);
  if (deckFaux) throw new ErreurBoutique(deckFaux);
  const [listes, offres] = await Promise.all([listesClassees(SET_EN_COURS), offresDuDeck(null, { forcerVenteDirecte: true })]);
  if (!offres) throw new ErreurBoutique("Le stock n'a pas pu être lu : rien n'a été retiré.");
  const liste = listes.find((l) => l.slug === slug);
  if (!liste) throw new ErreurBoutique(`Le deck /decks/${slug} n'est pas une liste de tournoi ${SET_EN_COURS}.`);
  const [r] = prebuildsDuStock([liste], offres, etatMin);
  if (r.enStock.length === 0) throw new ErreurBoutique("Aucune carte de ce deck en stock : rien à monter.");
  const { language, notes } = brouillonDeckMonte(r, formatDate(new Date()));
  // Le titre est public : sans la date, que le nom du tournoi porte entre parenthèses.
  const tournoi = liste.tournoi.replace(/ \(\d{4}-\d{2}-\d{2}\)$/, "");
  const qui = [`${afficherPlacement(liste.placement, "fr")} ${tournoi}`, liste.joueur].filter(Boolean).join(", ");
  return prisma.$transaction(async (tx) => {
    for (const l of r.enStock) {
      // La condition dans la requête : une vente passée entre-temps fait tout annuler.
      const n = await tx.$executeRaw`
        UPDATE "ShopListing" SET "quantity" = "quantity" - ${l.quantite},
          "status" = CASE WHEN "quantity" - ${l.quantite} <= 0 AND status = 'AVAILABLE' THEN 'SOLD_OUT'::"ShopListingStatus" ELSE status END
        WHERE id = ${l.offre.id} AND "quantity" - "reservedQuantity" >= ${l.quantite}`;
      if (n !== 1) throw new ErreurBoutique(`Le stock de ${l.offre.name} a changé : recharge la page, rien n'a été retiré.`);
    }
    const deck = await tx.shopListing.create({
      data: {
        type: "SEALED", title: `Deck monté ${displayLegendName(liste.legende)} (${qui})`, deckSlug: slug,
        language, quantity: 1, channel: "DIRECT", status: "DRAFT", notes,
      },
    });
    return deck.id;
  });
}

// ─── Prix automatique ──────────────────────────────────────────────────────────

/**
 * Recalcule le prix des cartes depuis CardNexus (règle : `prixDepuisCardnexus`).
 * Un écart trop grand ne touche pas au prix en vente : le nouveau attend dans
 * `pricePending` qu'Allan le valide depuis l'admin.
 */
export async function recalculerPrix(prix: FichierPrix) {
  // D'abord la finition : une carte imprimée seulement en foil se range en foil
  // (`varianteReelle`), puis prend le prix foil. Pas un article venu de Cardmarket : son
  // import retrouve un article par sa variante, et en aurait créé un second.
  // ponytail: une normale passée en foil peut doubler une foil déjà en stock ; les deux
  // lignes se vendent, la fusion attendra un cas réel.
  const normales = await prisma.shopListing.findMany({
    where: { type: "SINGLE", variant: "NORMAL", channel: { not: "CARDMARKET" }, cardmarketListedAt: null, status: { not: "ARCHIVED" }, cardId: { not: null } },
    select: { id: true, card: { select: { riftboundId: true } } },
  });
  const enFoil = normales.filter((a) => varianteReelle("NORMAL", prix.cards[a.card!.riftboundId]) === "FOIL").map((a) => a.id);
  if (enFoil.length) await prisma.shopListing.updateMany({ where: { id: { in: enFoil } }, data: { variant: "FOIL" } });
  const articles = await prisma.shopListing.findMany({
    // Pas le canal CardNexus (choix d'Allan, 3 décembre 2026) : on y vendrait 20 % sous
    // le prix de CardNexus, sur CardNexus même.
    where: { type: "SINGLE", autoPrice: true, channel: { not: "CARDNEXUS" }, status: { not: "ARCHIVED" }, cardId: { not: null } },
    select: { id: true, title: true, price: true, pricePending: true, variant: true, card: { select: { riftboundId: true } } },
  });
  let modifies = 0;
  let geles = 0;
  const sansPrix: string[] = [];
  for (const a of articles) {
    const eur = prixCardnexusExemplaire(prix.cards[a.card!.riftboundId], a.variant);
    if (eur == null) {
      sansPrix.push(a.title);
      continue;
    }
    const cible = prixDepuisCardnexus(eur);
    const decision = decisionPrix(a.price, cible);
    if (decision === "geler") {
      if (a.pricePending !== cible) {
        await prisma.shopListing.update({ where: { id: a.id }, data: { pricePending: cible } });
        geles++;
      }
    } else if (decision === "appliquer" || a.pricePending != null) {
      // Revenu près du prix en vente : le prix gelé n'a plus lieu d'attendre.
      await prisma.shopListing.update({ where: { id: a.id }, data: { price: cible, pricePending: null } });
      if (decision === "appliquer") modifies++;
    }
  }
  return { modifies, geles, passeesEnFoil: enFoil.length, sansPrix, releve: prix.fetchedAt };
}

/** Allan tranche un prix gelé : l'appliquer, ou garder le sien et couper le calcul. */
export async function trancherPrix(id: string, choix: "appliquer" | "garder"): Promise<boolean> {
  const a = await prisma.shopListing.findUnique({ where: { id }, select: { pricePending: true } });
  if (a?.pricePending == null) return false;
  await prisma.shopListing.update({
    where: { id },
    data: choix === "appliquer" ? { price: a.pricePending, pricePending: null } : { autoPrice: false, pricePending: null },
  });
  return true;
}
