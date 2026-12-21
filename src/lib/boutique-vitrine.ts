import { cache } from "react";
import { prisma, safeQuery } from "@/lib/prisma";
import { lienArticleBoutique } from "@/lib/cardnexus";
import { VARIANT_SUFFIX, normalizeCardName } from "@/lib/card-printing";
import { reglages, versArticle } from "@/lib/boutique-serveur";
import {
  actionArticle, couleurRune, couvertureDeck, grouperProduits, rayonArticle, repartirDeck, slugProduit, stockDisponible, ETAT_DECK_DEFAUT,
  type CarteDeck, type Exemplaire, type OffreDeck, type Produit, type RayonBoutique, type ReglagesVitrine,
} from "@/lib/boutique";

/**
 * La vitrine chargée une fois par requête (le `cache` de React : le hub, un rayon
 * et une fiche la lisent sans relancer la base). Le stock reste petit (quelques
 * milliers d'articles au plus) : tout se trie et se filtre en mémoire.
 * ponytail: tout en mémoire ; passer aux requêtes paginées au-delà de ~5 000 articles.
 */

export interface ExemplaireVitrine extends Exemplaire {
  title: string;
  lien: string | null;
  releaseDate: Date | null;
  preorderLimit: number | null;
  maxPerOrder: number | null;
  images: string[];
  realPhotos: string[];
  description: string | null;
  complementIds: string[];
  weightGrams: number | null;
  ean: string | null;
}

export interface ProduitVitrine extends Produit<ExemplaireVitrine> {
  slug: string;
  image: string | null;
  cardId: string | null;
  riftboundId: string | null;
  numero: string | null;
  rarity: string | null;
  isPreorder: boolean;
  releaseDate: Date | null;
  ventes: number;
  premium: boolean;
  /** Deck monté : le deck du site dont la liste est vendue. */
  deckSlug: string | null;
  accessoire: boolean;
}

export type Rayon = RayonBoutique;

export function rayonDe(p: ProduitVitrine): Rayon {
  return rayonArticle(p);
}

export const chargerVitrine = cache(async (): Promise<{ reglages: ReglagesVitrine & Awaited<ReturnType<typeof reglages>>; produits: ProduitVitrine[] } | null> => {
  const r = await safeQuery(() => reglages(), null, "réglages boutique");
  if (!r) return null;
  const [articles, ventes] = await Promise.all([
    safeQuery(
      () => prisma.shopListing.findMany({
        where: { status: { in: ["AVAILABLE", "SOLD_OUT"] } },
        include: { card: { select: { id: true, riftboundId: true, rarity: true, imageUrl: true, alternateArt: true, overnumbered: true, signature: true } } },
        orderBy: { createdAt: "desc" },
        take: 5000,
      }),
      null,
      "articles boutique",
    ),
    safeQuery(
      () => prisma.orderItem.groupBy({
        by: ["listingId"],
        where: { order: { status: { in: ["PAID", "PREORDER_PAID", "READY_TO_SHIP", "SHIPPED"] } } },
        _sum: { quantity: true },
      }),
      [],
      "ventes boutique",
    ),
  ]);
  if (!articles) return null;
  const vendus = new Map(ventes.map((v) => [v.listingId, v._sum.quantity ?? 0]));
  const cartes = new Map(articles.filter((a) => a.card).map((a) => [a.card!.id, a.card!]));

  const entrees = [];
  for (const a of articles) {
    const action = actionArticle(versArticle(a), r);
    if (!action) continue;
    entrees.push({
      cardId: a.cardId,
      type: a.type,
      titre: a.title,
      setCode: a.setCode,
      deckSlug: a.deckSlug,
      accessoire: a.accessory,
      exemplaire: {
        id: a.id, title: a.title, language: a.language, condition: a.condition, variant: a.variant, price: a.price,
        dispo: stockDisponible(a), action, isPreorder: a.isPreorder, createdAt: a.createdAt.getTime(),
        lien: action.genre === "cardnexus" ? lienArticleBoutique(a) : null,
        releaseDate: a.releaseDate, preorderLimit: a.preorderLimit, maxPerOrder: a.maxPerOrder,
        images: a.images, realPhotos: a.realPhotos, description: a.description, complementIds: a.complementIds,
        weightGrams: a.weightGrams, ean: a.ean,
      } satisfies ExemplaireVitrine,
    });
  }

  const decks = new Map(entrees.map((e) => [e.exemplaire.id, e.deckSlug]));
  const accessoires = new Map(entrees.map((e) => [e.exemplaire.id, e.accessoire]));
  const produits: ProduitVitrine[] = grouperProduits(entrees).map((p) => {
    const carte = p.type === "SINGLE" && p.cle !== p.exemplaires[0].id ? cartes.get(p.cle) ?? null : null;
    const premier = p.exemplaires[0];
    const deckSlug = decks.get(premier.id) ?? null;
    return {
      ...p,
      slug: slugProduit(p.titre, p.cle),
      // Sans photo, un deck monté prend LE visuel de deck du site, au format des aperçus.
      image: carte?.imageUrl ?? p.exemplaires.find((e) => e.images[0])?.images[0] ?? (deckSlug ? `/api/decklist-image?slug=${encodeURIComponent(deckSlug)}&format=apercu` : null),
      cardId: carte?.id ?? null,
      riftboundId: carte?.riftboundId ?? null,
      // « ogn-164a-298 » → « 164a/298 », comme imprimé sur la carte.
      numero: carte ? carte.riftboundId.split("-").slice(1).map((x) => x.replace(/^0+(?=\d)/, "")).join("/") : null,
      rarity: carte?.rarity ?? null,
      isPreorder: premier.isPreorder,
      releaseDate: premier.releaseDate,
      ventes: p.exemplaires.reduce((s, e) => s + (vendus.get(e.id) ?? 0), 0),
      premium:
        !!(carte?.alternateArt || carte?.overnumbered || carte?.signature) ||
        p.exemplaires.some((e) => e.variant === "ALT_ART" || e.variant === "OVERNUMBERED" || e.variant === "SIGNED"),
      deckSlug,
      accessoire: accessoires.get(premier.id) ?? false,
    };
  });
  return { reglages: r, produits };
});

