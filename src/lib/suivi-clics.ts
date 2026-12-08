// Nomme l'événement GA4 d'un clic, pour l'écouteur unique de `analytics.tsx`.
//
// Vit à part de `cardnexus.ts`, qui lit le disque et ne peut pas partir dans le
// navigateur. Les liens d'achat sont fabriqués là-bas, sous trois formes : le
// panier passe par notre route, le produit et la boutique vont droit chez
// l'affilié. Sans ces événements, on ne savait pas quelle page amenait des
// ventes ni des comptes : Search Console dit qui arrive, pas qui agit.

export type TypeAchat = "panier" | "manquantes" | "produit" | "boutique";

// Le préfixe de langue (/en, /zh) peut précéder une route.
const LANGUE = "(\\/(en|zh))?";

export function typeClicAchat(href: string, origine: string): TypeAchat | null {
  let url: URL;
  try {
    url = new URL(href, origine);
  } catch {
    return null;
  }
  if (url.origin === new URL(origine).origin) {
    if (!new RegExp(`^${LANGUE}/api/cardnexus/panier$`).test(url.pathname)) return null;
    // Le panier des seules cartes qui manquent à la collection : compté à part.
    return url.searchParams.has("manquantes") ? "manquantes" : "panier";
  }
  if (url.hostname !== "af.cardnexus.link") return null;
  // af.cardnexus.link/<partenaire>/cn/<id>/<nom> = produit,
  // /<partenaire>/products/cn/<lignes> = panier, le reste = boutique.
  const segment = url.pathname.split("/")[2];
  return segment === "cn" ? "produit" : segment === "products" ? "panier" : "boutique";
}

export interface Evenement {
  nom: string;
  params: Record<string, string>;
}

/**
 * `suivi` = valeur de l'attribut `data-suivi` de l'élément cliqué (ou de son
 * parent), posé à la main sur une action à mesurer. Les liens d'achat et de
 * connexion se reconnaissent seuls : les oublier sur une page ne coûte rien.
 */
export function evenementClic(href: string | null, suivi: string | null, origine: string): Evenement | null {
  if (href) {
    const achat = typeClicAchat(href, origine);
    // Le panier des seules cartes manquantes est un lien direct, pareil à celui du
    // deck entier : seul son `data-suivi="manquantes"` les distingue.
    if (achat === "panier" && suivi === "manquantes") return { nom: "clic_cardnexus", params: { type_achat: "manquantes" } };
    if (achat) return { nom: "clic_cardnexus", params: { type_achat: achat } };
    try {
      const url = new URL(href, origine);
      if (url.origin === new URL(origine).origin && new RegExp(`^${LANGUE}/api/auth/discord$`).test(url.pathname)) {
        return { nom: "connexion_discord", params: {} };
      }
    } catch {
      // href illisible : on retombe sur data-suivi.
    }
  }
  return suivi ? { nom: suivi, params: {} } : null;
}

/**
 * Les pages de la boutique qui portent dans leur adresse une clé de commande, un
 * `session_id` Stripe ou le mail de l'acheteur. Google Analytics recevait l'adresse
 * entière : qui lisait les rapports pouvait ouvrir la commande, sa facture, et annuler
 * une précommande (audit du 7 décembre 2026). Le site n'y envoie donc rien.
 */
export const CHEMINS_PRIVES = /^\/(?:en\/|zh\/)?boutique\/(?:commande|annuler|retractation|merci)(?:\/|$)/;

export function pagePrivee(chemin: string): boolean {
  return CHEMINS_PRIVES.test(chemin);
}

/**
 * Le choix du bandeau des cookies, gardé par le navigateur. La clé change quand le bandeau
 * demande l'accord pour un nouvel usage : le 8 décembre 2026, le panier de la boutique s'est
 * ajouté à la mesure d'audience, et un accord donné avant ne le couvrait pas. Changer la clé
 * repose la question à tout le monde.
 */
export const CLE_CONSENTEMENT = "cookie-consent-2";

export function consentement(): boolean | null {
  if (typeof window === "undefined") return null;
  const v = localStorage.getItem(CLE_CONSENTEMENT);
  return v === "accepted" ? true : v === "refused" ? false : null;
}
