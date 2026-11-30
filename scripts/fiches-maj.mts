/**
 * Recale les fiches Légendes sur les decklists réelles du format en cours.
 *
 * Les sections chiffrées d'une fiche (cartes clés, champions, terrains,
 * résultats) décrivaient Déchaînement. Ce script les remplace par ce que
 * `scripts/fiches-stats.mts` a compté dans les decks de tournoi en base, et ne
 * touche à rien d'autre : l'archétype, le plan de jeu, les forces et les
 * faiblesses sont écrits à la main et relus à la main.
 *
 *   npx tsx --env-file=.env scripts/fiches-stats.mts Radiance 10 > data/fiches-stats.json
 *   npx tsx scripts/fiches-maj.mts data/fiches-stats.json [--repli data/fiches-stats-repli.json] [--ecrire]
 *
 * Sans `--ecrire`, il n'écrit rien et se contente de dire ce qu'il changerait.
 * Une Légende vue moins de dix fois n'est pas touchée : on ne réécrit pas une
 * fiche sur trois listes.
 */
import { promises as fs } from "fs";
import path from "path";
import type { StatsLegende } from "./fiches-stats.mts";
import { estNoyau, role, roleChampion } from "./fiches-roles";
import { radianceApresBanTier, radianceTier } from "./tier-tables";
import { legendFicheSlug } from "../src/lib/legend-fiche";
import { DERNIER_BAN } from "./apres-ban";

const FICHES = path.join(process.cwd(), "data", "fiches");

/** « 26 août 2026 », le format que relit `dateAnalyseFiche`. */
const MOIS_FR = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const maintenant = new Date();
const AUJOURDHUI = `${maintenant.getDate()} ${MOIS_FR[maintenant.getMonth()]} ${maintenant.getFullYear()}`;
const chemin = process.argv[2];
const ecrire = process.argv.includes("--ecrire");
if (!chemin) throw new Error("Donne le chemin du JSON produit par fiches-stats.mts");

// PowerShell écrit ses redirections en UTF-8 avec BOM : JSON.parse s'y casse les dents.
const lireStats = async (c: string): Promise<Record<string, StatsLegende>> =>
  JSON.parse((await fs.readFile(c, "utf-8")).replace(/^﻿/, ""));
const stats = await lireStats(chemin);

// Le repli : une Légende sans cartes comptées dans le set en cours prend celles
// du set précédent, dont le nom s'écrit sur sa fiche. Au passage à Radiance, sur
// deux tournois, 28 fiches sur 43 perdaient leurs cartes et leurs chiffres
// Vendetta pour un cumul de toutes les ères, Viktor compris, deuxième à Sacramento.
const iRepli = process.argv.indexOf("--repli");
if (iRepli > 0) {
  const repli = await lireStats(process.argv[iRepli + 1]);
  const complet = (s?: StatsLegende) => Boolean(s && !s.toutesEres && !s.cartesNonComptees);
  // Le repli ne vaut que s'il est compté depuis le dernier ban, lui aussi. Au
  // lendemain d'un ban, le set précédent n'a aucun tournoi d'après : il recompte
  // alors tout le set, et ramenait dans les fiches les cartes bannies depuis.
  const depuisLeBan = (s: StatsLegende) => s.depuisBan === DERNIER_BAN;
  for (const [nom, r] of Object.entries(repli)) if (!complet(stats[nom]) && complet(r) && depuisLeBan(r)) stats[nom] = r;
}

type Fiche = {
  legendName?: string;
  keyCards?: { name: string; role?: string; noyau?: boolean }[];
  champions?: Record<string, { usage?: string; role?: string }>;
  topBattlefields?: string[];
  competitiveResults?: Record<string, unknown>;
  dataSource?: string;
  /** Le set sur lequel cartes, champions et terrains ont été comptés. Absent : ils datent d'un ancien set. */
  setDesChiffres?: string;
  /** Date ISO du dernier ban quand les cartes ne viennent que des tournois joués depuis. */
  cartesDepuisBan?: string;
  [k: string]: unknown;
};

