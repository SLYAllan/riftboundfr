import crypto from "node:crypto";
import Stripe from "stripe";
import { Prisma, type ShopListing } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  verifierPanier, lireTarifs, tarifsPourPanier, poidsPanier, repartirStockPrecommandes, lirePointRelais, lignePointRelais, reductionCode, lireOffrePrecommande, etatOffrePrecommande, reductionRetenue, type PointRelais, type CodeReduction, numeroFacture, formatEuros, slugProduit,
  retractationPossible, lireRetractation, texteRetractation, delaiExpedition, phraseRelais,
  effetRemboursement, suiteSessionEnAttente, sessionPayee, precommandeFermee, placeRendueAAnnulation,
  type ArticlePanier, type LignePanier,
} from "@/lib/boutique";
import { envoyerSansBloquer } from "@/lib/mail";
import { facturePdf } from "@/lib/facture";
import { vendeur, vendeurObligatoire } from "@/lib/vendeur";
import { contenuCgv } from "@/lib/cgv";
import { cgvPdf } from "@/lib/cgv-pdf";
import { boxtalActif } from "@/lib/boxtal";
import { noterSource } from "@/lib/boutique-stats-serveur";
import { envoyerAchatGa } from "@/lib/ga-serveur";
import type { SourceVisite } from "@/lib/source-visite";
import type { IdsGa } from "@/lib/ga-ecommerce";

/**
 * Commandes de la boutique : réservation, paiement Stripe, libération,
 * remboursement, précommandes, mails. Tout passage d'une commande d'un état à
 * l'autre se fait ici, dans une transaction, avec une condition sur l'état de
 * départ : deux webhooks, le cron et l'admin peuvent agir sur la même commande.
 */

export class ErreurBoutique extends Error {}

function exiger(nom: string): string {
  const v = process.env[nom];
  if (!v) throw new Error(`${nom} environment variable is required`);
  return v;
}

let clientStripe: Stripe | null = null;
export function stripe(): Stripe {
  clientStripe ??= new Stripe(exiger("STRIPE_SECRET_KEY"));
  return clientStripe;
}

/** Les tâches planifiées de Coolify s'annoncent par `BOUTIQUE_CRON_TOKEN` en Bearer. */
export function cronAutorise(req: Request): boolean {
  const attendu = Buffer.from(exiger("BOUTIQUE_CRON_TOKEN"));
  const recu = Buffer.from((req.headers.get("authorization") ?? "").replace(/^Bearer /, ""));
  return recu.length === attendu.length && crypto.timingSafeEqual(recu, attendu);
}

export function urlSite(): string {
  return exiger("NEXT_PUBLIC_SITE_URL").replace(/\/+$/, "");
}

/**
 * Les CGV telles qu'elles s'affichent aujourd'hui : la page /cgv et le PDF joint au mail de
 * confirmation passent par ici, avec les mêmes réglages (délai, points relais). Sans
 * réglages lisibles, le délai par défaut et aucun relais, comme la page l'a toujours fait.
 */
export function cgvDuJour(r: { shippingDelay: string | null; shippingRates: Prisma.JsonValue } | null) {
  const v = vendeurObligatoire();
  return {
    v,
    blocs: contenuCgv({ v, delai: delaiExpedition(r?.shippingDelay), relais: phraseRelais(r ? lireTarifs(r.shippingRates).tarifs : [], boxtalActif()) }),
  };
}

export function reglages() {
  return prisma.shopSettings.upsert({ where: { id: "boutique" }, create: { id: "boutique" }, update: {} });
}

/** Un deck monté vend la liste d'un deck publié du site : un slug inconnu est refusé, jamais deviné. */
export async function erreurDeckMonte(slug: string | null): Promise<string | null> {
  if (!slug) return null;
  const deck = await prisma.deck.findUnique({ where: { slug }, select: { published: true } });
  if (!deck) return `Aucun deck du site à l'adresse /decks/${slug}.`;
  return deck.published ? null : "Ce deck n'est pas publié sur le site.";
}

/**
 * Le coupon de l'offre de précommande, un par montant : son identifiant le désigne, il est
 * créé la première fois et repris ensuite, au lieu d'un nouveau coupon à chaque paiement.
 */
async function couponOffre(montant: number): Promise<string> {
  const id = `offre-precommande-${montant}`;
  try {
    return (await stripe().coupons.retrieve(id)).id;
  } catch {
    return (await stripe().coupons.create({ id, amount_off: montant, currency: "eur", duration: "once", name: `Offre précommande (${formatEuros(montant)})` })).id;
  }
}

export function versArticle(l: ShopListing): ArticlePanier {
  return {
    id: l.id, title: l.title, type: l.type, channel: l.channel, status: l.status, price: l.price,
    quantity: l.quantity, reservedQuantity: l.reservedQuantity, isPreorder: l.isPreorder,
    preorderLimit: l.preorderLimit, cardnexusUrl: l.cardnexusUrl, cardmarketUrl: l.cardmarketUrl,
    cardmarketProductId: l.cardmarketProductId, maxPerOrder: l.maxPerOrder, weightGrams: l.weightGrams,
  };
}

// ─── Panier → Stripe Checkout ──────────────────────────────────────────────────

