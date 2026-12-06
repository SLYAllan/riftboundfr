/**
 * TOUT ce que l'extension sait de la page Cardmarket est ici, et nulle part ailleurs :
 * Cardmarket change son HTML sans prévenir, et un sélecteur recopié dans un autre
 * fichier finirait par lire de travers sans rien dire.
 *
 * ⚠ AUCUN de ces sélecteurs n'a été vérifié sur une vraie page : ils ont été écrits
 * sans accès à un compte vendeur. Chaque entrée porte un TODO. Pour les vérifier :
 * ouvre la page, clic droit > Inspecter sur l'élément visé, et remplace la valeur.
 * La popup affiche « 0 ligne lue » tant qu'un sélecteur de ligne ne trouve rien :
 * c'est le signe qu'il faut corriger ce fichier, pas un stock vide.
 */

export const PAGES = {
  // TODO vérifier : adresse de « Mon stock » filtrée sur les cartes Riftbound.
  stock: /\/Riftbound\/Stock\/Offers\/Singles/i,
  // Donnée par Allan (Stock/ListingMethods/BulkListing), à confirmer quand même.
  miseEnVenteEnMasse: /\/Riftbound\/Stock\/ListingMethods\/BulkListing/i,
  // TODO vérifier : la page « Ventes », onglet « Payées ».
  ventes: /\/Riftbound\/Orders\/Sales\/Paid/i,
  // TODO vérifier : la page d'une commande ouverte depuis la liste des ventes.
  commande: /\/Riftbound\/Orders\/\d+/i,
};

export const STOCK = {
  // TODO vérifier : une ligne d'article dans le tableau du stock.
  ligne: ".article-row",
  // TODO vérifier : l'id de l'article, souvent dans l'attribut id de la ligne (« articleRow123456 »).
  idArticle: (ligne: Element) => ligne.id.match(/\d+/)?.[0] ?? null,
  // TODO vérifier : le lien vers la fiche produit (son texte est le nom de la carte).
  lienProduit: ".col-seller a, .product-name a",
  // TODO vérifier : où se lit l'idProduct. Pistes : un attribut data-* de la ligne, un
  // champ caché idProduct, ou le chemin d'une image produit (…/<idProduct>/…).
  idProduct: (ligne: Element): number | null => {
    const attribut = ligne.getAttribute("data-id-product") ?? ligne.querySelector("input[name*='idProduct']")?.getAttribute("value");
    return attribut && /^\d+$/.test(attribut) ? Number(attribut) : null;
  },
  // TODO vérifier : l'icône d'extension (code dans title ou data-original-title).
  extension: ".expansion-symbol",
  // TODO vérifier : le numéro de collection, s'il est affiché dans la ligne.
  numero: ".col-number, .collector-number",
  // TODO vérifier : l'icône de langue. Tout élément de la ligne qui porte une infobulle :
  // content.ts garde la première qui nomme une langue.
  langue: "[title], [data-bs-original-title], [data-original-title], [aria-label]",
  // TODO vérifier : la pastille d'état (MT, NM, EX, GD, LP, PL, PO).
  etat: ".article-condition, .badge",
  // TODO vérifier : les icônes foil et signée.
  foil: "[title*='Foil' i], [data-bs-original-title*='Foil' i], [data-original-title*='Foil' i], [aria-label*='Foil' i]",
  signe: "[title*='Sign' i], [data-bs-original-title*='Sign' i], [data-original-title*='Sign' i], [aria-label*='Sign' i]",
  // TODO vérifier : le prix de l'article (« 1,50 € »).
  prix: ".price-container .color-primary, .price",
  // TODO vérifier : la quantité en stock.
  quantite: ".amount-container .item-count, .amount",
};

export const MISE_EN_VENTE = {
  // TODO vérifier : une ligne de produit dans le tableau de mise en vente en masse.
  ligne: "tr[data-id-product], .bulk-listing-row",
  // TODO vérifier : où se lit l'idProduct de la ligne.
  idProduct: (ligne: Element): number | null => {
    const v = ligne.getAttribute("data-id-product");
    return v && /^\d+$/.test(v) ? Number(v) : null;
  },
  // TODO vérifier : le nom du produit dans la ligne.
  nom: "a, .product-name",
  // TODO vérifier : les champs à remplir. Rien n'est jamais cliqué ni validé :
  // l'extension remplit, Allan relit et valide lui-même.
  quantite: "input[name*='amount' i], input[name*='quantity' i]",
  prix: "input[name*='price' i]",
  langue: "select[name*='language' i]",
  etat: "select[name*='condition' i]",
  foil: "input[type='checkbox'][name*='foil' i]",
  signe: "input[type='checkbox'][name*='signed' i]",
  // TODO vérifier : l'extension choisie dans le filtre de la page, pour demander au site
  // seulement les articles de cette extension.
  extensionChoisie: "select[name*='idExpansion' i] option:checked",
};

export const VENTES = {
  // TODO vérifier : un bloc de commande dans la page des ventes payées.
  commande: ".order-row, [id^='order']",
  // TODO vérifier : le numéro de commande (souvent dans le lien vers la commande).
  idCommande: (commande: Element) => commande.querySelector("a[href*='/Orders/']")?.getAttribute("href")?.match(/Orders\/(\d+)/)?.[1] ?? null,
  // TODO vérifier : une ligne d'article dans la commande (souvent visible seulement
  // sur la page de la commande : ouvre-la, puis « Synchroniser cette page »).
  article: ".article-row, tr[data-article-id]",
  idArticle: (article: Element) => article.getAttribute("data-article-id") ?? article.id.match(/\d+/)?.[0] ?? null,
  idProduct: (article: Element): number | null => {
    const v = article.getAttribute("data-id-product");
    return v && /^\d+$/.test(v) ? Number(v) : null;
  },
  quantite: ".amount, .item-count",
};

// Les libellés des langues tels que Cardmarket les affiche (titre de l'icône de
// drapeau), en français et en anglais selon la langue du compte.
// TODO vérifier : la liste exacte des langues proposées pour Riftbound.
export const LANGUES: Record<string, "FR" | "EN" | "CN"> = {
  francais: "FR", french: "FR",
  anglais: "EN", english: "EN",
  chinois: "CN", chinese: "CN", "s-chinese": "CN", "chinois simplifie": "CN", "simplified chinese": "CN",
};
