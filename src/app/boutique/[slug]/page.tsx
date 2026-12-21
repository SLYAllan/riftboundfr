import type { Metadata } from "next";
import { exigerBoutique } from "@/lib/boutique-acces";
import { notFound, permanentRedirect } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import Link from "@/components/lien";
import { prisma, safeQuery } from "@/lib/prisma";
import { jsonLdHtml } from "@/lib/json-ld";
import { legendHref } from "@/lib/legend-fiche";
import { RARITY_LABELS_FR } from "@/lib/domains";
import {
  BLANC_IMPRESSION_COURT, libelleOffre, lireOffrePrecommande, NOM_ETAT, NOM_LANGUE, NOM_VARIANTE, cleDuSlug, delaiExpedition, exemplairesDeFinition, finitionsProduit, formatEuros, prixMin, enRupture, lireTarifs, portArticleSeul,
  type Finition,
} from "@/lib/boutique";
import { chargerVitrine, rayonDe, type ExemplaireVitrine, type ProduitVitrine } from "@/lib/boutique-vitrine";
import { resized } from "@/lib/utils";
import { AlerteStock, ZoomImage } from "../boutons";
import { MesureGa } from "@/components/mesure-ga";
import { itemGa, paramsArticles } from "@/lib/ga-ecommerce";
import { etatGoogle } from "@/lib/flux-google";
import { legendesQuiJouent } from "@/lib/cartes-jouees";
import { chargerFichesCartes } from "@/lib/cartes-jouees-serveur";
import { Badge, BoutonExemplaire, Drapeau, Gemme, Grille, RAYONS, Stock, dateCourte, texteAlt } from "../vitrine";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://riftboundfrance.fr";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ finition?: string }> };

async function trouver(slug: string) {
  const cle = cleDuSlug(slug);
  const vitrine = await chargerVitrine();
  if (!cle || !vitrine) return null;
  const p = vitrine.produits.find((x) => x.cle === cle);
  return p ? { p, vitrine } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await trouver((await params).slug);
  if (!t) return { title: { absolute: "Article introuvable - Boutique Riftbound France" }, robots: { index: false } };
  const { p } = t;
  const prix = prixMin(p);
  const titre = `${p.titre}${p.setCode ? ` (${p.setCode}${p.numero ? ` ${p.numero}` : ""})` : ""}`;
  return {
    title: { absolute: `${titre} - Boutique Riftbound France` },
    description: descriptionCourte(p, prix),
    alternates: { canonical: `/boutique/${p.slug}` },
    openGraph: p.image ? { images: [p.image.startsWith("/") ? `${SITE}${p.image}` : p.image] } : undefined,
  };
}

/** La phrase de la méta-description, reprise par le schéma Product quand l'article n'a pas la sienne. */
function descriptionCourte(p: ProduitVitrine, prix: number | null) {
  return `${p.isPreorder ? "Précommande" : p.type === "SEALED" ? "Produit scellé" : "Carte à l'unité"} Riftbound ${p.titre}${prix != null ? `, à partir de ${formatEuros(prix)}` : ""}. Vendu par UwUTCG, expédié depuis la France.`;
}

const nomDeBase = (titre: string) => titre.replace(/\s*\([^)]*\)\s*$/, "").trim().toLowerCase();

