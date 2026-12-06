import { promises as fs } from "fs";
import path from "path";
import type { Metadata } from "next";
import Link from "@/components/lien";
import Image from "next/image";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { DOMAIN_COLORS, DOMAIN_LABELS_FR, DOMAIN_ICONS } from "@/lib/domains";
import { getBannerUrl } from "@/lib/banners";
import { legendsWithDecks } from "@/lib/legend-fiche";
import { prisma } from "@/lib/prisma";
import { displayLegendName } from "@/lib/utils";
import { metaTraduite, tr } from "@/lib/i18n-server";
import { partsDuSet, type LigneParts } from "@/lib/parts-classement";
import { SET_EN_COURS } from "@/lib/tournament-order";

// La liste dépend de la base (Légendes sans fiche) : rendu à la requête, comme les
// autres pages qui lisent la DB, sinon le build Docker la fige à vide.
export const dynamic = "force-dynamic";

const FICHES_DIR = path.join(process.cwd(), "data", "fiches");

const metadata: Metadata = {
  title: { absolute: "Fiches Légendes Riftbound FR : guides & decklists par Légende" },
  description:
    "Toutes les fiches Légendes Riftbound en français : archétype, decklists, plan de jeu, cartes clés, forces et faiblesses, classées par tier.",
  alternates: { canonical: "/legendes" },
  openGraph: {
    type: "website",
    siteName: "Riftbound France",
    locale: "fr_FR",
    title: "Fiches Légendes Riftbound FR : guides & decklists par Légende",
    description:
      "Toutes les fiches Légendes Riftbound : archétype, decklists, plan de jeu, cartes clés, forces et faiblesses, classées par tier.",
    images: ["/img/og-default.png"],
  },
};

interface FicheSummary {
  slug: string;
  legendName: string;
  domains: string[];
  set?: string;
  tier?: number;
  archetype?: string;
}

// Fiches rédigées, plus les Légendes qui ont des decks publiés sans fiche : elles ont
// une page (rendue depuis la base), elle doit donc être atteignable depuis l'index.
async function loadSummaries(): Promise<FicheSummary[]> {
  const files = (await fs.readdir(FICHES_DIR)).filter((f) => f.endsWith(".json"));
  const out: FicheSummary[] = [];
  for (const file of files) {
    try {
      const raw = await fs.readFile(path.join(FICHES_DIR, file), "utf-8");
      const d = JSON.parse(raw) as Partial<FicheSummary> & { legendName?: string };
      // Le contenu rendu ne doit pas contenir de tiret cadratin (—) : on normalise
      // l'archétype à la lecture, sans modifier le JSON source.
      const noDash = (s?: string) => s?.replace(/\s*[—–]\s*/g, ", ");
      out.push({
        slug: file.replace(/\.json$/, ""),
        legendName: d.legendName ?? file.replace(/\.json$/, ""),
        domains: Array.isArray(d.domains) ? d.domains : [],
        set: d.set,
        tier: typeof d.tier === "number" ? d.tier : undefined,
        archetype: noDash(d.archetype),
      });
    } catch {
      /* fiche illisible : on l'ignore, jamais d'invention. */
    }
  }
  // Domaines des Légendes sans fiche : lus sur la carte Légende en base, en un
  // seul appel (pas de N+1). Sans ça, ces Légendes s'affichaient sans domaine.
  const cleNom = (n: string) => n.toLowerCase().replace(/[^a-z0-9]/g, "");
  const domainesParLegende = new Map<string, string[]>();
  try {
    const cartes = await prisma.card.findMany({
      where: { type: "Legend" },
      select: { name: true, domains: true },
    });
    for (const c of cartes) domainesParLegende.set(cleNom(c.name), c.domains);
  } catch {
    /* base indispo : les Légendes sans fiche resteront sans domaine, jamais d'invention. */
  }

  const known = new Set(out.map((f) => f.slug));
  for (const l of await legendsWithDecks()) {
    if (!known.has(l.slug)) {
      out.push({ slug: l.slug, legendName: l.legendName, domains: domainesParLegende.get(cleNom(l.legendName)) ?? [] });
    }
  }
  return out;
}

// Un seul vocabulaire de classement sur tout le site : S/A/B/C/D, comme
// /tier-list. Le mot « Tier » reste réservé au niveau des tournois. Les couleurs
// sont celles des tokens --color-tier-* pour que le même rang ait la même tête
// d'une page à l'autre.
const TIER_GROUPS: { tier: number; label: string; note: string; color: string }[] = [
  { tier: 1, label: "S", note: "Le haut du méta", color: "var(--color-tier-s)" },
  { tier: 2, label: "A", note: "Solides et compétitives", color: "var(--color-tier-a)" },
  { tier: 3, label: "B", note: "Peuvent obtenir des résultats avec une bonne maîtrise", color: "var(--color-tier-b)" },
  { tier: 4, label: "C", note: "De niche ou en retrait", color: "var(--color-tier-c)" },
];