export async function creerCommande(
  lignes: LignePanier[],
  point: PointRelais | null = null,
  code: CodeReduction | null = null,
  mesure: { source: SourceVisite | null; ga: IdsGa | null } = { source: null, ga: null },
): Promise<{ url: string }> {
  const r = await reglages();
  const ids = [...new Set(lignes.map((l) => l.listingId))];
  const articles = await prisma.shopListing.findMany({ where: { id: { in: ids } } });
  const verdict = verifierPanier(lignes, articles.map(versArticle), r);
  if (!verdict.ok) throw new ErreurBoutique(verdict.erreur);

  const reduction = code ? reductionCode(code, verdict.sousTotal) : null;
  if (reduction && "erreur" in reduction) throw new ErreurBoutique(reduction.erreur);
  const offre = lireOffrePrecommande(r.preorderOffer);
  const etatOffre = offre?.actif && verdict.type === "PREORDER" ? etatOffrePrecommande(offre, verdict.sousTotal) : null;
  const retenue = reductionRetenue(reduction?.reduction ?? 0, etatOffre?.reduction ?? 0);
  // La livraison offerte se juge sur ce que l'acheteur paie pour ses articles, réduction déduite.
  const sousTotalPaye = verdict.sousTotal - (retenue === "code" ? reduction!.reduction : retenue === "offre" ? etatOffre!.reduction : 0);

  const { tarifs, rejets } = lireTarifs(r.shippingRates);
  if (rejets) console.error(`[boutique] ${rejets} tarif(s) de livraison mal formé(s) écarté(s).`);
  const poids = poidsPanier(verdict.lignes, r.singleWeightGrams);
  if (poids.sansPoids.length && tarifs.some((t) => t.tranches.length)) {
    console.error(`[boutique] poids manquant, port incalculable : ${poids.sansPoids.join(", ")}`);
  }
  // Stripe refuse plus de cinq options de livraison.
  const options = tarifsPourPanier(
    tarifs, verdict.lignes.map((l) => l.article.type), sousTotalPaye, r.freeShippingThreshold, poids.grammes, point?.reseau ?? null,
  ).slice(0, 5);
  // Le point n'est gardé que si un mode de son réseau est proposé : sinon il ne servirait à rien.
  const tarifRelais = point ? options.find((t) => t.reseauRelais === point.reseau) ?? null : null;
  if (options.length === 0) {
    throw new ErreurBoutique(
      poids.sansPoids.length
        ? "Le port de ce panier ne peut pas être calculé pour le moment. Écris-nous, on s'en occupe."
        : "Aucun mode de livraison ne convient à ce panier (trop lourd ?). Écris-nous, on trouve une solution.",
    );
  }
  const site = urlSite();

  const commande = await prisma.$transaction(async (tx) => {
    for (const { article, quantity } of verdict.lignes) {
      // La condition est dans l'UPDATE : deux paniers qui visent le dernier
      // exemplaire au même instant, un seul passe.
      const n = await tx.$executeRaw`
        UPDATE "ShopListing" SET "reservedQuantity" = "reservedQuantity" + ${quantity}
        WHERE id = ${article.id} AND status = 'AVAILABLE'
          AND ("quantity" - "reservedQuantity" >= ${quantity} OR ("isPreorder" AND "preorderLimit" IS NULL))`;
      if (n !== 1) throw new ErreurBoutique(`Il ne reste plus assez de « ${article.title} ».`);
    }
    return tx.order.create({
      data: {
        type: verdict.type,
        subtotal: verdict.sousTotal,
        total: verdict.sousTotal,
        ...(tarifRelais && point ? { relayPoint: point as unknown as Prisma.InputJsonValue } : {}),
        ...(etatOffre?.cadeau ? { gift: etatOffre.cadeau } : {}),
        items: {
          create: verdict.lignes.map(({ article, quantity }) => ({
            listingId: article.id, titleSnapshot: article.title, unitPrice: article.price!, quantity,
          })),
        },
      },
    });
  });

  if (mesure.source) await noterSource(commande.id, mesure.source);

  const sorties = new Map(articles.map((a) => [a.id, a.releaseDate]));
  let session: Stripe.Checkout.Session;
  try {
    session = await stripe().checkout.sessions.create({
      mode: "payment",
      locale: "fr",
      line_items: [...verdict.lignes.map(({ article, quantity }) => {
        const sortie = sorties.get(article.id);
        return {
          quantity,
          price_data: {
            currency: "eur",
            unit_amount: article.price!,
            product_data: {
              name: article.isPreorder
                ? `${article.title} (précommande${sortie ? `, sortie prévue le ${sortie.toLocaleDateString("fr-FR")}` : ""})`
                : article.title,
            },
          },
        };
      }),
      // Le cadeau de l'offre de précommande : une ligne à 0 €, pour qu'il figure sur le reçu Stripe.
      ...(etatOffre?.cadeau ? [{ quantity: 1, price_data: { currency: "eur", unit_amount: 0, product_data: { name: `Offert : ${etatOffre.cadeau}` } } }] : [])],
      metadata: {
        orderId: commande.id,
        ...(tarifRelais ? { tarifRelais: tarifRelais.id } : {}),
        ...(retenue === "code" && code ? { code: code.code } : retenue === "offre" ? { code: "OFFRE-PRECOMMANDE" } : {}),
        // Pour rattacher l'achat à la visite dans Google Analytics (ga-serveur.ts).
        ...(mesure.ga ? { ga_cid: mesure.ga.clientId, ...(mesure.ga.sessionId ? { ga_sid: mesure.ga.sessionId } : {}) } : {}),
      },
      ...(retenue === "code" && code ? { discounts: [{ promotion_code: code.id }] } : {}),
      ...(retenue === "offre" ? { discounts: [{ coupon: await couponOffre(etatOffre!.reduction) }] } : {}),
      payment_intent_data: { metadata: { orderId: commande.id } },
      // Obligatoire chez Stripe une fois activé : le transporteur prévient l'acheteur par
      // SMS, et un colis en point relais sans numéro attend sans qu'il le sache.
      phone_number_collection: { enabled: true },
      shipping_address_collection: {
        allowed_countries: r.allowedCountries as Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry[],
      },
      shipping_options: options.map((t) => ({
        shipping_rate_data: {
          type: "fixed_amount",
          display_name: t.label,
          fixed_amount: { amount: t.amount, currency: "eur" },
          metadata: { id: t.id },
        },
      })),
      // Stripe exige 30 minutes au moins après SA création de la session, qui
      // arrive après notre horloge : une minute de marge, sinon il refuse.
      expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
      consent_collection: { terms_of_service: "required" },
      custom_text: {
        terms_of_service_acceptance: { message: `J'accepte les [conditions générales de vente](${site}/cgv).` },
      },
      success_url: `${site}/boutique/merci?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${site}/boutique/panier`,
    });
  } catch (cause) {
    await libererCommande(commande.id);
    throw cause;
  }
  if (!session.url) {
    await libererCommande(commande.id);
    throw new Error("Stripe n'a pas rendu d'adresse de paiement.");
  }
  await prisma.order.update({ where: { id: commande.id }, data: { stripeSessionId: session.id } });
  return { url: session.url };
}

