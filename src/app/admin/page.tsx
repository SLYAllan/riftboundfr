export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { verifyAdmin } from "@/lib/auth";
import { SyncButton } from "./sync-button";
import Link from "@/components/lien";
import { formatDate } from "@/lib/utils";

export default async function AdminDashboard() {
  await verifyAdmin();

  const [
    cardCount, articleCount, deckCount, eventCount,
    communityDeckCount, userCount, commentCount, tierListCount,
    recentArticles, recentDecks, recentCommunityDecks, recentComments,
    tournamentStats,
  ] = await Promise.all([
    prisma.card.count(),
    prisma.article.count({ where: { published: true } }),
    prisma.deck.count({ where: { published: true } }),
    prisma.event.count(),
    prisma.communityDeck.count({ where: { isPublic: true } }),
    prisma.user.count(),
    prisma.comment.count(),
    prisma.tierList.count({ where: { published: true } }),
    prisma.article.findMany({
      where: { published: true },
      select: { id: true, title: true, slug: true, category: true, publishedAt: true },
      orderBy: { publishedAt: "desc" },
      take: 5,
    }),
    prisma.deck.findMany({
      where: { published: true },
      select: { id: true, title: true, slug: true, tournamentContext: true, legendName: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.communityDeck.findMany({
      where: { isPublic: true },
      select: { shareCode: true, title: true, legendName: true, authorName: true, createdAt: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.comment.findMany({
      select: { id: true, body: true, createdAt: true, user: { select: { username: true } }, article: { select: { title: true, slug: true } }, communityDeck: { select: { title: true, shareCode: true } } },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.deck.groupBy({
      by: ["tournamentContext"],
      where: { published: true, NOT: { tournamentContext: null } },
      _count: { id: true },
      orderBy: { _count: { id: "desc" } },
    }),
  ]);

  const stats = [
    { label: "Cartes", value: cardCount, href: null },
    { label: "Articles", value: articleCount, href: "/admin/articles" },
    { label: "Decks de tournoi", value: deckCount, href: "/admin/decks" },
    { label: "Decks de la communauté", value: communityDeckCount, href: null },
    { label: "Utilisateurs", value: userCount, href: null },
    { label: "Commentaires", value: commentCount, href: null },
    { label: "Événements", value: eventCount, href: "/admin/events" },
    { label: "Tier lists", value: tierListCount, href: "/admin/tier-list" },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-[clamp(32px,4vw,46px)] font-black leading-none tracking-[-0.02em] text-ink">Tableau de bord</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const inner = (
            <>
              <p className="text-3xl font-black tabular-nums text-ink">{stat.value.toLocaleString("fr-FR")}</p>
              <p className="text-sm text-ink-secondary mt-1">{stat.label}</p>
            </>
          );
          return stat.href ? (
            <Link key={stat.label} href={stat.href} className="p-5 bg-surface border border-hairline hover:border-arcane/50 transition-colors">
              {inner}
            </Link>
          ) : (
            <div key={stat.label} className="p-5 bg-surface border border-hairline">
              {inner}
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Section title="Articles récents">
          {recentArticles.length === 0 ? (
            <p className="text-sm text-ink-muted">Aucun article</p>
          ) : (
            <ul className="space-y-2">
              {recentArticles.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-2 text-sm">
                  <Link href={`/admin/articles/${a.id}`} className="text-ink hover:text-arcane truncate">
                    {a.title}
                  </Link>
                  <span className="shrink-0 text-xs text-ink-muted">
                    {a.publishedAt ? formatDate(a.publishedAt) : "-"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Derniers decks de tournoi">
          {recentDecks.length === 0 ? (
            <p className="text-sm text-ink-muted">Aucun deck</p>
          ) : (
            <ul className="space-y-2">
              {recentDecks.map((d) => (
                <li key={d.id} className="text-sm">
                  <Link href={`/decks/${d.slug}`} className="text-ink hover:text-arcane">
                    {d.legendName.split(" - ")[0].split(",")[0]}
                  </Link>
                  {d.tournamentContext && (
                    <span className="ml-2 text-xs text-ink-muted">{d.tournamentContext}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Decks de la communauté récents">
          {recentCommunityDecks.length === 0 ? (
            <p className="text-sm text-ink-muted">Aucun deck</p>
          ) : (
            <ul className="space-y-2">
              {recentCommunityDecks.map((d) => (
                <li key={d.shareCode} className="flex items-center justify-between gap-2 text-sm">
                  <Link href={`/d/${d.shareCode}`} className="text-ink hover:text-arcane truncate">
                    {d.title}
                  </Link>
                  <span className="shrink-0 text-xs text-ink-muted">{d.authorName}</span>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Commentaires récents">
          {recentComments.length === 0 ? (
            <p className="text-sm text-ink-muted">Aucun commentaire</p>
          ) : (
            <ul className="space-y-2">
              {recentComments.map((c) => (
                <li key={c.id} className="text-sm">
                  <span className="font-medium text-ink">{c.user.username}</span>
                  <span className="text-ink-muted"> sur </span>
                  {c.article ? (
                    <Link href={`/articles/${c.article.slug}`} className="text-arcane hover:underline">
                      {c.article.title}
                    </Link>
                  ) : c.communityDeck ? (
                    <Link href={`/d/${c.communityDeck.shareCode}`} className="text-arcane hover:underline">
                      {c.communityDeck.title}
                    </Link>
                  ) : (
                    <span className="text-ink-muted">contenu supprimé</span>
                  )}
                  <p className="text-xs text-ink-muted mt-0.5 line-clamp-1">{c.body}</p>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>

      <Section title="Decks par tournoi">
        {tournamentStats.length === 0 ? (
          <p className="text-sm text-ink-muted">Aucun tournoi</p>
        ) : (
          // Un tableau en deux colonnes, comme la maquette : le nombre de listes se lit aligné à droite.
          <ul className="grid gap-x-8 sm:grid-cols-2">
            {tournamentStats.map((t) => (
              <li key={t.tournamentContext} className="flex items-center justify-between gap-2 border-b border-hairline py-2 text-sm">
                <span className="truncate text-ink">{t.tournamentContext}</span>
                <span className="shrink-0 tabular-nums text-ink-secondary">{t._count.id}</span>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Synchronisation Riftcodex">
        <p className="text-ink-secondary text-sm mb-4">
          Importe toutes les cartes et sets depuis l&apos;API Riftcodex.
        </p>
        <SyncButton />
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="p-5 bg-surface border border-hairline">
      <h2 className="text-lg font-bold text-ink mb-3">
        {title}
      </h2>
      {children}
    </div>
  );
}
