/**
 * Six articles « rune », un par couleur, remis à 999 exemplaires à chaque passage.
 *
 *   npx tsx --env-file=.env scripts/boutique-runes.mts [--sec]
 *   En prod : npx tsx scripts/prod-tunnel.mts scripts/boutique-runes.mts [--sec]
 *
 * Demande d'Allan (7 décembre 2026) : les runes ne manquent jamais, et un deck les trouve
 * quelle que soit leur extension (`couleurRune`, `repartirDeck`, boutique.ts). L'article
 * porte la rune d'Origins pour l'image ; sa couleur seule compte pour les decks.
 *
 * Prix : la règle des cartes, 20 % sous CardNexus avec son plancher, recalculée chaque
 * matin (`autoPrice`). Allan change langue, prix ou état dans l'admin : le script ne remet
 * que la quantité d'un article déjà créé.
 */
import { readFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";
import { prixCardnexusExemplaire, prixDepuisCardnexus, validerArticle } from "../src/lib/boutique";

const STOCK = 999;
// Les runes d'Origins, par riftboundId : présentes en base depuis le premier set.
const RUNES = {
  fury: "ogn-007-298",
  calm: "ogn-042-298",
  mind: "ogn-089-298",
  body: "ogn-126-298",
  chaos: "ogn-166-298",
  order: "ogn-214-298",
} as const;

const sec = process.argv.includes("--sec");
const prisma = new PrismaClient();
// À côté du script, pas du dossier courant : le tunnel se lance depuis le checkout qui porte
// `.env.prod.local`, qui n'a pas forcément le dernier relevé.
const prix = JSON.parse(readFileSync(new URL("../data/prices/card-prices.json", import.meta.url), "utf8")) as { cards: Record<string, { eur: number; finition: string; finitions?: Record<string, number> }> };

let echecs = 0;
for (const [couleur, riftboundId] of Object.entries(RUNES)) {
  const id = `runes-${couleur}`;
  const carte = await prisma.card.findUnique({ where: { riftboundId }, select: { id: true, name: true, set: true, imageUrl: true } });
  if (!carte) {
    console.error(`${riftboundId} introuvable en base : rien fait pour ${couleur}.`);
    echecs++;
    continue;
  }
  const existant = await prisma.shopListing.findUnique({ where: { id }, select: { quantity: true } });
  if (existant) {
    console.log(`${carte.name} : ${existant.quantity} → ${STOCK}${sec ? " (à blanc)" : ""}`);
    if (!sec) await prisma.shopListing.update({ where: { id }, data: { quantity: STOCK } });
    continue;
  }
  const eur = prixCardnexusExemplaire(prix.cards[riftboundId], "NORMAL");
  const v = validerArticle({
    type: "SINGLE", cardId: carte.id, title: carte.name, setCode: carte.set, language: "FR", condition: "NM",
    variant: "NORMAL", price: eur == null ? null : prixDepuisCardnexus(eur), quantity: STOCK,
    images: carte.imageUrl ? [carte.imageUrl] : [], channel: "DIRECT", status: "AVAILABLE", autoPrice: true,
  });
  if (!v.ok) {
    console.error(`${carte.name} refusée : ${v.erreur}`);
    echecs++;
    continue;
  }
  console.log(`${carte.name} : créée, ${STOCK} exemplaires, ${v.article.price ?? "sans prix (relevé CardNexus absent)"} centimes${sec ? " (à blanc)" : ""}`);
  if (!sec) await prisma.shopListing.create({ data: { ...v.article, id } });
}
await prisma.$disconnect();
process.exit(echecs ? 1 : 0);
