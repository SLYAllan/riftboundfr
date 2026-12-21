// Relatif : Vitest tourne sans configuration, donc sans l'alias « @/ ».
import { NOM_ETAT, NOM_LANGUE, NOM_VARIANTE, finitionDe, finitionsProduit, portArticleSeul, type Produit, type Exemplaire, type TarifLivraison, type TypeArticle } from "./boutique";

/**
 * Le flux produits de Google Merchant Center (fiches produits gratuites), au format RSS 2.0
 * avec l'espace de noms `g:`. Tiré de la vitrine : seul ce qui s'achète sur le site y entre.
 * Règles relevées le 20 décembre 2026 (docs/croissance/recherche/merchant-center-et-schema.md) :
 * - l'état passe par `etatGoogle`, la même règle que le schéma Product de la fiche ;
 * - une carte à l'unité n'a pas de GTIN : `identifier_exists` à `no` ;
 * - le scellé porte l'EAN lu sur la boîte quand l'article en a un.
 * Un exemplaire = un produit du flux, l'état et la finition dans le titre ; pas de groupe de
 * variantes, Google ne dit pas qu'un état de carte peut en être une.
 */

export interface ExemplaireFlux extends Exemplaire {
  releaseDate: Date | null;
  description: string | null;
  weightGrams: number | null;
  ean: string | null;
}

export interface ProduitFlux extends Produit<ExemplaireFlux> {
  slug: string;
  image: string | null;
  deckSlug: string | null;
  accessoire: boolean;
}

export interface ReglagesFlux {
  site: string;
  tarifs: TarifLivraison[];
  seuilGratuit: number | null;
  poidsCarte: number | null;
}

export interface ArticleFlux {
  id: string;
  titre: string;
  description: string;
  lien: string;
  image: string;
  disponibilite: "in_stock" | "preorder";
  dateDispo: string | null;
  prix: number;
  etat: "new" | "used";
  gtin: string | null;
  marque: string | null;
  categorie: 6997 | 1247 | 6853;
  typeProduit: string;
  port: number | null;
  /** Grammes, protection comprise : Merchant Center refusait tout article sans poids (21 décembre 2026). */
  poids: number | null;
}

/** Un EAN plausible (8, 12, 13 ou 14 chiffres, clé de contrôle juste). Faux, il ferait refuser l'article. */
export function gtinValide(v: string | null): string | null {
  const n = v?.replace(/\s/g, "") ?? "";
  if (![8, 12, 13, 14].includes(n.length) || !/^\d+$/.test(n)) return null;
  const chiffres = [...n].map(Number);
  const cle = chiffres.pop()!;
  const somme = chiffres.reverse().reduce((s, c, i) => s + c * (i % 2 === 0 ? 3 : 1), 0);
  return (10 - (somme % 10)) % 10 === cle ? n : null;
}

/**
 * L'état déclaré à Google, dans le flux comme dans le schéma Product de la fiche : Merchant
 * Center refuse un article dont les deux disent autre chose. Une carte Mint ou Near Mint est
 * « neuve », comme la fiche le disait déjà ; à la lettre, Google veut « used » dès que
 * l'emballage d'origine est ouvert (recherche du 20 décembre 2026) : à trancher par Allan,
 * ici seulement. Un deck monté est fait de cartes sorties de boosters : « used ».
 */
export function etatGoogle(p: { type: TypeArticle; deckSlug: string | null }, etat: string | null): "new" | "used" {
  if (p.deckSlug) return "used";
  if (p.type === "SEALED") return "new";
  return etat === "MT" || etat === "NM" ? "new" : "used";
}

const absolue = (url: string, site: string) => (url.startsWith("/") ? `${site}${url}` : url);
const RAYON: Record<string, string> = { SINGLE: "Cartes à l'unité", SEALED: "Scellé" };

function titreExemplaire(p: ProduitFlux, e: ExemplaireFlux): string {
  if (p.type !== "SINGLE") return p.titre.slice(0, 150);
  const details = [e.variant !== "NORMAL" ? NOM_VARIANTE[e.variant] : null, e.condition ? NOM_ETAT[e.condition] : null, NOM_LANGUE[e.language]].filter(Boolean);
  return `${p.titre} (${details.join(", ")})`.slice(0, 150);
}

