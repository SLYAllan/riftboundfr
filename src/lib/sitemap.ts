import type { MetadataRoute } from "next";

/**
 * Les pages qui n'ont pas de version anglaise : la boutique et ses pages légales sont en
 * français seulement. Servies sous /en, elles déclaraient `lang="en"`, se disaient leur propre
 * version canonique et doublaient chaque produit dans le plan du site (audit du 20 décembre
 * 2026). Le plan du site, les balises hreflang du layout et l'en-tête noindex du proxy lisent
 * cette règle, et elle seule.
 */
const SANS_ANGLAIS = /^\/(boutique|cgv|livraison|mentions-legales|service-client)(\/|$)/;

export function sansVersionAnglaise(cheminNu: string): boolean {
  return SANS_ANGLAIS.test(cheminNu);
}

export function avecAnglais(pages: MetadataRoute.Sitemap, baseUrl: string): MetadataRoute.Sitemap {
  return pages.flatMap((page) => {
    const chemin = page.url.slice(baseUrl.length);
    if (sansVersionAnglaise(chemin)) return [page];
    const urlAnglaise = `${baseUrl}/en${chemin}`;
    const alternates = { languages: { fr: page.url, en: urlAnglaise } };
    return [{ ...page, alternates }, { ...page, url: urlAnglaise, alternates }];
  });
}
