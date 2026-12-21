// Le carton glissé dans les colis : un PDF CMJN par variante pour l'imprimeur (recto et
// verso, fond perdu, texte vectorisé, QR code en noir seul) et deux aperçus PNG.
//
//   npm run gen:carton -- --code=MERCI10 --offre="-10 % sur ta commande" --campagne=colis-2027-01
//
// La mise en page vit dans src/lib/carton.ts. Le texte est converti en contours : aucune
// police n'est transmise à l'imprimeur (Printoclock l'exige, et la licence d'une police
// achetée l'interdit souvent). Sortie dans content/carton/.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, cmyk } from "pdf-lib";
import qrcode from "qrcode-generator";
import sharp from "sharp";
import { QR_MARGE_MODULES, QR_MIN_MM, VARIANTES, type Couleur, type Element, type Face } from "../src/lib/carton";

const args = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith("--")).map((a) => {
  const [k, ...v] = a.slice(2).split("=");
  return [k, v.join("=")];
}));
// Sans code ni offre, l'aperçu le dit en toutes lettres : une offre ne s'invente pas.
const reglages = { code: args.code || "TON-CODE", offre: args.offre || "[offre à choisir]", campagne: args.campagne || "colis" };

const MM_PT = 72 / 25.4;
const PT_MM = 25.4 / 72;
const polices = {
  titre: fontkit.create(await readFile("public/fonts/rubik-600.ttf")),
  texte: fontkit.create(await readFile("public/fonts/plus-jakarta-sans-500.ttf")),
};

interface Trace { d: string; couleur: Couleur }
// Les types de @pdf-lib/fontkit oublient les transformations du contour, que la bibliothèque a.
type Contour = { scale(x: number, y: number): Contour; translate(x: number, y: number): Contour; toSVG(): string };

/** Le texte en contours, coupé aux mots pour tenir dans sa largeur. Lève s'il sort de la zone sûre. */
function contours(e: Extract<Element, { genre: "texte" }>, face: Face): Trace {
  const police = polices[e.police];
  const tailleMm = e.taille * PT_MM;
  const k = tailleMm / police.unitsPerEm;
  const largeur = (t: string) => police.layout(t).advanceWidth * k;
  const lignes: string[] = [];
  for (const mot of e.texte.split(" ")) {
    const derniere = lignes.at(-1);
    if (derniere != null && largeur(`${derniere} ${mot}`) <= e.largeur) lignes[lignes.length - 1] = `${derniere} ${mot}`;
    else lignes.push(mot);
  }
  const f = face.format;
  let d = "";
  lignes.forEach((ligne, i) => {
    const l = largeur(ligne);
    if (l > e.largeur + 0.01) throw new Error(`« ${ligne} » dépasse sa largeur (${l.toFixed(1)} mm pour ${e.largeur} mm)`);
    let x = e.x + (e.aligne === "centre" ? (e.largeur - l) / 2 : 0);
    const base = e.y + tailleMm * (0.8 + i * 1.25);
    if (base > f.cote - f.securite + 0.01) throw new Error(`« ${ligne} » sort de la zone sûre en bas (${base.toFixed(1)} mm)`);
    const rendu = police.layout(ligne);
    rendu.glyphs.forEach((g, j) => {
      d += (g.path as unknown as Contour).scale(k, -k).translate(x, base).toSVG();
      x += rendu.positions[j].xAdvance * k;
    });
  });
  return { d, couleur: e.couleur };
}

/** Le QR code en carrés, marge blanche de quatre modules comprise dans son côté. */
function modules(e: Extract<Element, { genre: "qr" }>): { carres: [number, number, number][]; module: number } {
  const qr = qrcode(0, "M");
  qr.addData(e.url);
  qr.make();
  const n = qr.getModuleCount();
  const module = e.cote / (n + 2 * QR_MARGE_MODULES);
  if (e.cote < QR_MIN_MM) throw new Error(`QR code de ${e.cote} mm : 30 mm au moins`);
  const carres: [number, number, number][] = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    if (qr.isDark(r, c)) carres.push([e.x + (c + QR_MARGE_MODULES) * module, e.y + (r + QR_MARGE_MODULES) * module, module]);
  }
  return { carres, module };
}

