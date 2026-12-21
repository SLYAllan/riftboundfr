/**
 * Ajoute au texte des équipements déjà en base ce qu'ils font une fois attachés
 * (« When I conquer, channel 1 rune exhausted. » de Boneshiver). Riftcodex ne donne que
 * leur coût ; Riot range l'effet dans un champ à part de sa galerie (`galerie-riot.ts`).
 *
 *   npx tsx scripts/effets-equipement.mts --sec     # rien écrire, montrer
 *   npx tsx scripts/effets-equipement.mts
 *
 * Ne touche qu'à `textRich` et `textPlain`, et n'efface rien. Rejouable, et à rejouer
 * après `sync-cards` ou la synchronisation de l'admin, qui remettent le texte de
 * Riftcodex. Les impressions se retrouvent par leur nom : la galerie n'a pas les promos.
 */
import { PrismaClient } from "@prisma/client";
import { normalizeCardName } from "../src/lib/card-printing";
import { ERRATA } from "../src/lib/errata";
import { avecEffet, convertir, lireGalerie, typeDeCarte } from "./galerie-riot";

const sec = process.argv.includes("--sec");

async function main() {
  const { cartes } = await lireGalerie();
  const effets = new Map<string, string>();
  for (const c of cartes) {
    if (!c.effect?.richText?.body) continue;
    // Riot laisse des cartes sans type (Protector's Shield) : il ne sert ici qu'au nom.
    const { name } = convertir(c, typeDeCarte(c) ?? "Gear", undefined);
    // La galerie montre le texte imprimé : sans ça, un effet corrigé par un errata
    // serait ajouté une seconde fois dans son ancienne version.
    const effet = ERRATA.filter((e) => e.name === name).reduce((t, e) => t.replace(e.before, e.after), c.effect.richText.body);
    effets.set(normalizeCardName(name), effet);
  }

  const prisma = new PrismaClient();
  try {
    const base = await prisma.card.findMany({ select: { id: true, riftboundId: true, name: true, textRich: true, textPlain: true } });
    const ecritures = [];
    const inchangees: string[] = [];
    for (const { id, riftboundId, name, textRich, textPlain } of base) {
      const effet = effets.get(normalizeCardName(name));
      if (!effet) continue;
      const data = avecEffet({ textRich: textRich ?? "", textPlain: textPlain ?? "" }, effet);
      if (data.textPlain === (textPlain ?? "")) {
        inchangees.push(`${riftboundId} ${name}`);
        continue;
      }
      console.log(`${riftboundId} ${name} : + ${data.textPlain.slice((textPlain ?? "").length).trim()}`);
      ecritures.push(prisma.card.update({ where: { id }, data }));
    }
    console.log(`\n${effets.size} effets chez Riot, ${ecritures.length} cartes à compléter sur ${base.length} en base`);
    if (inchangees.length) console.log(`Déjà complètes, ou effet sans texte (${inchangees.length}) : ${inchangees.join(" · ")}`);
    if (sec) console.log("Essai à blanc : rien n'a été écrit.");
    else console.log(`${(await prisma.$transaction(ecritures)).length} cartes écrites.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
