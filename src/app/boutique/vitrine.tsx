import { Search, X } from "lucide-react";
import Image from "next/image";
import { after } from "next/server";
import { MesureGa } from "@/components/mesure-ga";
import { itemGa, paramsArticles } from "@/lib/ga-ecommerce";
import { noterRechercheVide } from "@/lib/boutique-stats-serveur";
import { exigerBoutique } from "@/lib/boutique-acces";
import Link from "@/components/lien";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { jsonLdHtml } from "@/lib/json-ld";
import { lienBoutique } from "@/lib/cardnexus";
import {
  ETATS, LANGUES, NOM_ETAT, NOM_LANGUE, NOM_VARIANTE, TRIS, VARIANTES, compterFacette, filtrerProduits, formatEuros,
  enRupture, lireFiltres, prixMin, stockProduit, texteStock, trierProduits, type Facette, type Filtres, type Langue, type Tri, type TypeArticle,
} from "@/lib/boutique";
import { chargerVitrine, rayonDe, type ExemplaireVitrine, type ProduitVitrine, type Rayon } from "@/lib/boutique-vitrine";
import { resized } from "@/lib/utils";
import { RARITY_LABELS_FR } from "@/lib/domains";
import { BarrePanierMobile, BoutonPanier, FiltrePrix, FiltresMobile, LienPanier } from "./boutons";

export type Params = Record<string, string | string[] | undefined>;

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://riftboundfrance.fr";

export const RAYONS: { cle: Rayon; label: string; court: string; chemin: string }[] = [
  { cle: "cartes", label: "Cartes à l'unité", court: "Cartes", chemin: "/boutique/cartes" },
  { cle: "scelle", label: "Scellé", court: "Scellé", chemin: "/boutique/scelle" },
  { cle: "accessoires", label: "Accessoires", court: "Accessoires", chemin: "/boutique/accessoires" },
  { cle: "precommandes", label: "Précommandes", court: "Précommandes", chemin: "/boutique/precommandes" },
];

/** Accessoires et Précommandes ne paraissent (onglet, tuile) que s'ils ont un article. */
export const rayonsAffiches = (comptes: Record<Rayon, number>) =>
  RAYONS.filter((r) => (r.cle !== "accessoires" && r.cle !== "precommandes") || comptes[r.cle] > 0);

export const comptesRayons = (produits: ProduitVitrine[]) => {
  const comptes: Record<Rayon, number> = { cartes: 0, scelle: 0, accessoires: 0, precommandes: 0 };
  for (const pr of produits) comptes[rayonDe(pr)]++;
  return comptes;
};

// ─── Petits morceaux ───────────────────────────────────────────────────────────

export function Badge({ children, titre, ton = "neutre" }: { children: React.ReactNode; titre?: string; ton?: "neutre" | "or" }) {
  return (
    <span
      title={titre}
      className={`inline-flex h-6 items-center px-1.5 text-xs font-semibold ${ton === "or" ? "bg-corail text-canvas" : "bg-surface-overlay text-ink"}`}
    >
      {children}
    </span>
  );
}

// Les drapeaux du site (`public/img/flags/`, les mêmes que les pays des tournois) :
// l'anglais est britannique, le chinois est celui de la Chine continentale.
const FICHIER_DRAPEAU: Record<Langue, string> = { FR: "fr", EN: "gb", CN: "cn" };

export function Drapeau({ langue, grand = false }: { langue: Langue; grand?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/img/flags/${FICHIER_DRAPEAU[langue]}.svg`}
      alt={NOM_LANGUE[langue]}
      title={NOM_LANGUE[langue]}
      width={grand ? 33 : 21}
      height={grand ? 22 : 14}
      className={`inline-block shrink-0 rounded-[3px] object-cover ring-1 ring-black/25 ${grand ? "h-[22px] w-[33px]" : "h-[14px] w-[21px]"}`}
    />
  );
}

// La gemme imprimée au bas de chaque carte, réduite à 64 px depuis `public/icons/`
// (`public/img/boutique/`) : l'original pèse jusqu'à 120 Ko pour une icône de 16 px.
const GEMME: Record<string, string> = { Common: "commune", Uncommon: "peu-commune", Rare: "rare", Epic: "epique", Showcase: "showcase" };

export function Gemme({ rarete, taille = 16 }: { rarete: string | null; taille?: number }) {
  const fichier = rarete ? GEMME[rarete] : null;
  if (!rarete || !fichier) return null;
  const nom = RARITY_LABELS_FR[rarete] ?? rarete;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/img/boutique/rarete-${fichier}.webp`} alt={nom} title={nom} width={taille} height={taille} className="inline-block shrink-0" style={{ width: taille, height: taille }} />
  );
}