/** Rend la réservation d'une commande en attente. Sans effet sur une commande déjà tranchée. */
export async function libererCommande(orderId: string): Promise<boolean> {
  return prisma.$transaction(async (tx) => {
    const n = await tx.order.updateMany({ where: { id: orderId, status: "PENDING" }, data: { status: "CANCELLED" } });
    if (n.count === 0) return false;
    const items = await tx.orderItem.findMany({ where: { orderId } });
    for (const it of items) {
      await tx.$executeRaw`
        UPDATE "ShopListing" SET "reservedQuantity" = GREATEST("reservedQuantity" - ${it.quantity}, 0)
        WHERE id = ${it.listingId}`;
    }
    return true;
  });
}

// ─── Webhook ───────────────────────────────────────────────────────────────────

const STATUTS_PAYES = ["PAID", "PREORDER_PAID", "READY_TO_SHIP", "SHIPPED", "REFUNDED"] as const;

/**
 * Encaisse une session payée : numéro de facture, stock décompté, réservation
 * rendue. Rend l'id de la commande si elle vient d'être payée, null si c'était déjà fait.
 */
async function encaisser(session: Stripe.Checkout.Session, tx: Prisma.TransactionClient): Promise<string | null> {
  const orderId = session.metadata?.orderId;
  if (!orderId) throw new Error(`Session ${session.id} sans orderId`);
  const commande = await tx.order.findUnique({ where: { id: orderId }, include: { items: { include: { listing: true } } } });
  if (!commande) throw new Error(`Commande ${orderId} introuvable pour la session ${session.id}`);
  if ((STATUTS_PAYES as readonly string[]).includes(commande.status)) return null;
  const reservee = commande.status === "PENDING";
  // Lu avant le compteur : l'appel réseau ne retient pas la ligne des factures. Une panne
  // de Stripe lève et l'événement se rejoue, au lieu d'effacer le point relais choisi.
  const choisi = await tarifChoisi(session);
  // Le webhook et le filet d'une heure peuvent encaisser la même commande au même instant :
  // la condition sur le statut lu ne laisse passer que le premier (le second attend le
  // verrou de la ligne, puis ne trouve plus ce statut). Sans elle, le stock était décompté
  // deux fois et un numéro de facture se perdait.
  const prise = await tx.order.updateMany({
    where: { id: orderId, status: commande.status },
    data: { status: commande.type === "PREORDER" ? "PREORDER_PAID" : "PAID" },
  });
  if (prise.count === 0) return null;
  if (!reservee) {
    // Payée après sa libération (cron ou expiration en retard) : on encaisse quand
    // même, l'argent est là, mais le stock a pu repartir ailleurs.
    console.error(`[boutique] commande ${orderId} payée alors qu'elle était ${commande.status} : vérifier le stock.`);
  }

  // Le compteur seul : lire toute la ligne faisait échouer le webhook, donc une commande
  // payée, dès qu'une colonne des réglages manquait en base (déployée avant son SQL).
  const compteur = await tx.shopSettings.upsert({
    where: { id: "boutique" },
    create: { id: "boutique", invoiceCounter: 1 },
    update: { invoiceCounter: { increment: 1 } },
    select: { invoiceCounter: true },
  });
  for (const it of commande.items) {
    const illimitee = it.listing.isPreorder && it.listing.preorderLimit == null;
    const retrait = reservee ? it.quantity : 0;
    await tx.$executeRaw`
      UPDATE "ShopListing" SET
        "quantity" = CASE WHEN ${illimitee} THEN "quantity" ELSE GREATEST("quantity" - ${it.quantity}, 0) END,
        "reservedQuantity" = GREATEST("reservedQuantity" - ${retrait}, 0),
        "status" = CASE WHEN NOT ${illimitee} AND "quantity" - ${it.quantity} <= 0 AND status = 'AVAILABLE'
                        THEN 'SOLD_OUT'::"ShopListingStatus" ELSE status END
      WHERE id = ${it.listingId}`;
  }
  const livraison = session.collected_information?.shipping_details ?? null;
  await tx.order.update({
    where: { id: orderId },
    data: {
      invoiceNumber: numeroFacture(compteur.invoiceCounter),
      email: session.customer_details?.email ?? "",
      phone: session.customer_details?.phone ?? "",
      name: livraison?.name ?? session.customer_details?.name ?? "",
      shippingAddress: (livraison?.address ?? session.customer_details?.address ?? undefined) as Prisma.InputJsonValue | undefined,
      shippingMethod: choisi.nom,
      // Un point relais choisi dans le panier, puis un autre mode chez Stripe : le point ne sert plus.
      ...(session.metadata?.tarifRelais && choisi.id !== session.metadata.tarifRelais ? { relayPoint: Prisma.DbNull } : {}),
      shippingCost: session.shipping_cost?.amount_total ?? 0,
      discountAmount: session.total_details?.amount_discount ?? 0,
      discountCode: session.metadata?.code ?? null,
      total: session.amount_total ?? commande.subtotal,
      stripePaymentIntentId: typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id ?? null,
      paidAt: new Date(),
    },
  });
  return orderId;
}

