import { promises as fs } from "fs";
import path from "path";
import type { Metadata } from "next";
import Link from "@/components/lien";
import Image from "next/image";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { DOMAIN_LABELS_FR, DOMAIN_ICONS } from "@/lib/domains";
import { getBannerUrl, cadrageBanniere, imageLegende } from "@/lib/banners";
import { legendsWithDecks } from "@/lib/legend-fiche";
import { prisma } from "@/lib/prisma";
import { displayLegendName } from "@/lib/utils";
import { metaTraduite, tr } from "@/lib/i18n-server";
import { partsDuSet, type LigneParts } from "@/lib/parts-classement";
import { SET_EN_COURS } from "@/lib/tournament-order";
import { TIER_NUIT } from "@/components/tier-nuit";
import { cn } from "@/lib/utils";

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
// /tier-list. Le mot « Tier » reste réservé au niveau des tournois.
const TIER_GROUPS: { tier: number; label: string; note: string }[] = [
  // Titres de la maquette Nuit validée (6 décembre 2026).
  { tier: 1, label: "S", note: "Les plus fortes" },
  { tier: 2, label: "A", note: "Juste derrière" },
  { tier: 3, label: "B", note: "Jouables" },
  { tier: 4, label: "C", note: "En retrait" },
];

// `large` : le rang S, en grandes tuiles. Une tuile large prend la bannière de la
// Légende, cadrée sur le visage : la carte recadrée le coupait.
function LegendCard({ fiche, part, large }: { fiche: FicheSummary; part?: LigneParts; large?: boolean }) {
  const name = displayLegendName(fiche.legendName);
  // Maquette : le nom court en grand, le titre de la Légende dessous.
  const [court, ...reste] = name.split(",");
  const titre = reste.join(",").trim();
  const bannerUrl = getBannerUrl(fiche.legendName);
  return (
    <Link
      href={`/legendes/${fiche.slug}`}
      title={fiche.archetype ? `${name} : ${fiche.archetype}` : name}
      className="group relative block overflow-hidden border border-hairline bg-surface-raised transition-colors hover:border-arcane focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arcane"
    >
      {bannerUrl ? (
        <Image
          src={imageLegende(fiche.legendName, large ? "paysage" : "portrait") ?? bannerUrl}
          alt=""
          width={640}
          height={280}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          style={{ objectPosition: cadrageBanniere(fiche.legendName) }} className={cn(
            "w-full object-cover transition-[filter] duration-200 group-hover:brightness-110",
            large ? "aspect-[3/2]" : "aspect-[3/4]",
          )}
        />
      ) : (
        <div className={cn("w-full bg-surface-raised", large ? "aspect-[3/2]" : "aspect-[3/4]")} />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-canvas via-canvas/45 to-transparent transition-opacity duration-150 group-hover:opacity-55" />
      {fiche.domains.length > 0 && (
        <div className="absolute right-2 top-2 flex gap-1">
          {fiche.domains.map((d) => (
            DOMAIN_ICONS[d] ? <img key={d} src={DOMAIN_ICONS[d]} alt={DOMAIN_LABELS_FR[d] ?? d} className="size-5 sm:size-6" /> : null
          ))}
        </div>
      )}
      <div className="absolute inset-x-0 bottom-0 p-3 transition-transform duration-150 motion-safe:group-hover:-translate-y-1 sm:p-4">
        {/* L'archétype va toujours SOUS le nom. En flex-wrap il passait à droite
            quand le nom était court (LeBlanc, Ahri) et dessous sinon (Diana) :
            d'une carte à l'autre, plus rien ne s'alignait. */}
        <div className={cn("font-black leading-none text-white [text-shadow:0_1px_2px_rgb(0_0_0/.9),0_3px_16px_rgb(0_0_0/.6)]", large ? "text-3xl sm:text-4xl" : "text-xl")}>
          {court}
        </div>
        {titre && <div className="mt-1 truncate text-xs text-white/85">{titre}</div>}
        {/* Les joueurs classés du set en cours et leur part du champ : la même source
            que l'accueil et /meta (`parts-classement.ts`). Une Légende que personne n'a
            classée dans le set n'affiche rien. */}
        {part && (
          <div className="mt-1 text-xs font-semibold tabular-nums text-white/90">
            {part.joueurs.toLocaleString("fr-FR")} joueurs, {(part.part * 100).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %
          </div>
        )}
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
      <Breadcrumbs items={[{ name: "Légendes", href: "/legendes" }]} className="mb-3" />
      <h1 className="text-4xl font-black leading-[1.02] tracking-tight sm:text-6xl">
        {t("Fiches Légendes")}
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-ink-secondary">
        {t("Une fiche par Légende du jeu : archétype, decklists, plan de jeu, cartes clés, forces et faiblesses. Les Légendes sont classées par tier.")}
      </p>

      <div className="mt-10 space-y-12">
        {grouped.map((g) => (
          <section key={g.tier}>
            <div className="flex items-center gap-4">
              <span aria-hidden="true" className={cn("flex size-10 items-center justify-center text-2xl font-black", TIER_NUIT[g.label]?.fond)}>
                {g.label}
              </span>
              <h2 className="titre-bloc text-2xl font-black leading-tight text-ink"><span className="sr-only">{g.label} : </span>{t(g.note)}</h2>
              <span className="text-sm text-ink-muted">{g.items.length} {t("Légendes")}</span>
            </div>
            <div className={cn("mt-4 grid gap-3", g.tier === 1 ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6")}>
              {g.items.map((f) => (
                <LegendCard key={f.slug} fiche={f} part={parts.get(f.slug)} large={g.tier === 1} />
              ))}
            </div>
          </section>
        ))}

        {untiered.length > 0 && (
          <section>
            <h2 className="titre-bloc text-2xl font-black text-ink-secondary">
              {t("Autres Légendes")}
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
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