/**
 * Les exemplaires vendus ici des cartes d'un deck, toutes impressions du même nom (foil,
 * alt-art, surnumérotée) : `repartirDeck` compte une carte à son nom. Ne lit que ces cartes,
 * pas toute la vitrine : la page d'un deck est parmi les plus vues du site.
 * `noms` null : tout le stock de cartes, pour les prébuilds de l'admin. `forcerVenteDirecte` :
 * l'admin prépare ses prébuilds même quand la vente directe est coupée au public.
 */
export async function offresDuDeck(
  noms: string[] | null,
  { forcerVenteDirecte = false } = {},
): Promise<(OffreDeck & { image: string | null })[] | null> {
  // « Jinx, Loose Cannon » trouve aussi « Jinx, Loose Cannon (Alternate Art) » ; le tri fin
  // se fait sur le nom normalisé, plus bas.
  const bases = noms ? [...new Set(noms.map((n) => n.replace(VARIANT_SUFFIX, "")))] : null;
  const voulus = bases ? new Set(bases.map(normalizeCardName)) : null;
  const lus = await safeQuery(() => reglages(), null, "réglages boutique");
  if (!lus) return null;
  const r = forcerVenteDirecte ? { ...lus, directSalesEnabled: true } : lus;
  const articles = await safeQuery(
    () => prisma.shopListing.findMany({
      // Les runes de toutes les extensions : `repartirDeck` les range à leur couleur.
      where: {
        ...(bases
          ? { card: { OR: [{ type: "Rune" }, ...bases.map((b) => ({ name: { startsWith: b, mode: "insensitive" as const } }))] } }
          : { cardId: { not: null } }),
        type: "SINGLE",
        isPreorder: false,
        status: { in: ["AVAILABLE", "SOLD_OUT"] },
      },
      include: { card: { select: { imageUrl: true, name: true } } },
    }),
    null,
    "articles du deck",
  );
  if (!articles) return null;
  return articles.flatMap((a) =>
    a.cardId && a.price != null && actionArticle(versArticle(a), r)?.genre === "panier" &&
    (!voulus || couleurRune(a.card?.name ?? a.title) != null || voulus.has(normalizeCardName(a.card?.name ?? a.title)))
      ? [{
          id: a.id, cardId: a.cardId, name: a.card?.name ?? a.title, condition: a.condition, language: a.language, variant: a.variant,
          price: a.price, dispo: stockDisponible(a), maxPerOrder: a.maxPerOrder, image: a.card?.imageUrl ?? a.images[0] ?? null,
        }]
      : [],
  );
}

/** Ce que la boutique couvre d'un deck, pour le bouton de sa page. Null si la base ne répond pas. */
export async function couvertureBoutique(cartes: CarteDeck[]) {
  const offres = await offresDuDeck(cartes.map((c) => c.name));
  return offres ? couvertureDeck(repartirDeck(cartes, offres, ETAT_DECK_DEFAUT)) : null;
}