/** Le mode choisi chez Stripe : son nom, et l'identifiant de notre tarif posé en métadonnée. */
async function tarifChoisi(session: Stripe.Checkout.Session): Promise<{ nom: string; id: string | null }> {
  const rate = session.shipping_cost?.shipping_rate;
  if (!rate) return { nom: "", id: null };
  const r = typeof rate === "string" ? await stripe().shippingRates.retrieve(rate) : rate;
  return { nom: r.display_name ?? "", id: r.metadata?.id ?? null };
}

/**
 * Un événement Stripe, une seule fois. L'id de l'événement s'écrit dans la même
 * transaction que son effet : si l'effet échoue, rien n'est noté et Stripe réessaie.
 */
export async function traiterEvenement(event: Stripe.Event): Promise<"traite" | "deja" | "ignore"> {
  if (await prisma.stripeEvent.findUnique({ where: { id: event.id } })) return "deja";
  let payee: string | null = null;
  let metaPayee: Record<string, string> | null = null;
  let aLiberer: string | null = null;
  let resultat: "traite" | "ignore" = "traite";
  await prisma.$transaction(async (tx) => {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const session = event.data.object;
        // Une session sans commande vient d'une autre vente sur le même compte Stripe : la
        // refuser faisait rejouer l'événement pendant trois jours.
        // Un virement ou un prélèvement arrive « completed » mais pas encore payé :
        // on attend async_payment_succeeded.
        if (session.metadata?.orderId && sessionPayee(session)) {
          payee = await encaisser(session, tx);
          metaPayee = session.metadata;
        }
        else resultat = "ignore";
        break;
      }
      case "checkout.session.expired":
      case "checkout.session.async_payment_failed":
        aLiberer = event.data.object.metadata?.orderId ?? null;
        break;
      default:
        resultat = "ignore";
    }
    await tx.stripeEvent.create({ data: { id: event.id, type: event.type } });
  }, { timeout: 20_000 });
  if (aLiberer) await libererCommande(aLiberer);
  if (payee) {
    await mailConfirmation(payee);
    await envoyerAchatGa(payee, metaPayee);
  }
  return resultat;
}

/**
 * Filet de sécurité : une commande restée en attente plus d'une heure. On demande
 * à Stripe où en est la session avant de rendre le stock, parce qu'un webhook
 * perdu sur une session payée laisserait sinon partir une commande encaissée.
 */
export async function libererReservationsAnciennes(): Promise<{ liberees: number; encaissees: number }> {
  const vieilles = await prisma.order.findMany({
    where: { status: "PENDING", createdAt: { lt: new Date(Date.now() - 60 * 60 * 1000) } },
    select: { id: true, stripeSessionId: true },
  });
  let liberees = 0;
  let encaissees = 0;
  for (const c of vieilles) {
    if (c.stripeSessionId) {
      const session = await stripe().checkout.sessions.retrieve(c.stripeSessionId);
      const suite = suiteSessionEnAttente(session);
      if (suite === "encaisser") {
        const id = await prisma.$transaction((tx) => encaisser(session, tx), { timeout: 20_000 });
        if (id) { encaissees++; await mailConfirmation(id); await envoyerAchatGa(id, session.metadata); }
        continue;
      }
      // Prélèvement ou virement en cours : async_payment_succeeded ou _failed tranchera.
      if (suite === "attendre") continue;
      if (suite === "expirer") await stripe().checkout.sessions.expire(session.id);
    }
    if (await libererCommande(c.id)) liberees++;
  }
  return { liberees, encaissees };
}

// ─── Après le paiement ─────────────────────────────────────────────────────────

const avecItems = { items: true } as const;

export async function commandeAvecItems(id: string) {
  return prisma.order.findUnique({ where: { id }, include: avecItems });
}

