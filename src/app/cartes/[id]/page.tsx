export const revalidate = 3600;
import { boutiqueVisiblePourMoi } from "@/lib/boutique-acces";

import { notFound } from "next/navigation";
import { prisma, safeQuery } from "@/lib/prisma";
import { slugProduit } from "@/lib/boutique";
import { CardImage } from "@/components/card-image";
import { CarteInclinable } from "@/components/carte-inclinable";
import { CardTextRenderer } from "@/components/card-text-renderer";
import { DOMAIN_LABELS_FR, DOMAIN_ICONS, RARITY_LABELS_FR, TYPE_LABELS_FR } from "@/lib/domains";
import { getLegendIconUrl } from "@/lib/banners";
import { BoutonLien } from "@/components/bouton";
import { couperAuMot, texteSansCodes } from "@/lib/apercu";
import { isBanned } from "@/lib/banned-cards";
import { getErrata } from "@/lib/errata";
import { ErrataDiff } from "@/components/errata-diff";
import { displayLegendName, formatDate } from "@/lib/utils";
import { afficherPlacement } from "@/lib/deck-listing-params";
import Link from "@/components/lien";
import { Breadcrumbs } from "@/components/breadcrumbs";
import type { Metadata } from "next";
import { tr, metaTraduite, langueCourante } from "@/lib/i18n-server";
import { CardCollectionQuantity } from "@/components/collection/card-collection-quantity";
import { chargerPrix, lienProduit } from "@/lib/cardnexus";
import { libelleSection, nomEvenement, placeSection, statsJeuCarte } from "@/lib/card-play";
import { jsonLdHtml, urlLangue, langueSchema } from "@/lib/json-ld";
import { cache } from "react";

// Les libellés de type vivent dans `domains.ts` : l'image d'aperçu les lit aussi.
const TYPE_FR = TYPE_LABELS_FR;

interface PageProps {
  params: Promise<{ id: string }>;
}

// Une seule requête pour la page ET ses métadonnées : Next appelle
// generateMetadata puis le composant, et la même ligne partait deux fois en
// base à chaque visite. `cache` de React les réunit le temps d'une requête.
const chargerCarte = cache((id: string) => prisma.card.findUnique({ where: { riftboundId: id } }));

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const card = await chargerCarte(id);
  if (!card) return { title: "Carte introuvable" };
  // Title/description orientés recherche FR : les internautes cherchent "<nom> riftbound"
  // et "riftbound fr / french cards" (cf. Search Console). On met le nom + "Carte Riftbound
  // FR" en tête, puis le type et les domaines en français pour la pertinence et le CTR.
  const typeFR = card.supertype === "Champion Unit" ? "Unité Champion" : (TYPE_FR[card.type] ?? card.type);
  const domFR = (card.domains ?? []).map((d) => DOMAIN_LABELS_FR[d] ?? d);
  const domainPart = domFR.length ? ` ${domFR.join("/")}` : "";
  const title = `${card.name} - Carte Riftbound FR : ${typeFR}${domainPart}`;
  const base = `${card.name}, ${typeFR}${domainPart} du set ${card.setName} sur Riftbound France.`;
  const rule = card.textPlain ? ` ${card.textPlain.replace(/\s+/g, " ").trim()}` : "";
  const full = `${base}${rule}`;
  const description = full.length > 155 ? `${full.slice(0, 152).trimEnd()}…` : full;
  // Anti index-bloat : les variantes (alt-art / overnumbered / signature) ne sont pas
  // indexées (l'impression principale l'est) - elles partagent le même contenu jouable.
  const isVariant = card.alternateArt || card.overnumbered || card.signature;
  return metaTraduite({
    title: { absolute: title },
    description,
    robots: isVariant ? { index: false, follow: true } : undefined,
    alternates: { canonical: `/cartes/${card.riftboundId}` },
    // L'image vient de `opengraph-image.tsx` : la carte entière dans une image large,
    // là où X rognait la carte seule. La description d'aperçu est la même sans les
    // codes d'icône, que Discord affichait tels quels (« :rb_energy_1: »).
    openGraph: {
      type: "article",
      siteName: "Riftbound France",
      locale: "fr_FR",
      title,
      description: couperAuMot(texteSansCodes(full), 200),
    },
  });
}