const resultats = (s: StatsLegende) => ({
  joueursClasses: s.joueurs,
  coupe10: s.coupe,
  titres: s.titres,
  conversion: `${s.conversion} %`,
  tournois: s.tournois,
  listesPubliees: s.decks,
  bestPlacements: s.meilleuresPlaces,
});
const dateFr = (iso: string) => {
  const [a, m, j] = iso.split("-").map(Number);
  return `${j} ${MOIS_FR[m - 1]} ${a}`;
};

const classementTexte = (s: StatsLegende) =>
  `Classement complet des tournois${s.resultatsDepuisBan ? ` joués depuis la ban list du ${dateFr(s.resultatsDepuisBan)}` : ""} : ` +
  `${s.joueurs} joueurs classés, ${s.tournois} tournois`;

// « Rek'Sai » dans la fiche, « Rek'sai » en base : sans ça, la fiche la plus jouée passe à la trappe.
const cle = (n: string) => n.toLowerCase().replace(/['’,.\s-]/g, "");
const parCle = new Map(Object.entries(stats).map(([n, s]) => [cle(n), s]));

const CHIFFRE: Record<string, number> = { S: 1, A: 2, B: 3, C: 4, D: 5 };

// Une Légende comptée sur le set sans fiche n'avait qu'une page de repli, sans
// cartes ni résultats : Riven, la plus jouée de Radiance avec 272 joueurs, l'est
// restée deux semaines (relevé du 7 novembre 2026), et dix autres avec elle. La
// fiche naît ici, ses chiffres se posent dans la boucle juste en dessous. Sa prose
// ne s'invente pas : elle s'écrit à la main dans `data/fiches-prose.json`.
const nommees = new Set<string>();
for (const f of (await fs.readdir(FICHES)).filter((f) => f.endsWith(".json"))) {
  nommees.add(cle(JSON.parse(await fs.readFile(path.join(FICHES, f), "utf-8")).legendName ?? ""));
}
const aCreer = Object.entries(stats).filter(([nom, s]) => !s.toutesEres && !s.cartesNonComptees && !nommees.has(cle(nom)));
if (aCreer.length) {
  const { prisma } = await import("../src/lib/prisma");
  for (const [nom] of aCreer) {
    const carte = await prisma.card.findFirst({
      where: {
        type: "Legend",
        OR: [
          { name: { equals: nom, mode: "insensitive" } },
          { name: { equals: nom.replace(", ", " - "), mode: "insensitive" } },
        ],
      },
      select: { domains: true, setName: true },
    });
    if (!carte) {
      console.error(`  ${nom} : Légende introuvable en base, fiche NON créée`);
      process.exitCode = 1;
      continue;
    }
    const lettre = radianceApresBanTier.find((e) => cle(e.legendName) === cle(nom))?.tier;
    const fiche = { legendName: nom, legendId: nom, domains: carte.domains, set: carte.setName, ...(lettre ? { tier: CHIFFRE[lettre] } : {}) };
    const fichier = `${legendFicheSlug(nom)}.json`;
    console.log(`  ${fichier} : fiche créée${ecrire ? "" : " (essai à blanc)"}`);
    if (ecrire) await fs.writeFile(path.join(FICHES, fichier), JSON.stringify(fiche, null, 2) + "\n", "utf-8");
  }
  await prisma.$disconnect();
}

const fichiers = (await fs.readdir(FICHES)).filter((f) => f.endsWith(".json"));
const journal: string[] = [];
let touchees = 0;

for (const f of fichiers) {
  const p = path.join(FICHES, f);
  const fiche: Fiche = JSON.parse(await fs.readFile(p, "utf-8"));
  const s = fiche.legendName ? parCle.get(cle(fiche.legendName)) : undefined;
  if (!s) {
    journal.push(`  ${f.padEnd(38)} laissée telle quelle (moins de dix listes dans le format)`);
    // Ses cartes ne sont plus celles du set en cours : la page ne doit plus les
    // présenter comme telles.
    if (fiche.setDesChiffres && ecrire) {
      delete fiche.setDesChiffres;
      await fs.writeFile(p, JSON.stringify(fiche, null, 2) + "\n", "utf-8");
    }
    continue;
  }

  // Une Légende qui n'est plus jouée dans le format en cours n'a pas de cartes
  // calculables : on met à jour ses seuls RÉSULTATS, sur toutes les ères, et on
  // laisse ses cartes telles quelles plutôt que de les vider.
  if (s.toutesEres) {
    fiche.competitiveResults = {
      joueursClasses: s.joueurs,
      coupe10: s.coupe,
      titres: s.titres,
      conversion: `${s.conversion} %`,
      tournois: s.tournois,
      bestPlacements: s.meilleuresPlaces,
    };
    fiche.dataSource =
      `Classement complet des tournois, TOUTES ÈRES : ${s.joueurs} joueurs classés sur ${s.tournois} tournois. ` +
      `Cette Légende n'est plus jouée dans le format en cours, ses cartes clés datent donc du dernier set où elle l'était. ` +
      `Relevé du ${AUJOURDHUI}, calcul par scripts/fiches-stats.mts.`;
    // Cartes gardées, mais d'un ancien set : la page les tait plutôt que de les
    // montrer comme celles du format en cours.
    delete fiche.setDesChiffres;
    journal.push(`  ${f.padEnd(38)} résultats toutes ères (${s.joueurs} joueurs), cartes inchangées`);
    touchees++;
    if (ecrire) await fs.writeFile(p, JSON.stringify(fiche, null, 2) + "\n", "utf-8");
    continue;
  }

  // Jouée dans le format, mais moins de dix listes depuis le dernier ban : ses
  // résultats se mettent à jour, ses cartes ne se recomptent pas. La page les tait
  // plutôt que de montrer celles d'avant le ban, qui conseillaient une carte bannie.
  if (s.cartesNonComptees) {
    fiche.competitiveResults = resultats(s);
    fiche.dataSource =
      `${classementTexte(s)}. ` +
      `Moins de dix listes publiées depuis la ban list du ${dateFr(s.depuisBan!)} : cartes non recomptées. ` +
      `Relevé du ${AUJOURDHUI}, calcul par scripts/fiches-stats.mts.`;
    delete fiche.setDesChiffres;
    delete fiche.cartesDepuisBan;
    journal.push(`  ${f.padEnd(38)} ${String(s.decks).padStart(3)} listes depuis le ban, cartes tues`);
    touchees++;
    if (ecrire) await fs.writeFile(p, JSON.stringify(fiche, null, 2) + "\n", "utf-8");
    continue;
  }

  const ancienRole = new Map((fiche.keyCards ?? []).map((k) => [k.name, k.role]));
  const ancienChamp = new Map(Object.entries(fiche.champions ?? {}).map(([n, v]) => [n, v.role]));
  const avant = JSON.stringify([fiche.keyCards, fiche.champions, fiche.topBattlefields]);

  // Tout le noyau, puis les douze cartes flex les plus jouées. Couper la liste
  // aux douze premières parts ne gardait que le noyau : les choix qui changent
  // d'une liste à l'autre, ceux qu'un joueur vient chercher, n'apparaissaient pas.
  const noyau = s.cartes.filter((c) => estNoyau(c.part));
  const flex = s.cartes.filter((c) => !estNoyau(c.part)).slice(0, 12);
  fiche.keyCards = [...noyau, ...flex].map((c) => ({
    name: c.nom,
    role: role(c.part, c.copies, ancienRole.get(c.nom)),
    noyau: estNoyau(c.part),
  }));
  fiche.setDesChiffres = s.set;
  if (s.depuisBan) fiche.cartesDepuisBan = s.depuisBan;
  else delete fiche.cartesDepuisBan;

  fiche.champions = Object.fromEntries(
    s.champions.map((c) => {
      return [c.nom, { usage: `${c.part} %`, role: roleChampion(c.copies, ancienChamp.get(c.nom)) }];
    }),
  );

  fiche.topBattlefields = s.terrains.slice(0, 5).map((t) => `${t.nom} (${t.part} %)`);

  // Les résultats se comptent sur les joueurs CLASSÉS, les cartes sur les listes
  // publiées. `listesPubliees` reste là pour qu'on voie l'écart entre les deux :
  // à Barcelone il vaut 106 contre 2 127.
  fiche.competitiveResults = resultats(s);
  // La date était codée en dur : toutes les fiches annonçaient « 17 août 2026 »
  // quel que soit le jour du relevé, et /legendes affichait cette date.
  fiche.dataSource =
    `${classementTexte(s)}, dont ${s.decks} listes publiées d’où viennent les cartes` +
    (s.depuisBan && !s.resultatsDepuisBan ? `, depuis la ban list du ${dateFr(s.depuisBan)}. ` : ". ") +
    `Relevé du ${AUJOURDHUI}, calcul par scripts/fiches-stats.mts.`;

  const change = JSON.stringify([fiche.keyCards, fiche.champions, fiche.topBattlefields]) !== avant;
  if (change) touchees++;
  journal.push(
    `  ${f.padEnd(38)} ${String(s.decks).padStart(3)} listes, ${s.champions.length} champions, ${s.terrains.length} terrains${change ? "" : " (déjà à jour)"}`,
  );
  if (ecrire) await fs.writeFile(p, JSON.stringify(fiche, null, 2) + "\n", "utf-8");
}

console.log(journal.sort().join("\n"));
console.log(`\n${touchees} fiches modifiées${ecrire ? "" : " (essai à blanc, rien n'est écrit)"}`);

// La page /legendes classe par le `tier` de la fiche, /tier-list par le tableau du seed.
// Les deux ont déjà divergé une fois sans que personne ne le voie : on le dit ici.
const LETTRE: Record<number, string> = { 1: "S", 2: "A", 3: "B", 4: "C", 5: "D" };
// Le tableau s'importe, il ne se relit plus au motif dans le source : la version
// à l'expression régulière lisait `seed-tier-lists.ts`, et le jour où les tableaux
// ont déménagé dans `tier-tables.ts` elle n'a plus rien trouvé — sans une erreur,
// en laissant les rangs des fiches là où ils étaient.
// La tier list d'après le ban fait foi depuis le 30 novembre 2026. Une Légende qui
// figurait dans celle d'avant mais pas dans celle-ci (moins de 15 joueurs depuis le
// ban) perd sa lettre : la garder montrait sur sa fiche un rang qui n'existe plus.
const tiers = new Map(radianceApresBanTier.map((e) => [cle(e.legendName), e.tier]));
const avantBan = new Set(radianceTier.map((e) => cle(e.legendName)));
const ecarts: string[] = [];
for (const f of fichiers) {
  const chemin = path.join(FICHES, f);
  const fiche = JSON.parse(await fs.readFile(chemin, "utf-8"));
  const attendu = tiers.get(cle(fiche.legendName ?? ""));
  const pose = LETTRE[fiche.tier as number];
  if (!attendu && pose && avantBan.has(cle(fiche.legendName ?? ""))) {
    ecarts.push(`  ${f} : fiche ${pose}, absente de la tier list d'après le ban, lettre retirée`);
    if (ecrire) {
      delete fiche.tier;
      await fs.writeFile(chemin, JSON.stringify(fiche, null, 2) + "\n", "utf-8");
    }
    continue;
  }
  if (!attendu || !pose || attendu === pose) continue;
  ecarts.push(`  ${f} : fiche ${pose}, tier list ${attendu}`);
  // Le rang de la tier list fait foi : il se calcule sur le classement complet
  // des tournois, la fiche ne fait que le recopier. Le script se contentait de
  // signaler l'écart, donc les divergences restaient d'un relevé à l'autre.
  if (ecrire) {
    fiche.tier = CHIFFRE[attendu];
    await fs.writeFile(chemin, JSON.stringify(fiche, null, 2) + "\n", "utf-8");
  }
}
if (ecarts.length) {
  const verbe = ecrire ? "recalés sur" : "à recaler sur";
  console.log(`\n${ecarts.length} tiers ${verbe} la tier list Radiance :\n${ecarts.join("\n")}`);
}

// Une fiche née plus haut n'a que ses chiffres. Sans ce rappel, elle restait
// muette sur le plan de jeu sans que personne ne s'en aperçoive.
const sansProse: string[] = [];
for (const f of (await fs.readdir(FICHES)).filter((f) => f.endsWith(".json"))) {
  const fiche = JSON.parse(await fs.readFile(path.join(FICHES, f), "utf-8"));
  if (fiche.setDesChiffres && !fiche.archetype) sansProse.push(f.replace(/\.json$/, ""));
}
if (sansProse.length) {
  console.log(`\n${sansProse.length} fiche(s) sans prose, à écrire dans data/fiches-prose.json (docs/prose-radiance-consignes.md) :\n  ${sansProse.join(", ")}`);
}