function recapitulatif(c: {
  items: { titleSnapshot: string; quantity: number; unitPrice: number }[]; shippingCost: number; total: number;
  relayPoint?: Prisma.JsonValue; discountAmount?: number; discountCode?: string | null; gift?: string | null;
}) {
  const point = lirePointRelais(c.relayPoint);
  return [
    ...c.items.map((i) => `- ${i.quantity} x ${i.titleSnapshot} : ${formatEuros(i.unitPrice * i.quantity)}`),
    ...(c.discountAmount ? [`Réduction${c.discountCode ? ` (${c.discountCode})` : ""} : -${formatEuros(c.discountAmount)}`] : []),
    ...(c.gift ? [`Offert : ${c.gift}`] : []),
    `Livraison : ${formatEuros(c.shippingCost)}`,
    ...(point ? [`Point relais : ${lignePointRelais(point)}`] : []),
    `Total : ${formatEuros(c.total)}`,
  ].join("\n");
}

async function mailConfirmation(orderId: string): Promise<void> {
  const c = await commandeAvecItems(orderId);
  if (!c?.email) return;
  const pieces: { nom: string; contenu: Uint8Array }[] = [];
  try {
    pieces.push({ nom: `facture-${c.invoiceNumber}.pdf`, contenu: await facturePdf(c) });
  } catch (cause) {
    console.error(`[boutique] facture de ${orderId} non jointe :`, cause instanceof Error ? cause.message : cause);
  }
  // Les CGV du jour, sur un support durable (art. L. 221-13 du code de la consommation) :
  // le lien vers la page ne suffit pas, elle peut changer après la commande.
  let cgvJointes = false;
  try {
    const { v, blocs } = cgvDuJour(await reglages());
    pieces.push({ nom: "conditions-generales-de-vente.pdf", contenu: await cgvPdf(blocs, v, urlSite()) });
    cgvJointes = true;
  } catch (cause) {
    console.error(`[boutique] CGV de ${orderId} non jointes :`, cause instanceof Error ? cause.message : cause);
  }
  const precommande = c.type === "PREORDER";
  await envoyerSansBloquer({
    a: c.email,
    sujet: precommande ? `Précommande confirmée (${c.invoiceNumber})` : `Commande confirmée (${c.invoiceNumber})`,
    texte: [
      `Bonjour ${c.name},`,
      "",
      precommande
        ? "Ta précommande est payée. Je t'écris dès que le stock arrive, puis à l'expédition."
        : "Ta commande est payée. Je vérifie chaque carte avant de l'emballer, puis je t'écris dès qu'elle part, avec le numéro de suivi. Si une carte ne correspond pas à sa fiche, je t'écris avant l'envoi.",
      "",
      recapitulatif(c),
      "",
      `Suivre ta commande : ${urlSite()}${cheminSuivi(c.id)}`,
      `Facture : ${urlSite()}/api/boutique/facture?commande=${c.id}&cle=${cleCommande(c.id)}`,
      `Renoncer au contrat ici : ${urlSite()}${cheminRetractation(c.id)}`,
      cgvJointes ? "Les conditions générales de vente du jour de ta commande sont jointes à ce mail, avec le formulaire de rétractation en annexe." : `Conditions générales de vente : ${urlSite()}/cgv`,
      "",
      "UwUTCG",
    ].join("\n"),
    pieces: pieces.length ? pieces : undefined,
  });
}

/** Clé d'accès d'un client à SA commande (facture, annulation), sans compte. */
export function cleCommande(orderId: string): string {
  return crypto.createHmac("sha256", exiger("SESSION_SECRET")).update(`commande:${orderId}`).digest("hex").slice(0, 32);
}

export function cleCommandeValide(orderId: string, cle: string): boolean {
  const attendue = Buffer.from(cleCommande(orderId));
  const recue = Buffer.from(cle);
  return recue.length === attendue.length && crypto.timingSafeEqual(recue, attendue);
}

/**
 * Passe la commande en expédiée et prévient l'acheteur. `null` : elle n'était pas à
 * expédier. Sinon, si le mail est parti : l'admin le dit, au lieu d'annoncer « mail
 * envoyé » sans le savoir (première commande, 12 décembre 2026).
 */
export async function expedier(orderId: string, suivi: string): Promise<{ mailParti: boolean; email: string } | null> {
  const n = await prisma.order.updateMany({
    where: { id: orderId, status: { in: ["PAID", "READY_TO_SHIP"] } },
    data: { status: "SHIPPED", trackingNumber: suivi || null, shippedAt: new Date() },
  });
  if (n.count === 0) return null;
  const c = await commandeAvecItems(orderId);
  if (!c?.email) return { mailParti: false, email: "" };
  const mailParti = await envoyerSansBloquer({
    a: c.email,
    sujet: `Ta commande ${c.invoiceNumber} est partie`,
    texte: [
      `Bonjour ${c.name},`,
      "",
      "Ta commande vient de partir.",
      suivi ? `Numéro de suivi : ${suivi}` : "",
      `Suivre ta commande : ${urlSite()}${cheminSuivi(c.id)}`,
      `Renoncer au contrat ici : ${urlSite()}${cheminRetractation(c.id)}`,
      "",
      recapitulatif(c),
      "",
      "UwUTCG",
    ].join("\n"),
  });
  return { mailParti, email: c.email };
}

/**
 * Rembourse tout ou partie d'une commande payée. `remettreEnStock` rend les quantités
 * vendues à leurs articles, et seulement avec le remboursement qui solde la commande
 * (`effetRemboursement`) : pour une partie, l'admin ajuste à la main.
 */
