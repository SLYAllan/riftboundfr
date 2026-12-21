// Le résumé hebdomadaire de la boutique, en markdown, dans le terminal.
//
//   npm run stats:boutique                    7 derniers jours
//   npm run stats:boutique -- --jours=30
//   npm run stats:boutique -- --du=2026-12-01 --au=2026-12-31
//
// Les chiffres de production ne s'écrivent dans aucun fichier du dépôt, qui est public :
// rediriger la sortie hors du dépôt si on veut la garder. DATABASE_URL est exigée, sans
// valeur de repli : sur la machine d'Allan, le shell en porte une qui vise la production
// (nom d'hôte du conteneur), et un repli silencieux aurait lu la mauvaise base.
import { lirePeriode, resumeMarkdown } from "../src/lib/boutique-stats";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL environment variable is required");

const args = Object.fromEntries(
  process.argv.slice(2).filter((a) => a.startsWith("--")).map((a) => {
    const [k, v = ""] = a.slice(2).split("=");
    return [k, v];
  }),
);
const periode = lirePeriode({ jours: "7", ...args }, new Date());
const { chargerStats } = await import("../src/lib/boutique-stats-serveur");
const { prisma } = await import("../src/lib/prisma");
try {
  process.stdout.write(resumeMarkdown(await chargerStats(periode)));
} finally {
  await prisma.$disconnect();
}
