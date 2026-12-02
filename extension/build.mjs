// Un fichier par point d'entrée, en IIFE : Chrome ne charge pas un script de contenu
// en module ES, et un seul build Vite multi-entrées découperait le code en morceaux
// partagés que le manifeste ne saurait pas charger.
import { build } from "vite";
import { cpSync, mkdirSync, rmSync } from "node:fs";

const ENTREES = ["background", "content", "popup", "options"];
rmSync("dist", { recursive: true, force: true });
mkdirSync("dist", { recursive: true });

for (const nom of ENTREES) {
  await build({
    configFile: false,
    logLevel: "warn",
    build: {
      outDir: "dist",
      emptyOutDir: false,
      minify: false,
      lib: { entry: `src/${nom}.ts`, name: nom, formats: ["iife"], fileName: () => `${nom}.js` },
    },
  });
}
for (const fichier of ["manifest.json", "popup.html", "options.html"]) cpSync(fichier, `dist/${fichier}`);
console.log("Extension construite dans extension/dist");