export async function rembourser(orderId: string, montant: number | null, remettreEnStock: boolean): Promise<number> {
  const c = await commandeAvecItems(orderId);
  if (!c) throw new ErreurBoutique("Commande introuvable.");
  if (!["PAID", "PREORDER_PAID", "READY_TO_SHIP", "SHIPPED", "REFUNDED"].includes(c.status)) {
    throw new ErreurBoutique("Seule une commande payée se rembourse.");
  }
  if (!c.stripePaymentIntentId) throw new ErreurBoutique("Paiement Stripe inconnu pour cette commande.");
  const somme = montant ?? c.total - c.refundedAmount;
  const effet = effetRemboursement(c.total, c.refundedAmount, somme, remettreEnStock);
  if (!effet.ok) throw new ErreurBoutique(effet.erreur);
  await stripe().refunds.create(
    { payment_intent: c.stripePaymentIntentId, amount: somme, metadata: { orderId } },
    // Un double clic ne rembourse pas deux fois la même somme.
    { idempotencyKey: `remb-${orderId}-${c.refundedAmount}-${somme}` },
  );
  const compte = await prisma.$transaction(async (tx) => {
    // Deux clics en même temps : Stripe ne rembourse qu'une fois (même clé), mais sans
    // cette condition la base comptait la somme deux fois et remettait le stock deux fois.
    const n = await tx.order.updateMany({
      where: { id: orderId, refundedAmount: c.refundedAmount },
      // Remboursée en partie, elle garde son statut : elle doit encore pouvoir partir.
      data: { ...(effet.complet ? { status: "REFUNDED" as const } : {}), refundedAmount: { increment: somme } },
    });
    if (n.count === 0) return false;
    if (remettreEnStock) {
      for (const it of c.items) {
        await tx.$executeRaw`
          UPDATE "ShopListing" SET "quantity" = "quantity" + ${it.quantity},
            "status" = CASE WHEN status = 'SOLD_OUT' THEN 'AVAILABLE'::"ShopListingStatus" ELSE status END
          WHERE id = ${it.listingId}`;
      }
    }
    return true;
  });
  if (!compte) return somme;
  if (remettreEnStock) await prevenirRetour(c.items.map((i) => i.listingId));
  // Remboursée, même en partie, la commande ne mérite plus son code de fidélité (choix
  // d'Allan, 7 décembre 2026) : il était calculé sur le montant d'avant.
  if (c.loyaltyCode) {
    try {
      const codes = await stripe().promotionCodes.list({ code: c.loyaltyCode, active: true, limit: 1 });
      if (codes.data[0]) await stripe().promotionCodes.update(codes.data[0].id, { active: false });
    } catch (cause) {
      console.error(`[boutique] code de fidélité ${c.loyaltyCode} non coupé :`, cause instanceof Error ? cause.message : cause);
    }
  }
  if (c.email) {
    await envoyerSansBloquer({
      a: c.email,
      sujet: `Remboursement de ta commande ${c.invoiceNumber}`,
      texte: [`Bonjour ${c.name},`, "", `Je viens de te rembourser ${formatEuros(somme)}. L'argent revient sur ton moyen de paiement sous quelques jours.`, "", "UwUTCG"].join("\n"),
    });
  }
  return somme;
}

// ─── Retour en stock ───────────────────────────────────────────────────────────

/**
 * Prévient les inscrits d'un article revenu en vente. À appeler après toute
 * hausse de stock (admin, remboursement avec remise en stock, lot de scan).
 * Chaque adresse n'est prévenue qu'une fois par retour.
 */
export async function prevenirRetour(listingIds: string[]): Promise<number> {
  if (listingIds.length === 0) return 0;
  const articles = await prisma.shopListing.findMany({
    where: { id: { in: listingIds }, status: "AVAILABLE" },
    include: { stockAlerts: { where: { notifiedAt: null } }, card: { select: { id: true } } },
  });
  let envoyes = 0;
  for (const a of articles) {
    if (a.quantity - a.reservedQuantity <= 0 || a.stockAlerts.length === 0) continue;
    const lien = `${urlSite()}/boutique/${slugProduit(a.title, a.card?.id ?? a.id)}`;
    for (const alerte of a.stockAlerts) {
      const ok = await envoyerSansBloquer({
        a: alerte.email,
        sujet: `${a.title} est de retour`,
        texte: [`Bonjour,`, "", `« ${a.title} » est de nouveau disponible :`, lien, "", "Tu reçois ce mail parce que tu as demandé à être prévenu de son retour. C'est le seul.", "", "UwUTCG"].join("\n"),
      });
      if (ok) {
        await prisma.stockAlert.update({ where: { id: alerte.id }, data: { notifiedAt: new Date() } });
        envoyes++;
      }
    }
  }
  return envoyes;
}

// ─── Précommandes ──────────────────────────────────────────────────────────────

function commandesDePrecommande(listingId: string) {
  return prisma.order.findMany({
    where: { status: "PREORDER_PAID", items: { some: { listingId } } },
    include: avecItems,
  });
}

export function lienAnnulation(orderId: string): string {
  return `${urlSite()}/boutique/annuler?commande=${orderId}&cle=${cleCommande(orderId)}`;
}

