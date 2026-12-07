import { LANGUES, STOCK } from "./selectors";
import { lirePrix, type LigneStock } from "./commun";

/**
 * La lecture d'une page « Mon stock », sans rien de Chrome : on peut la faire tourner
 * sur une ligne copiée depuis Cardmarket et voir ce qu'elle en tire, au lieu de
 * supposer. C'est en la rejouant sur une vraie ligne (7 décembre 2026) qu'on a vu que
 * l'identifiant produit et le code d'extension n'étaient pas où on les cherchait.
 */

const ETATS = ["MT", "NM", "EX", "GD", "LP", "PL"] as const;
export type Etat = (typeof ETATS)[number];

export const sansAccent = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
export const texte = (racine: Element, selecteur: string) => racine.querySelector(selecteur)?.textContent?.trim() ?? "";
// Bootstrap 5 retire `title` à l'ouverture de l'infobulle et le range dans
// `data-bs-original-title` : sans lui, une ligne déjà survolée perdait sa langue.
export const titre = (el: Element | null) =>
  el?.getAttribute("title") || el?.getAttribute("data-bs-original-title") || el?.getAttribute("data-original-title") || el?.getAttribute("aria-label") || "";

/** Les infobulles de la ligne, pour dire ce qui a été vu quand la langue reste illisible. */
const infobulles = (ligne: Element) => [...ligne.querySelectorAll(STOCK.langue)].map(titre).filter(Boolean);

// La première infobulle qui nomme une langue : l'icône d'extension, la rareté et
// l'état en portent une aussi.
function langueDe(ligne: Element): LigneStock["langue"] | null {
  for (const t of infobulles(ligne)) if (LANGUES[sansAccent(t)]) return LANGUES[sansAccent(t)];
  return null;
}

function etatDe(texteEtat: string): Etat | null {
  const e = texteEtat.trim().toUpperCase();
  // PO (Poor) n'existe pas dans la boutique : la ligne est refusée plutôt que classée PL.
  return (ETATS as readonly string[]).includes(e) ? (e as Etat) : null;
}

/** Le code d'extension : écrit dans le symbole (« OGN ») ; l'infobulle dit le nom (« Origines »). */
function extensionDe(ligne: Element): string | null {
  const symbole = ligne.querySelector(STOCK.extension);
  return (symbole?.textContent?.trim() || titre(symbole)).match(/\b[A-Z0-9]{3}\b/)?.[0] ?? null;
}

export function lireStock(racine: ParentNode = document): { lignes: LigneStock[]; refus: string[] } {
  const lignes: LigneStock[] = [];
  const refus: string[] = [];
  for (const ligne of racine.querySelectorAll(STOCK.ligne)) {
    const lien = ligne.querySelector(STOCK.lienProduit) as HTMLAnchorElement | null;
    const nom = lien?.textContent?.trim() ?? "";
    const langue = langueDe(ligne);
    const etat = etatDe(texte(ligne, STOCK.etat));
    const prix = lirePrix(texte(ligne, STOCK.prix));
    const quantite = Number(texte(ligne, STOCK.quantite).replace(/\D/g, ""));
    const raison = !nom ? "nom" : !langue ? "langue" : !etat ? "état" : prix == null ? "prix" : !Number.isInteger(quantite) ? "quantité" : null;
    if (raison) {
      const vu = raison === "langue" ? ` (vu : ${infobulles(ligne).slice(0, 4).map((t) => `« ${t} »`).join(", ") || "aucune infobulle"})` : "";
      refus.push(`${nom || "ligne sans nom"} : ${raison} illisible${vu}`);
      continue;
    }
    lignes.push({
      idProduct: STOCK.idProduct(ligne),
      idArticle: STOCK.idArticle(ligne),
      nom,
      extension: extensionDe(ligne),
      numero: texte(ligne, STOCK.numero).match(/\d{1,3}[a*]?/)?.[0] ?? null,
      langue: langue!,
      etat: etat!,
      foil: !!ligne.querySelector(STOCK.foil),
      signe: !!ligne.querySelector(STOCK.signe),
      prix: prix!,
      quantite,
      url: lien?.href ?? null,
    });
  }
  return { lignes, refus };
}
