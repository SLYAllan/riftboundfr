import { prisma, safeQuery } from "@/lib/prisma";
import { calculerStats, normaliserRecherche, rayonStat, type CommandeStat, type Periode, type StatsBoutique } from "@/lib/boutique-stats";
import type { SourceVisite } from "@/lib/source-visite";

/**
 * Le passage en base des statistiques de la boutique : le tableau de bord
 * (/admin/boutique/stats) et `npm run stats:boutique` lisent tous deux d'ici.
 * OrderSource et ShopSearchMiss passent sous safeQuery : déployé avant leur SQL, le
 * tableau de bord s'affiche sans elles et le dit, au lieu de tomber.
 */
export async function chargerStats(periode: Periode): Promise<StatsBoutique & { sourcesLues: boolean }> {
  const [commandes, alertes, sources, recherches, articles, tierLists] = await Promise.all([
    prisma.order.findMany({
      select: {
        id: true, status: true, email: true, createdAt: true, paidAt: true, shippedAt: true, total: true, shippingCost: true,
        discountAmount: true, discountCode: true, loyaltyCode: true, refundedAmount: true, shippingMethod: true,
        _count: { select: { withdrawals: true } },
        items: {
          select: {
            listingId: true, titleSnapshot: true, unitPrice: true, quantity: true,
            listing: { select: { type: true, isPreorder: true, accessory: true, deckSlug: true } },
          },
        },
      },
    }),
    prisma.stockAlert.findMany({ select: { listingId: true, email: true, createdAt: true, notifiedAt: true } }),
    safeQuery(() => prisma.orderSource.findMany({ select: { orderId: true, source: true } }), null, "sources des commandes"),
    safeQuery(
      () => prisma.shopSearchMiss.findMany({ where: { lastAt: { gte: periode.du } }, orderBy: { count: "desc" }, take: 50 }),
      null,
      "recherches sans résultat",
    ),
    safeQuery(
      () => prisma.article.findMany({
        where: { published: true, tournamentName: { not: null }, publishedAt: { gte: periode.du, lt: periode.au } },
        select: { title: true, publishedAt: true },
      }),
      [],
      "articles de tournoi",
    ),
    safeQuery(
      () => prisma.tierList.findMany({ where: { published: true, updatedAt: { gte: periode.du, lt: periode.au } }, select: { title: true, updatedAt: true } }),
      [],
      "tier lists",
    ),
  ]);
  const sourceDe = new Map((sources ?? []).map((s) => [s.orderId, s.source]));
  const lues: CommandeStat[] = commandes.map((c) => ({
    id: c.id,
    statut: c.status,
    email: c.email,
    creeeLe: c.createdAt,
    payeeLe: c.paidAt,
    expedieeLe: c.shippedAt,
    total: c.total,
    port: c.shippingCost,
    reduction: c.discountAmount,
    code: c.discountCode,
    codeFidelite: c.loyaltyCode,
    rembourse: c.refundedAmount,
    livraison: c.shippingMethod,
    retractations: c._count.withdrawals,
    source: sourceDe.get(c.id) ?? null,
    lignes: c.items.map((i) => ({
      listingId: i.listingId, titre: i.titleSnapshot, prixUnitaire: i.unitPrice, quantite: i.quantity, rayon: rayonStat(i.listing),
    })),
  }));
  const evenements = [
    ...articles.map((a) => ({ titre: `Article de tournoi : ${a.title}`, date: a.publishedAt! })),
    ...tierLists.map((t) => ({ titre: `Tier list mise à jour : ${t.title}`, date: t.updatedAt })),
  ].sort((a, b) => a.date.getTime() - b.date.getTime());
  const stats = calculerStats(
    lues,
    alertes.map((a) => ({ listingId: a.listingId, email: a.email, creeeLe: a.createdAt, notifieeLe: a.notifiedAt })),
    periode,
    { recherchesVides: recherches?.map((r) => ({ requete: r.query, n: r.count })) ?? null, evenements },
  );
  return { ...stats, sourcesLues: sources !== null };
}

/**
 * Une recherche de la vitrine qui n'a rien trouvé. Jamais bloquant : la page s'affiche
 * même si la table manque, et l'échec s'écrit dans le journal du serveur.
 */
export async function noterRechercheVide(q: string): Promise<void> {
  const query = normaliserRecherche(q);
  if (!query) return;
  try {
    await prisma.shopSearchMiss.upsert({ where: { query }, create: { query }, update: { count: { increment: 1 } } });
  } catch (cause) {
    console.error("[boutique] recherche sans résultat non notée :", cause instanceof Error ? cause.message : cause);
  }
}

/** La source d'une commande, écrite à côté d'elle. Un échec ne doit pas empêcher de payer. */
export async function noterSource(orderId: string, s: SourceVisite): Promise<void> {
  try {
    await prisma.orderSource.create({ data: { orderId, ...s } });
  } catch (cause) {
    console.error("[boutique] source de la commande non notée :", cause instanceof Error ? cause.message : cause);
  }
}
