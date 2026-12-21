export const dynamic = "force-dynamic";

import { CODES_PROMO } from "@/lib/sets-cartes";
import { Layers, Library, PackageSearch } from "lucide-react";
import { BoutonLien } from "@/components/bouton";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { prisma } from "@/lib/prisma";
import { getUserFromSession } from "@/lib/session";
import { getBinders, getCollectionItems } from "@/lib/collection-server";
import { rarityRank } from "@/lib/domains";
import { CollectionDashboard, type DashCard, type DashSet, type PocketCard } from "@/components/collection/collection-dashboard";
import { MAX_BINDERS } from "@/app/api/collection/binders/route";
import type { Metadata } from "next";
import { metaTraduite, tr } from "@/lib/i18n-server";
import { ORDRE_SETS } from "@/lib/collection";

const metadata: Metadata = {
  // Pas de « valeur » : la page n'affiche aucun prix, et Allan ne veut pas de
  // fonction bâtie sur le prix des cartes (hors cartes manquantes d'un deck).
  title: { absolute: "Ma collection Riftbound - classeurs et progression" },
  description:
    "Gérez votre collection de cartes Riftbound en classeurs, suivez votre progression par set, type et rareté, et repérez les cartes qui vous manquent.",
  alternates: { canonical: "/collection" },
  robots: { index: false, follow: false },
};

// Une page de classeur = 9 pochettes. C'est l'aperçu montré sur chaque classeur.
const POCKETS = 9;

// Les trois lots de promos ne se complètent pas comme un set, et leurs noms
// ("Riftbound Organized Play Promotional Cards") arrivent tronqués en
// « Riftboun… ». Une seule barre « Promos », total inchangé.
const SET_SHORT_NAMES: Record<string, string> = { OGS: "Proving Grounds" };

export default async function CollectionPage() {
  const t = await tr();
  const user = await getUserFromSession();

  if (!user) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8">
        <Breadcrumbs items={[{ name: "Ma collection", href: "/collection" }]} />
        <h1 className="mt-3 text-4xl font-black leading-[1.02] tracking-tight sm:text-5xl lg:text-6xl">Ma collection</h1>
        <div className="mt-6 rounded-card border border-hairline bg-surface p-6 sm:p-8">
          <p className="text-ink-secondary">{t("Connectez-vous avec Discord pour gérer votre collection en classeurs et suivre votre progression.")}</p>
          {/* Ce qu'on y gagne, avant le bouton : la page ne montrait qu'une phrase et un
              bouton sur un écran vide. */}
          <ul className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              [Library, t("Rangez vos cartes en classeurs, set par set.")],
              [PackageSearch, t("Voyez d’un coup d’œil les cartes qui vous manquent.")],
              [Layers, t("Sachez quels decks de tournoi vous pouvez déjà jouer, et ce qu’il manque aux autres.")],
            ].map(([Icone, texte]) => {
              const I = Icone as typeof Library;
              return (
                <li key={texte as string} className="flex items-start gap-3 border border-hairline bg-canvas/60 p-4">
                  <I size={20} className="mt-0.5 shrink-0 text-arcane" aria-hidden="true" />
                  <span className="text-sm text-ink">{texte as string}</span>
                </li>
              );
            })}
          </ul>
          <BoutonLien href="/api/auth/discord" className="mt-6">{t("Se connecter avec Discord")}</BoutonLien>
        </div>
      </div>
    );
  }

  const [dbSets, dbCards, binders, items] = await Promise.all([
    prisma.cardSet.findMany(),
    prisma.card.findMany({
      select: { id: true, set: true, setName: true, type: true, rarity: true, domains: true, name: true, imageUrl: true },
    }),
    getBinders(user.id),
    getCollectionItems(user.id),
  ]);

  const cards: DashCard[] = dbCards.map((c) => ({
    id: c.id, set: c.set, setName: c.setName, type: c.type, rarity: c.rarity, domains: c.domains,
  }));

  // Vitrine de chaque classeur : les 9 cartes les plus rares qu'il contient.
  // Calculé ici pour n'envoyer au client que 9 images par classeur, pas 1000.
  const byId = new Map(dbCards.map((c) => [c.id, c]));
  const pockets: Record<string, PocketCard[]> = {};
  for (const b of binders) pockets[b.id] = [];
  for (const it of items) {
    const c = byId.get(it.cardId);
    if (c) pockets[it.binderId]?.push({ id: c.id, name: c.name, imageUrl: c.imageUrl, rarity: c.rarity });
  }
  for (const id of Object.keys(pockets)) {
    pockets[id] = pockets[id]
      .sort((a, b) => rarityRank(b.rarity) - rarityRank(a.rarity) || a.name.localeCompare(b.name))
      .slice(0, POCKETS);
  }

  const presentSets = new Set(cards.map((c) => c.set));
  const rank = (setId: string) => {
    const i = ORDRE_SETS.indexOf(setId);
    return i === -1 ? 99 : i;
  };
  const countOf = (setId: string) => cards.filter((c) => c.set === setId).length;

  const promos = dbSets.filter((s) => CODES_PROMO.includes(s.setId) && presentSets.has(s.setId));
  const sets: DashSet[] = dbSets
    .filter((s) => presentSets.has(s.setId) && !CODES_PROMO.includes(s.setId))
    .map((s) => ({
      key: s.setId,
      setIds: [s.setId],
      name: SET_SHORT_NAMES[s.setId] ?? s.name,
      cardCount: s.cardCount ?? countOf(s.setId),
    }))
    .sort((a, b) => rank(a.key) - rank(b.key));

  if (promos.length) {
    sets.push({
      key: "promos",
      setIds: promos.map((s) => s.setId),
      name: promos.length > 1 ? "Promos" : promos[0].name,
      cardCount: promos.reduce((n, s) => n + (s.cardCount ?? countOf(s.setId)), 0),
    });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Breadcrumbs items={[{ name: "Ma collection", href: "/collection" }]} className="mb-3" />
      <CollectionDashboard
        cards={cards}
        sets={sets}
        binders={binders}
        items={items}
        pockets={pockets}
        maxBinders={MAX_BINDERS}
      />
    </div>
  );
}

export const generateMetadata = () => metaTraduite(metadata);