/** Page de suivi d'une commande, ouverte sans compte grâce à la clé. */
export function cheminSuivi(orderId: string): string {
  return `/boutique/commande?commande=${orderId}&cle=${cleCommande(orderId)}`;
}

/**
 * Retrouve une commande payée par son numéro de facture et le mail de l'acheteur,
 * les deux écrits dans le mail de confirmation. Les deux doivent concorder : le
 * numéro seul se devine, les factures se suivent.
 */
export async function retrouverCommande(numero: string, email: string): Promise<string | null> {
  const c = await prisma.order.findUnique({ where: { invoiceNumber: numero.trim().toUpperCase() }, select: { id: true, email: true } });
  return c && c.email && c.email.trim().toLowerCase() === email.trim().toLowerCase() ? c.id : null;
}

/**
 * Le stock d'une précommande est arrivé, `recus` exemplaires. Les commandes payées sont
 * servies dans l'ordre des paiements ; celles qui n'ont pas de stock restent en attente,
 * leur acheteur est prévenu avec un lien pour annuler. Quand toutes sont servies, le
 * reste passe en vente normale ; sinon il est gardé pour elles et la précommande ferme.
 */
export async function stockRecu(listingId: string, recus: number): Promise<{ servies: number; enAttente: number; reste: number }> {
  if (!Number.isInteger(recus) || recus < 0) throw new ErreurBoutique("Quantité reçue invalide.");
  const article = await prisma.shopListing.findUnique({ where: { id: listingId } });
  if (!article) throw new ErreurBoutique("Article introuvable.");
  // Un second arrivage s'ajoute au stock gardé par le premier : le remplacer faisait
  // disparaître ces exemplaires et laissait des commandes servables en attente.
  const enMain = precommandeFermee(article) ? article.quantity : 0;
  const commandes = await commandesDePrecommande(listingId);
  const unites = (c: (typeof commandes)[number]) => c.items.filter((i) => i.listingId === listingId).reduce((s, i) => s + i.quantity, 0);
  const plan = repartirStockPrecommandes(commandes.map((c) => ({ id: c.id, unites: unites(c), payeeLe: c.paidAt })), recus + enMain);
  let servies = 0;
  for (const c of commandes) {
    if (plan.servies.includes(c.id)) {
      const n = await prisma.order.updateMany({ where: { id: c.id, status: "PREORDER_PAID" }, data: { status: "READY_TO_SHIP" } });
      if (!n.count) continue;
      servies++;
      if (c.email) {
        await envoyerSansBloquer({
          a: c.email,
          sujet: "Ta précommande est arrivée",
          texte: [`Bonjour ${c.name},`, "", "Le stock de ta précommande est arrivé. Je prépare ton colis et je t'envoie le suivi dès qu'il part.", "", recapitulatif(c), "", "UwUTCG"].join("\n"),
        });
      }
    } else if (c.email) {
      await envoyerSansBloquer({
        a: c.email,
        sujet: "Ta précommande attend encore du stock",
        texte: [
          `Bonjour ${c.name},`,
          "",
          "Le fournisseur a livré moins d'exemplaires que prévu, et les précommandes sont servies dans l'ordre des paiements : la tienne attend un réassort.",
          "Tu peux attendre, ou annuler et être remboursé en entier :",
          lienAnnulation(c.id),
          "",
          recapitulatif(c),
          "",
          "UwUTCG",
        ].join("\n"),
      });
    }
  }
  const toutesServies = plan.enAttente.length === 0;
  await prisma.shopListing.update({
    where: { id: listingId },
    data: toutesServies
      ? { isPreorder: false, preorderLimit: null, quantity: plan.reste, status: plan.reste > 0 ? "AVAILABLE" : "SOLD_OUT" }
      // Fermée : `precommandeFermee` la reconnaît à SOLD_OUT sans limite.
      : { quantity: plan.reste, status: "SOLD_OUT", preorderLimit: null },
  });
  if (toutesServies && plan.reste > 0) await prevenirRetour([listingId]);
  return { servies, enAttente: plan.enAttente.length, reste: plan.reste };
}

export async function annulerPrecommandes(listingId: string): Promise<{ remboursees: number; echecs: string[] }> {
  const commandes = await commandesDePrecommande(listingId);
  const echecs: string[] = [];
  for (const c of commandes) {
    try {
      await rembourser(c.id, null, false);
    } catch (cause) {
      echecs.push(`${c.invoiceNumber ?? c.id} : ${cause instanceof Error ? cause.message : String(cause)}`);
    }
  }
  if (echecs.length === 0) await prisma.shopListing.update({ where: { id: listingId }, data: { status: "ARCHIVED" } });
  return { remboursees: commandes.length - echecs.length, echecs };
}

export async function changerDateSortie(listingId: string, date: Date): Promise<number> {
  const article = await prisma.shopListing.update({ where: { id: listingId }, data: { releaseDate: date } });
  const commandes = await commandesDePrecommande(listingId);
  for (const c of commandes) {
    if (!c.email) continue;
    await envoyerSansBloquer({
      a: c.email,
      sujet: "Nouvelle date de sortie pour ta précommande",
      texte: [
        `Bonjour ${c.name},`,
        "",
        `La sortie de « ${article.title} » est maintenant prévue le ${date.toLocaleDateString("fr-FR")}.`,
        "Si cette date ne te va plus, tu peux annuler et être remboursé en entier :",
        lienAnnulation(c.id),
        "",
        "UwUTCG",
      ].join("\n"),
    });
  }
  return commandes.length;
}

