import { LANGUES, MISE_EN_VENTE, PAGES, STOCK, VENTES } from "./selectors";
import { ajouterLignes, appelSite, lirePrix, type LigneStock } from "./commun";

/**
 * Règles anti-ban, non négociables : ce script ne lit que la page affichée.
 * Il ne charge aucune autre page Cardmarket, ne suit aucun lien, et ne clique sur
 * aucun bouton de validation. Pour plusieurs pages, Allan clique lui-même sur
 * « page suivante », puis à nouveau sur « Ajouter cette page ».
 */

const ETATS = ["MT", "NM", "EX", "GD", "LP", "PL"] as const;
type Etat = (typeof ETATS)[number];

const sansAccent = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
const texte = (racine: Element, selecteur: string) => racine.querySelector(selecteur)?.textContent?.trim() ?? "";
// Bootstrap 5 retire `title` à l'ouverture de l'infobulle et le range dans
// `data-bs-original-title` : sans lui, une ligne déjà survolée perdait sa langue.
const titre = (el: Element | null) =>
  el?.getAttribute("title") || el?.getAttribute("data-bs-original-title") || el?.getAttribute("data-original-title") || el?.getAttribute("aria-label") || "";

/** Les infobulles de la ligne, pour dire ce qui a été vu quand la langue reste illisible. */
const infobulles = (ligne: Element) => [...ligne.querySelectorAll(STOCK.langue)].map(titre).filter(Boolean);

// La première infobulle qui nomme une langue : l'icône d'extension en porte une aussi,
// et l'ordre des deux dans la ligne n'a jamais été vu sur une vraie page.
function langueDe(ligne: Element): LigneStock["langue"] | null {
  for (const t of infobulles(ligne)) if (LANGUES[sansAccent(t)]) return LANGUES[sansAccent(t)];
  return null;
}

function etatDe(texteEtat: string): Etat | null {
  const e = texteEtat.trim().toUpperCase();
  // PO (Poor) n'existe pas dans la boutique : la ligne est refusée plutôt que classée PL.
  return (ETATS as readonly string[]).includes(e) ? (e as Etat) : null;
}

// ─── Panneau ────────────────────────────────────────────────────────────────────

function panneau(): { ajouterBouton: (libelle: string, action: () => Promise<string>) => void } {
  const hote = document.createElement("div");
  hote.style.cssText = "position:fixed;right:16px;bottom:16px;z-index:2147483647";
  const ombre = hote.attachShadow({ mode: "open" });
  ombre.innerHTML = `<style>
    .p{font:14px system-ui,sans-serif;background:#232328;color:#f1f5f9;border:1px solid #363640;border-radius:12px;padding:12px;width:260px;box-shadow:0 4px 16px rgba(0,0,0,.35)}
    .t{font-weight:700;margin:0 0 8px}
    button{display:block;width:100%;min-height:40px;margin-top:6px;border:0;border-radius:8px;background:#0ea5e9;color:#1c1c1e;font-weight:600;cursor:pointer}
    button:disabled{opacity:.5}
    .m{margin-top:8px;font-size:12px;color:#94a3b8;white-space:pre-line}
  </style><div class="p"><p class="t">Riftbound France</p><div class="b"></div><p class="m" role="status"></p></div>`;
  document.body.appendChild(hote);
  const zone = ombre.querySelector(".b")!;
  const message = ombre.querySelector(".m")!;
  return {
    ajouterBouton(libelle, action) {
      const b = document.createElement("button");
      b.textContent = libelle;
      b.addEventListener("click", async () => {
        b.disabled = true;
        message.textContent = "…";
        try {
          message.textContent = await action();
        } catch (e) {
          message.textContent = `Erreur : ${e instanceof Error ? e.message : String(e)}`;
        } finally {
          b.disabled = false;
        }
      });
      zone.appendChild(b);
    },
  };
}

// ─── Stock : Cardmarket → site ─────────────────────────────────────────────────

