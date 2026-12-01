/**
 * LA routine de mise à jour des stats. Un seul point d'entrée.
 *
 *   npm run maj:stats            # calcule et écrit
 *   npm run maj:stats -- --sec   # dit ce qui changerait, n'écrit rien
 *
 * Pourquoi elle existe. La chaîne se lançait à la main, script par script, et
 * dans le désordre. Résultat : la tier list était refaite mais pas les fiches,
 * les fiches comptaient autrement que la tier list, l'accueil restait sur le méta
 * d'Origines, et il fallait rouvrir chaque page pour trouver ce qui manquait.
 * Tout ce qui dépend des chiffres se refait ici, dans l'ordre, ou ne se refait
 * pas du tout.
 *
 * L'ORDRE COMPTE, chaque étape lit ce que la précédente a écrit :
 *
 *   1. `classements-tournois.mts`  le corpus, depuis les scrapes bruts
 *                                  → data/tournaments/classements.json
 *                                  → data/tournaments/meta-parts.json  (lu par /meta et l'accueil)
 *   2. `seed-tier-lists.ts`        les 5 tier lists en base, écrites à la main
 *                                  d'après `tier-stats.mts`, seedées ici
 *   3. `fiches-stats.mts`          les chiffres par Légende, sur LE corpus partagé ;
 *                                  3b, les mêmes sur le set précédent, repli des
 *                                  fiches sous le seuil du set en cours
 *   4. `fiches-maj.mts`            les pose dans data/fiches/, crée la fiche d'une
 *                                  Légende comptée qui n'en a pas, et aligne les
 *                                  rangs sur la tier list (sinon /legendes et
 *                                  /tier-list se contredisent)
 *   5. `stats-deckbuilding.mts`    les chiffres à reporter dans DECKBUILDING-RULES
 *   6. `tier-ecarts.mts`           ce qui ne colle plus entre les tier lists
 *                                  rédigées (`tier-tables.ts`) et le corpus
 *   7. `prose-ecarts.mts`          les fiches du set en cours dont la prose ou le
 *                                  guide ne collent plus aux chiffres de l'étape 4
 *
 * Ce qu'elle ne fait PAS, et pourquoi : elle ne réécrit ni les lettres de tier ni
 * la prose des documents. Un rang est un choix éditorial appuyé sur un test
 * statistique, pas une sortie de calcul, et `AGENTS.md` demande de le dire plutôt
 * que de le maquiller en science. La routine sort donc les chiffres à jour et
 * signale les écarts ; c'est un humain qui tranche les lettres.
 *
 * Après elle : relire les rapports des étapes 6 et 7, ajuster `tier-tables.ts` si
 * un rang ou un chiffre bouge, réécrire les proses signalées, relancer, puis
 * `npm run verify`.
 */
import { spawnSync } from "node:child_process";
import { ORDRE_SETS, SET_EN_COURS } from "../src/lib/tournament-order";

const sec = process.argv.includes("--sec");

interface Etape {
  titre: string;
  cmd: string[];
  /** Redirige la sortie standard vers ce fichier au lieu de l'afficher. */
  vers?: string;
  /** Sautée en marche à sec (elle écrit). */
  ecrit?: boolean;
}

