import type { Metadata } from "next";
import { exigerBoutique } from "@/lib/boutique-acces";
import Link from "@/components/lien";
import { metaTraduite } from "@/lib/i18n-server";
import { jsonLdHtml } from "@/lib/json-ld";
import { lienBoutique } from "@/lib/cardnexus";
import { couleurRune, formatEuros, lireBanniere, prixMin, stockProduit, trierProduits } from "@/lib/boutique";
import { chargerVitrine, rayonDe, type ProduitVitrine, type Rayon } from "@/lib/boutique-vitrine";
import { resized } from "@/lib/utils";
import Image from "next/image";
import { BanniereVitrine } from "./banniere";
import { BarrePanierMobile } from "./boutons";
import { BoutonLien } from "@/components/bouton";
import { ORDRE_SETS } from "@/lib/collection";
import { EnteteBoutique, Grille, TAILLE_RANGEE, comptesRayons, estPhotoBoutique, rayonsAffiches, Recherche, Stock, jsonLdProduits } from "./vitrine";

const metadata: Metadata = {
  title: { absolute: "Boutique Riftbound : cartes à l'unité, scellé, précommandes - Riftbound France" },
  description:
    "Cartes Riftbound à l'unité, boosters et displays vendus par UwUTCG et expédiés depuis la France. Précommandes des prochaines extensions.",
  alternates: { canonical: "/boutique" },
};
export const generateMetadata = () => metaTraduite(metadata);