function LegendCard({ fiche, part }: { fiche: FicheSummary; part?: LigneParts }) {
  const name = displayLegendName(fiche.legendName);
  const bannerUrl = getBannerUrl(fiche.legendName);
  return (
    <Link
      href={`/legendes/${fiche.slug}`}
      className="group relative block overflow-hidden rounded-card border border-hairline bg-surface-raised transition hover:border-hairline-accent hover:shadow-xl hover:shadow-black/30"
    >
      {bannerUrl ? (
        <Image
          src={bannerUrl}
          alt=""
          width={640}
          height={280}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="aspect-[4/3] w-full object-cover object-top transition-[filter] duration-200 group-hover:brightness-110 sm:aspect-[16/7]"
        />
      ) : (
        <div className="aspect-[4/3] w-full bg-surface-raised sm:aspect-[16/7]" />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent transition-opacity duration-150 group-hover:opacity-55" />
      <div className="absolute inset-x-0 bottom-0 p-3 transition-transform duration-150 motion-safe:group-hover:-translate-y-1">
        {/* L'archétype va toujours SOUS le nom. En flex-wrap il passait à droite
            quand le nom était court (LeBlanc, Ahri) et dessous sinon (Diana) :
            d'une carte à l'autre, plus rien ne s'alignait. */}
        <div
          className="text-sm font-bold leading-tight text-white drop-shadow sm:text-base"
          style={{ fontFamily: "var(--font-rubik), sans-serif" }}
        >
          {name}
        </div>
        {fiche.archetype && (
          <div className="mt-0.5 line-clamp-1 text-[11px] text-white/70 max-sm:hidden">{fiche.archetype}</div>
        )}
        {/* Les joueurs classés du set en cours et leur part du champ : la même source
            que l'accueil et /meta (`parts-classement.ts`). Une Légende que personne n'a
            classée dans le set n'affiche rien. */}
        {part && (
          <div className="mt-0.5 text-[11px] font-semibold tabular-nums text-white/85">
            {part.joueurs.toLocaleString("fr-FR")} joueurs, {(part.part * 100).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %
          </div>
        )}
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          {fiche.domains.map((d) => (
            <span
              key={d}
              className="inline-flex items-center gap-1 rounded bg-black/50 px-1.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm"
            >
              {DOMAIN_ICONS[d] && <img src={DOMAIN_ICONS[d]} alt={DOMAIN_LABELS_FR[d] ?? d} className="h-3 w-3" />}
              {/* Sur téléphone la vignette fait 170 px : l'icône seule, le nom du domaine reste dans son `alt`. */}
              <span className="max-sm:hidden">{DOMAIN_LABELS_FR[d] ?? d}</span>
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}

export default async function LegendesIndexPage() {
  const t = await tr();
  const fiches = await loadSummaries();
  fiches.sort((a, b) => displayLegendName(a.legendName).localeCompare(displayLegendName(b.legendName), "fr"));

  const grouped = TIER_GROUPS.map((g) => ({
    ...g,
    items: fiches.filter((f) => f.tier === g.tier),
  })).filter((g) => g.items.length > 0);
  const untiered = fiches.filter((f) => !f.tier || !TIER_GROUPS.some((g) => g.tier === f.tier));
  const parts = new Map(partsDuSet(SET_EN_COURS).lignes.map((l) => [l.slug, l]));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Breadcrumbs items={[{ name: "Légendes", href: "/legendes" }]} className="mb-6" />
      <h1 className="text-4xl font-bold" style={{ fontFamily: "var(--font-rubik), sans-serif" }}>
        {t("Fiches Légendes")}
      </h1>
      <p className="mt-2 text-lg text-ink-secondary">
        {t("Une fiche par Légende du jeu : archétype, decklists, plan de jeu, cartes clés, forces et faiblesses. Les Légendes sont classées par tier.")}
      </p>

      <div className="mt-10 space-y-12">
        {grouped.map((g) => (
          <section key={g.tier}>
            <div className="flex items-center gap-3">
              <span className="h-8 w-1.5 rounded-full" style={{ backgroundColor: g.color }} />
              <div>
                <h2
                  className="text-2xl font-semibold"
                  style={{ color: g.color, fontFamily: "var(--font-rubik), sans-serif" }}
                >
                  {g.label}
                </h2>
                <span className="text-xs text-ink-muted">{g.note}</span>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-3">
              {g.items.map((f) => (
                <LegendCard key={f.slug} fiche={f} part={parts.get(f.slug)} />
              ))}
            </div>
          </section>
        ))}

        {untiered.length > 0 && (
          <section>
            <h2 className="text-2xl font-semibold text-ink-secondary" style={{ fontFamily: "var(--font-rubik), sans-serif" }}>
              {t("Autres Légendes")}
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-3">
              {untiered.map((f) => (
                <LegendCard key={f.slug} fiche={f} part={parts.get(f.slug)} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export const generateMetadata = () => metaTraduite(metadata);
