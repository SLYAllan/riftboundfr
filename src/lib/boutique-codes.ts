import crypto from "node:crypto";
import type Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { formatEuros, lirePaliers, recompenseFidelite, type CodeReduction } from "@/lib/boutique";
import { envoyerSansBloquer } from "@/lib/mail";
import { reglages, stripe } from "@/lib/boutique-serveur";

// Les codes vivent chez Stripe : plafond d'utilisations, date de fin, montant minimum et
// décompte y sont tenus. La boutique ne garde rien, sauf le code de fidélité d'une commande.

function versCode(p: Stripe.PromotionCode): CodeReduction | null {
  const coupon = p.promotion.coupon;
  if (!coupon || typeof coupon === "string" || !coupon.valid) return null;
  // Un montant fixe dans une autre devise ne se compare pas au panier en euros.
  if (coupon.amount_off != null && coupon.currency !== "eur") return null;
  const minimum = p.restrictions.minimum_amount_currency && p.restrictions.minimum_amount_currency !== "eur" ? null : p.restrictions.minimum_amount;
  return { id: p.id, code: p.code, pourcentage: coupon.percent_off, montant: coupon.amount_off, minimum };
}

/** Le code actif qui porte ce nom, ou null : inconnu, coupé, expiré ou épuisé. */
export async function chercherCode(code: string): Promise<CodeReduction | null> {
  const r = await stripe().promotionCodes.list({ code, active: true, limit: 1, expand: ["data.promotion.coupon"] });
  const p = r.data[0];
  if (!p) return null;
  if (p.expires_at && p.expires_at * 1000 < Date.now()) return null;
  if (p.max_redemptions != null && p.times_redeemed >= p.max_redemptions) return null;
  return versCode(p);
}

export interface CodeAdmin extends CodeReduction {
  actif: boolean;
  utilisations: number;
  plafond: number | null;
  expire: string | null;
}

export async function listerCodes(): Promise<CodeAdmin[]> {
  const r = await stripe().promotionCodes.list({ limit: 100, expand: ["data.promotion.coupon"] });
  return r.data.flatMap((p) => {
    const c = versCode(p) ?? { id: p.id, code: p.code, pourcentage: null, montant: null, minimum: null };
    return [{
      ...c, actif: p.active, utilisations: p.times_redeemed, plafond: p.max_redemptions,
      expire: p.expires_at ? new Date(p.expires_at * 1000).toISOString() : null,
    }];
  });
}

export async function creerCode(d: {
  code: string; pourcentage: number | null; montant: number | null; minimum: number | null; plafond: number | null; expire: Date | null;
}): Promise<void> {
  const coupon = await stripe().coupons.create(
    d.pourcentage != null
      ? { percent_off: d.pourcentage, duration: "once", name: d.code }
      : { amount_off: d.montant!, currency: "eur", duration: "once", name: d.code },
  );
  await stripe().promotionCodes.create({
    promotion: { type: "coupon", coupon: coupon.id },
    code: d.code,
    ...(d.plafond ? { max_redemptions: d.plafond } : {}),
    ...(d.expire ? { expires_at: Math.floor(d.expire.getTime() / 1000) } : {}),
    ...(d.minimum ? { restrictions: { minimum_amount: d.minimum, minimum_amount_currency: "eur" } } : {}),
  });
}

export async function couperCode(id: string): Promise<void> {
  await stripe().promotionCodes.update(id, { active: false });
}

/**
 * À l'expédition : un code personnel du palier atteint par la commande (articles, code
 * déduit), valable une fois, pour une commande suivante. Un seul par commande : la commande est réservée avant de
 * créer quoi que ce soit chez Stripe, et rendue si Stripe échoue.
 */
export async function envoyerCodeFidelite(orderId: string): Promise<void> {
  const r = await reglages();
  const c = await prisma.order.findUnique({ where: { id: orderId } });
  const paliers = lirePaliers(r.loyaltyTiers);
  if (!c?.email || !paliers?.length) return;
  const montant = recompenseFidelite(c.subtotal - c.discountAmount, paliers).offert;
  if (montant < 1) return;
  const code = `MERCI-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
  const reserve = await prisma.order.updateMany({ where: { id: orderId, loyaltyCode: null }, data: { loyaltyCode: code } });
  if (reserve.count === 0) return;
  const expire = new Date(Date.now() + r.loyaltyDays * 86_400_000);
  try {
    await creerCode({ code, pourcentage: null, montant, minimum: r.loyaltyMinOrder, plafond: 1, expire });
  } catch (cause) {
    await prisma.order.update({ where: { id: orderId }, data: { loyaltyCode: null } });
    console.error(`[boutique] code de fidélité de ${orderId} non créé :`, cause instanceof Error ? cause.message : cause);
    return;
  }
  await envoyerSansBloquer({
    a: c.email,
    sujet: `Un code de ${formatEuros(montant)} pour ta prochaine commande`,
    texte: [
      `Bonjour ${c.name},`,
      "",
      `Merci pour ta commande ${c.invoiceNumber}. Voici ${formatEuros(montant)} pour la prochaine, avec le code :`,
      "",
      code,
      "",
      `À saisir dans le panier, une fois, jusqu'au ${expire.toLocaleDateString("fr-FR")}${r.loyaltyMinOrder ? `, dès ${formatEuros(r.loyaltyMinOrder)} d'articles` : ""}.`,
      "",
      "UwUTCG",
    ].join("\n"),
  });
}