function TableExemplaires({ p }: { p: ProduitVitrine }) {
  const scelle = p.type === "SEALED";
  const colonnes = scelle ? 4 : 5;
  return (
    <div className="overflow-x-auto bg-surface">
      <table className="w-full text-[15px]">
        <caption className="sr-only">Exemplaires disponibles</caption>
        <thead className="border-b border-hairline text-left text-[13px] text-ink-muted">
          <tr>
            {!scelle && <th scope="col" className="px-4 py-2.5 font-medium">État</th>}
            <th scope="col" className="px-4 py-2.5 font-medium">Langue</th>
            <th scope="col" className="hidden px-4 py-2.5 font-medium sm:table-cell">Stock</th>
            <th scope="col" className="px-4 py-2.5 text-right font-medium">Prix</th>
            <th scope="col" className="hidden w-[1%] py-2.5 pr-4 sm:table-cell"><span className="sr-only">Ajouter au panier</span></th>
          </tr>
        </thead>
        {p.exemplaires.map((e) => (
          <tbody key={e.id} className="border-b border-hairline last:border-b-0">
            <tr>
              {!scelle && (
                <td className="px-4 py-3 align-middle">
                  {e.condition ? (
                    <Link href={`/boutique/etats#${e.condition}`} title={NOM_ETAT[e.condition]} className="inline-flex items-center gap-2.5 text-ink hover:text-arcane">
                      <span className="inline-block w-9 bg-surface-raised py-0.5 text-center text-[13px] font-bold">{e.condition}</span>
                      <span className="hidden sm:inline">{NOM_ETAT[e.condition]}</span>
                    </Link>
                  ) : "-"}
                  {e.variant !== "NORMAL" && <span className="ml-2"><Badge>{NOM_VARIANTE[e.variant]}</Badge></span>}
                </td>
              )}
              <td className="px-4 py-3 align-middle text-ink">
                <span className="inline-flex items-center gap-2"><Drapeau langue={e.language} /> {NOM_LANGUE[e.language]}</span>
                <span className="block sm:hidden"><Stock n={e.dispo} type={p.type} precommande={e.isPreorder} /></span>
              </td>
              <td className="hidden px-4 py-3 align-middle sm:table-cell"><Stock n={e.dispo} type={p.type} precommande={e.isPreorder} /></td>
              <td className="px-4 py-3 text-right align-middle text-base font-bold tabular-nums text-ink">{e.price != null ? formatEuros(e.price) : ""}</td>
              <td className="hidden w-[1%] min-w-56 py-3 pr-4 align-middle sm:table-cell">
                <BoutonExemplaire p={p} e={e} choixQuantite />
                <DetailsAction e={e} />
              </td>
            </tr>
            <tr className="sm:hidden">
              <td colSpan={colonnes} className="px-4 pb-3">
                <BoutonExemplaire p={p} e={e} choixQuantite />
                <DetailsAction e={e} />
              </td>
            </tr>
          </tbody>
        ))}
      </table>
    </div>
  );
}

function DetailsAction({ e }: { e: ExemplaireVitrine }) {
  if (e.action.genre === "cardnexus") {
    return <p className="mt-1.5 text-xs text-ink-muted">Tu seras redirigé vers CardNexus. Lien affilié : Riftbound France touche une commission, sans surcoût pour toi.</p>;
  }
  if (e.action.genre === "panier" && e.isPreorder) {
    return (
      <p className="mt-1.5 text-xs text-ink-secondary">
        {e.releaseDate ? `Expédition prévue vers le ${dateCourte(e.releaseDate)}. ` : ""}Débité aujourd&apos;hui.{e.preorderLimit != null && Number.isFinite(e.dispo) ? ` ${e.dispo} place${e.dispo > 1 ? "s" : ""} restante${e.dispo > 1 ? "s" : ""} sur ${e.preorderLimit}.` : ""}{" "}
        Si la date change, tu es prévenu et tu peux annuler pour être remboursé en entier.{" "}
        <Link href="/cgv" className="underline">Conditions</Link>
      </p>
    );
  }
  if (e.action.genre === "panier" && e.maxPerOrder != null) return <p className="mt-1.5 text-xs text-ink-secondary">Limité à {e.maxPerOrder} par commande.</p>;
  return null;
}

const NOM_FINITION: Record<Finition, string> = { normale: "Normale", foil: "Foil" };

// La rétractation des CGV (section 9) : 14 jours, retour par courrier, frais à la charge de
// l'acheteur. Google la demande pour les fiches marchandes ; la changer oblige à changer les CGV.
const RETOURS = {
  "@type": "MerchantReturnPolicy",
  applicableCountry: "FR",
  returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
  merchantReturnDays: 14,
  returnMethod: "https://schema.org/ReturnByMail",
  returnFees: "https://schema.org/ReturnFeesCustomerResponsibility",
};

