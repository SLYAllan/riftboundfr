import type { Metadata } from "next";
import type { Prisma, ShopListing } from "@prisma/client";
import { Breadcrumbs } from "@/components/breadcrumbs";
import Link from "@/components/lien";
import { metaTraduite } from "@/lib/i18n-server";
import { prisma, safeQuery } from "@/lib/prisma";
import { jsonLdHtml } from "@/lib/json-ld";
import { lienArticleBoutique, lienBoutique } from "@/lib/cardnexus";
import { reglages, versArticle } from "@/lib/boutique-serveur";
import {
  ETATS, LANGUES, NOM_ETAT, NOM_LANGUE, NOM_VARIANTE, VARIANTES, actionArticle, formatEuros, stockDisponible,
  type ActionArticle, type Etat, type Langue, type Variante,
} from "@/lib/boutique";
import { resized } from "@/lib/utils";
import { BarrePanierMobile, BoutonPanier, LienPanier } from "./boutons";

const metadata: Metadata = {
  title: { absolute: "Boutique Riftbound : cartes à l'unité, scellé, précommandes - Riftbound France" },
  description:
    "Cartes Riftbound à l'unité, boosters et displays vendus par UwUTCG et expédiés depuis la France. Précommandes des prochaines extensions.",
  alternates: { canonical: "/boutique" },
};
export const generateMetadata = () => metaTraduite(metadata);

const RAYONS = [
  { cle: "cartes", label: "Cartes à l'unité", court: "Cartes" },
  { cle: "scelle", label: "Scellé", court: "Scellé" },
  { cle: "precommandes", label: "Précommandes", court: "Précommandes" },
] as const;
type Rayon = (typeof RAYONS)[number]["cle"];

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://riftboundfrance.fr";

interface Params { rayon?: string; set?: string; langue?: string; variante?: string; etat?: string; stock?: string; tri?: string }

function url(p: Params, changement: Partial<Params>): string {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...p, ...changement })) if (v) q.set(k, v);
  const s = q.toString();
  return s ? `/boutique?${s}` : "/boutique";
}

type Article = ShopListing & { card: { riftboundId: string } | null };
interface Affiche { a: Article; action: ActionArticle; lien: string | null; dispo: number }

/** Le numéro imprimé d'une carte (« 164a ») tiré de son identifiant (« ogn-164a-298 »). */
function numeroImprime(a: Article): string | null {
  return a.card?.riftboundId.split("-")[1]?.replace(/^0+(?=\d)/, "") ?? null;
}

// ─── Morceaux d'interface ─────────────────────────────────────────────────────

