// force-dynamic: queries the DB; `revalidate` froze it empty at Docker build.
export const dynamic = "force-dynamic";

import { unstable_cache } from "next/cache";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getLegendIconUrl } from "@/lib/banners";
import { displayLegendName, formatDate } from "@/lib/utils";
import { joueDepuisBan, tournoisDepuisBan } from "@/lib/deck-listing-params";
import { DERNIER_BAN } from "@/lib/apres-ban";
import { etiquetteLocale } from "@/lib/i18n";
import { MetaFilters } from "./meta-filters";
import partsDeClassement from "../../../data/tournaments/meta-parts.json";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { BoutonLien } from "@/components/bouton";
import { langueCourante, metaTraduite, tr } from "@/lib/i18n-server";
import { rangSet } from "@/lib/tournament-order";

const getMetaData = unstable_cache(
  async () => {
    const tierList = await prisma.tierList.findFirst({
      where: { current: true, published: true },
      select: { updatedAt: true, setContext: true },
    });

    // Une seule source : `meta-parts.json`, écrit par `npm run maj:stats` depuis
    // le corpus partagé avec les tier lists. Il compte les joueurs CLASSÉS, pas
    // les decklists publiées, et il écarte déjà les tournois trop peu publiés
    // pour être mesurés.
    //
    // Le repli sur un groupBy des decks a été retiré : il rajoutait les tournois
    // que le corpus écarte, et /meta annonçait alors 10 470 joueurs en
    // Spiritforged là où la tier list en comptait 9 685. Deux pages du site
    // donnaient deux chiffres pour le même set.
    const depuis = tournoisDepuisBan();
    const tranches = partsDeClassement.map((p) => ({
      legendName: p.legendName,
      tournament: p.tournament,
      set: p.set,
      count: p.joueurs,
      coupe: p.coupe,
      apresBan: joueDepuisBan(p.tournament, depuis),
    }));

    // Domaines des Légendes, pour le bloc « Les domaines » de la maquette.
    const cartesLegende = await prisma.card.findMany({ where: { type: "Legend" }, select: { name: true, domains: true } });
    const domaines: Record<string, string[]> = {};
    for (const c of cartesLegende) domaines[c.name] ??= c.domains;

    return { tranches, tierList, domaines, tournoisClasses: new Set(partsDeClassement.map((p) => p.tournament)).size };
  },
  // La clé porte la taille de l'agrégat : sans ça, régénérer
  // `meta-parts.json` laissait /meta servir l'ancien cache pendant cinq
  // minutes, et bien plus en développement où il survit aux redémarrages.
  ["meta-snapshot", String(partsDeClassement.length)],
  { revalidate: 300, tags: ["meta"] },
);

const metadata: Metadata = {
  title: { absolute: "Méta Riftbound Radiance - Decks et Légendes les plus joués en tournoi" },
  description:
    "Le méta deck Riftbound par set et tournoi : les decks et Légendes les plus joués, comptés sur le classement complet des tournois, pas seulement sur les listes publiées.",
  alternates: { canonical: "/meta" },
};

export default async function MetaSnapshotPage() {
  const t = await tr();
  type MetaData = Awaited<ReturnType<typeof getMetaData>>;
  let data: MetaData;
  try {
    data = await getMetaData();
  } catch {
    data = { tranches: [], tierList: null, domaines: {}, tournoisClasses: 0 };
  }

  if (data.tranches.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-4xl font-black tracking-tight sm:text-6xl">{t("Méta Riftbound")}</h1>
        <p className="mt-4 text-ink-secondary">{t("Les données de la méta ne sont pas encore disponibles. Revenez après la prochaine mise à jour.")}</p>
      </div>
    );
  }

  const noms = [...new Set(data.tranches.map((tranche) => tranche.legendName))];
  const legendes = noms.map((legendName) => ({
    legendName,
    shortName: displayLegendName(legendName),
    iconUrl: getLegendIconUrl(legendName),
    domaines: data.domaines[legendName] ?? [],
  }));
  const sets = [...new Set(data.tranches.map((tranche) => tranche.set))]
    .filter(Boolean)
    .sort((a, b) => rangSet(a) - rangSet(b));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Breadcrumbs items={[{ name: t("Méta"), href: "/meta" }]} className="mb-3" />

      {/* En-tête resserré : avec le surtitre, un titre en 48 px et de grandes marges, le
          titre finissait à 309 px et les filtres arrivaient au bas du premier écran. */}
      <header className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div className="max-w-4xl">
          <h1 className="text-balance text-4xl font-black leading-[1.02] tracking-tight sm:text-6xl">{t("Le méta Riftbound : decks et Légendes, tournoi par tournoi")}</h1>
          <p className="mt-3 max-w-2xl text-pretty text-base leading-relaxed text-ink-secondary">
            {t("Comparez la présence des Légendes par set ou par événement. Chaque classement est recalculé sur la sélection affichée.")}
          </p>
        </div>
        <BoutonLien href="/tier-list" variante="neutre">
          {t("Voir la tier list")}
        </BoutonLien>
      </header>

      <MetaFilters tranches={data.tranches} legendes={legendes} sets={sets} jourDuBan={formatDate(DERNIER_BAN, etiquetteLocale(await langueCourante()))} />

      <footer className="mt-12 border-t border-hairline pt-5">
        <p className="max-w-4xl text-sm leading-relaxed text-ink-muted">
          {t("Ces chiffres mesurent la représentation, pas le taux de victoire. Chaque joueur classé est compté, avec ou sans decklist publiée. Un tournoi qui publie moins de 90 % de ses listes est écarté : on ne mesurerait plus le tournoi, mais son top.")}
        </p>
      </footer>
    </div>
  );
}

export const generateMetadata = () => metaTraduite(metadata);