const noir = { cmjn: [0, 0, 0, 100], rvb: "#000000" } as const satisfies Couleur;

function apercuSvg(face: Face): string {
  const c = face.format.cote;
  const corps = face.elements.map((e) => {
    if (e.genre === "rect") return `<rect x="${e.x}" y="${e.y}" width="${e.l}" height="${e.h}" fill="${e.couleur.rvb}"/>`;
    if (e.genre === "texte") return `<path d="${contours(e, face).d}" fill="${e.couleur.rvb}"/>`;
    // Un module déborde d'un cheveu sur ses voisins : sinon le PNG montre des lignes blanches.
    return modules(e).carres.map(([x, y, m]) => `<rect x="${x}" y="${y}" width="${m + 0.02}" height="${m + 0.02}" fill="${noir.rvb}"/>`).join("");
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${c}mm" height="${c}mm" viewBox="0 0 ${c} ${c}">${corps}</svg>`;
}

function dessinerPdf(doc: PDFDocument, face: Face) {
  const f = face.format;
  const cote = (f.cote + 2 * f.fondPerdu) * MM_PT;
  const page = doc.addPage([cote, cote]);
  page.setBleedBox(0, 0, cote, cote);
  page.setTrimBox(f.fondPerdu * MM_PT, f.fondPerdu * MM_PT, f.cote * MM_PT, f.cote * MM_PT);
  const encre = (c: Couleur) => cmyk(c.cmjn[0] / 100, c.cmjn[1] / 100, c.cmjn[2] / 100, c.cmjn[3] / 100);
  // pdf-lib compte depuis le bas ; la mise en page, depuis le haut du format fini.
  const X = (x: number) => (x + f.fondPerdu) * MM_PT;
  const Y = (y: number, h = 0) => cote - (y + h + f.fondPerdu) * MM_PT;
  for (const e of face.elements) {
    if (e.genre === "rect") page.drawRectangle({ x: X(e.x), y: Y(e.y, e.h), width: e.l * MM_PT, height: e.h * MM_PT, color: encre(e.couleur) });
    else if (e.genre === "texte") {
      const t = contours(e, face);
      page.drawSvgPath(t.d, { x: X(0), y: Y(0), scale: MM_PT, color: encre(t.couleur) });
    } else {
      for (const [x, y, m] of modules(e).carres) page.drawRectangle({ x: X(x), y: Y(y, m), width: m * MM_PT, height: m * MM_PT, color: encre(noir) });
    }
  }
}

const sortie = path.join("content", "carton");
await mkdir(sortie, { recursive: true });
for (const [nom, faire] of Object.entries(VARIANTES)) {
  const faces = faire(reglages);
  const doc = await PDFDocument.create();
  doc.setTitle(`Carton colis ${nom}`);
  doc.setCreator("Riftbound France, scripts/gen-carton.mts");
  for (const face of faces) dessinerPdf(doc, face);
  await writeFile(path.join(sortie, `${nom}.pdf`), await doc.save());
  for (const [i, face] of faces.entries()) {
    const png = await sharp(Buffer.from(apercuSvg(face)), { density: 300 }).resize(900).png().toBuffer();
    await writeFile(path.join(sortie, `${nom}-${i === 0 ? "recto" : "verso"}.png`), png);
  }
  console.log(`${nom} : ${faces[0].format.nom}, ${faces.length} faces`);
}
console.log(`Code « ${reglages.code} », offre « ${reglages.offre} », QR vers ${faces0Url()}`);

function faces0Url() {
  const qr = VARIANTES["merci-150"](reglages)[0].elements.find((e) => e.genre === "qr");
  return qr && qr.genre === "qr" ? qr.url : "?";
}