const SECTIONS_DECK = [
  ["legend", "Légende"], ["champion", "Champion"], ["battlefield", "Champs de bataille"],
  ["main", "Deck"], ["rune", "Runes"], ["side", "Réserve"],
] as const;

/** La liste d'un deck monté, lue dans le deck du site : rien n'est saisi à la main. */
async function ListeDeckMonte({ slug }: { slug: string }) {
  const deck = await safeQuery(
    () => prisma.deck.findUnique({
      where: { slug },
      select: { slug: true, title: true, cards: { select: { quantity: true, section: true, card: { select: { name: true, riftboundId: true, type: true } } } } },
    }),
    null,
    "liste du deck monté",
  );
  if (!deck) {
    console.error(`[boutique] deck monté sans deck : ${slug}`);
    return <p role="alert" className="text-sm text-ink">La liste de ce deck n&apos;est plus disponible. Écris au <Link href="/service-client" className="underline">service client</Link> avant d&apos;acheter.</p>;
  }
  return (
    <section aria-labelledby="liste" className="space-y-3">
      <h2 id="liste" className="titre-bloc text-lg font-semibold text-ink">La liste</h2>
      <p className="text-sm text-ink-secondary">
        Celle du deck <Link href={`/decks/${deck.slug}`} className="text-arcane underline">{deck.title}</Link>, carte pour carte.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        {SECTIONS_DECK.map(([section, nom]) => {
          // La base range aussi le champion choisi dans « legend » : son type tranche.
          const sectionDe = (c: (typeof deck.cards)[number]) => (c.section === "legend" && c.card.type !== "Legend" ? "champion" : c.section);
          const lignes = deck.cards.filter((c) => sectionDe(c) === section).sort((a, b) => a.card.name.localeCompare(b.card.name));
          if (!lignes.length) return null;
          return (
            <div key={section}>
              <h3 className="text-sm font-semibold text-ink">{nom} <span className="tabular-nums text-ink-muted">({lignes.reduce((s, c) => s + c.quantity, 0)})</span></h3>
              <ul className="mt-1 space-y-0.5 text-sm">
                {lignes.map((c) => (
                  <li key={c.card.riftboundId} className="flex gap-2">
                    <span className="w-5 shrink-0 text-right tabular-nums text-ink-muted">{c.quantity}</span>
                    <Link href={`/cartes/${c.card.riftboundId}`} className="text-ink-secondary hover:text-ink">{c.card.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** Normale ou foil, en liens : la fiche se rend côté serveur, et un lien se partage. */
function ChoixFinition({ slug, finitions, choisie }: { slug: string; finitions: { finition: Finition; prix: number | null }[]; choisie: Finition | null }) {
  const choix = [{ cle: null, label: "Toutes", prix: null }, ...finitions.map((f) => ({ cle: f.finition, label: NOM_FINITION[f.finition], prix: f.prix }))];
  return (
    <nav aria-label="Finition" className="flex flex-wrap gap-2 text-sm">
      {choix.map((c) => (
        <Link
          key={c.label}
          href={c.cle ? `/boutique/${slug}?finition=${c.cle}` : `/boutique/${slug}`}
          scroll={false}
          aria-current={c.cle === choisie ? "page" : undefined}
          className={`flex min-h-12 flex-col justify-center border px-4 py-1 leading-tight transition-colors ${c.cle === choisie ? "border-arcane bg-surface font-semibold text-ink" : "border-hairline-field text-ink-secondary hover:border-arcane hover:text-ink"}`}
        >
          {c.label}
          {c.prix != null && <span className="text-xs font-normal tabular-nums text-ink-muted">À partir de {formatEuros(c.prix)}</span>}
        </Link>
      ))}
    </nav>
  );
}

export default async function Fiche({ params, searchParams }: Props) {
  await exigerBoutique();
  const { slug } = await params;
  const { finition } = await searchParams;
  const t = await trouver(slug);
  if (!t) notFound();
  const { p, vitrine } = t;
  if (slug !== p.slug) permanentRedirect(`/boutique/${p.slug}`);
  const r = vitrine.reglages;
  const rayon = RAYONS.find((x) => x.cle === rayonDe(p))!;
  const carte = p.cardId
    ? await safeQuery(() => prisma.card.findUnique({ where: { id: p.cardId! }, select: { name: true, riftboundId: true, rarity: true, setName: true, type: true } }), null, "carte de la fiche")
    : null;
  const champion = carte?.name.includes(",") ? carte.name.split(",")[0].trim() : null;
  const legende = champion
    ? await safeQuery(
        () => prisma.card.findFirst({ where: { type: "Legend", name: { startsWith: `${champion},`, mode: "insensitive" } }, select: { name: true } }),
        null,
        "légende de la fiche",
      )
    : null;

  // Qui joue cette carte en tournoi : ce que le site sait et qu'aucune autre boutique ne dit.
  const joueurs = carte ? legendesQuiJouent(carte.name, await safeQuery(() => chargerFichesCartes(), [], "fiches Légende")) : [];

  const autres = vitrine.produits.filter((x) => x.cle !== p.cle && x.type === "SINGLE" && !x.isPreorder);
  const variantes = p.type === "SINGLE" ? autres.filter((x) => nomDeBase(x.titre) === nomDeBase(p.titre)).slice(0, 5) : [];
  const memeChampion = champion
    ? autres.filter((x) => x.titre.toLowerCase().startsWith(`${champion.toLowerCase()},`) && !variantes.includes(x)).slice(0, 5)
    : [];

  const finitions = finitionsProduit(p);
  const choisie = finitions.length > 1 && finitions.some((f) => f.finition === finition) ? (finition as Finition) : null;
  const affiche = { ...p, exemplaires: exemplairesDeFinition(p.exemplaires, choisie) };
  const photos = [...new Set(p.exemplaires.flatMap((e) => e.realPhotos))];
  // Le moins cher de la sélection : la barre du bas doit dire le même prix que le « dès » de la fiche.
  const exemplaireVendable = affiche.exemplaires
    .filter((e) => e.action.genre === "panier" && e.dispo > 0)
    .sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity))[0];
  // Le port d'un exemplaire commandé seul, calculé comme au panier : la fiche l'affiche et le
  // schéma l'annonce à Google, qui le compare au paiement. Un port incalculable n'est pas annoncé.
  const tarifs = lireTarifs(r.shippingRates).tarifs;
  const portDe = (e: ExemplaireVitrine) =>
    e.price == null ? null : portArticleSeul(tarifs, { type: p.type, weightGrams: e.weightGrams, title: e.title }, e.price, r.freeShippingThreshold, r.singleWeightGrams);
  const portAffiche = exemplaireVendable ? portDe(exemplaireVendable) : null;
  const scelle = p.type === "SEALED";
  const description = p.exemplaires.find((e) => e.description)?.description ?? null;
  const prix = prixMin(p);
  const limite = p.exemplaires.find((e) => e.maxPerOrder != null)?.maxPerOrder ?? null;
  const offre = lireOffrePrecommande(r.preorderOffer);
  // Les produits conseillés par Allan sur cette fiche, dans son ordre, s'ils sont en vente.
  const complements = [...new Set(p.exemplaires.flatMap((e) => e.complementIds))].flatMap((id) => {
    const produit = vitrine.produits.find((x) => x.exemplaires.some((e) => e.id === id));
    const exemplaire = produit?.exemplaires.find((e) => e.id === id && e.action.genre === "panier" && e.dispo > 0);
    return produit && exemplaire ? [{ produit, exemplaire }] : [];
  });

  const faq = scelle
    ? [
        prix != null ? { q: `Combien coûte ${p.titre} ?`, r: `${formatEuros(prix)}, frais de port en plus, affichés avant le paiement.` } : null,
        description ? { q: "Que contient ce produit ?", r: description } : null,
        { q: "En quelle langue est-il ?", r: [...new Set(p.exemplaires.map((e) => NOM_LANGUE[e.language]))].join(" ou ") + "." },
        p.releaseDate ? { q: "Quand sort-il ?", r: `La sortie est prévue le ${p.releaseDate.toLocaleDateString("fr-FR", { timeZone: "UTC" })}, date annoncée par l'éditeur.` } : null,
      ].filter((x): x is { q: string; r: string } => !!x)
    : [];

  const livraison = (e: ExemplaireVitrine) => {
    const port = portDe(e);
    return port == null ? {} : {
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: { "@type": "MonetaryAmount", value: (port / 100).toFixed(2), currency: "EUR" },
        shippingDestination: r.allowedCountries.map((c) => ({ "@type": "DefinedRegion", addressCountry: c })),
      },
    };
  };
  const offres = p.exemplaires.filter((e) => e.price != null);
  const jsonLd = [
    // Sans image, Google refuse la fiche marchande (erreur critique de Search Console,
    // 17 décembre 2026) : on n'en publie pas plutôt que d'en poser une fausse.
    ...(p.image && offres.length ? [{
      "@context": "https://schema.org",
      "@type": "Product",
      name: p.titre,
      image: p.image.startsWith("/") ? `${SITE}${p.image}` : p.image,
      description: description ?? descriptionCourte(p, prix),
      // Google refuse un sku qui contient une espace (« OGN 123/298 »).
      ...(p.setCode ? { sku: [p.setCode, p.numero].filter(Boolean).join("-") } : {}),
      brand: { "@type": "Brand", name: "Riftbound" },
      offers: offres.map((e) => ({
        "@type": "Offer",
        price: (e.price! / 100).toFixed(2),
        priceCurrency: "EUR",
        url: `${SITE}/boutique/${p.slug}`,
        availability: e.isPreorder ? "https://schema.org/PreOrder" : e.dispo > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        // Même règle que le flux Merchant Center : les deux doivent dire le même état.
        itemCondition: etatGoogle(p, e.condition) === "new" ? "https://schema.org/NewCondition" : "https://schema.org/UsedCondition",
        seller: { "@type": "Organization", name: "UwUTCG" },
        hasMerchantReturnPolicy: RETOURS,
        ...livraison(e),
      })),
    }] : []),
    ...(faq.length
      ? [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.r } })) }]
      : []),
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-32 pt-10 sm:px-6 md:pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }} />
      <MesureGa nom="view_item" cle={p.cle} params={paramsArticles([itemGa({ id: p.exemplaires[0]?.id ?? p.cle, titre: p.titre, prix: prixMin(p), categorie: rayon.label })])} />
      <Breadcrumbs items={[{ name: "Boutique", href: "/boutique" }, { name: rayon.label, href: rayon.chemin }, { name: p.titre, href: `/boutique/${p.slug}` }]} />

      <div className="mt-6 grid gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-12">
        <div className="space-y-4">
          {p.image ? (
            <ZoomImage
              src={resized(p.image, 480)}
              grand={resized(p.image, 900)}
              alt={texteAlt(p.titre, p.exemplaires[0])}
              holo={p.premium || affiche.exemplaires.some((e) => e.variant === "FOIL")}
            />
          ) : (
            <div className="flex aspect-square items-center justify-center bg-surface-raised text-5xl font-bold text-ink-disabled" aria-hidden="true">{p.setCode}</div>
          )}
          {photos.length > 0 && (
            <div>
              <p className="mb-2 text-sm text-ink-secondary">Photos de l&apos;exemplaire vendu</p>
              <div className="grid grid-cols-2 gap-2">
                {photos.map((src, i) => (
                  <a key={src} href={src} target="_blank" rel="noopener" className="block overflow-hidden bg-surface-raised">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={`${p.titre}, photo ${i === 0 ? "recto" : i === 1 ? "verso" : i + 1}`} loading="lazy" className="aspect-[3/4] w-full object-cover" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="min-w-0 space-y-6">
          <div>
            {p.isPreorder && <Badge ton="or">Précommande</Badge>}
            {p.deckSlug && <Badge>Deck monté</Badge>}
            <h1 className="mt-2 text-3xl font-bold text-ink sm:text-4xl">{p.titre}</h1>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-secondary">
              {(carte?.setName || p.setCode) && <span>{carte?.setName ?? p.setCode}</span>}
              {p.numero && <span className="tabular-nums">N° {p.numero}</span>}
              {carte?.rarity && <span className="inline-flex items-center gap-1.5"><Gemme rarete={carte.rarity} /> {RARITY_LABELS_FR[carte.rarity] ?? carte.rarity}</span>}
              {finitions.length === 1 && finitions[0].finition === "foil" && <Badge>Foil</Badge>}
              {p.isPreorder && p.releaseDate && (
                <span className="font-semibold text-corail">Sortie prévue le {p.releaseDate.toLocaleDateString("fr-FR", { timeZone: "UTC" })}</span>
              )}
            </div>
          </div>

          {finitions.length > 1 && <ChoixFinition slug={p.slug} finitions={finitions} choisie={choisie} />}
          <TableExemplaires p={affiche} />

          {enRupture(p) && !p.isPreorder && p.exemplaires[0] && <AlerteStock listingId={p.exemplaires[0].id} />}

          <div className="grid grid-cols-2 gap-px border border-hairline bg-hairline text-sm lg:grid-cols-4">
            {[
              {
                titre: "Livraison",
                lignes: [
                  scelle ? "Expédié en colis protégé." : "Sleeve, toploader et enveloppe rigide.",
                  // Une précommande part après réception du stock (CGV, section 6), pas sous le délai habituel.
                  p.isPreorder ? `Expédition ${delaiExpedition(r.shippingDelay)} après réception du stock.` : `Expédition ${delaiExpedition(r.shippingDelay)}.`,
                  <>
                    {portAffiche === 0 ? "Port offert pour cet article." : portAffiche != null ? `Port dès ${formatEuros(portAffiche)} pour cet article seul.` : "Frais de port affichés avant le paiement."}{" "}
                    <Link href="/livraison" className="text-arcane underline">Livraison</Link>
                  </>,
                  r.freeShippingThreshold != null ? `Offerte dès ${formatEuros(r.freeShippingThreshold)} d'achat.` : null,
                ],
              },
              scelle
                ? { titre: "Retours", lignes: [<>Un produit scellé ouvert n’est pas remboursé. <Link href="/cgv" className="text-arcane underline">Conditions</Link></>] }
                : {
                    titre: "État",
                    lignes: [
                      <>Vérifié à la main. <Link href="/boutique/etats" className="text-arcane underline">Guide des états</Link></>,
                      p.exemplaires.some((e) => e.language === "EN") ? <>{BLANC_IMPRESSION_COURT} <Link href="/boutique/etats#impression" className="text-arcane underline">Pourquoi</Link></> : null,
                    ],
                  },
              { titre: "Paiement", lignes: ["Carte bancaire, Apple Pay ou Google Pay, par Stripe.", p.isPreorder && offre?.actif ? `Dès ${formatEuros(offre.seuil)} de précommandes : ${libelleOffre(offre)}.` : null] },
              {
                titre: "Vendeur",
                lignes: [
                  "UwUTCG, expédié depuis la France.",
                  // CGV, section 9. Les changer oblige à changer cette ligne et RETOURS.
                  <>Rétractation sous 14 jours après réception, retour à ta charge. <Link href="/cgv" className="text-arcane underline">CGV</Link></>,
                ],
              },
            ].map((c) => (
              <div key={c.titre} className="bg-canvas p-4">
                <p className="font-bold text-ink">{c.titre}</p>
                {c.lignes.filter(Boolean).map((l, i) => <p key={i} className="mt-1 text-[13px] leading-snug text-ink-secondary">{l}</p>)}
              </div>
            ))}
          </div>

          {complements.length > 0 && (
            <section aria-labelledby="complements" className="space-y-2">
              <h2 id="complements" className="titre-bloc text-lg font-semibold text-ink">Produits complémentaires</h2>
              <ul className="space-y-2">
                {complements.map(({ produit, exemplaire }) => (
                  <li key={exemplaire.id} className="flex items-center gap-3 border border-hairline p-3">
                    {produit.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={resized(produit.image, 80)} alt="" className="size-16 shrink-0 bg-surface-raised object-contain" loading="lazy" />
                    ) : <div className="size-16 shrink-0 bg-surface-raised" aria-hidden="true" />}
                    <div className="min-w-0 flex-1">
                      <Link href={`/boutique/${produit.slug}`} className="text-ink hover:underline">{produit.titre}</Link>
                      {exemplaire.price != null && <p className="tabular-nums text-sm text-ink-secondary">{formatEuros(exemplaire.price)}</p>}
                    </div>
                    <div className="w-36 shrink-0"><BoutonExemplaire p={produit} e={exemplaire} /></div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {scelle && description && (
            <section aria-labelledby="contenu">
              <h2 id="contenu" className="titre-bloc text-lg font-semibold text-ink">Que contient ce produit</h2>
              <p className="mt-2 whitespace-pre-line text-ink-secondary">{description}</p>
              {limite != null && <p className="mt-2 text-sm text-ink-secondary">Max {limite} par commande.</p>}
            </section>
          )}

          {p.deckSlug && <ListeDeckMonte slug={p.deckSlug} />}

          {joueurs.length > 0 && (
            <section aria-labelledby="meta" className="border border-hairline p-4">
              <h2 id="meta" className="titre-bloc text-base font-semibold text-ink">Jouée en tournoi par</h2>
              <ul className="mt-2 space-y-1 text-sm text-ink-secondary">
                {joueurs.slice(0, 6).map((j) => (
                  <li key={j.legende}>
                    <Link href={legendHref(j.legende)} className="text-arcane underline">{j.legende}</Link> : {j.role.charAt(0).toLowerCase() + j.role.slice(1)}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-ink-muted">Chiffres des fiches Légende, sur les tournois joués depuis le dernier ban.</p>
            </section>
          )}

          {carte && (
            <section aria-labelledby="rbf" className="border border-hairline p-4">
              <h2 id="rbf" className="titre-bloc text-base font-semibold text-ink">Sur Riftbound France</h2>
              <ul className="mt-2 space-y-1 text-sm">
                <li><Link href={`/cartes/${carte.riftboundId}`} className="text-arcane underline">La fiche de {carte.name}</Link> : texte, règles, decks qui la jouent</li>
                {legende && <li><Link href={legendHref(legende.name)} className="text-arcane underline">{legende.name}</Link> : la Légende, ses decks et sa place dans la méta</li>}
                <li><Link href="/guides" className="text-arcane underline">Les guides</Link> pour bien débuter et construire un deck</li>
              </ul>
            </section>
          )}
        </div>
      </div>

      {faq.length > 0 && (
        <section aria-labelledby="faq" className="mt-14 max-w-3xl">
          <h2 id="faq" className="text-2xl font-bold text-ink">Questions fréquentes</h2>
          <dl className="mt-4 divide-y divide-hairline">
            {faq.map((f) => (
              <div key={f.q} className="py-3">
                <dt className="font-semibold text-ink">{f.q}</dt>
                <dd className="mt-1 whitespace-pre-line text-ink-secondary">{f.r}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {variantes.length > 0 && (
        <section aria-labelledby="variantes" className="mt-14">
          <h2 id="variantes" className="mb-5 text-2xl font-bold text-ink">Autres versions de cette carte</h2>
          <Grille produits={variantes} />
        </section>
      )}
      {memeChampion.length > 0 && (
        <section aria-labelledby="champion" className="mt-14">
          <h2 id="champion" className="mb-5 text-2xl font-bold text-ink">Autres cartes de {champion}</h2>
          <Grille produits={memeChampion} />
        </section>
      )}


      {exemplaireVendable && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-hairline bg-surface p-3 md:hidden" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
          <span className="shrink-0 text-lg font-bold tabular-nums text-ink">
            {exemplaireVendable.price != null ? formatEuros(exemplaireVendable.price) : ""}
          </span>
          <div className="min-w-0 flex-1">
            {/* Sans la date, le libellé « Précommander » tient dans la barre ; elle reste écrite plus haut. */}
            <BoutonExemplaire p={p} e={{ ...exemplaireVendable, releaseDate: null }} />
          </div>
        </div>
      )}
    </div>
  );
}
