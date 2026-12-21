/**
 * Import d'un set depuis la galerie OFFICIELLE de Riot, quand Riftcodex ne l'a pas
 * encore (Radiance, en octobre 2026 : Riot l'affichait dès les avant-premières,
 * Riftcodex s'arrêtait à Vendetta).
 *
 *   npx tsx --env-file=.env scripts/sync-set-riot.mts RAD --sec   # dit ce qui serait écrit
 *   npx tsx --env-file=.env scripts/sync-set-riot.mts RAD         # écrit en base
 *   npx tsx --env-file=.env scripts/sync-set-riot.mts RAD --domaines  # n'écrit QUE les domaines
 *   npx tsx --env-file=.env scripts/sync-set-riot.mts VEN --neuves    # n'écrit QUE les absentes
 *
 * `--neuves` complète un set venu de Riftcodex sans réécrire ses cartes : sur Vendetta,
 * un passage complet en aurait changé 124, noms et raretés compris.
 *
 * `--domaines` corrige le domaine des cartes déjà en base sans rien toucher d'autre :
 * un passage complet réécrit aussi le texte et les chiffres que Riot a retouchés
 * depuis (le 27 novembre 2026 : trois textes et la puissance de Kai'Sa, Rebel du
 * deck de départ, où Riot et le figurier chinois ne disent pas la même chose).
 *
 * Rejouable : upsert par `riftboundId`, le même identifiant que chez Riftcodex. Un
 * import Riftcodex passé plus tard retrouvera donc les mêmes cartes.
 *
 * Pendant une saison de révélations, le relancer chaque jour : il nomme les cartes
 * neuves, celles que Riot a retouchées, et celles qui ont quitté la galerie.
 *
 * SOURCE : l'API de playriftbound.com/en-us/card-gallery (`galerie-riot.ts`), toutes
 * les cartes de tous les sets. Riftcodex recopie ces mêmes champs : le texte
 * riche et l'image sont identiques au caractère près. Ce qui diffère, le script le
 * rattrape, et chaque règle a été recoupée sur les cartes déjà en base :
 *   - le nom : Riot range le champion d'une Légende dans ses tags et le titre d'un
 *     champion dans `subtitle`, la base écrit « Champion, Titre » ;
 *   - la puissance d'un équipement (son bonus) reste vide, comme dans la base ;
 *   - un art alternatif garde la rareté de sa carte de base (Riot écrit Showcase,
 *     la règle d'Allan du 24 juillet dit l'inverse) ; seul un surnuméroté passe en
 *     Showcase, comme une signée, que Riot écrit `-star-` et la base `*` ;
 *   - un jeton (`-t03`) n'entre pas : le deckbuilder le proposerait comme une carte ;
 *   - une carte dont Riot n'a pas encore rempli le type le prend au figurier chinois
 *     officiel, au même numéro. Sans les deux, elle est écartée et nommée ;
 *   - le domaine vient du figurier chinois quand il en donne un. Le 27 novembre 2026,
 *     la galerie de Riot rangeait encore 30 cartes Radiance dans un mauvais domaine
 *     ou dans aucun (Bilgewater Tracker en Body, jouée dans 764 listes Fury), et le
 *     deckbuilder les refusait. Le figurier chinois, la plage de numéros du set et
 *     les listes de tournoi disaient tous les trois l'inverse.
 *
 * La galerie montre le texte IMPRIMÉ, pas l'errata : le 18 octobre 2026, Elnuk Herd,
 * Last Caress, Forbidden Technique et Neeko y gardaient l'ancien texte de Radiance.
 * Relancer ce script défait donc un errata posé en base : le reposer après.
 */
import { PrismaClient } from "@prisma/client";
import { DOMAINE_PAR_COULEUR, figurierOfficiel } from "./figurier-chinois";
import { convertir, domainesSuspects, estJeton, idMaison, lireGalerie, marquesNeuves, numero, typeDeCarte } from "./galerie-riot";

const SET = process.argv[2]?.toUpperCase();
const sec = process.argv.includes("--sec");
const domainesSeuls = process.argv.includes("--domaines");
const neuvesSeules = process.argv.includes("--neuves");
if (!SET || SET.startsWith("-")) throw new Error("Préciser le set : sync-set-riot.mts RAD [--sec]");

const TYPE_CHINOIS: Record<string, string> = {
  unit: "Unit", hero_unit: "Unit", exclusive_unit: "Unit",
  spell: "Spell", exclusive_spell: "Spell",
  equipment: "Gear", exclusive_equipment: "Gear",
  legendary: "Legend", battlefield: "Battlefield", rune: "Rune",
};