export function Stock({ n, type, precommande = false }: { n: number; type: TypeArticle; precommande?: boolean }) {
  const s = texteStock(n, { type, precommande });
  if (!s) return null;
  return <span className={`text-sm ${s.urgent ? "font-semibold text-corail" : "tabular-nums text-ink-muted"}`}>{s.texte}</span>;
}

export function texteAlt(titre: string, e?: Pick<ExemplaireVitrine, "variant" | "language">): string {
  return [titre, e && e.variant !== "NORMAL" ? NOM_VARIANTE[e.variant] : null, e ? NOM_LANGUE[e.language] : null].filter(Boolean).join(", ");
}

export function dateCourte(d: Date): string {
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", timeZone: "UTC" });
}

// ─── Tuile ─────────────────────────────────────────────────────────────────────

/**
 * Une photo envoyée depuis l'admin (`/api/boutique/images/…`) : un PNG de 1488 × 2078 et plus
 * d'un méga, servi tel quel à une tuile de 190 px. `next/image` la réduit ; les autres sources
 * (images Riot, `/api/decklist-image?…`) gardent leur chemin, l'optimiseur refuse leur requête.
 */
export const estPhotoBoutique = (src: string | null): src is string => !!src?.startsWith("/api/boutique/images/");

export function Tuile({ p, prioritaire = false, className = "" }: { p: ProduitVitrine; prioritaire?: boolean; className?: string }) {
  const langues = [...new Set(p.exemplaires.map((e) => e.language))];
  const variantes = [...new Set(p.exemplaires.map((e) => e.variant))].filter((v) => v !== "NORMAL");
  const prix = prixMin(p);
  const plusieursPrix = new Set(p.exemplaires.map((e) => e.price)).size > 1;
  const stock = stockProduit(p);
  const holo = p.premium || variantes.includes("FOIL");
  const scelle = p.type === "SEALED";
  const photo = estPhotoBoutique(p.image);

  return (
    // Veille du 6 décembre 2026 (docs/DESIGN.MD) : la carte posée dans un cadre avec une
    // marge (play-in, playze), les mêmes lignes sur toutes les tuiles pour que la rangée
    // reste alignée, et une action pleine largeur en bas de chaque tuile (playze).
    <li className={`tuile-produit ${holo ? "tuile-holo" : ""} group relative flex flex-col bg-surface p-3 ${className}`}>
      {/* Une photo faite sur le gabarit produit porte déjà son fond, au format de la tuile :
          posée dans le cadre des cartes, elle faisait un second cadre, et le display n'occupait
          plus que 44 % de la largeur. Elle remplit donc la tuile. */}
      <div className={`tuile-visuel relative overflow-hidden aspect-[744/1039] ${photo ? "" : "bg-canvas p-2.5"}`}>
        {photo ? (
          <Image
            src={p.image!}
            alt={texteAlt(p.titre, p.exemplaires[0])}
            fill
            sizes="(max-width: 640px) 50vw, 260px"
            priority={prioritaire}
            className="object-cover"
          />
        ) : p.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={resized(p.image, 260)}
            alt={texteAlt(p.titre, p.exemplaires[0])}
            loading={prioritaire ? "eager" : "lazy"}
            className="h-full w-full object-contain"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-4xl font-bold text-ink-disabled" aria-hidden="true">
            {p.setCode}
          </span>
        )}
        {(p.isPreorder || (scelle && langues.length === 1)) && (
          <span className="absolute left-2 top-2 flex gap-1">
            {p.isPreorder && <Badge ton="or">Précommande</Badge>}
            {scelle && langues.length === 1 && (
              <span className="inline-flex h-8 items-center gap-1.5 bg-canvas px-2 text-sm font-bold text-ink">
                <Drapeau langue={langues[0]} grand /> {langues[0]}
              </span>
            )}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col pt-3">
        {/* La règle des titres du site (globals.css) met tout h3 à 18 px : le style en
            ligne passe devant, et un nom de carte doit tenir sur une tuile étroite. */}
        <h3 className="titre-bloc line-clamp-2 min-h-[2.6em] font-semibold text-ink" style={{ fontSize: "0.9375rem", lineHeight: "1.3" }}>
          <Link href={`/boutique/${p.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {p.titre}
          </Link>
        </h3>
        <p className="mt-1 flex h-5 items-center gap-1.5 text-xs tabular-nums text-ink-muted">
          {!scelle && <Gemme rarete={p.rarity} taille={14} />}
          {p.isPreorder && p.releaseDate ? `Sortie le ${p.releaseDate.toLocaleDateString("fr-FR", { timeZone: "UTC" })}` : [p.setCode, p.numero].filter(Boolean).join(" ")}
        </p>
        <div className="mt-1 flex h-6 items-center gap-1.5 overflow-hidden">
          {!scelle && langues.map((l) => <Drapeau key={l} langue={l} />)}
          {variantes.map((v) => <Badge key={v}>{NOM_VARIANTE[v]}</Badge>)}
        </div>
        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-2">
          <span className="text-lg font-bold tabular-nums text-ink">
            {prix != null ? <>{plusieursPrix && <span className="text-xs font-normal text-ink-muted">À partir de </span>}{formatEuros(prix)}</> : ""}
          </span>
          {/* En stock mais pas en vente (vente directe coupée) : ni « Épuisé », ni un stock qu'on ne peut pas acheter. */}
          {stock <= 0 && !enRupture(p) ? <span className="text-sm text-ink-muted">Bientôt de retour</span> : <Stock n={stock} type={p.type} precommande={p.isPreorder} />}
        </div>
        {/* Au-dessus du lien qui couvre la tuile : le bouton reste cliquable. */}
        <div className="relative z-10 mt-auto pt-3">
          {p.exemplaires.length === 1 && p.exemplaires[0].action.genre === "panier" ? (
            <BoutonExemplaire p={p} e={p.exemplaires[0]} />
          ) : (
            <Link href={`/boutique/${p.slug}`} className="flex h-11 items-center justify-center border border-arcane px-3 text-sm font-semibold text-arcane hover:bg-arcane/10">
              {stock > 0 && p.exemplaires.length > 1 ? `Voir les ${p.exemplaires.length} exemplaires` : "Voir la fiche"}
            </Link>
          )}
        </div>
      </div>
    </li>
  );
}

// Une seule rangée sur l'accueil, quel que soit le nombre de colonnes (2, 3, 4 puis 5) : sur
// téléphone deux rangs de deux, puis les tuiles en trop se cachent. Avec dix nouveautés sur
// deux rangs et les mêmes produits repris de section en section, l'accueil récitait le catalogue.
export const TAILLE_RANGEE = 5;
const CACHEE_HORS_RANGEE = ["", "", "", "sm:hidden lg:flex", "hidden xl:flex"];

export function Grille({ produits, prioritaires = 0, rangee = false }: { produits: ProduitVitrine[]; prioritaires?: number; rangee?: boolean }) {
  return (
    <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
      {(rangee ? produits.slice(0, TAILLE_RANGEE) : produits).map((p, i) => (
        <Tuile key={p.cle} p={p} prioritaire={i < prioritaires} className={rangee ? CACHEE_HORS_RANGEE[i] : ""} />
      ))}
    </ul>
  );
}

// ─── Vue liste (playsets) ─────────────────────────────────────────────────────

export function BoutonExemplaire({ p, e, choixQuantite = false }: { p: ProduitVitrine; e: ExemplaireVitrine; choixQuantite?: boolean }) {
  const apercu = {
    titre: p.titre,
    details: [p.setCode, p.numero, NOM_LANGUE[e.language], e.condition ? NOM_ETAT[e.condition] : null, e.variant !== "NORMAL" ? NOM_VARIANTE[e.variant] : null].filter(Boolean).join(", "),
    prix: e.price,
    image: p.image ? resized(p.image, 80) : null,
  };
  switch (e.action.genre) {
    case "panier":
      return (
        <BoutonPanier
          listingId={e.id}
          titre={p.titre}
          disponible={Number.isFinite(e.dispo) ? e.dispo : null}
          max={e.maxPerOrder}
          choixQuantite={choixQuantite}
          // La date sur le bouton le faisait passer sur quatre lignes dans le tableau de la fiche
          // (154 px de large, texte de 76 px dans 44) : elle est dans la phrase en dessous.
          verbe={e.isPreorder ? "Précommander" : "Ajouter au panier"}
          apercu={apercu}
        />
      );
    case "cardnexus":
      return e.lien ? (
        <a href={e.lien} target="_blank" rel="sponsored noopener" className="flex h-11 w-full items-center justify-center bg-corail px-4 text-sm font-semibold text-canvas hover:bg-corail-light">
          Acheter sur CardNexus
        </a>
      ) : null;
    case "bientot":
      return <p className="flex h-11 items-center justify-center text-sm text-ink-muted">Bientôt de retour</p>;
    default:
      return <p className="flex h-11 items-center justify-center text-sm text-ink-muted">Épuisé</p>;
  }
}

function Liste({ produits }: { produits: ProduitVitrine[] }) {
  const lignes = produits.flatMap((p) => p.exemplaires.map((e) => ({ p, e })));
  return (
    <ul className="divide-y divide-hairline border border-hairline bg-surface">
      {lignes.map(({ p, e }) => (
        <li key={e.id} className="grid grid-cols-[48px_1fr] items-center gap-x-3 gap-y-2 p-3 md:grid-cols-[48px_1fr_170px_90px_120px_260px]">
          <div className="row-span-2 h-[67px] w-12 overflow-hidden bg-surface-raised md:row-span-1">
            {p.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={resized(p.image, 48)} alt={texteAlt(p.titre, e)} loading="lazy" className="h-full w-full object-contain" />
            )}
          </div>
          <div className="min-w-0">
            <Link href={`/boutique/${p.slug}`} className="block truncate font-semibold text-ink hover:text-arcane">{p.titre}</Link>
            <p className="flex items-center gap-1.5 text-xs tabular-nums text-ink-muted"><Gemme rarete={p.rarity} taille={12} />{[p.setCode, p.numero].filter(Boolean).join(" ")}</p>
          </div>
          <div className="col-start-2 flex flex-wrap items-center gap-1 md:col-start-auto">
            <Drapeau langue={e.language} />
            {e.condition && <Badge titre={NOM_ETAT[e.condition]}>{e.condition}</Badge>}
            {e.variant !== "NORMAL" && <Badge>{NOM_VARIANTE[e.variant]}</Badge>}
          </div>
          <div className="col-span-2 flex items-center justify-between gap-3 md:contents">
            <span className="font-bold tabular-nums text-ink md:text-right">{e.price != null ? formatEuros(e.price) : ""}</span>
            <span className="whitespace-nowrap"><Stock n={e.dispo} type={p.type} precommande={e.isPreorder} /></span>
            <div className="w-56 md:w-auto"><BoutonExemplaire p={p} e={e} choixQuantite /></div>
          </div>
        </li>
      ))}
    </ul>
  );
}

// ─── Filtres ───────────────────────────────────────────────────────────────────

function urlAvec(base: string, p: Params, changement: Params): string {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...p, ...changement })) {
    if (typeof v === "string" && v) q.set(k, v);
  }
  const s = q.toString();
  return s ? `${base}?${s}` : base;
}

function basculer(valeurs: string[], v: string): string | undefined {
  const n = valeurs.includes(v) ? valeurs.filter((x) => x !== v) : [...valeurs, v];
  return n.length ? n.join(",") : undefined;
}

function PanneauFiltres({ base, p, f, produits, rayon }: { base: string; p: Params; f: Filtres; produits: ProduitVitrine[]; rayon: Rayon }) {
  const groupe = (titre: string, facette: Facette, valeurs: string[], nom: (v: string) => string) => {
    const comptes = compterFacette(produits, f, facette);
    const choisies = f[facette] as string[];
    const visibles = valeurs.filter((v) => comptes.has(v) || choisies.includes(v) || produits.some((pr) => facette === "set" ? pr.setCode === v : pr.exemplaires.some((e) => (facette === "langue" ? e.language : facette === "variante" ? e.variant : e.condition) === v)));
    if (visibles.length === 0) return null;
    return (
      <fieldset className="border-b border-hairline pb-5">
        <legend className="mb-2 text-sm font-bold text-ink">{titre}</legend>
        <ul className="flex flex-wrap gap-1.5">
          {visibles.map((v) => {
            const n = comptes.get(v) ?? 0;
            const actif = choisies.includes(v);
            return (
              <li key={v}>
                <Link
                  href={urlAvec(base, p, { [facette]: basculer(choisies, v) })}
                  aria-current={actif ? "true" : undefined}
                  className={`flex min-h-11 items-center gap-1.5 border px-2.5 text-sm md:min-h-8 ${actif ? "border-arcane bg-surface-raised text-ink" : n === 0 ? "border-hairline text-ink-disabled" : "border-hairline-field text-ink-secondary hover:border-arcane hover:text-ink"}`}
                >
                  {facette === "langue" && <Drapeau langue={v as Langue} />}{nom(v)}
                  <span className="tabular-nums text-xs text-ink-muted">({n})</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </fieldset>
    );
  };
  const sets = [...new Set(produits.map((pr) => pr.setCode).filter((s): s is string => !!s))].sort();
  return (
    <div className="space-y-6">
      {groupe("Extension", "set", sets, (v) => v)}
      {groupe("Langue", "langue", [...LANGUES], (v) => NOM_LANGUE[v as keyof typeof NOM_LANGUE])}
      {rayon === "cartes" && groupe("Variante", "variante", [...VARIANTES], (v) => NOM_VARIANTE[v as keyof typeof NOM_VARIANTE])}
      {rayon === "cartes" && groupe("État", "etat", [...ETATS], (v) => `${v} · ${NOM_ETAT[v as keyof typeof NOM_ETAT]}`)}
      <form method="get" action={base} className="space-y-2">
        {Object.entries(p).filter(([k]) => k !== "prixMin" && k !== "prixMax").map(([k, v]) => typeof v === "string" && <input key={k} type="hidden" name={k} value={v} />)}
        <p className="text-sm font-semibold text-ink">Prix (€)</p>
        <FiltrePrix
          min={typeof p.prixMin === "string" ? p.prixMin : ""}
          max={typeof p.prixMax === "string" ? p.prixMax : ""}
          plafond={Math.max(1, Math.ceil(Math.max(0, ...produits.flatMap((pr) => pr.exemplaires.map((e) => e.price ?? 0))) / 100))}
        />
      </form>
      <Link
        href={urlAvec(base, p, { stock: f.stock ? undefined : "1" })}
        aria-current={f.stock ? "true" : undefined}
        className="flex min-h-11 items-center gap-3 px-2 text-sm text-ink-secondary hover:bg-surface-raised hover:text-ink md:min-h-9"
      >
        <span className={`flex h-4 w-4 items-center justify-center border ${f.stock ? "border-arcane bg-arcane" : "border-hairline-field"}`} aria-hidden="true">
          {f.stock && <span className="h-1.5 w-1.5 rounded-sm bg-canvas" />}
        </span>
        En stock uniquement
      </Link>
    </div>
  );
}

function ChipsActifs({ base, p, f }: { base: string; p: Params; f: Filtres }) {
  const chips: { label: string; href: string }[] = [];
  for (const facette of ["set", "langue", "variante", "etat"] as const) {
    for (const v of f[facette] as string[]) {
      const label = facette === "langue" ? NOM_LANGUE[v as keyof typeof NOM_LANGUE] : facette === "variante" ? NOM_VARIANTE[v as keyof typeof NOM_VARIANTE] : v;
      chips.push({ label, href: urlAvec(base, p, { [facette]: basculer(f[facette] as string[], v) }) });
    }
  }
  if (f.prixMin != null || f.prixMax != null) {
    chips.push({
      label: `${f.prixMin != null ? formatEuros(f.prixMin) : "0 €"} à ${f.prixMax != null ? formatEuros(f.prixMax) : "∞"}`,
      href: urlAvec(base, p, { prixMin: undefined, prixMax: undefined }),
    });
  }
  if (f.stock) chips.push({ label: "En stock", href: urlAvec(base, p, { stock: undefined }) });
  if (f.q) chips.push({ label: `« ${f.q} »`, href: urlAvec(base, p, { q: undefined }) });
  if (chips.length === 0) return null;
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      {chips.map((c) => (
        <Link key={c.href + c.label} href={c.href} className="inline-flex h-9 items-center gap-1.5 bg-surface-raised px-3 text-sm text-ink hover:bg-surface-overlay" aria-label={`Retirer le filtre ${c.label}`}>
          {c.label} <X className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      ))}
      <Link href={urlAvec(base, {}, { vue: typeof p.vue === "string" ? p.vue : undefined, tri: typeof p.tri === "string" ? p.tri : undefined })} className="text-sm text-arcane underline">
        Tout effacer
      </Link>
    </div>
  );
}

const NOM_TRI: Record<Tri, string> = {
  nouveautes: "Nouveautés",
  prix: "Prix croissant",
  "prix-desc": "Prix décroissant",
  ventes: "Meilleures ventes",
  numero: "Numéro de collection",
};

/** Le tri est un vrai formulaire : il marche sans JavaScript, et se valide d'un clic. */
function BarreTri({ base, p, tri, rayon }: { base: string; p: Params; tri: Tri; rayon: Rayon }) {
  const tris = TRIS.filter((t) => t !== "numero" || rayon === "cartes");
  return (
    <form method="get" action={base} className="flex items-center gap-2">
      {Object.entries(p).filter(([k]) => k !== "tri").map(([k, v]) => typeof v === "string" && <input key={k} type="hidden" name={k} value={v} />)}
      <label htmlFor="tri" className="sr-only">Trier</label>
      <select id="tri" name="tri" defaultValue={tri} className="h-11 min-w-0 max-w-40 border border-hairline-field bg-surface px-2 text-sm text-ink md:h-9">
        {tris.map((t) => <option key={t} value={t}>{NOM_TRI[t]}</option>)}
      </select>
      <button className="h-11 bg-surface-raised px-3 text-sm text-ink md:h-9">Trier</button>
    </form>
  );
}

export function Recherche({ base, p, suggestions }: { base: string; p: Params; suggestions: string[] }) {
  return (
    <form method="get" action={base} role="search" className="flex w-full max-w-xl gap-2">
      {Object.entries(p).filter(([k]) => k === "vue" || k === "tri").map(([k, v]) => typeof v === "string" && <input key={k} type="hidden" name={k} value={v} />)}
      <label htmlFor="recherche-boutique" className="sr-only">Chercher dans la boutique</label>
      <input
        id="recherche-boutique"
        name="q"
        type="search"
        list="suggestions-boutique"
        defaultValue={typeof p.q === "string" ? p.q : ""}
        placeholder="Nom d'une carte ou d'un produit"
        className="h-11 min-w-0 flex-1 border border-hairline-field bg-surface px-3 text-ink"
      />
      <datalist id="suggestions-boutique">
        {suggestions.slice(0, 300).map((s) => <option key={s} value={s} />)}
      </datalist>
      <button className="inline-flex h-11 items-center gap-2 bg-arcane px-4 text-sm font-semibold text-canvas">
        <Search className="h-4 w-4" aria-hidden="true" /> Chercher
      </button>
    </form>
  );
}

// ─── En-tête commun ─────────────────────────────────────────────────────────────

export function EnteteBoutique({ titre, intro, fil }: { titre: string; intro?: string; fil: { name: string; href: string }[] }) {
  return (
    <>
      <Breadcrumbs items={fil} />
      <header className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-[clamp(40px,5vw,64px)] font-black leading-[0.95] tracking-[-0.02em] text-ink">{titre}</h1>
          {intro && <p className="mt-2 text-ink-secondary">{intro}</p>}
        </div>
        <div className="hidden md:block"><LienPanier /></div>
      </header>
    </>
  );
}


export function NavRayons({ actif, comptes }: { actif: Rayon | null; comptes: Record<Rayon, number> }) {
  return (
    <nav aria-label="Rayons" className="flex gap-1 overflow-x-auto border-b border-hairline">
      {rayonsAffiches(comptes).map((r) => (
        <Link
          key={r.cle}
          href={r.chemin}
          aria-current={r.cle === actif ? "page" : undefined}
          className={`-mb-px flex h-11 shrink-0 items-center gap-2 border-b-2 px-4 text-sm font-semibold ${r.cle === actif ? "border-arcane text-ink" : "border-transparent text-ink-muted hover:text-ink"}`}
        >
          <span className="sm:hidden">{r.court}</span><span className="hidden sm:inline">{r.label}</span>
          <span className="text-xs font-normal tabular-nums text-ink-muted">{comptes[r.cle]}</span>
        </Link>
      ))}
    </nav>
  );
}

export function jsonLdProduits(produits: ProduitVitrine[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: produits.slice(0, 60).map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/boutique/${p.slug}`, name: p.titre })),
  };
}

