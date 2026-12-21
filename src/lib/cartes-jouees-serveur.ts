import { promises as fs } from "fs";
import path from "path";
import { cache } from "react";
import type { FicheCartes } from "@/lib/cartes-jouees";

/** Les fiches Légende, lues une fois par requête. Un fichier illisible est signalé, pas avalé. */
export const chargerFichesCartes = cache(async (): Promise<FicheCartes[]> => {
  const dossier = path.join(process.cwd(), "data", "fiches");
  const noms = (await fs.readdir(dossier)).filter((n) => n.endsWith(".json"));
  const fiches: FicheCartes[] = [];
  for (const n of noms) {
    try {
      fiches.push(JSON.parse(await fs.readFile(path.join(dossier, n), "utf8")));
    } catch (cause) {
      console.error(`[fiches] ${n} illisible :`, cause instanceof Error ? cause.message : cause);
    }
  }
  return fiches;
});