const etapes: Etape[] = [
  {
    titre: "1/7  Corpus des classements (classements.json + meta-parts.json)",
    cmd: ["tsx", "--env-file=.env", "scripts/classements-tournois.mts"],
    ecrit: true,
  },
  {
    titre: "2/7  Tier lists en base",
    cmd: ["tsx", "scripts/seed-tier-lists.ts"],
    ecrit: true,
  },
  {
    titre: "3/7  Chiffres par Légende",
    cmd: ["tsx", "--env-file=.env", "scripts/fiches-stats.mts", SET_EN_COURS, "10"],
    vers: "data/fiches-stats.json",
    ecrit: true,
  },
  {
    // Le set précédent, pour les fiches sous le seuil du set en cours : sans lui,
    // au début de Radiance, 28 fiches sur 43 perdaient leurs cartes.
    titre: "3b/7 Chiffres par Légende, set précédent (repli des fiches)",
    cmd: ["tsx", "--env-file=.env", "scripts/fiches-stats.mts", ORDRE_SETS[1], "10"],
    vers: "data/fiches-stats-repli.json",
    ecrit: true,
  },
  {
    titre: "4/7  Fiches Légendes (cartes, résultats, rangs)",
    // La base sert à créer la fiche d'une Légende comptée qui n'en a pas.
    cmd: ["tsx", "--env-file=.env", "scripts/fiches-maj.mts", "data/fiches-stats.json", "--repli", "data/fiches-stats-repli.json", ...(sec ? [] : ["--ecrire"])],
  },
  {
    titre: "5/7  Chiffres à reporter dans DECKBUILDING-RULES",
    cmd: ["tsx", "--env-file=.env", "scripts/stats-deckbuilding.mts"],
    vers: "data/deckbuilding-stats.md",
    ecrit: true,
  },
  {
    // En dernier, et sans `ecrit` : il n'écrit rien, donc il tourne aussi en marche
    // à sec, et son rapport est la dernière chose qu'on lit. Il existe parce que la
    // routine disait « relire les écarts » sans dire lesquels : la tier list Vendetta
    // est restée deux relevés de suite sur des effectifs morts sans que rien ne le
    // signale.
    titre: "6/7  Écarts entre les tier lists rédigées et les chiffres",
    cmd: ["tsx", "--env-file=.env", "scripts/tier-ecarts.mts"],
  },
  {
    // Sans `ecrit`, comme la 6 : un rapport. La prose s'écrit à la main, mais la
    // routine dit laquelle relire. Le 30 novembre 2026, 32 fiches citaient les
    // chiffres d'avant le ban sans que rien ne le signale.
    titre: "7/7  Proses des fiches à relire",
    cmd: ["tsx", "--env-file=.env", "scripts/prose-ecarts.mts"],
  },
];

console.log(sec ? "Marche à sec : rien ne sera écrit.\n" : "Mise à jour des stats.\n");

for (const e of etapes) {
  if (sec && e.ecrit) {
    console.log(`${e.titre}  — sautée (écrit des fichiers)`);
    continue;
  }
  console.log(`\n=== ${e.titre} ===`);
  const r = spawnSync("npx", e.cmd, {
    stdio: e.vers ? ["inherit", "pipe", "inherit"] : "inherit",
    shell: process.platform === "win32",
    encoding: "utf-8",
  });
  if (r.status !== 0) {
    console.error(`\nÉTAPE EN ÉCHEC : ${e.titre}`);
    console.error("Rien de ce qui suit n'est lancé : les étapes suivantes liraient des données à moitié écrites.");
    process.exit(1);
  }
  if (e.vers && typeof r.stdout === "string") {
    const { writeFileSync } = await import("node:fs");
    writeFileSync(e.vers, r.stdout, "utf-8");
    console.log(`  → ${e.vers}`);
  }
}

console.log(`
=== Fini ===

Ce qui reste à faire À LA MAIN, et qui ne peut pas être automatisé :

  - Écrire la prose des fiches « sans prose » de l'étape 4, et réécrire celles
    que l'étape 7 signale (chiffres, cartes plus jouées, guide manquant), par lots
    de cinq : dossiers par \`scripts/prose-radiance-dossiers.mts\`, méthode dans
    \`docs/prose-radiance-consignes.md\`, pose par
    \`scripts/prose-radiance-appliquer.mjs\`, puis
    \`npx tsx scripts/fiches-prose.mts --ecrire\`.
  - Trancher les écarts de l'étape 6, dans \`scripts/tier-tables.ts\`, puis relancer
    cette routine. « RANG À REVOIR » est une contradiction, « À REGARDER » une
    question (chaque liste pose sa propre condition d'effectif), « CHIFFRE PÉRIMÉ »
    un commentaire à réécrire.
  - À CHAQUE TOURNOI, repasser \`docs/META-KNOWLEDGE.md\` et
    \`docs/DECKBUILDING-RULES.md\`, dans le commit du relevé. Cette routine ne les
    touche pas. Les chiffres viennent de :
        npx tsx --env-file=.env scripts/tier-stats.mts <set|tous>
        npx tsx --env-file=.env scripts/tables-meta.mts <set|tous>
        npx tsx --env-file=.env scripts/stats-deckbuilding.mts <set>
        npx tsx scripts/cores-vendetta.mts <set> 30
        data/deckbuilding-stats.md   (écrit à l'étape 5, tous sets)
  - Vérifier la couverture :  npx tsx --env-file=.env scripts/couverture-tournois.mts
    Un tournoi sous 90 % de listes publiées fausse les parts : lui scraper son
    classement avec \`scripts/scrape-classement.sh\`.

Puis : npm run verify
`);
