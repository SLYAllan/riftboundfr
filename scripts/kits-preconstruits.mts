// Les kits : un ou deux préconstruits + les cartes qui manquent pour atteindre une liste de
// tournoi légale. À relancer à chaque set (nouveaux préconstruits dans PRECONSTRUITS et dans
// data/decks-de-depart.json, nouvelles listes en base).
//
//   npm run kits:preconstruits                       le rapport, en markdown, dans le terminal
//   npm run kits:preconstruits -- --sortie=kits.md   le même, dans un fichier
//   npm run kits:preconstruits -- --brouillons=5     crée en plus les 5 meilleurs kits en
//                                                    BROUILLON dans l'admin (jamais publiés)
//
// DATABASE_URL est exigée sans repli : le shell d'Allan en porte une qui vise la production.
// Les prix des cartes sont le plancher CardNexus (data/prices/card-prices.json), qui sous-estime
// un deck acheté carte par carte (mesuré le 21 novembre 2026) : un ordre de grandeur, pas un devis.
import { readFile, writeFile } from "node:fs/promises";
import { ORDRE_SETS } from "../src/lib/tournament-order";
import { dernierBanAnnonce, listesApresBan } from "../src/lib/listes-classees";
import { PRECONSTRUITS, kitsPossibles, meilleuresMontees } from "../src/lib/kits-preconstruits";
import { normalizeCardName } from "../src/lib/card-printing";
import type { DeckDeDepart } from "../src/lib/decks-de-depart";
import type { FichierPrix } from "../src/lib/cardnexus";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL environment variable is required");
const args = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith("--")).map((a) => {
  const [k, ...v] = a.slice(2).split("=");
  return [k, v.join("=")];
}));

const { prisma } = await import("../src/lib/prisma");
const { listesClassees } = await import("../src/lib/listes-classees-serveur");
const { chiffrerDeck } = await import("../src/lib/cardnexus");

// Lus à côté du script, pas dans le dossier courant : le tunnel de production se lance depuis
// la racine du dépôt (elle seule porte .env.prod.local), dont les données peuvent dater.
const ici = (chemin: string) => new URL(`../${chemin}`, import.meta.url);
const { decks } = JSON.parse(await readFile(ici("data/decks-de-depart.json"), "utf8")) as { decks: DeckDeDepart[] };
const sets = ORDRE_SETS.slice(0, 2);
const aujourdhui = new Date().toISOString().slice(0, 10);
const { effet } = dernierBanAnnonce();
const toutes = (await Promise.all(sets.map((s) => listesClassees(s)))).flat();
const listes = listesApresBan(toutes, effet, aujourdhui);
const dernierTournoi = listes.map((l) => l.date ?? "").sort().at(-1) ?? "aucun";

const articles = await prisma.shopListing.findMany({
  where: { type: "SINGLE", status: "AVAILABLE", channel: "DIRECT", price: { not: null } },
  select: { title: true, quantity: true, reservedQuantity: true, card: { select: { name: true } } },
});
const stock = new Map<string, number>();
for (const a of articles) {
  const k = normalizeCardName(a.card?.name ?? a.title);
  stock.set(k, (stock.get(k) ?? 0) + Math.max(0, a.quantity - a.reservedQuantity));
}

const prix = JSON.parse(await readFile(ici("data/prices/card-prices.json"), "utf8")) as FichierPrix;
const kits = kitsPossibles(PRECONSTRUITS, decks);
const resultats = kits
  .map((kit) => ({ kit, montees: meilleuresMontees(kit, listes, (c) => chiffrerDeck(c, prix), stock, 3) }))
  .filter((r) => r.montees.length)
  .sort((a, b) => a.montees[0].aAjouter - b.montees[0].aAjouter || a.montees[0].total - b.montees[0].total);

// Le produit le plus simple à vendre : un préconstruit et la liste de tournoi de SA Légende.
const memeLegende = kits
  .filter((k) => k.produits.length === 1)
  .flatMap((kit) => kit.decks.map((d) => ({ kit, legende: d.legende.name, m: meilleuresMontees(kit, listes.filter((l) => l.legende === d.legende.name), (c) => chiffrerDeck(c, prix), stock, 1)[0] })))
  .filter((x) => x.m)
  .sort((a, b) => a.m.aAjouter - b.m.aAjouter);

