/**
 * L'article Best-Of du Regional Championship d'Amérique du Nord (Las Vegas, du 11 au
 * 13 décembre 2026).
 *
 *   npx tsx --env-file=.env scripts/seed-north-america-rc-bestof.mts
 *
 * Jumeau de `seed-qingdao-bestof.mts`, même règle : le meilleur deck de CHAQUE Légende
 * jouée, repris des decks marqués `featured` par `mark-bestof-tournois.mts`. Ils
 * sortent par classement : la page retire les titres de rang des articles `best-of`.
 *
 * Toutes les listes viennent de l'article de Riot (`north-america-rc-officiel.md`).
 * Vex manque : Riot donne 40 cartes et le Champion à son n°1, bsweitz (7e). Si une
 * liste juste paraît, refaire l'import, le marquage, puis l'intro.
 */
import { PrismaClient } from "@prisma/client";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { isBanned } from "../src/lib/banned-cards";
import { buildDeckCode } from "./deck-code-article";

const prisma = new PrismaClient();

const CONTEXTE = "North America Regional Championship";
const PREFIXE = "north-america-rc-";

type DeckJson = {
  id: string; legend: string; champion: string | null; player: string;
  placement: number | null;
  mainDeck: { name: string; quantity: number; type?: string }[];
  runes: Record<string, number>; battlefields: string[];
  sideDeck?: { name: string; quantity: number }[];
};

const ordinal = (n: number) => (n === 1 ? "1re" : `${n}e`);
const rang = (p: string | null) => (p ? parseInt(p, 10) : NaN);

async function main() {
  // Les decks marqués best-of en base, source unique.
  const featured = await prisma.deck.findMany({
    where: { tournamentContext: CONTEXTE, featured: true, published: true },
    select: { legendName: true, playerName: true, placement: true },
  });
  if (!featured.length) throw new Error("Aucun best-of en base : lancer mark-bestof-tournois.mts d'abord.");
  const parRang = new Map(featured.map((d) => [rang(d.placement), d]));
  if (parRang.size !== featured.length) throw new Error("Deux best-of au même rang : le rattachement par rang ne tient plus.");

  // Les fichiers de decklist, seule source des cartes. Le slug en base ne reprend
  // pas l'`id` du fichier : on les relie par le rang, unique dans un tournoi.
  const racine = "data/decklists";
  const fichiers: DeckJson[] = [];
  for (const dossier of readdirSync(racine)) {
    const p = join(racine, dossier);
    if (!statSync(p).isDirectory()) continue;
    for (const f of readdirSync(p)) {
      if (!f.startsWith(PREFIXE) || !f.endsWith(".json")) continue;
      const d: DeckJson = JSON.parse(readFileSync(join(p, f), "utf-8"));
      const meta = d.placement ? parRang.get(d.placement) : undefined;
      if (meta && meta.legendName.toLowerCase() === d.legend.toLowerCase()) fichiers.push(d);
    }
  }
  if (fichiers.length !== featured.length) {
    throw new Error(
      `${featured.length} best-of en base mais ${fichiers.length} fichiers retrouvés : ne pas publier un article incomplet.`,
    );
  }

  // L'intro dit qu'aucune liste ne joue de carte interdite : le script le vérifie
  // au lieu de le croire, une liste fautive ferait mentir l'article.
  const interdites = fichiers.filter((d) => [
    ...d.mainDeck.map((c) => c.name), ...(d.sideDeck ?? []).map((c) => c.name), ...d.battlefields, d.champion ?? "",
  ].some(isBanned));
  if (interdites.length) {
    throw new Error(`${interdites.length} best-of jouent une carte interdite : réécrire l'intro avant de publier.`);
  }

  fichiers.sort((a, b) => (a.placement ?? 9999) - (b.placement ?? 9999));

  const blocks: object[] = [
    {
      type: "text",
      id: "intro",
      content: `## Best of Las Vegas, Regional Championship d'Amérique du Nord

Le **Regional Championship d'Amérique du Nord** s'est joué du 11 au 13 décembre 2026 à Las Vegas, moins de trois semaines après le ban du 23 novembre. **390 joueurs** étaient inscrits.

ASC A Turtle l'emporte avec **Kennen**, 2-1 en finale contre le Sett de 100T Collin K. Le Top 8 compte sept Légendes : Kennen y est deux fois, avec Sett, Rek'Sai, Azir, Nasus, Vex et Fiora. À Stuttgart, un mois plus tôt et avant le ban, Riven y prenait quatre places.

**Nasus** était la Légende la plus jouée, avec 13,4 % des joueurs le premier jour, devant Vex et Irelia (9,7 % chacune). Rek'Sai a le mieux passé le premier jour : dix de ses onze joueurs ont joué le samedi, et DSS Ddragon999 finit troisième.

Voici le meilleur deck de chaque Légende : pour chacune, la liste la mieux classée. Il y en a ${featured.length}, dans l'ordre du classement, et aucune ne joue de carte interdite. Jax, Lux, Rumble et Seraphine n'avaient qu'un joueur chacune : leur meilleure liste est aussi la seule.

**Vex manque.** Son meilleur joueur, bsweitz, finit septième, mais la liste que Riot publie compte une carte de trop et rien ne dit laquelle retirer. Présenter le deuxième Vex l'aurait fait passer pour le meilleur.

Les huit premiers sont qualifiés pour le World Showcase de janvier, comme les huit premiers de Stuttgart. Les huit dernières places se jouent à Shanghai, le premier week-end de janvier.

Les listes viennent de [l'article de Riot](https://playriftbound.com/en-us/news/announcements/best-ofs-for-the-north-american-championship).

> 💡 Survolez les noms de cartes surlignés pour voir la carte. Sur mobile, touchez-les pour ouvrir la fiche.`,
    },
  ];

  for (const d of fichiers) {
    blocks.push({
      type: "decklist",
      id: `deck-${d.id}`,
      deckCode: buildDeckCode(d),
      deckName: `${d.legend.split(",")[0]} · ${d.player}`,
      legendName: d.legend,
      playerName: d.player,
      context: `${ordinal(d.placement!)} place · ${d.legend}`,
    });
  }
  const total = fichiers.length;

  const data = {
    title: "Best of Las Vegas : le meilleur deck de chaque Légende au Regional Championship d'Amérique du Nord",
    slug: "best-of-regional-championship-amerique-du-nord",
    excerpt: `Les ${total} meilleures decklists, une par Légende, au Regional Championship d'Amérique du Nord à Las Vegas (390 joueurs). ASC A Turtle l'emporte avec Kennen, devant Sett et Rek'Sai.`,
    // La bannière du vainqueur, en attendant un visuel du tournoi : les images
    // « lasvegas » du dossier montrent le Regional Qualifier.
    coverImage: "/bannieres/kennen.webp",
    category: "tournoi",
    tags: ["las-vegas", "regional-championship", "best-of", "meta", "radiance"],
    blocks,
    tournamentName: CONTEXTE,
    tournamentDate: new Date("2026-12-13"),
    tournamentLocation: "Las Vegas, NV, USA",
    tournamentPlayerCount: 390,
    published: true,
    featured: true,
    publishedAt: new Date("2026-12-22"),
  };

  const article = await prisma.article.upsert({ where: { slug: data.slug }, update: data, create: data });
  console.log(`Article Best-Of seedé : /articles/${article.slug}, ${total} decks, ${blocks.length} blocs.`);
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