// ─── Page de rayon ─────────────────────────────────────────────────────────────

export async function PageRayon({ rayon, p }: { rayon: Rayon; p: Params }) {
  await exigerBoutique();
  const base = RAYONS.find((r) => r.cle === rayon)!.chemin;
  const vitrine = await chargerVitrine();
  const tous = vitrine?.produits ?? [];
  const comptes = comptesRayons(tous);
  const duRayon = tous.filter((pr) => rayonDe(pr) === rayon);
  const f = lireFiltres(p);
  const tri: Tri = (TRIS as readonly string[]).includes(p.tri as string) ? (p.tri as Tri) : rayon === "precommandes" ? "nouveautes" : "nouveautes";
  let produits = trierProduits(filtrerProduits(duRayon, f), tri, { ventes: (pr) => pr.ventes, numero: (pr) => pr.riftboundId ?? pr.titre });
  // Les précommandes se lisent dans l'ordre des sorties, la plus proche d'abord.
  if (rayon === "precommandes" && !p.tri) {
    produits = [...produits].sort((a, b) => (a.releaseDate?.getTime() ?? Infinity) - (b.releaseDate?.getTime() ?? Infinity));
  }
  // Ce que les clients cherchent et qu'on n'a pas : noté après la réponse, sans la ralentir.
  if (f.q && produits.length === 0) after(() => noterRechercheVide(f.q));
  const vue = p.vue === "liste" && rayon === "cartes" ? "liste" : "grille";
  const actifs = f.set.length + f.langue.length + f.variante.length + f.etat.length + (f.stock ? 1 : 0) + (f.prixMin != null || f.prixMax != null ? 1 : 0);
  const titre = RAYONS.find((r) => r.cle === rayon)!.label;
  const filtres = <PanneauFiltres base={base} p={p} f={f} produits={duRayon} rayon={rayon} />;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-28 pt-10 sm:px-6 md:pb-16">
      {produits.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLdProduits(produits)) }} />}
      {produits.length > 0 && (
        <MesureGa
          nom="view_item_list"
          cle={`${rayon}|${JSON.stringify(p)}`}
          params={paramsArticles(
            produits.slice(0, 20).map((pr) => itemGa({ id: pr.exemplaires[0]?.id ?? pr.cle, titre: pr.titre, prix: prixMin(pr), categorie: RAYONS.find((r) => r.cle === rayon)!.label })),
            { item_list_name: RAYONS.find((r) => r.cle === rayon)!.label },
          )}
        />
      )}
      <EnteteBoutique
        titre={titre}
        intro={rayon === "precommandes" ? "Payées à la commande, expédiées dès que le stock arrive. Les dates sont celles annoncées par l'éditeur." : undefined}
        fil={[{ name: "Boutique", href: "/boutique" }, { name: titre, href: base }]}
      />
      <div className="mt-6 space-y-4">
        <NavRayons actif={rayon} comptes={comptes} />
        <Recherche base={base} p={p} suggestions={[...new Set(duRayon.map((pr) => pr.titre))]} />
      </div>

      {!vitrine && <p className="mt-8 text-ink-secondary">La boutique ne répond pas pour le moment. Réessaie dans quelques minutes.</p>}

      {vitrine && (
        <div className="mt-8 grid gap-8 md:grid-cols-[220px_1fr]">
          <aside className="hidden md:block" aria-label="Filtres">
            <div className="sticky top-24">{filtres}</div>
          </aside>

          <section aria-label="Résultats" className="min-w-0">
            <div className="sticky top-16 z-20 -mx-4 mb-4 flex items-center justify-between gap-2 bg-canvas px-4 py-2 md:static md:mx-0 md:bg-transparent md:p-0">
              <FiltresMobile actifs={actifs} resultats={produits.length}>{filtres}</FiltresMobile>
              <p className="hidden text-sm tabular-nums text-ink-muted md:block">{produits.length} résultat{produits.length > 1 ? "s" : ""}</p>
              <div className="flex items-center gap-2">
                {rayon === "cartes" && (
                  <div className="hidden gap-1 bg-surface p-1 sm:flex" role="group" aria-label="Affichage">
                    <Link href={urlAvec(base, p, { vue: undefined })} aria-current={vue === "grille" ? "true" : undefined} className={`px-2.5 py-1 text-sm ${vue === "grille" ? "bg-surface-raised text-ink" : "text-ink-muted"}`}>Grille</Link>
                    <Link href={urlAvec(base, p, { vue: "liste" })} aria-current={vue === "liste" ? "true" : undefined} className={`px-2.5 py-1 text-sm ${vue === "liste" ? "bg-surface-raised text-ink" : "text-ink-muted"}`}>Liste</Link>
                  </div>
                )}
                <BarreTri base={base} p={p} tri={tri} rayon={rayon} />
              </div>
            </div>
            <ChipsActifs base={base} p={p} f={f} />

            {produits.length === 0 ? (
              <div className="border border-dashed border-hairline-field p-8 text-center">
                <p className="text-ink">{duRayon.length === 0 ? "Ce rayon est vide pour l'instant." : "Aucun article ne correspond."}</p>
                {f.q && duRayon.length > 0 && (
                  <p className="mt-2 text-sm text-ink-secondary">Vérifie l&apos;orthographe, ou cherche un mot plus court.</p>
                )}
                <a href={lienBoutique(f.q || undefined)} target="_blank" rel="sponsored noopener" className="mt-4 inline-flex h-11 items-center bg-corail px-4 text-sm font-semibold text-canvas">
                  Chercher sur CardNexus
                </a>
              </div>
            ) : vue === "liste" ? (
              <Liste produits={produits} />
            ) : (
              <Grille produits={produits} prioritaires={4} />
            )}

            <div className="mt-10 space-y-2 border-t border-hairline pt-6">
              <p className="text-sm text-ink-secondary">
                Pas trouvé ?{" "}
                <a href={lienBoutique(f.q || undefined)} target="_blank" rel="sponsored noopener" className="font-semibold text-arcane underline">Chercher sur CardNexus</a>
              </p>
            </div>
          </section>
        </div>
      )}
      <BarrePanierMobile />
    </div>
  );
}