export default async function CardDetailPage({ params }: PageProps) {
  const t = await tr();
  const langue = await langueCourante();
  const { id } = await params;
  const card = await chargerCarte(id);
  if (!card) notFound();

  const errata = getErrata(card.name);

  // Les chiffres de jeu passent par `statsJeuCarte`, jamais par une requête à la
  // main : ils comptent TOUTES les impressions du même nom. La page comptait sur
  // le seul `card.id`, donc une carte réimprimée avait autant de compteurs que de
  // numéros et aucun ne disait la vérité.
  const jeu = await statsJeuCarte(card.name);

  // Le prix vient de `data/prices/card-prices.json`, relevé par `npm run sync-prices`,
  // et le lien d'achat de `src/lib/cardnexus.ts`, seul endroit qui porte
  // l'identifiant d'affiliation. 1 441 cartes sur 1 494 en ont un (2 novembre 2026).
  const prixCarte = chargerPrix()?.cards[card.riftboundId] ?? null;
  const releveLe = chargerPrix()?.fetchedAt ?? null;
  // La boutique se signale sans son prix : les prix de la boutique ne vivent que dans
  // la boutique. La fiche boutique redirige vers son adresse exacte si le titre diffère.
  const enBoutique = !(await boutiqueVisiblePourMoi()) ? null : await safeQuery(
    () => prisma.shopListing.findFirst({ where: { cardId: card.id, status: "AVAILABLE", quantity: { gt: 0 }, isPreorder: false }, select: { id: true } }),
    null,
    "carte en boutique",
  );

  // JSON-LD d'entité (M14) : rend la fiche carte citable (Google rich results / GEO).
  const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://riftboundfrance.fr";
  const cardJsonLd = {
    "@context": "https://schema.org",
    // `Product` seulement quand on peut citer un prix affiché. Sinon `Thing` :
    // un Product sans `offers` est refusé par Google (« Either offers, review,
    // or aggregateRating should be specified »), et inventer une offre pour une
    // carte dont on n'affiche pas le prix serait un balisage qui ne correspond
    // pas au contenu visible, ce qui est pire qu'un avertissement.
    "@type": prixCarte ? "Product" : "Thing",
    name: card.name,
    ...(card.imageUrl ? { image: card.imageUrl } : {}),
    description: card.textPlain?.replace(/\s+/g, " ").trim() || `${card.name}, carte ${card.type} du set ${card.setName} de Riftbound.`,
    category: card.supertype ?? card.type,
    brand: { "@type": "Brand", name: "Riftbound" },
    url: urlLangue(SITE, `/cartes/${card.riftboundId}`, langue),
    inLanguage: langueSchema(langue),
    additionalProperty: [
      { "@type": "PropertyValue", name: "Set", value: card.setName },
      { "@type": "PropertyValue", name: "Rareté", value: card.rarity },
      ...(card.domains?.length ? [{ "@type": "PropertyValue", name: "Domaines", value: card.domains.join(", ") }] : []),
    ],
    ...(prixCarte
      ? {
          // `AggregateOffer` et pas `Offer` : avec un `Offer`, Google prenait la
          // page pour une boutique (« fiche marchand ») et réclamait livraison,
          // retours et stock. Le site ne vend rien, ces champs sont ceux des
          // vendeurs CardNexus et on ne les connaît pas : les inventer serait
          // faux. `AggregateOffer` = prix constaté chez plusieurs vendeurs, que
          // Google ne lit que pour l'extrait produit, où ces champs ne sont pas
          // demandés.
          offers: {
            "@type": "AggregateOffer",
            lowPrice: prixCarte.eur.toFixed(2),
            priceCurrency: "EUR",
            url: lienProduit(prixCarte.productId, prixCarte.nom),
          },
        }
      : {}),
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-8 pt-8 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(cardJsonLd) }} />
      <Breadcrumbs
        items={[
          { name: "Cartes", href: "/cartes" },
          { name: card.name, href: `/cartes/${card.riftboundId}` },
        ]}
      />
      {/* Sur téléphone, le nom et la rareté passent AU-DESSUS de l'image : elle prenait
          tout le premier écran et le titre arrivait à 719 px. La colonne de droite est
          « dépliée » (`contents`) pour que `order` range ses enfants avec l'image. */}
      <div className="mt-6 grid gap-8 max-lg:gap-0 lg:grid-cols-[400px_1fr]">
        {/* Collée sous la barre sur ordinateur : la colonne de droite est plus haute que
            l'image, qui laissait un grand vide en défilant. Choix d'Allan du 12 novembre
            2026 (E11, réglage 1). */}
        <div className="max-lg:-order-1 max-lg:my-5"><div className="lg:sticky lg:top-22"><CarteInclinable><CardImage src={card.imageUrl} alt={card.name} size="xl" priority hoverZoom={false} /></CarteInclinable></div></div>
        {/* Sur téléphone, le nom et sa ligne passent AU-DESSUS de l'image : elle prenait
            tout le premier écran. La colonne est « dépliée » (`contents`) pour que
            `order` range ses enfants avec l'image. */}
        <div className="max-lg:contents">
          <h1 className="text-[clamp(40px,5.5vw,72px)] font-black leading-[0.95] tracking-[-0.02em] max-lg:-order-3">{card.name}</h1>
          {/* Ligne de la maquette Nuit : type, rareté, domaines, set et numéro, puis les chiffres de jeu. */}
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[15px] text-ink-secondary max-lg:-order-2">
            <span className="font-semibold text-ink">
              {langue === "fr" ? (TYPE_FR[card.type] ?? card.type) : card.type}
              {card.supertype && card.supertype !== card.type ? ` ${card.supertype}` : ""}, {(langue === "fr" ? (RARITY_LABELS_FR[card.rarity] ?? card.rarity) : card.rarity).toLowerCase()}
            </span>
            {card.domains.map((domain) => (
              DOMAIN_ICONS[domain]
                // eslint-disable-next-line @next/next/no-img-element
                ? <img key={domain} src={DOMAIN_ICONS[domain]} alt={DOMAIN_LABELS_FR[domain] ?? domain} title={DOMAIN_LABELS_FR[domain] ?? domain} className="size-5" />
                : <span key={domain}>{DOMAIN_LABELS_FR[domain] ?? domain}</span>
            ))}
            <span>{card.setName}, {card.riftboundId}</span>
            {isBanned(card.name) && <span className="bg-corail px-2 py-0.5 text-xs font-bold text-canvas">Banni</span>}
            {errata && <span className="bg-surface-raised px-2 py-0.5 text-xs font-bold text-ink">Errata</span>}
          </div>
          {(card.energy !== null || card.might !== null || card.power !== null) && (
            <p className="mt-1.5 flex flex-wrap gap-x-4 text-sm text-ink-secondary max-lg:-order-2">
              {card.energy !== null && <span>{t("Énergie")} <strong className="tabular-nums text-ink">{card.energy}</strong></span>}
              {card.might !== null && <span>Puissance <strong className="tabular-nums text-ink">{card.might}</strong></span>}
              {card.power !== null && <span>Power <strong className="tabular-nums text-ink">{card.power}</strong></span>}
            </p>
          )}
          <div className="mt-6 space-y-4">
            {card.textPlain && (
              <div className="border-l-[3px] border-arcane bg-surface p-5">
                <p className="text-[15px] leading-relaxed text-ink"><CardTextRenderer text={card.textPlain} /></p>
                {card.artist && <p className="mt-3 text-xs text-ink-muted">{t("Illustration")} : {card.artist}</p>}
              </div>
            )}
            {!card.textPlain && card.artist && <p className="text-sm text-ink-muted">{t("Illustration")} : {card.artist}</p>}
            {errata && (
              <div className="border border-hairline bg-surface p-4">
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-semibold text-ink-muted">{t(`Errata du ${errata.date}`)}</span>
                </div>
                <div className="mt-2"><ErrataDiff before={errata.before} after={errata.after} /></div>
                <p className="mt-2 text-sm text-ink-secondary">{errata.change}</p>
                <Link href="/guides/ban-list" className="mt-2 inline-block text-xs text-arcane hover:underline">{t("Voir tous les erratas")}</Link>
              </div>
            )}
            {card.flavorText && (
              <p className="border-l-2 border-hairline-strong pl-4 text-sm italic text-ink-muted">{card.flavorText}</p>
            )}
            {card.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {card.tags.map((tag) => (
                  <span key={tag} className="bg-surface-raised px-2.5 py-0.5 text-xs text-ink-secondary">{tag}</span>
                ))}
              </div>
            )}
          </div>
          {prixCarte && (
            <div className="mt-5 flex flex-wrap items-center gap-4 border border-hairline bg-surface p-5">
              <div>
                <div className="text-4xl font-black leading-none tabular-nums text-corail">
                  {prixCarte.eur.toFixed(2).replace(".", ",")}&nbsp;&euro;
                </div>
                <div className="mt-1.5 text-xs text-ink-muted">
                  {t("chez CardNexus")}
                  {releveLe ? ` · ${t("relevé le")} ${formatDate(new Date(releveLe))}` : ""}
                </div>
              </div>
              <BoutonLien href={lienProduit(prixCarte.productId, prixCarte.nom)} target="_blank" rel="sponsored noopener" variante="achat" className="ml-auto">
                <span aria-hidden="true" className="logo-cardnexus size-5" />{t("Acheter cette carte")}
              </BoutonLien>
              <p className="w-full text-xs text-ink-muted">
                {t("Un achat passé par ce lien nous verse une commission, sans changer ton prix.")}
              </p>
            </div>
          )}
          {enBoutique && (
            <Link
              href={`/boutique/${slugProduit(card.name, card.id)}`}
              className="mt-3 flex items-center justify-between gap-3 border border-hairline bg-surface p-3 text-sm hover:border-hairline-strong"
            >
              <span className="text-ink">{t("Disponible en boutique")}</span>
              <span className="font-semibold text-arcane">{t("Voir l'article")}</span>
            </Link>
          )}
          <CardCollectionQuantity cardId={card.id} />
        </div>
      </div>

      {/* En tournoi, sur toute la largeur comme la maquette Nuit. */}
      <section className="mt-16" aria-labelledby="en-tournoi">
        <h2 id="en-tournoi" className="text-[clamp(30px,3.6vw,46px)] font-black leading-none tracking-[-0.02em]">{t("En tournoi")}</h2>
        {!jeu || jeu.decks === 0 ? (
          // Le dire plutôt que de masquer la section : « aucun deck ne la joue »
          // est une réponse, une section absente n'en est pas une.
          <p className="mt-3 text-sm text-ink-muted">
            {t("Aucun deck de tournoi publié ne joue cette carte pour l’instant.")}
          </p>
        ) : (
          <>
            <p className="mt-2 text-sm text-ink-secondary">{t("Tous sets confondus, sur les decks importés par le site.")}</p>
            <div className="mt-5 grid gap-px border border-hairline bg-hairline sm:grid-cols-3">
              <Chiffre valeur={jeu.decks.toLocaleString("fr-FR")} libelle={t(jeu.decks > 1 ? "decks de tournoi" : "deck de tournoi")} />
              <Chiffre valeur={jeu.decksClasses.toLocaleString("fr-FR")} libelle={t(jeu.decksClasses > 1 ? "listes classées" : "liste classée")} />
              <Chiffre
                valeur={jeu.emplacements[0]?.moyenne != null ? jeu.emplacements[0].moyenne.toLocaleString("fr-FR") : "-"}
                libelle={`${t("exemplaires en moyenne")}${jeu.emplacements[0] ? ` (${libelleSection(jeu.emplacements[0].section)})` : ""}`}
              />
            </div>
            {/* Une ligne par emplacement réellement occupé : une carte peut être au deck
                principal chez les uns et en réserve chez les autres. */}
            <ul className="mt-3 space-y-0.5 text-sm text-ink-secondary">
              {jeu.emplacements.map((e) => (
                <li key={e.section}>
                  {e.decks.toLocaleString("fr-FR")}{" "}
                  {t(e.decks > 1 ? "listes" : "liste")} {placeSection(e.section)}
                  {e.moyenne != null && <span className="text-ink-muted"> &middot; &times;{e.moyenne} {t("en moyenne")}</span>}
                </li>
              ))}
            </ul>

            <div className="mt-12 grid gap-12 lg:grid-cols-2">
              {jeu.legendes.length > 0 && (
                <div>
                  <h3 className="text-[clamp(24px,2.6vw,34px)] font-black leading-tight tracking-[-0.02em]">{t("Les Légendes qui la jouent")}</h3>
                  <ul className="mt-5 space-y-2.5">
                    {jeu.legendes.map((l) => {
                      const icone = getLegendIconUrl(l.nom);
                      return (
                        <li key={l.nom}>
                          <Link href={`/decks?legend=${encodeURIComponent(l.nom)}&set=all`} className="group grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-x-3">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            {icone ? <img src={icone} alt="" className="size-9 object-cover" /> : <span className="size-9 bg-surface-raised" />}
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-semibold text-ink group-hover:text-arcane">{displayLegendName(l.nom)}</span>
                              <span className="mt-1 block h-1 bg-surface-raised">
                                <span className="block h-full bg-arcane" style={{ width: `${(l.decks / jeu.legendes[0].decks) * 100}%` }} />
                              </span>
                            </span>
                            <span className="text-sm font-bold tabular-nums text-ink">{l.decks.toLocaleString("fr-FR")}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
              {jeu.evenements.length > 0 && (
                <div>
                  <h3 className="text-[clamp(24px,2.6vw,34px)] font-black leading-tight tracking-[-0.02em]">{t("Les tournois où elle compte le plus")}</h3>
                  <ul className="mt-5 border-t border-hairline">
                    {jeu.evenements.map((e) => (
                      <li key={e.nom} className="flex items-center justify-between gap-4 border-b border-hairline py-2.5">
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-ink">{nomEvenement(e.nom)}</span>
                          {e.date && <span className="text-xs text-ink-muted">{formatDate(new Date(e.date))}</span>}
                        </span>
                        <span className="shrink-0 text-sm font-bold tabular-nums text-ink">{e.decks.toLocaleString("fr-FR")} {t(e.decks > 1 ? "listes" : "liste")}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="mt-12 grid gap-12 lg:grid-cols-2">
              {/* Comparaison des impressions : à la table elles sont la MÊME carte, le
                  règlement les accepte toutes. Affichée à partir de deux. */}
              {jeu.impressions.length > 1 && (
                <div>
                  <h3 className="text-xl font-black">{t("Par impression")}</h3>
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-[13px] text-ink-muted">
                          <th className="pb-1 font-semibold">{t("Impression")}</th>
                          <th className="pb-1 font-semibold">Set</th>
                          <th className="pb-1 text-right font-semibold">{t("Listes")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {jeu.impressions.map((i) => (
                          <tr key={i.cardId} className={i.cardId === card.id ? "border-t border-hairline text-arcane" : "border-t border-hairline"}>
                            <td className="py-1.5">
                              {i.cardId === card.id ? (
                                <span className="font-semibold">{i.riftboundId}</span>
                              ) : (
                                <Link href={`/cartes/${i.riftboundId}`} className="hover:underline">{i.riftboundId}</Link>
                              )}
                              {i.alternateArt && <span className="ml-1.5 text-xs text-ink-muted">{t("art alternatif")}</span>}
                              {i.overnumbered && <span className="ml-1.5 text-xs text-ink-muted">{t("surnumérotée")}</span>}
                            </td>
                            <td className="py-1.5 text-ink-secondary">{i.set}</td>
                            <td className="py-1.5 text-right tabular-nums">{i.decks.toLocaleString("fr-FR")}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
              {jeu.meilleurs.length > 0 && (
                <div>
                  <h3 className="text-xl font-black">{t("Les mieux classées")}</h3>
                  <div className="mt-3 space-y-2">
                    {jeu.meilleurs.map((d) => (
                      <Link key={d.slug} href={`/decks/${d.slug}`} className="block border border-hairline bg-surface p-3 transition-colors hover:border-hairline-accent">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium">{d.title}</span>
                          {d.placement && (
                            <span className="bg-gold px-2 py-0.5 text-[10px] font-bold text-canvas">{afficherPlacement(d.placement, langue)}</span>
                          )}
                          {d.featured && (
                            <span className="bg-arcane px-2 py-0.5 text-[10px] font-bold text-canvas">Best of</span>
                          )}
                          <span className="ml-auto text-xs text-ink-muted">
                            &times;{d.quantite}{d.section !== "main" ? ` ${t("en réserve")}` : ""}
                          </span>
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-sm">
                          <span className="text-arcane">{displayLegendName(d.legendName)}</span>
                          {d.tournamentContext && <span className="text-ink-muted">&middot; {nomEvenement(d.tournamentContext)}</span>}
                          {d.date && <span className="text-ink-muted">&middot; {formatDate(new Date(d.date))}</span>}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        <Link
          href={`/decks?q=${encodeURIComponent(card.name)}&set=all`}
          className="mt-6 inline-flex min-h-6 items-center text-sm text-arcane hover:underline"
        >
          {t("Voir tous les decks avec cette carte")}
        </Link>
      </section>
    </div>
  );
}

/** Un chiffre et sa légende. Trois fois le même bloc, une seule écriture. */
function Chiffre({ valeur, libelle }: { valeur: string; libelle: string }) {
  return (
    <div className="bg-canvas px-5 py-4">
      <div className="text-4xl font-black tabular-nums text-ink">{valeur}</div>
      <div className="mt-1 text-sm text-ink-muted">{libelle}</div>
    </div>
  );
}