function lireStock(): { lignes: LigneStock[]; refus: string[] } {
  const lignes: LigneStock[] = [];
  const refus: string[] = [];
  for (const ligne of document.querySelectorAll(STOCK.ligne)) {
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
      extension: titre(ligne.querySelector(STOCK.extension)).match(/\b[A-Z]{3}\b/)?.[0] ?? null,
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

// ─── Mise en vente en masse : site → Cardmarket ────────────────────────────────

interface ArticleAListe {
  id: string;
  title: string;
  numero: string | null;
  cardmarketProductId: number | null;
  language: "FR" | "EN" | "CN";
  condition: Etat | null;
  variant: string;
  price: number | null;
  quantity: number;
}
let remplis: string[] = [];

/** Pose une valeur comme si Allan l'avait tapée : la page Cardmarket écoute input et change. */
function poser(champ: HTMLInputElement | HTMLSelectElement | null, valeur: string | boolean): boolean {
  if (!champ) return false;
  if (champ instanceof HTMLInputElement && champ.type === "checkbox") champ.checked = valeur === true;
  else if (champ instanceof HTMLSelectElement) {
    const voulu = String(valeur).toLowerCase();
    const option = [...champ.options].find((o) => o.value.toLowerCase() === voulu || sansAccent(o.text).startsWith(sansAccent(String(valeur))));
    if (!option) return false;
    champ.value = option.value;
  } else champ.value = String(valeur);
  champ.dispatchEvent(new Event("input", { bubbles: true }));
  champ.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}

const NOM_LANGUE_CM: Record<ArticleAListe["language"], string> = { FR: "French", EN: "English", CN: "Chinese" };

async function remplirMiseEnVente(): Promise<string> {
  const set = document.querySelector(MISE_EN_VENTE.extensionChoisie)?.textContent?.match(/\b[A-Z]{3}\b/)?.[0];
  const r = await appelSite<{ articles: ArticleAListe[] }>("GET", `/api/ext/stock/to-list${set ? `?set=${set}` : ""}`);
  if (!r.ok) return r.erreur;
  remplis = [];
  const libres = [...r.data.articles];
  let manques = 0;
  for (const ligne of document.querySelectorAll(MISE_EN_VENTE.ligne)) {
    const idProduct = MISE_EN_VENTE.idProduct(ligne);
    const nom = sansAccent(texte(ligne, MISE_EN_VENTE.nom));
    const i = libres.findIndex((a) => (idProduct && a.cardmarketProductId === idProduct) || (!idProduct && sansAccent(a.title) === nom));
    if (i < 0) continue;
    const a = libres.splice(i, 1)[0];
    const ok = [
      poser(ligne.querySelector(MISE_EN_VENTE.quantite), String(a.quantity)),
      a.price != null && poser(ligne.querySelector(MISE_EN_VENTE.prix), (a.price / 100).toFixed(2)),
      poser(ligne.querySelector(MISE_EN_VENTE.langue), NOM_LANGUE_CM[a.language]),
      !a.condition || poser(ligne.querySelector(MISE_EN_VENTE.etat), a.condition),
    ];
    poser(ligne.querySelector(MISE_EN_VENTE.foil), a.variant === "FOIL");
    poser(ligne.querySelector(MISE_EN_VENTE.signe), a.variant === "SIGNED");
    if (ok.every(Boolean)) remplis.push(a.id);
    else manques++;
  }
  return [
    `${remplis.length} ligne(s) pré-remplie(s). Relis-les, puis valide toi-même sur Cardmarket.`,
    manques ? `${manques} ligne(s) incomplète(s) : un champ n'a pas été trouvé (voir selectors.ts).` : "",
    libres.length ? `${libres.length} article(s) du site absents de cette page.` : "",
  ].filter(Boolean).join("\n");
}

async function marquerListes(): Promise<string> {
  if (remplis.length === 0) return "Rien à marquer : remplis d'abord la page.";
  if (!confirm(`As-tu validé la mise en vente sur Cardmarket ? ${remplis.length} article(s) seront marqués comme listés.`)) return "Annulé.";
  const r = await appelSite<{ listes: number }>("POST", "/api/ext/stock/to-list", { ids: remplis });
  if (!r.ok) return r.erreur;
  remplis = [];
  return `${r.data.listes} article(s) marqué(s) comme listés sur Cardmarket.`;
}

// ─── Ventes : décompte du stock ────────────────────────────────────────────────

async function synchroniserVentes(): Promise<string> {
  const ventes: { commande: string; idArticle: string | null; idProduct: number | null; quantite: number }[] = [];
  const blocs = document.querySelectorAll(VENTES.commande);
  // La page d'une commande seule n'a pas de bloc : la commande est alors la page entière.
  const commandes = blocs.length ? [...blocs] : [document.body];
  for (const c of commandes) {
    const commande = VENTES.idCommande(c) ?? location.pathname.match(/Orders\/(\d+)/)?.[1] ?? null;
    if (!commande) continue;
    for (const a of c.querySelectorAll(VENTES.article)) {
      const quantite = Number(texte(a, VENTES.quantite).replace(/\D/g, "")) || 1;
      ventes.push({ commande, idArticle: VENTES.idArticle(a), idProduct: VENTES.idProduct(a), quantite });
    }
  }
  const lisibles = ventes.filter((v) => v.idArticle || v.idProduct);
  if (lisibles.length === 0) return "Aucune vente lue sur cette page (voir selectors.ts, section VENTES).";
  const r = await appelSite<{ decomptees: number; dejaVues: number; introuvables: string[] }>("POST", "/api/ext/ventes", { ventes: lisibles });
  if (!r.ok) return r.erreur;
  return [
    `${r.data.decomptees} vente(s) décomptée(s), ${r.data.dejaVues} déjà vue(s).`,
    r.data.introuvables.length ? `${r.data.introuvables.length} sans article correspondant sur le site.` : "",
  ].filter(Boolean).join("\n");
}

// ─── Démarrage ─────────────────────────────────────────────────────────────────

const chemin = location.pathname;
if (PAGES.stock.test(chemin)) {
  panneau().ajouterBouton("Ajouter cette page", async () => {
    const { lignes, refus } = lireStock();
    if (lignes.length === 0) return `0 ligne lue sur cette page.${refus.length ? `\n${refus.slice(0, 3).join("\n")}` : "\nLe sélecteur de ligne est peut-être à corriger (selectors.ts)."}`;
    const total = await ajouterLignes(lignes);
    return `${lignes.length} ligne(s) ajoutée(s), ${total} en mémoire.${refus.length ? `\n${refus.length} refusée(s) : ${refus.slice(0, 3).join(" ; ")}` : ""}\nPasse à la page suivante, puis recommence.`;
  });
} else if (PAGES.miseEnVenteEnMasse.test(chemin)) {
  const p = panneau();
  p.ajouterBouton("Remplir depuis le site", remplirMiseEnVente);
  p.ajouterBouton("Marquer comme listés", marquerListes);
} else if (PAGES.ventes.test(chemin) || PAGES.commande.test(chemin)) {
  panneau().ajouterBouton("Synchroniser cette page", synchroniserVentes);
}