// Relevés à la main sur les profils d'Allan, jamais recopiés avis par avis : afficher
// des avis choisis oblige (art. L. 111-7-2) à dire leur date et leur contrôle, et n'en
// montrer que les bons tromperait. La note et le lien vers le profil se vérifient ; pas de
// lien vers Cardmarket, où le site ne renvoie jamais (choix d'Allan, 14 décembre 2026).
// ponytail: chiffres figés, à relever à la main.
const AVIS_PLATEFORMES = [
  { plateforme: "Cardmarket", note: "5/5", detail: "751 ventes, 100 % d'avis excellents", url: null },
  { plateforme: "Vinted", note: "5/5", detail: "71 évaluations", url: "https://www.vinted.fr/member/251691495?tab=feedback" },
  { plateforme: "eBay", note: "97,8 %", detail: "d'évaluations positives, 179 avis", url: "https://www.ebay.fr/fdbk/feedback_profile/uwu.tcg" },
];
const AVIS_RELEVES_LE = "10 décembre 2026";

export function AvisAcheteurs() {
  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-3">
        {AVIS_PLATEFORMES.map((a) => (
          <li key={a.plateforme} className="border border-hairline bg-surface p-5">
            <p className="text-sm text-ink-secondary">{a.plateforme}</p>
            <p className="mt-1 text-3xl font-semibold tabular-nums text-ink">{a.note}</p>
            <p className="text-sm text-ink-secondary">{a.detail}</p>
            {a.url && (
              <a href={a.url} target="_blank" rel="noopener" className="mt-3 inline-block text-sm font-semibold text-arcane hover:underline">
                Voir les avis sur {a.plateforme}
              </a>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[13px] text-ink-secondary">
        Notes relevées le {AVIS_RELEVES_LE} sur nos profils vendeur. Les avis vivent sur chaque plateforme, sans tri de notre part.
      </p>
    </>
  );
}