function Section({ titre, lien, produits }: { titre: string; lien?: string; produits: ProduitVitrine[] }) {
  if (produits.length === 0) return null;
  const id = `section-${titre.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  return (
    <section className="mt-14" aria-labelledby={id}>
      <div className="mb-5 flex items-baseline justify-between gap-4">
        <h2 id={id}>{titre}</h2>
        {lien && <Link href={lien} className="text-sm font-semibold text-arcane hover:underline">Tout voir</Link>}
      </div>
      <Grille produits={produits} rangee />
    </section>
  );
}

// Les rayons en tuiles (choix d'Allan du 7 décembre 2026, page d'essai) : les vieilles
// bannières de Légendes, en 700 px, étaient floues. Cartes : l'éventail du set en cours ;
// scellé, accessoires et précommandes : la photo du produit le plus récent, faite avec le gabarit
// produit, sur le même fond. Visuels : scripts/gen-visuels-boutique.py.
const SOUS_TITRES: Record<Rayon, string> = {
  cartes: "Toutes les cartes, par état et par langue",
  scelle: "Boosters et displays",
  accessoires: "Sleeves, deckbox et tapis",
  precommandes: "Les prochaines sorties",
};

// Grille selon le nombre de tuiles : quatre tiennent sur une ligne en grand écran seulement.
const COLONNES: Record<number, string> = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" };

function TuilesRayons({ comptes, photos }: { comptes: Record<Rayon, number>; photos: Record<Rayon, string | null> }) {
  const rayons = rayonsAffiches(comptes);
  return (
    <nav aria-label="Rayons" className={`grid grid-cols-1 gap-1.5 ${COLONNES[rayons.length] ?? "sm:grid-cols-2"}`}>
      {rayons.map((r) => {
        const photo = photos[r.cle];
        return (
          <Link key={r.cle} href={r.chemin} className="group relative block aspect-[16/9] overflow-hidden bg-surface sm:aspect-[4/3]">
            <Image
              src={r.cle === "cartes" ? "/img/boutique/rayons/cartes.webp" : "/img/boutique/rayons/fond.webp"}
              alt="" fill sizes="(max-width: 640px) 100vw, 50vw"
              className="object-cover transition-[filter] duration-200 group-hover:brightness-110"
            />
            {r.cle !== "cartes" && photo && (
              // Le fondu des bords fond le fond du gabarit dans celui de la tuile : sans lui,
              // la photo faisait un rectangle sombre au milieu. La photo entière tenait le
              // display sur 48 % de la hauteur, logo du gabarit coupé par le titre : agrandie
              // d'un quart et remontée, le produit occupe la tuile et le logo passe sous le voile.
              // À 140 %, les volets d'un display, plus hauts que la boîte du gabarit, sortaient du cadre.
              <Image
                src={photo} alt="" width={1488} height={2078} sizes="320px" unoptimized={!estPhotoBoutique(photo)}
                className="absolute left-[60%] top-[-23%] h-[125%] w-auto max-w-none -translate-x-1/2 transition-[filter] duration-200 group-hover:brightness-110 [mask-image:linear-gradient(to_right,transparent,#000_22%,#000_78%,transparent)]"
              />
            )}
            {/* Plus léger que les autres voiles du site (demande d'Allan) : le texte garde son ombre portée. */}
            <div className="absolute inset-0 bg-gradient-to-t from-canvas/85 via-canvas/20 to-transparent transition-opacity duration-150 group-hover:opacity-55" />
            <div className="absolute inset-x-0 bottom-0 p-4 transition-transform duration-150 motion-safe:group-hover:-translate-y-1">
              <p className="texte-sur-art text-2xl font-black text-ink">{r.label}</p>
              <p className="texte-sur-art text-sm text-ink-secondary">
                {SOUS_TITRES[r.cle]} <span className="tabular-nums text-ink-muted">· {comptes[r.cle]}</span>
              </p>
            </div>
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * Une rangée d'onglets sous les tuiles, un par extension (demande d'Allan, 14 décembre 2026) :
 * chacun ouvre le rayon Cartes filtré sur ce set et sur le stock, le filtre que le rayon a déjà.
 * Le set le plus récent d'abord (`ORDRE_SETS`) ; un code inconnu de cette liste ferme la marche.
 */
function OngletsSets({ cartes }: { cartes: ProduitVitrine[] }) {
  const parSet = new Map<string, number>();
  for (const p of cartes) if (p.setCode && stockProduit(p) > 0) parSet.set(p.setCode, (parSet.get(p.setCode) ?? 0) + 1);
  if (parSet.size === 0) return null;
  const rang = (s: string) => (ORDRE_SETS.indexOf(s) + 1 || ORDRE_SETS.length + 1);
  const sets = [...parSet].sort(([a], [b]) => rang(a) - rang(b) || a.localeCompare(b));
  return (
    <nav aria-label="Cartes par extension" className="flex items-center gap-1 overflow-x-auto border-b border-hairline">
      <span className="shrink-0 pr-2 text-sm text-ink-muted">Cartes dispo par extension</span>
      {sets.map(([code, n]) => (
        <Link
          key={code}
          href={`/boutique/cartes?set=${code}&stock=1`}
          className="-mb-px flex h-11 shrink-0 items-center gap-2 border-b-2 border-transparent px-4 text-sm font-semibold text-ink-secondary hover:border-arcane hover:text-ink"
        >
          {code} <span className="text-xs font-normal tabular-nums text-ink-muted">{n}</span>
        </Link>
      ))}
    </nav>
  );
}

const dateLongue = (d: Date) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" });
const AUTRES_PRECOS = 3;

// Lu au chargement des données, pas dans le rendu : `Date.now()` dans un composant est une
// lecture impure, refusée par le lint.
function joursAvant(d: Date | null | undefined): number {
  return d ? Math.ceil((d.getTime() - Date.now()) / 864e5) : 0;
}

function VignettePreco({ p, taille }: { p: ProduitVitrine; taille: number }) {
  if (estPhotoBoutique(p.image)) return <Image src={p.image} alt="" width={taille} height={taille} sizes={`${taille}px`} className="h-full w-full object-cover" />;
  // eslint-disable-next-line @next/next/no-img-element
  return p.image ? <img src={resized(p.image, taille)} alt="" className="h-full w-full object-contain" /> : null;
}

/**
 * Les précommandes, en tête : la sortie la plus proche en grand sur la bannière, les trois
 * suivantes dessous (choix d'Allan du 19 décembre 2026, page d'essai). Les vignettes de
 * 300 px d'avant ne se voyaient pas et coupaient le titre.
 */
function BandeauPrecommandes({ produits, jours }: { produits: ProduitVitrine[]; jours: number }) {
  const [p, ...reste] = produits;
  if (!p) return null;
  const prix = prixMin(p);
  const autres = reste.slice(0, AUTRES_PRECOS);
  return (
    <section aria-labelledby="precos" className="mt-14">
      <div className="relative overflow-hidden bg-canvas px-6 py-8 sm:px-11 sm:py-10">
        <Image src="/img/boutique/bannieres/precommandes.webp" alt="" fill sizes="(min-width: 1280px) 1232px, 100vw" className="object-cover object-[70%_center] sm:object-right" />
        {/* Le voile sous le texte : sans lui, le titre se perd sur les cartes de la bannière. */}
        <div className="absolute inset-0 bg-canvas/85 sm:bg-transparent sm:bg-gradient-to-r sm:from-canvas sm:via-canvas/85 sm:to-canvas/20" />
        <div className="relative max-w-xl">
          <h2 id="precos" className="text-sm font-bold uppercase tracking-widest text-arcane">Précommande ouverte</h2>
          {p.releaseDate && (
            <>
              <p className="mt-2.5 text-4xl font-black leading-tight text-ink sm:text-5xl">Sortie le {dateLongue(p.releaseDate)}</p>
              {jours > 0 && <p className="mt-1.5 font-bold text-corail">{jours === 1 ? "Demain" : `Dans ${jours} jours`}</p>}
            </>
          )}
          <Link href={`/boutique/${p.slug}`} className="mt-4 block text-xl font-bold text-ink hover:underline">{p.titre}</Link>
          <p className="mt-1.5 text-sm text-ink-secondary">Payée à la commande, expédiée dès que le stock arrive. La date est celle annoncée par l&apos;éditeur.</p>
          {reste.length <= AUTRES_PRECOS && (
            <Link href="/boutique/precommandes" className="mt-2 inline-block text-sm font-semibold text-arcane hover:underline">Toutes les précommandes</Link>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            {prix != null && <span className="text-3xl font-black tabular-nums text-ink">{formatEuros(prix)}</span>}
            <Stock n={stockProduit(p)} type={p.type} precommande />
            <BoutonLien href={`/boutique/${p.slug}`} variante="achat" className="w-full sm:w-auto">Précommander</BoutonLien>
          </div>
        </div>
      </div>
      {autres.length > 0 && (
        <ul className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {autres.map((a) => {
            const pa = prixMin(a);
            return (
              <li key={a.cle} className="relative flex items-center gap-3.5 bg-surface p-3 outline-2 outline-transparent hover:outline-arcane">
                <div className="h-14 w-14 shrink-0 overflow-hidden bg-surface-raised"><VignettePreco p={a} taille={56} /></div>
                <div className="min-w-0">
                  {a.releaseDate && <p className="text-sm font-semibold text-corail">Sortie le {dateLongue(a.releaseDate)}</p>}
                  <Link href={`/boutique/${a.slug}`} className="block font-semibold leading-snug text-ink after:absolute after:inset-0">{a.titre}</Link>
                  {pa != null && <p className="text-sm tabular-nums text-ink-muted">{formatEuros(pa)}</p>}
                </div>
              </li>
            );
          })}
          {reste.length > AUTRES_PRECOS && (
            <li className="flex">
              <Link href="/boutique/precommandes" className="flex w-full items-center justify-center bg-surface p-3 font-bold text-arcane hover:underline">
                Toutes les précommandes ({produits.length})
              </Link>
            </li>
          )}
        </ul>
      )}
    </section>
  );
}

export default async function Boutique() {
  await exigerBoutique();
  const vitrine = await chargerVitrine();
  const produits = vitrine?.produits ?? [];
  const banniere = lireBanniere(vitrine?.reglages.banner);
  const par = (r: Rayon) => produits.filter((p) => rayonDe(p) === r);
  const comptes = comptesRayons(produits);
  const enVente = (p: ProduitVitrine) => stockProduit(p) > 0;
  const precos = [...par("precommandes")].sort(
    (a, b) => (a.releaseDate?.getTime() ?? Infinity) - (b.releaseDate?.getTime() ?? Infinity),
  );
  const joursPreco = joursAvant(precos[0]?.releaseDate);
  // Les runes, toujours en stock et vendues par douzaines avec les decks, prendraient la tête
  // des deux sections : elles restent dans le rayon Cartes et la recherche.
  const rune = (p: ProduitVitrine) => p.type === "SINGLE" && couleurRune(p.titre) != null;
  // Une rangée par section, et un produit ne paraît qu'une fois : le même display revenait en
  // Nouveautés et en Scellé, la même alt-art en Nouveautés et en Pépites. Le scellé et les
  // accessoires se servent d'abord : sinon leurs rares articles, tous récents, filaient en
  // Nouveautés et leur section disparaissait.
  const vus = new Set<string>();
  const rangee = (liste: ProduitVitrine[]) => {
    const r = liste.filter((p) => !vus.has(p.cle)).slice(0, TAILLE_RANGEE);
    for (const p of r) vus.add(p.cle);
    return r;
  };
  const scelle = rangee(trierProduits(par("scelle").filter(enVente), "nouveautes"));
  const accessoires = rangee(trierProduits(par("accessoires").filter(enVente), "nouveautes"));
  const nouveautes = rangee(trierProduits(produits.filter((p) => !p.isPreorder && enVente(p) && !rune(p)), "nouveautes"));
  const cartes = rangee(trierProduits(par("cartes").filter((p) => enVente(p) && !rune(p)), "ventes", { ventes: (p) => p.ventes }));
  const pepites = rangee(trierProduits(par("cartes").filter((p) => p.premium && enVente(p)), "prix-desc"));

  return (
    <div className="mx-auto max-w-7xl px-4 pb-28 pt-10 sm:px-6 md:pb-16">
      {produits.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLdProduits([...nouveautes, ...scelle])) }} />}
      <EnteteBoutique
        titre="Boutique"
        intro="Cartes à l'unité, boosters et précommandes Riftbound, expédiés depuis la France."
        fil={[{ name: "Boutique", href: "/boutique" }]}
      />
      {banniere?.active && <div className="mt-6"><BanniereVitrine b={banniere} /></div>}
      <div className="mt-6 space-y-4">
        <Recherche base="/boutique/cartes" p={{}} suggestions={[...new Set(par("cartes").map((p) => p.titre))]} />
        <TuilesRayons
          comptes={comptes}
          photos={{
            cartes: null,
            scelle: trierProduits(par("scelle"), "nouveautes").find((p) => p.image)?.image ?? null,
            accessoires: trierProduits(par("accessoires"), "nouveautes").find((p) => p.image)?.image ?? null,
            precommandes: precos.find((p) => p.image)?.image ?? null,
          }}
        />
        <OngletsSets cartes={par("cartes")} />
      </div>

      {!vitrine && <p className="mt-8 text-ink-secondary">La boutique ne répond pas pour le moment. Réessaie dans quelques minutes.</p>}
      {vitrine && produits.length === 0 && (
        <div className="mt-10 border border-dashed border-hairline-field p-8 text-center">
          <p className="text-ink">La boutique ouvre bientôt.</p>
          <a href={lienBoutique()} target="_blank" rel="sponsored noopener" className="mt-4 inline-flex h-11 items-center bg-corail px-4 text-sm font-semibold text-canvas">
            Chercher sur CardNexus
          </a>
        </div>
      )}

      <BandeauPrecommandes produits={precos} jours={joursPreco} />
      <Section titre="Nouveautés" produits={nouveautes} />
      <Section titre="Scellé" lien="/boutique/scelle" produits={scelle} />
      <Section titre="Accessoires" lien="/boutique/accessoires" produits={accessoires} />
      <Section titre="Cartes à l'unité" lien="/boutique/cartes" produits={cartes} />
      <Section titre="Pépites" lien="/boutique/cartes?variante=ALT_ART,OVERNUMBERED,SIGNED" produits={pepites} />

      <section className="mt-14 flex flex-col gap-6 border border-hairline bg-surface p-6 sm:flex-row sm:items-center" aria-labelledby="section-vendeur">
        <Image src="/img/boutique/uwutcg.webp" alt="Logo UwUTCG" width={120} height={109} className="shrink-0" />
        <div>
          <h2 id="section-vendeur">Vendu par UwUTCG</h2>
          <p className="mt-2 max-w-2xl text-ink-secondary">
            Plus de 750 ventes sur Cardmarket, noté 5/5 sur Vinted et 97,8 % d&apos;avis positifs sur eBay.
          </p>
          <Link href="/boutique/uwutcg" className="mt-3 inline-block text-sm font-semibold text-arcane hover:underline">Qui est UwUTCG</Link>
        </div>
      </section>

      <BarrePanierMobile />
    </div>
  );
}