function Pastille({ actif, href, children, compte }: { actif: boolean; href: string; children: React.ReactNode; compte?: number }) {
  return (
    <Link
      href={href}
      aria-current={actif ? "true" : undefined}
      className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm transition-colors ${
        actif ? "border-arcane bg-arcane text-canvas" : "border-hairline-field text-ink-secondary hover:border-hairline-strong hover:text-ink"
      }`}
    >
      {children}
      {compte != null && <span className={`tabular-nums text-xs ${actif ? "text-canvas" : "text-ink-muted"}`}>{compte}</span>}
    </Link>
  );
}

function Filtres({ p, facettes, rayon }: { p: Params; facettes: Facettes; rayon: Rayon }) {
  const groupe = (titre: string, cle: keyof Params, valeurs: [string, string, number][]) =>
    valeurs.length > 1 || p[cle] ? (
      <div>
        <p className="mb-2 text-sm font-semibold text-ink">{titre}</p>
        <div className="flex flex-wrap gap-1.5">
          {valeurs.map(([v, label, n]) => (
            <Pastille key={v} actif={p[cle] === v} href={url(p, { [cle]: p[cle] === v ? undefined : v })} compte={n}>{label}</Pastille>
          ))}
        </div>
      </div>
    ) : null;
  const actifs = (["set", "langue", "variante", "etat", "stock"] as const).filter((k) => p[k]).length;
  return (
    <div className="space-y-5">
      {groupe("Extension", "set", facettes.set)}
      {groupe("Langue", "langue", facettes.langue)}
      {rayon === "cartes" && groupe("État", "etat", facettes.etat)}
      {rayon === "cartes" && groupe("Variante", "variante", facettes.variante)}
      <div>
        <Pastille actif={!!p.stock} href={url(p, { stock: p.stock ? undefined : "1" })}>En stock seulement</Pastille>
      </div>
      {actifs > 0 && (
        <Link href={url({}, { rayon: p.rayon })} className="inline-block text-sm text-arcane underline">Effacer les filtres</Link>
      )}
    </div>
  );
}

function Bouton({ x }: { x: Affiche }) {
  const { a, action, lien } = x;
  if (action.genre === "panier") {
    return <BoutonPanier listingId={a.id} titre={a.title} disponible={Number.isFinite(x.dispo) ? x.dispo : null} large verbe={a.isPreorder ? "Précommander" : "Ajouter"} />;
  }
  if (action.genre === "cardnexus" && lien) {
    return (
      <a href={lien} target="_blank" rel="sponsored noopener" className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-gold px-3 text-sm font-semibold text-canvas hover:bg-gold-light">
        Acheter sur CardNexus
      </a>
    );
  }
  if (action.genre === "cardmarket" && lien) {
    return (
      <a href={lien} target="_blank" rel="sponsored noopener" className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-hairline-field px-3 text-sm font-semibold text-ink hover:bg-surface-raised">
        Voir sur Cardmarket
      </a>
    );
  }
  return (
    <span className="inline-flex h-10 w-full items-center justify-center text-sm text-ink-muted">
      {action.genre === "bientot" ? "Bientôt de retour" : "Épuisé"}
    </span>
  );
}

function Stock({ x }: { x: Affiche }) {
  if (!Number.isFinite(x.dispo)) return null;
  if (x.dispo === 0) return <span className="text-sm text-ink-muted">Épuisé</span>;
  if (x.dispo === 1) return <span className="text-sm font-semibold text-gold">Dernier exemplaire</span>;
  return <span className="text-sm tabular-nums text-ink-muted">{x.dispo} en stock</span>;
}

function Etiquette({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <span title={titre} className="inline-flex h-6 items-center rounded border border-hairline-field px-1.5 text-xs font-semibold text-ink-secondary">
      {children}
    </span>
  );
}

function Miniature({ src, alt, largeur }: { src: string | undefined; alt: string; largeur: number }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={resized(src, largeur)} alt={alt} loading="lazy" className="h-full w-full object-contain" />
  ) : null;
}

/** Les cartes à l'unité en lignes : on les parcourt comme une liste de prix, pas comme une galerie. */
function ListeCartes({ articles }: { articles: Affiche[] }) {
  return (
    <ul className="divide-y divide-hairline rounded-xl border border-hairline bg-surface">
      <li aria-hidden="true" className="hidden grid-cols-[56px_1fr_150px_100px_140px_190px] items-center gap-4 px-4 py-2 text-xs text-ink-muted lg:grid">
        <span /><span>Carte</span><span>Langue, état</span><span className="text-right">Prix</span><span>Stock</span><span />
      </li>
      {articles.map((x) => {
        const { a } = x;
        const numero = numeroImprime(a);
        return (
          <li key={a.id} className="grid grid-cols-[56px_1fr] items-center gap-x-4 gap-y-2 px-4 py-3 lg:grid-cols-[56px_1fr_150px_100px_140px_190px]">
            <div className="row-span-2 h-[78px] w-14 overflow-hidden rounded bg-surface-raised lg:row-span-1">
              <Miniature src={a.images[0]} alt={a.title} largeur={56} />
            </div>
            <div className="min-w-0">
              <p className="truncate font-semibold text-ink">{a.title}</p>
              <p className="text-sm tabular-nums text-ink-muted">{[a.setCode, numero].filter(Boolean).join(" ")}</p>
            </div>
            <div className="col-start-2 flex flex-wrap items-center gap-1.5 lg:col-start-auto">
              <Etiquette titre={NOM_LANGUE[a.language]}>{a.language}</Etiquette>
              {a.condition && <Etiquette titre={NOM_ETAT[a.condition]}>{a.condition}</Etiquette>}
              {a.variant !== "NORMAL" && <Etiquette titre={NOM_VARIANTE[a.variant]}>{NOM_VARIANTE[a.variant]}</Etiquette>}
              {/* Sur téléphone, le stock rejoint les étiquettes : la ligne du bas garde le prix et le bouton. */}
              <span className="ml-1 lg:hidden"><Stock x={x} /></span>
            </div>
            <div className="col-span-2 flex items-center justify-between gap-3 lg:contents">
              <span className="text-lg font-bold tabular-nums text-ink lg:text-right" style={{ fontFamily: "var(--font-rubik)" }}>
                {a.price != null ? formatEuros(a.price) : ""}
              </span>
              <span className="hidden whitespace-nowrap lg:inline"><Stock x={x} /></span>
              <div className="w-44 lg:w-auto"><Bouton x={x} /></div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Le scellé se choisit à l'œil : peu d'articles, de grandes vignettes. */
function GrilleScelle({ articles }: { articles: Affiche[] }) {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {articles.map((x) => (
        <li key={x.a.id} className="flex flex-col overflow-hidden rounded-xl border border-hairline bg-surface">
          <div className="flex aspect-[4/3] items-center justify-center bg-surface-raised p-4">
            {x.a.images[0] ? <Miniature src={x.a.images[0]} alt={x.a.title} largeur={400} /> : (
              <span className="text-5xl font-bold text-ink-disabled" style={{ fontFamily: "var(--font-rubik)" }} aria-hidden="true">{x.a.setCode ?? ""}</span>
            )}
          </div>
          <div className="flex flex-1 flex-col gap-3 p-4">
            <div>
              <h2 className="titre-bloc text-lg font-semibold leading-snug text-ink">{x.a.title}</h2>
              <p className="mt-1 text-sm text-ink-muted">{[x.a.setCode, NOM_LANGUE[x.a.language]].filter(Boolean).join(", ")}</p>
            </div>
            <div className="mt-auto flex items-baseline justify-between gap-3">
              <span className="text-2xl font-bold tabular-nums text-ink" style={{ fontFamily: "var(--font-rubik)" }}>
                {x.a.price != null ? formatEuros(x.a.price) : ""}
              </span>
              <Stock x={x} />
            </div>
            <Bouton x={x} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Une précommande se lit par sa date de sortie et ses places : ce sont elles qu'on met en avant. */
function ListePrecommandes({ articles }: { articles: Affiche[] }) {
  return (
    <ul className="space-y-4">
      {articles.map((x) => {
        const { a } = x;
        const date = a.releaseDate;
        const places = a.preorderLimit != null ? { reste: x.dispo, total: a.preorderLimit } : null;
        return (
          <li key={a.id} className="grid gap-5 rounded-xl border border-hairline bg-surface p-4 sm:grid-cols-[120px_1fr_220px] sm:items-center sm:p-5">
            <div className="flex items-center gap-4 sm:block sm:text-center">
              {date ? (
                <time dateTime={date.toISOString().slice(0, 10)} className="block" style={{ fontFamily: "var(--font-rubik)" }}>
                  <span className="block text-5xl font-bold leading-none tabular-nums text-gold">{date.getUTCDate()}</span>
                  <span className="mt-1 block text-sm text-ink-secondary">
                    {date.toLocaleDateString("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" })}
                  </span>
                </time>
              ) : <span className="text-sm text-ink-muted">Date à venir</span>}
            </div>
            <div className="min-w-0">
              <h2 className="titre-bloc text-lg font-semibold text-ink">{a.title}</h2>
              <p className="mt-1 text-sm text-ink-muted">
                {[a.setCode, NOM_LANGUE[a.language]].filter(Boolean).join(", ")}. Payée à la commande, expédiée dès réception du stock.
              </p>
              {places && (
                <div className="mt-3 max-w-sm">
                  <div className="h-1.5 overflow-hidden rounded-full bg-surface-raised" role="presentation">
                    <div className="h-full rounded-full bg-gold" style={{ width: `${Math.round(((places.total - places.reste) / places.total) * 100)}%` }} />
                  </div>
                  <p className="mt-1.5 text-sm tabular-nums text-ink-secondary">
                    {places.reste === 0 ? "Plus de place" : `${places.reste} place${places.reste > 1 ? "s" : ""} sur ${places.total}`}
                  </p>
                </div>
              )}
            </div>
            <div className="space-y-2">
              <p className="text-2xl font-bold tabular-nums text-ink sm:text-right" style={{ fontFamily: "var(--font-rubik)" }}>
                {a.price != null ? formatEuros(a.price) : ""}
              </p>
              <Bouton x={x} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────────

interface Facettes { set: [string, string, number][]; langue: [string, string, number][]; etat: [string, string, number][]; variante: [string, string, number][] }

function compter<T extends string>(liste: Affiche[], cle: (a: Article) => T | null, ordre: readonly T[] | null, nom: (v: T) => string): [string, string, number][] {
  const n = new Map<T, number>();
  for (const x of liste) {
    const v = cle(x.a);
    if (v) n.set(v, (n.get(v) ?? 0) + 1);
  }
  const valeurs = ordre ? ordre.filter((v) => n.has(v)) : [...n.keys()].sort();
  return valeurs.map((v) => [v, nom(v), n.get(v)!]);
}

export default async function Boutique({ searchParams }: { searchParams: Promise<Params> }) {
  const p = await searchParams;
  const r = await safeQuery(() => reglages(), null, "réglages boutique");
  const rayon: Rayon = RAYONS.some((o) => o.cle === p.rayon) ? (p.rayon as Rayon) : "cartes";

  const where: Prisma.ShopListingWhereInput = { status: { in: ["AVAILABLE", "SOLD_OUT"] } };
  const tous = await safeQuery(
    () => prisma.shopListing.findMany({ where, orderBy: { createdAt: "desc" }, take: 2000, include: { card: { select: { riftboundId: true } } } }),
    [] as Article[],
    "articles boutique",
  );

  const visibles: Record<Rayon, Affiche[]> = { cartes: [], scelle: [], precommandes: [] };
  if (r) {
    for (const a of tous) {
      const action = actionArticle(versArticle(a), r);
      if (!action) continue;
      const x: Affiche = {
        a, action, dispo: stockDisponible(a),
        lien: action.genre === "cardnexus" ? lienArticleBoutique(a) : action.genre === "cardmarket" ? action.url : null,
      };
      visibles[a.isPreorder ? "precommandes" : a.type === "SEALED" ? "scelle" : "cartes"].push(x);
    }
  }

  const duRayon = visibles[rayon];
  const facettes: Facettes = {
    set: compter(duRayon, (a) => a.setCode, null, (v) => v),
    langue: compter(duRayon, (a) => a.language, LANGUES, (v: Langue) => NOM_LANGUE[v]),
    etat: compter(duRayon, (a) => a.condition, ETATS, (v: Etat) => v),
    variante: compter(duRayon, (a) => a.variant, VARIANTES, (v: Variante) => NOM_VARIANTE[v]),
  };
  let articles = duRayon.filter((x) =>
    (!p.set || x.a.setCode === p.set) &&
    (!p.langue || x.a.language === p.langue) &&
    (!p.variante || x.a.variant === p.variante) &&
    (!p.etat || x.a.condition === p.etat) &&
    (!p.stock || x.action.genre === "panier" || x.action.genre === "cardnexus" || x.action.genre === "cardmarket"),
  );
  if (p.tri === "prix" || p.tri === "prix-desc") {
    const sens = p.tri === "prix" ? 1 : -1;
    articles = [...articles].sort((x, y) => sens * ((x.a.price ?? Infinity) - (y.a.price ?? Infinity)));
  }

  const vendusIci = articles.filter((x) => x.a.price != null && (x.action.genre === "panier" || x.action.genre === "epuise"));
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Boutique Riftbound France",
    itemListElement: vendusIci.slice(0, 100).map((x, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Product",
        name: x.a.title,
        ...(x.a.images[0] ? { image: x.a.images[0].startsWith("/") ? `${SITE}${x.a.images[0]}` : x.a.images[0] } : {}),
        offers: {
          "@type": "Offer",
          price: (x.a.price! / 100).toFixed(2),
          priceCurrency: "EUR",
          url: `${SITE}${url({}, { rayon })}`,
          availability: x.a.isPreorder
            ? "https://schema.org/PreOrder"
            : x.action.genre === "panier" ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
          ...(x.a.condition ? { itemCondition: x.a.condition === "MT" || x.a.condition === "NM" ? "https://schema.org/NewCondition" : "https://schema.org/UsedCondition" } : {}),
          seller: { "@type": "Organization", name: "UwUTCG" },
        },
      },
    })),
  };

  const filtresActifs = (["set", "langue", "variante", "etat", "stock"] as const).filter((k) => p[k]).length;
  const tris = [["", "Nouveautés"], ["prix", "Moins cher"], ["prix-desc", "Plus cher"]] as const;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-28 pt-10 sm:px-6 md:pb-16">
      {vendusIci.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }} />}
      <Breadcrumbs items={[{ name: "Boutique", href: "/boutique" }]} />

      <header className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-bold text-ink sm:text-4xl" style={{ fontFamily: "var(--font-rubik)" }}>Boutique</h1>
          <p className="mt-2 text-ink-secondary">
            Vendu par UwUTCG. Certains liens sont affiliés : Riftbound France touche une commission, sans surcoût pour toi.
          </p>
        </div>
        <div className="hidden md:block"><LienPanier /></div>
      </header>

      <nav className="mt-8 grid grid-cols-3 gap-1 rounded-xl bg-surface p-1 sm:inline-grid sm:w-auto" aria-label="Rayons">
        {RAYONS.filter((o) => o.cle !== "precommandes" || r?.preordersEnabled).map((o) => (
          <Link
            key={o.cle}
            href={url({}, { rayon: o.cle })}
            aria-current={o.cle === rayon ? "page" : undefined}
            className={`flex flex-col items-center justify-center rounded-lg px-3 py-2 text-center text-sm font-semibold sm:flex-row sm:gap-2 sm:px-5 ${
              o.cle === rayon ? "bg-surface-raised text-ink" : "text-ink-muted hover:text-ink"
            }`}
          >
            <span className="sm:hidden">{o.court}</span><span className="hidden sm:inline">{o.label}</span>
            <span className="text-xs font-normal tabular-nums text-ink-muted">{visibles[o.cle].length}</span>
          </Link>
        ))}
      </nav>

      {!r && <p className="mt-8 text-ink-secondary">La boutique ne répond pas pour le moment. Réessaie dans quelques minutes.</p>}

      {r && (
        <div className={`mt-8 grid gap-8 ${rayon === "precommandes" ? "" : "md:grid-cols-[220px_1fr]"}`}>
          {rayon !== "precommandes" && (
            <>
              <aside className="hidden md:block" aria-label="Filtres">
                <div className="sticky top-24"><Filtres p={p} facettes={facettes} rayon={rayon} /></div>
              </aside>
              <details className="rounded-xl border border-hairline bg-surface md:hidden">
                <summary className="flex h-12 cursor-pointer items-center px-4 font-semibold text-ink">
                  Filtres{filtresActifs ? ` (${filtresActifs})` : ""}
                </summary>
                <div className="border-t border-hairline p-4"><Filtres p={p} facettes={facettes} rayon={rayon} /></div>
              </details>
            </>
          )}

          <section aria-label="Articles" className="min-w-0">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-ink-muted tabular-nums">
                {articles.length} article{articles.length > 1 ? "s" : ""}
              </p>
              {rayon !== "precommandes" && (
                <div className="flex gap-1 rounded-lg bg-surface p-1" role="group" aria-label="Trier">
                  {tris.map(([v, label]) => (
                    <Link
                      key={v}
                      href={url(p, { tri: v || undefined })}
                      aria-current={(p.tri ?? "") === v ? "true" : undefined}
                      className={`whitespace-nowrap rounded-md px-2.5 py-1.5 text-sm ${(p.tri ?? "") === v ? "bg-surface-raised text-ink" : "text-ink-muted hover:text-ink"}`}
                    >
                      {label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {articles.length === 0 ? (
              <div className="rounded-xl border border-dashed border-hairline-field p-8 text-center">
                <p className="text-ink-secondary">
                  {duRayon.length === 0 ? "Ce rayon est vide pour l'instant." : "Aucun article ne correspond à ces filtres."}
                </p>
                {filtresActifs > 0 && (
                  <Link href={url({}, { rayon })} className="mt-3 inline-block text-sm text-arcane underline">Effacer les filtres</Link>
                )}
              </div>
            ) : rayon === "cartes" ? (
              <ListeCartes articles={articles} />
            ) : rayon === "scelle" ? (
              <GrilleScelle articles={articles} />
            ) : (
              <ListePrecommandes articles={articles} />
            )}

            <p className="mt-8 text-sm text-ink-secondary">
              Pas trouvé ce que tu cherches ?{" "}
              <a href={lienBoutique()} target="_blank" rel="sponsored noopener" className="font-semibold text-arcane underline">
                Chercher sur CardNexus
              </a>
            </p>
          </section>
        </div>
      )}
      <BarrePanierMobile />
    </div>
  );
}