// Faits tirés de la base seulement : un texte de fiche ne s'invente pas.
function descriptionExemplaire(p: ProduitFlux, e: ExemplaireFlux, type: TypeArticle): string {
  if (e.description) return e.description.slice(0, 5000);
  const date = e.releaseDate ? `, sortie prévue le ${e.releaseDate.toLocaleDateString("fr-FR", { timeZone: "Europe/Paris" })}` : "";
  if (type === "SINGLE") {
    return `Carte ${p.titre} du jeu de cartes Riftbound, à l'unité${p.setCode ? `, extension ${p.setCode}` : ""}. État ${e.condition ? NOM_ETAT[e.condition] : "non précisé"} selon l'échelle Cardmarket, ${NOM_LANGUE[e.language].toLowerCase()}, finition ${NOM_VARIANTE[e.variant].toLowerCase()}.`;
  }
  if (p.deckSlug) return `${p.titre} : deck du jeu de cartes Riftbound, monté carte par carte d'après une liste jouée en tournoi.`;
  return `${p.titre}, jeu de cartes Riftbound${e.isPreorder ? `, en précommande${date}` : ""}.`;
}

export function articlesDuFlux(produits: ProduitFlux[], r: ReglagesFlux): ArticleFlux[] {
  const sortie: ArticleFlux[] = [];
  for (const p of produits) {
    if (!p.image) continue;
    const plusieursFinitions = finitionsProduit(p).length > 1;
    for (const e of p.exemplaires) {
      if (e.action.genre !== "panier" || e.price == null || e.dispo <= 0) continue;
      const finition = finitionDe(e);
      const lien = `${r.site}/boutique/${p.slug}${plusieursFinitions && finition ? `?finition=${finition}` : ""}`;
      const gtin = p.type === "SEALED" ? gtinValide(e.ean) : null;
      sortie.push({
        id: e.id,
        titre: titreExemplaire(p, e),
        description: descriptionExemplaire(p, e, p.type),
        lien,
        image: absolue(p.image, r.site),
        disponibilite: e.isPreorder ? "preorder" : "in_stock",
        dateDispo: e.isPreorder && e.releaseDate ? e.releaseDate.toISOString() : null,
        prix: e.price,
        etat: etatGoogle(p, e.condition),
        gtin,
        // La marque d'un accessoire (sleeves, deckbox) n'est pas en base : on ne la devine pas.
        marque: p.accessoire ? null : "Riftbound",
        categorie: p.accessoire ? 6853 : p.type === "SINGLE" ? 6997 : 1247,
        typeProduit: [p.accessoire ? "Accessoires" : e.isPreorder ? "Précommandes" : p.deckSlug ? "Decks montés" : RAYON[p.type], p.setCode].filter(Boolean).join(" > "),
        port: portArticleSeul(r.tarifs, { type: p.type, weightGrams: e.weightGrams, title: p.titre }, e.price, r.seuilGratuit, r.poidsCarte),
        // Le poids de l'article, sinon celui d'une carte protégée (réglage de la boutique) ; un
        // scellé sans poids saisi n'en a pas : on ne le devine pas.
        poids: e.weightGrams ?? (p.type === "SINGLE" ? r.poidsCarte : null),
      });
    }
  }
  return sortie;
}

const xml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
const euros = (c: number) => `${(c / 100).toFixed(2)} EUR`;

export function fluxXml(articles: ArticleFlux[], site: string): string {
  const items = articles.map((a) => [
    "<item>",
    `<g:id>${xml(a.id)}</g:id>`,
    `<title>${xml(a.titre)}</title>`,
    `<description>${xml(a.description)}</description>`,
    `<link>${xml(a.lien)}</link>`,
    `<g:image_link>${xml(a.image)}</g:image_link>`,
    `<g:availability>${a.disponibilite}</g:availability>`,
    a.dateDispo ? `<g:availability_date>${a.dateDispo}</g:availability_date>` : "",
    `<g:price>${euros(a.prix)}</g:price>`,
    `<g:condition>${a.etat}</g:condition>`,
    a.marque ? `<g:brand>${xml(a.marque)}</g:brand>` : "",
    a.gtin ? `<g:gtin>${a.gtin}</g:gtin>` : "<g:identifier_exists>no</g:identifier_exists>",
    `<g:google_product_category>${a.categorie}</g:google_product_category>`,
    `<g:product_type>${xml(a.typeProduit)}</g:product_type>`,
    a.port != null ? `<g:shipping><g:country>FR</g:country><g:price>${euros(a.port)}</g:price></g:shipping>` : "",
    a.poids != null ? `<g:shipping_weight>${a.poids} g</g:shipping_weight>` : "",
    "</item>",
  ].filter(Boolean).join(""));
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
    "<channel>",
    "<title>UwUTCG, boutique de Riftbound France</title>",
    `<link>${xml(site)}/boutique</link>`,
    "<description>Cartes à l'unité, scellé et accessoires du jeu de cartes Riftbound.</description>",
    ...items,
    "</channel>",
    "</rss>",
    "",
  ].join("\n");
}