const e = (n: number) => `${n.toFixed(2).replace(".", ",")} €`;
const nomKit = (k: (typeof kits)[number]) => k.produits.map((p) => p.nom).join(" + ");
const lignes = [
  `# Kits depuis les préconstruits (${aujourdhui})`,
  "",
  `Listes légales : ${listes.length} listes classées de ${sets.join(" et ")}, tournois joués depuis le ban en vigueur le ${effet}, aucune carte interdite, 16 premiers seulement. Dernier tournoi en base : ${dernierTournoi}.`,
  `Prix des cartes : plancher CardNexus relevé le ${prix?.fetchedAt?.slice(0, 10) ?? "inconnu"}. Prix des préconstruits : prix public le plus bas relevé en France (voir la source de chaque produit). Stock UwUTCG : ${articles.length} articles à l'unité en vente directe.`,
  `Préconstruits sans contenu connu, donc absents : ${PRECONSTRUITS.filter((p) => !kits.some((k) => k.produits.length === 1 && k.produits[0] === p)).map((p) => p.nom).join(", ") || "aucun"}. Les decks d'Origins (Jinx, Viktor, Lee Sin) et le coffret Premiers Pas ne sont pas dans data/decks-de-depart.json.`,
  "",
  "## Préconstruit vers une liste de sa Légende",
  "",
  "| Préconstruit | Prix public | Liste atteinte | À ajouter | Dont en stock | Cartes manquantes | Total | Restent du préconstruit |",
  "|---|---:|---|---:|---:|---:|---:|---:|",
  ...memeLegende.map(({ kit, m }) =>
    `| ${nomKit(kit)} | ${e(kit.prix / 100)} | [${m.liste.legende}, ${m.liste.joueur ?? "joueur inconnu"}, ${m.liste.placement}, ${m.liste.tournoi}](https://riftboundfrance.fr/decks/${m.liste.slug}) | ${m.aAjouter} | ${m.enStock} | ${e(m.prixManquantes)} | ${e(m.total)} | ${m.ecart.restantes.reduce((s, c) => s + c.quantity, 0)} |`),
  "",
  "## Toutes les listes, un ou deux préconstruits",
  "",
  "| Kit | Préconstruits | Liste atteinte | À ajouter | Dont en stock | Cartes manquantes | Total | Restent du kit |",
  "|---|---:|---|---:|---:|---:|---:|---:|",
  ...resultats.map(({ kit, montees: [m] }) =>
    `| ${nomKit(kit)}${kit.inconnues ? ` (${kit.inconnues} carte non identifiée)` : ""} | ${e(kit.prix / 100)} | [${m.liste.legende}, ${m.liste.joueur ?? "joueur inconnu"}, ${m.liste.placement}, ${m.liste.tournoi}](https://riftboundfrance.fr/decks/${m.liste.slug}) | ${m.aAjouter} | ${m.enStock} | ${e(m.prixManquantes)} | ${e(m.total)} | ${m.ecart.restantes.reduce((s, c) => s + c.quantity, 0)} |`),
  "",
];
for (const { kit, montees } of resultats) {
  lignes.push(`## ${nomKit(kit)}`, "", ...kit.produits.map((p) => `- ${p.nom} (${p.langue}) : ${e(p.prix / 100)}, ${p.source}`), "");
  montees.forEach((m, i) => {
    lignes.push(
      `### ${i + 1}. ${m.liste.legende} : ${m.liste.joueur ?? "joueur inconnu"}, ${m.liste.placement}, ${m.liste.tournoi}${m.liste.date ? ` (${m.liste.date})` : ""}`,
      "",
      `Liste : https://riftboundfrance.fr/decks/${m.liste.slug} ; ${m.ecart.communes} cartes fournies par le kit, ${m.aAjouter} à ajouter (${m.enStock} en stock chez UwUTCG), ${e(m.prixManquantes)} au plancher CardNexus, ${e(m.total)} en tout.`,
      "",
      `À ajouter : ${m.ecart.manquantes.map((c) => `${c.quantity} ${c.name}`).join(", ")}.`,
      "",
      `Restent du kit, à revendre à l'unité : ${m.ecart.restantes.map((c) => `${c.quantity} ${c.name}`).join(", ") || "rien"}.`,
      "",
    );
  });
}
const rapport = lignes.join("\n");
if (args.sortie) await writeFile(args.sortie, rapport);
else process.stdout.write(rapport);

const n = Number(args.brouillons ?? 0);
if (n > 0) {
  for (const { kit, m } of memeLegende.slice(0, n)) {
    const title = `Kit ${m.liste.legende.split(",")[0]} : ${kit.produits.map((p) => p.nom).join(" + ")}, vers la liste de ${m.liste.joueur ?? "?"} (${m.liste.placement}, ${m.liste.tournoi})`.slice(0, 200);
    if (await prisma.shopListing.findFirst({ where: { title, deckSlug: m.liste.slug } })) continue;
    await prisma.shopListing.create({
      data: {
        type: "SEALED", title, deckSlug: m.liste.slug, status: "DRAFT", quantity: 0, autoPrice: false,
        description: [
          `Contient : ${kit.produits.map((p) => p.nom).join(" + ")}.`,
          `Plus ${m.aAjouter} cartes : ${m.ecart.manquantes.map((c) => `${c.quantity} ${c.name}`).join(", ")}.`,
          `Le tout fait exactement la liste de ${m.liste.joueur ?? "?"}, ${m.liste.placement} au ${m.liste.tournoi}.`,
          `Cartes du préconstruit qui ne servent pas à cette liste : ${m.ecart.restantes.map((c) => `${c.quantity} ${c.name}`).join(", ") || "aucune"}.`,
        ].join("\n"),
        notes: `Brouillon créé par scripts/kits-preconstruits.mts le ${aujourdhui}. Prix à fixer par Allan ; le plancher CardNexus des cartes manquantes était de ${e(m.prixManquantes)}.`,
      },
    });
    console.error(`Brouillon créé : ${title}`);
  }
}
await prisma.$disconnect();