async function main() {
  const [{ cartes: riot, annoncees, rattrapees }, chinois] = await Promise.all([lireGalerie(), figurierOfficiel()]);
  // L'écart est ordinaire (8 cartes le 21 décembre 2026, retenues par Riot) : c'est
  // un écart qui grandit qu'il faut lire.
  console.log(`Galerie : ${riot.length} cartes lues, ${annoncees} annoncées par Riot`);
  if (rattrapees.length) console.log(`Sautées par la pagination de Riot, rattrapées : ${rattrapees.join(" · ")}`);
  const prisma = new PrismaClient();
  try {
    // Recoupement : les cartes déjà en base, converties par les mêmes règles, doivent
    // retomber sur ce qu'on a. Un écart massif veut dire que Riot a changé sa forme.
    const enBase = new Map(
      (await prisma.card.findMany({ select: { riftboundId: true, name: true, type: true, domains: true, energy: true } }))
        .map((c) => [c.riftboundId, c]),
    );
    const ecarts: string[] = [];
    let compares = 0;
    for (const c of riot) {
      const b = enBase.get(idMaison(c.id));
      const type = typeDeCarte(c);
      if (!b || !type || c.set.value.id === SET) continue;
      compares++;
      const n = convertir(c, type, undefined);
      if (n.name !== b.name || n.type !== b.type || n.energy !== b.energy || n.domains.join() !== b.domains.join()) {
        ecarts.push(`${c.id} : « ${n.name} » ${n.type} ${n.energy} ≠ base « ${b.name} » ${b.type} ${b.energy}`);
      }
    }
    console.log(`Recoupement sur ${compares} cartes déjà en base : ${ecarts.length} écarts`);
    ecarts.slice(0, 8).forEach((e) => console.log(`  ${e}`));

    const zhParNumero = new Map(
      chinois.filter((z) => z.cardNo?.startsWith(SET)).map((z) => [z.cardNo.replace(/^[A-Z]+[·-]/, "").split("/")[0].toUpperCase(), z]),
    );
    const toutLeSet = riot.filter((c) => c.set.value.id === SET);
    const duSet = toutLeSet.filter((c) => !estJeton(c.id));
    if (!duSet.length) throw new Error(`Aucune carte ${SET} dans la galerie Riot`);
    const rareteParNumero = new Map(duSet.map((c) => [numero(idMaison(c.id)), c.rarity.value?.label]));

    const lignes: ReturnType<typeof convertir>[] = [];
    const ids: string[] = [];
    const ecartees: string[] = [];
    const desaccordsZh: string[] = [];
    const domainesRepris: string[] = [];
    const sansFigurier: ReturnType<typeof convertir>[] = [];
    for (const c of duSet) {
      const zh = zhParNumero.get(numero(idMaison(c.id)));
      const type = typeDeCarte(c) ?? TYPE_CHINOIS[zh?.cardCategoryList?.[0] ?? ""];
      if (!type) {
        ecartees.push(`${c.id} ${c.name}`);
        continue;
      }
      const ligne = convertir(c, type, rareteParNumero.get(numero(idMaison(c.id)).replace(/A$/, "")));
      if (zh && (zh.energy !== ligne.energy || (type === "Unit" && zh.power !== ligne.might))) {
        desaccordsZh.push(`${c.id} ${ligne.name} : Riot ${ligne.energy}/${ligne.might}, Chine ${zh.energy}/${zh.power}`);
      }
      const couleurs = zh?.cardColorList ?? [];
      const domainesZh = couleurs.map((x) => DOMAINE_PAR_COULEUR[x]);
      if (couleurs.length && domainesZh.some((d) => !d)) {
        desaccordsZh.push(`${c.id} ${ligne.name} : couleur chinoise inconnue ${couleurs.join("+")}, domaine de Riot gardé`);
      } else if (couleurs.length && [...domainesZh].sort().join() !== [...ligne.domains].sort().join()) {
        domainesRepris.push(`${c.id} ${ligne.name} : Riot ${ligne.domains.join("+") || "aucun"} → ${domainesZh.join("+")}`);
        ligne.domains = domainesZh;
      }
      lignes.push(ligne);
      ids.push(idMaison(c.id));
      if (!zh) sansFigurier.push(ligne);
    }

    const parType: Record<string, number> = {};
    for (const l of lignes) parType[l.type] = (parType[l.type] ?? 0) + 1;
    console.log(`\n${SET} : ${lignes.length} cartes à écrire`, parType);
    console.log(`Types repris au figurier chinois : ${duSet.filter((c) => !typeDeCarte(c)).length - ecartees.length}`);
    console.log("Légendes :", lignes.filter((l) => l.type === "Legend" && !l.overnumbered && !l.signature).map((l) => l.name).join(" · "));
    if (desaccordsZh.length) console.log(`\nÉnergie ou puissance différente du figurier chinois (${desaccordsZh.length}) :\n  ${desaccordsZh.join("\n  ")}`);
    if (domainesRepris.length) console.log(`\nDomaine repris au figurier chinois (${domainesRepris.length}) :\n  ${domainesRepris.join("\n  ")}`);
    const suspects = domainesSuspects(lignes).filter((s) => sansFigurier.some((l) => s.startsWith(`${l.collectorNumber} ${l.name} `)));
    const jetons = toutLeSet.filter((c) => estJeton(c.id)).map((c) => c.name);
    const doubles = duSet.filter((c) => (c.cardType.type?.length ?? 0) > 1).map((c) => `${c.name} (${c.cardType.type!.map((t) => t.label).join("+")} → ${typeDeCarte(c)})`);
    const neuves = marquesNeuves(duSet, riot.filter((c) => c.set.value.id !== SET));
    if (sansFigurier.length) console.log(`\nAbsentes du figurier chinois, donc sans recoupement : ${sansFigurier.length} sur ${lignes.length}`);
    if (suspects.length) console.log(`\nDomaine à relire sur l'image, il jure avec les numéros voisins (${suspects.length}) :\n  ${suspects.join("\n  ")}`);
    if (doubles.length) console.log(`\nDeux types, un seul gardé : ${doubles.join(" · ")}`);
    if (neuves.length) console.log(`\nMots-clés, symboles ou balises qu'aucun autre set n'emploie : ${neuves.join(" · ")}`);
    if (jetons.length) console.log(`\nJetons laissés de côté : ${jetons.join(" · ")}`);

    // Ce qui bouge par rapport à la base : de quoi relancer le script chaque jour.
    const avant = new Map((await prisma.card.findMany({ where: { set: SET } })).map((c) => [c.riftboundId, c]));
    const ajouts: string[] = [];
    const retouches: string[] = [];
    for (const [i, ligne] of lignes.entries()) {
      const b = avant.get(ids[i]);
      if (!b) { ajouts.push(ligne.name); continue; }
      const champs = (Object.keys(ligne) as (keyof typeof ligne)[]).filter((k) => JSON.stringify(b[k]) !== JSON.stringify(ligne[k]));
      if (champs.length) retouches.push(`${ids[i]} ${ligne.name} : ${champs.join(", ")}`);
    }
    const parties = [...avant.values()].filter((c) => !ids.includes(c.riftboundId)).map((c) => `${c.riftboundId} ${c.name}`);
    console.log(`\nPar rapport à la base : ${ajouts.length} neuves, ${retouches.length} retouchées, ${lignes.length - ajouts.length - retouches.length} identiques`);
    if (ajouts.length) console.log(`  Neuves : ${ajouts.join(" · ")}`);
    if (retouches.length) console.log(`  Retouchées :\n    ${retouches.join("\n    ")}`);
    if (parties.length) console.log(`  En base mais plus dans la galerie, à regarder : ${parties.join(" · ")}`);
    if (ecartees.length) console.log(`\nÉCARTÉES, type inconnu des deux côtés (${ecartees.length}) :\n  ${ecartees.join("\n  ")}`);

    if (sec) {
      console.log("\nEssai à blanc : rien n'a été écrit.");
      return;
    }

    if (domainesSeuls) {
      let ecrites = 0;
      for (const [i, ligne] of lignes.entries()) {
        const { count } = await prisma.card.updateMany({ where: { riftboundId: ids[i] }, data: { domains: ligne.domains } });
        ecrites += count;
      }
      console.log(`\nDomaines écrits sur ${ecrites} cartes ${SET} déjà en base (les absentes ne sont pas créées).`);
      return;
    }

    await prisma.cardSet.upsert({
      where: { setId: SET },
      update: { name: duSet[0].set.value.label, cardCount: lignes.length },
      create: { id: SET, setId: SET, name: duSet[0].set.value.label, cardCount: lignes.length },
    });
    let ecrites = 0;
    for (const [i, ligne] of lignes.entries()) {
      if (neuvesSeules && avant.has(ids[i])) continue;
      ecrites++;
      await prisma.card.upsert({
        where: { riftboundId: ids[i] },
        update: ligne,
        create: { id: ids[i], riftboundId: ids[i], ...ligne },
      });
    }
    console.log(`\n${ecrites} cartes ${SET} écrites${neuvesSeules ? ", celles déjà en base sont laissées telles quelles" : ""}.`);
    if (ecartees.length) process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
