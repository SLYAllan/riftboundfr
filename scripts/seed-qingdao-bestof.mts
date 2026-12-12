/**
 * L'article Best-Of du Regional Open S5 de Qingdao (hexgate 350).
 *
 *   npx tsx --env-file=.env scripts/seed-qingdao-bestof.mts
 *
 * Jumeau de `seed-ningbo-bestof.mts`, même règle : un Best-Of, c'est le meilleur
 * deck de CHAQUE Légende jouée. Rien n'est choisi à la main, le script reprend les
 * decks marqués `featured` par `mark-bestof-tournois.mts` et les regroupe par rang
 * de la tier list Radiance d'APRÈS le ban : Qingdao s'est joué le 5 décembre, après
 * le ban du 23 novembre, et c'est la tier list en ligne.
 *
 * Quatre Légendes manquent, Akali, Mordekaiser, Ambessa et Teemo (`--sauf` au
 * marquage, comme pour Ningbo) : la liste de leur n°1 n'a pas été convertie,
 * Champion ambigu ou liste incomplète chez hexgate.
 */
import { PrismaClient } from "@prisma/client";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { isBanned } from "../src/lib/banned-cards";
import { buildDeckCode } from "./deck-code-article";
import { radianceApresBanTier } from "./tier-tables";

const prisma = new PrismaClient();

const CONTEXTE = "S5 Qingdao Regional Open (2026-12-05)";
const PREFIXE = "hexgate-350-";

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
  const interdites = fichiers.filter((d) => [...d.mainDeck, ...(d.sideDeck ?? [])].some((c) => isBanned(c.name)));
  if (interdites.length) {
    throw new Error(`${interdites.length} best-of jouent une carte interdite : réécrire l'intro avant de publier.`);
  }

  // Le rang de chaque Légende, IMPORTÉ de la tier list d'après le ban.
  const cle = (nom: string) => nom.toLowerCase().replace(/[^a-z0-9]/g, "");
  const rangs = new Map<string, string>();
  for (const entree of radianceApresBanTier) rangs.set(cle(entree.legendName), entree.tier);
  if (rangs.size === 0) throw new Error("Tier list d'après le ban vide : ne pas publier un article sans classement.");
  // Une Légende absente de la table (moins de 15 joueurs depuis le ban) a sa section
  // à elle : la ranger en Tier D lui inventerait un rang.
  const rangDe = (nom: string) => rangs.get(cle(nom)) ?? "hors";

  fichiers.sort((a, b) => (a.placement ?? 9999) - (b.placement ?? 9999));

  const GROUPES: { tier: string; titre: string; intro: string }[] = [
    { tier: "S", titre: "Tier S", intro: "Les quatre Légendes dont l'écart à la moyenne du format tient un test statistique depuis le ban. Kennen gagne Qingdao, Lillia y place deux decks dans le Top 8." },
    { tier: "A", titre: "Tier A", intro: "Plus de 15 % de conversion depuis le ban, sans que l'écart à la moyenne tienne le test. Fiora finit troisième à Qingdao." },
    { tier: "B", titre: "Tier B", intro: "Entre la moyenne du format, 9,8 % de conversion, et 15 %. Diana, deuxième et cinquième à Qingdao, en fait partie." },
    { tier: "C", titre: "Tier C", intro: "Sous la moyenne du format depuis le ban. Azir y place pourtant deux decks dans le Top 8 de Qingdao, à la quatrième et à la sixième place." },
    { tier: "D", titre: "Tier D", intro: "Aucune place dans les 10 % de tête depuis le ban, ou un écart en dessous de la moyenne qui tient le test." },
    { tier: "hors", titre: "Hors tier list", intro: "Trop peu jouées depuis le ban pour avoir un rang dans la tier list." },
  ];

  const blocks: object[] = [
    {
      type: "text",
      id: "intro",
      content: `## Best of Qingdao, Regional Open

Le **Regional Open S5 de Qingdao** s'est joué le 5 décembre 2026 : **1 240 joueurs** inscrits. C'est le premier Regional Open joué après le ban du 23 novembre.

**Kennen** l'emporte, devant Diana, Fiora et Azir. Le Top 8 compte deux Diana, deux Azir et deux Lillia. Vex est la Légende la plus jouée, avec 112 joueurs : elle place cinq decks dans le Top 32, aucun dans le Top 8.

Voici le meilleur deck de chaque Légende jouée à Qingdao : pour chacune, la liste la mieux classée. Les ${featured.length} sont regroupées par rang de notre tier list Radiance d'après le ban. Aucune ne joue de carte interdite : vous pouvez les jouer telles quelles.

Les listes viennent de hexgate, le site chinois qui publie celles des tournois officiels. Il en donne 1 237 ; 1 048 sont publiées sur le site, les autres sont incomplètes ou ne disent pas quel Champion a été désigné. C'est ce qui prive Akali, Mordekaiser, Ambessa et Teemo de leur meilleure liste : présenter la suivante l'aurait fait passer pour la meilleure.

Toutes ces listes viennent d'un tournoi chinois : le méta européen peut s'en écarter.

> 💡 Survolez les noms de cartes surlignés pour voir la carte. Sur mobile, touchez-les pour ouvrir la fiche.`,
    },
  ];

  let total = 0;
  for (const g of GROUPES) {
    const lot = fichiers.filter((d) => rangDe(d.legend) === g.tier);
    if (!lot.length) continue;
    blocks.push({ type: "separator", id: `sep-${g.tier}` });
    blocks.push({ type: "text", id: `titre-${g.tier}`, content: `## ${g.titre}\n\n${g.intro}` });
    for (const d of lot) {
      blocks.push({
        type: "decklist",
        id: `deck-${d.id}`,
        deckCode: buildDeckCode(d),
        deckName: `${d.legend.split(",")[0]} · ${d.player}`,
        legendName: d.legend,
        playerName: d.player,
        context: `${d.placement ? `${ordinal(d.placement)} place` : "classement inconnu"} · ${d.legend}`,
      });
      total++;
    }
  }

  const data = {
    title: "Best of Qingdao : le meilleur deck de chaque Légende au Regional Open",
    slug: "best-of-regional-open-qingdao",
    excerpt: `Les ${total} meilleures decklists, une par Légende, au Regional Open S5 de Qingdao (1 240 joueurs), le premier joué après le ban du 23 novembre. Kennen l'emporte, devant Diana et Fiora.`,
    // Le visuel officiel du vainqueur, fourni par Allan le 8 décembre.
    coverImage: "/img/articles/qingdao.webp",
    category: "tournoi",
    tags: ["qingdao", "regional-open", "best-of", "meta", "radiance"],
    blocks,
    tournamentName: CONTEXTE,
    tournamentDate: new Date("2026-12-05"),
    tournamentLocation: "Qingdao, Chine",
    tournamentPlayerCount: 1240,
    published: true,
    featured: true,
    publishedAt: new Date("2026-12-08"),
  };

  const article = await prisma.article.upsert({ where: { slug: data.slug }, update: data, create: data });
  console.log(`Article Best-Of seedé : /articles/${article.slug} — ${total} decks, ${blocks.length} blocs.`);
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