/** Annulation demandée par le client depuis le lien du mail : remboursement total, places rendues. */
export async function annulerParClient(orderId: string, cle: string): Promise<void> {
  if (!cleCommandeValide(orderId, cle)) throw new ErreurBoutique("Lien d'annulation invalide.");
  const c = await prisma.order.findUnique({ where: { id: orderId }, include: { items: { include: { listing: true } } } });
  if (c?.status !== "PREORDER_PAID") throw new ErreurBoutique("Cette précommande ne peut plus être annulée en ligne.");
  // ponytail: une seule décision pour toute la commande ; si ses articles divergent (rare), rien n'est rendu et l'admin ajuste.
  await rembourser(orderId, null, c.items.every((i) => placeRendueAAnnulation(i.listing)));
  // La dernière commande en attente d'une précommande fermée s'en va : le stock en main
  // n'est plus gardé pour personne, il passe en vente normale. Sans ça il restait bloqué,
  // et « Stock reçu » est grisé sans commande payée.
  for (const l of new Map(c.items.map((i) => [i.listingId, i.listing])).values()) {
    if (!precommandeFermee(l) || (await commandesDePrecommande(l.id)).length > 0) continue;
    await prisma.shopListing.update({ where: { id: l.id }, data: { isPreorder: false, status: l.quantity > 0 ? "AVAILABLE" : "SOLD_OUT" } });
    if (l.quantity > 0) await prevenirRetour([l.id]);
  }
}

// ─── Rétractation en ligne ─────────────────────────────────────────────────────

export function cheminRetractation(orderId: string): string {
  return `/boutique/retractation?commande=${orderId}&cle=${cleCommande(orderId)}`;
}

// Chaque déclaration envoie un mail : sans plafond, un lien suffirait à en envoyer sans fin.
const DECLARATIONS_MAX = 5;

/**
 * Enregistre une déclaration de rétractation et envoie son accusé de réception. La
 * déclaration est écrite AVANT le mail : un envoi raté ne la perd pas, et
 * `accuseEnvoye` le dit à l'acheteur comme à l'admin. Elle ne rembourse ni n'annule
 * rien : le remboursement peut attendre le retour des articles, c'est Allan qui le fait.
 */
export async function declarerRetractation(
  orderId: string,
  cle: string,
  donnees: unknown,
): Promise<{ texte: string; email: string; accuseEnvoye: boolean }> {
  if (!cleCommandeValide(orderId, cle)) throw new ErreurBoutique("Lien invalide.");
  const c = await prisma.order.findUnique({ where: { id: orderId }, include: { items: true, _count: { select: { withdrawals: true } } } });
  if (!c?.invoiceNumber || !retractationPossible(c)) throw new ErreurBoutique("Cette commande n'a rien à rétracter.");
  if (c._count.withdrawals >= DECLARATIONS_MAX) {
    throw new ErreurBoutique("Plusieurs déclarations sont déjà arrivées pour cette commande. Écris-nous par mail.");
  }
  const lecture = lireRetractation(donnees, c.items);
  if (!lecture.ok) throw new ErreurBoutique(lecture.erreur);
  const { nom, email, articles } = lecture.saisie;

  const envoyeeLe = new Date();
  const texte = texteRetractation({
    numero: c.invoiceNumber, nom, email, envoyeeLe,
    articles: c.items.filter((i) => articles.includes(i.id)),
  });
  const declaration = await prisma.withdrawal.create({ data: { orderId, email, content: texte, createdAt: envoyeeLe } });

  const v = vendeur();
  const accuseEnvoye = await envoyerSansBloquer({
    a: email,
    sujet: `Accusé de réception de ta rétractation (${c.invoiceNumber})`,
    texte: [
      "Bonjour,",
      "",
      "Ta déclaration de rétractation est arrivée. Voici son contenu :",
      "",
      texte,
      "",
      `Renvoie les articles au plus tard 14 jours après cette déclaration, ${v.adresse.length ? `à : ${v.adresse.join(", ")}` : "à l'adresse écrite dans les conditions de vente"}.`,
      "Les frais de retour sont à ta charge. Un produit scellé ouvert n’est pas remboursé.",
      `Conditions de vente : ${urlSite()}/cgv`,
      "",
      "UwUTCG",
    ].join("\n"),
  });
  if (accuseEnvoye) await prisma.withdrawal.update({ where: { id: declaration.id }, data: { ackSentAt: new Date() } });

  if (v.email) {
    await envoyerSansBloquer({
      a: v.email,
      sujet: `Rétractation reçue : ${c.invoiceNumber}`,
      texte: [
        texte,
        "",
        c.shippedAt ? "La commande est déjà partie." : "La commande n'est pas partie : ne l'expédie pas sans relire cette déclaration.",
        accuseEnvoye ? "L'accusé de réception est parti." : `L'ACCUSÉ DE RÉCEPTION N'EST PAS PARTI : envoie ce texte à ${email}.`,
        `${urlSite()}/admin/boutique/commandes/${c.id}`,
      ].join("\n"),
    });
  } else {
    console.error(`[boutique] rétractation de ${c.invoiceNumber} : BOUTIQUE_EMAIL absent, vendeur non prévenu.`);
  }
  return { texte, email, accuseEnvoye };
}
