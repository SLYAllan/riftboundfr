/**
 * Les événements e-commerce recommandés par Google Analytics 4 (view_item_list, view_item,
 * add_to_cart, remove_from_cart, begin_checkout, purchase), construits en un seul endroit.
 * Le navigateur les envoie par gtag, qui n'existe qu'après « Accepter » dans le bandeau ;
 * l'achat part du serveur (ga-serveur.ts), parce que la page de remerciement coupe Google
 * Analytics : son adresse porte la clé de la commande (audit du 7 décembre 2026).
 * Aucune donnée personnelle : ni mail, ni nom, ni adresse, seulement les articles.
 */

/** L'identifiant de mesure GA4 : public, il est dans le code de chaque page. */
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-J8D0P8V55Q";

export interface ItemGa {
  item_id: string;
  item_name: string;
  item_category?: string;
  item_variant?: string;
  price?: number;
  quantity: number;
}

const enEuros = (centimes: number) => Math.round(centimes) / 100;

export function itemGa(a: { id: string; titre: string; prix: number | null; categorie?: string | null; variante?: string | null }, quantite = 1): ItemGa {
  return {
    item_id: a.id,
    item_name: a.titre.slice(0, 100),
    ...(a.categorie ? { item_category: a.categorie } : {}),
    ...(a.variante ? { item_variant: a.variante } : {}),
    ...(a.prix != null ? { price: enEuros(a.prix) } : {}),
    quantity: quantite,
  };
}

/** Les paramètres d'un événement qui porte des articles : valeur totale et devise, comme le demande GA4. */
export function paramsArticles(items: ItemGa[], extra: Record<string, string | number> = {}): Record<string, unknown> {
  const value = Math.round(items.reduce((s, i) => s + (i.price ?? 0) * i.quantity, 0) * 100) / 100;
  // GA4 refuse au-delà de 200 articles par événement.
  return { currency: "EUR", value, items: items.slice(0, 200), ...extra };
}

/** Les identifiants GA du navigateur, transmis au paiement pour rattacher l'achat à la visite. */
export interface IdsGa {
  clientId: string;
  sessionId: string | null;
}

export function lireIdsGa(d: unknown): IdsGa | null {
  if (!d || typeof d !== "object") return null;
  const o = d as Record<string, unknown>;
  if (typeof o.clientId !== "string" || !/^\d{1,12}\.\d{1,12}$/.test(o.clientId)) return null;
  const sessionId = typeof o.sessionId === "string" && /^\d{1,14}$/.test(o.sessionId) ? o.sessionId : null;
  return { clientId: o.clientId, sessionId };
}

/** Le corps envoyé au Measurement Protocol pour une commande payée. */
export function corpsAchatGa(
  c: { transactionId: string; total: number; port: number; code: string | null; items: ItemGa[] },
  ids: IdsGa,
): Record<string, unknown> {
  return {
    client_id: ids.clientId,
    // L'accord du bandeau couvre la mesure d'audience, pas la publicité : Google ne doit
    // pas se servir de l'achat pour cibler (recherche CNIL du 20 décembre 2026).
    consent: { ad_user_data: "DENIED", ad_personalization: "DENIED" },
    events: [{
      name: "purchase",
      params: {
        ...paramsArticles(c.items),
        // La valeur d'un achat est ce que le client a payé, port compris, réduction déduite.
        value: enEuros(c.total),
        transaction_id: c.transactionId,
        shipping: enEuros(c.port),
        ...(c.code ? { coupon: c.code } : {}),
        // Sans session_id, GA4 range l'achat hors de la visite et perd sa source.
        ...(ids.sessionId ? { session_id: ids.sessionId } : {}),
        engagement_time_msec: 1,
      },
    }],
  };
}
