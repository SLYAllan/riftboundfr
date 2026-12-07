/**
 * Les fiches du set en cours dont la prose ou le guide ne collent plus aux chiffres.
 *
 *   npx tsx --env-file=.env scripts/prose-ecarts.mts [fiches-prose.json]
 *
 * Étape 7 de `npm run maj:stats`. La prose s'écrit à la main (`data/fiches-prose.json`
 * et `src/lib/legend-guides.ts`), donc aucun script ne la réécrit ; celui-ci dit
 * laquelle relire. Le 30 novembre 2026, après le ban, 32 fiches citaient encore les
 * chiffres d'avant (983 joueurs pour Riven) et des cartes interdites, sans que la
 * routine le signale : AGENTS.md disait de les relire « à chaque maj:stats », et
 * personne ne savait lesquelles.
 *
 * Quatre signaux, chacun lu sur la fiche que `fiches-maj` vient d'écrire :
 *   - un « N joueurs classés » qui n'est pas celui de la fiche ;
 *   - une carte nommée qui n'est plus dans les cartes, champions ou terrains comptés ;
 *   - une part citée (« dans 94 % des listes ») qui n'est plus celle de la fiche ;
 *   - une Légende comptée sans guide.
 * Il n'écrit rien et sort toujours en 0 : c'est un rapport, comme `tier-ecarts`.
 */
import { readdirSync, readFileSync } from "node:fs";
import { LEGEND_GUIDES } from "../src/lib/legend-guides";
import { SET_EN_COURS } from "../src/lib/tournament-order";
import { prisma } from "../src/lib/prisma";

type Fiche = {
  legendName?: string;
  setDesChiffres?: string;
  keyCards?: { name: string; role?: string }[];
  champions?: Record<string, unknown>;
  topBattlefields?: string[];
  competitiveResults?: { joueursClasses?: number };
};

const prose: Record<string, unknown> = JSON.parse(readFileSync(process.argv[2] ?? "data/fiches-prose.json", "utf8"));
const noms = (await prisma.card.findMany({ where: { alternateArt: false }, select: { name: true } }))
  .map((c) => c.name)
  .filter((n) => n.length > 5);
await prisma.$disconnect();

const echapper = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// « City Challenge » n'est pas la carte Challenge, ni « Kadregrin the Infernal » la
// carte Inferna : la fiche de Volibear sortait « à relire » sans raison.
const cite = (texte: string, nom: string) => new RegExp(`(?<!City )${echapper(nom)}(?![A-Za-z])`).test(texte);
const nombre = (s: string) => parseInt(s.replace(/[\s  ]/g, ""), 10);

const aRelire: string[] = [];
for (const f of readdirSync("data/fiches").filter((x) => x.endsWith(".json")).sort()) {
  const fiche: Fiche = JSON.parse(readFileSync(`data/fiches/${f}`, "utf8"));
  if (fiche.setDesChiffres !== SET_EN_COURS) continue;
  const slug = f.replace(/\.json$/, "");
  const guide = LEGEND_GUIDES[slug];
  const texte = JSON.stringify(prose[f] ?? {}) + [guide?.bref, guide?.gagne, guide?.plan].join("\n");
  const raisons: string[] = [];

  const joueurs = fiche.competitiveResults?.joueursClasses;
  const cites = [...texte.matchAll(/(\d[\d  ]*)\s*joueurs classés/g)].map((m) => nombre(m[1]));
  const faux = [...new Set(cites.filter((n) => n !== joueurs))];
  if (joueurs && faux.length) raisons.push(`cite ${faux.join(", ")} joueurs classés, la fiche en compte ${joueurs}`);

  const jouees = new Set([
    fiche.legendName ?? "",
    ...(fiche.keyCards ?? []).map((k) => k.name),
    ...Object.keys(fiche.champions ?? {}),
    ...(fiche.topBattlefields ?? []).map((t) => t.replace(/\s*\(.*\)$/, "")),
  ]);
  const mortes = noms.filter((n) => !jouees.has(n) && cite(texte, n));
  if (mortes.length) raisons.push(`cartes plus jouées : ${[...new Set(mortes)].join(", ")}`);

  // Les parts citées carte par carte (« X, dans 94 % des listes », « dans toutes les
  // listes »). Le 1er décembre 2026, Budapest a ajouté 433 listes : les parts ont bougé
  // dans des fiches dont le nombre de joueurs, lui, n'avait pas changé.
  const parts = new Map<string, number>();
  for (const k of fiche.keyCards ?? []) parts.set(k.name, Number((k as { role?: string }).role?.match(/(\d+) %/)?.[1] ?? NaN));
  for (const [n, v] of Object.entries(fiche.champions ?? {})) parts.set(n, Number(String((v as { usage?: string }).usage).match(/\d+/)?.[0] ?? NaN));
  for (const t of fiche.topBattlefields ?? []) { const m = String(t).match(/^(.*) \((\d+) %\)$/); if (m) parts.set(m[1], Number(m[2])); }
  const brut = texte.replace(/\*\*|\[\[|\]\]/g, "");
  const ecartsParts = new Set<string>();
  for (const [nom, part] of parts) {
    // Une phrase qui groupe plusieurs cartes (« X et Y, dans 70 % et 56 % ») n'est
    // pas lue : seule la carte qui précède directement la part l'est.
    for (const m of brut.matchAll(new RegExp(`${echapper(nom)}(?:\\s*\\(|,)\\s*dans (toutes les listes|(\\d+) %)(?! et \\d)`, "g"))) {
      const citee = m[1] === "toutes les listes" ? 100 : Number(m[2]);
      if (citee !== part) ecartsParts.add(`${nom} ${citee} → ${part} %`);
    }
  }
  if (ecartsParts.size) raisons.push(`parts : ${[...ecartsParts].join(", ")}`);

  if (!guide) raisons.push("pas de guide dans legend-guides.ts");
  if (raisons.length) aRelire.push(`  ${slug.padEnd(36)} ${raisons.join(" ; ")}`);
}

if (!aRelire.length) {
  console.log(`Les proses des fiches ${SET_EN_COURS} collent aux chiffres.`);
} else {
  console.log(`${aRelire.length} fiche(s) ${SET_EN_COURS} à relire :\n${aRelire.join("\n")}`);
  console.log(
    "\nMéthode : `npx tsx --env-file=.env scripts/prose-radiance-dossiers.mts <dossier>` prépare un dossier par Légende," +
      "\nles consignes sont dans docs/prose-radiance-consignes.md, puis" +
      "\n`node scripts/prose-radiance-appliquer.mjs <dossier> [--ecrire]` contrôle et pose, et" +
      "\n`npx tsx scripts/fiches-prose.mts --ecrire` recopie la prose dans les fiches.",
  );
}
