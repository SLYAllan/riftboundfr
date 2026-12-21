import { describe, it, expect } from "vitest";
import {
  actionArticle, delaiExpedition, descriptionCourte, retractationPossible, lireRetractation, texteRetractation, verifierPanier, stockDisponible, lireCodeCollector, riftboundIdDuCode, varianteDuCode,
  effetRemboursement, suiteSessionEnAttente, sessionPayee, precommandeFermee, placeRendueAAnnulation, quantitePerimee,
  cleFusion, lireCsv, ecrireCsv, lireInventaire, lireEuros, lireTarifs, tarifsPourPanier, portArticleSeul, numeroFacture,
  consignesChangementCanal, MESSAGE_PANIER_MIXTE, csvCardnexus, validerArticle, etapesCommande,
  prixDepuisCardnexus, prixCardnexusExemplaire, varianteReelle, decisionPrix, boutiqueVisible, poidsPanier, simulerLivraison, fraisStripe, trancheDuPoids, lireMessageContact, repartirStockPrecommandes, alertesPrecommande, lirePointRelais, pointDepuisBoxtal, lignePointRelais, lireCodePromo, reductionCode, lirePaliers, recompenseFidelite, lireOffrePrecommande, etatOffrePrecommande, libelleOffre, reductionRetenue, lireBanniere, LIMITES_BANNIERE, paysLivrable, lireGrammes, type ArticlePanier, type ReglagesVitrine,
} from "./boutique";

const ouvert: ReglagesVitrine = { directSalesEnabled: true, preordersEnabled: true };

function article(p: Partial<ArticlePanier> = {}): ArticlePanier {
  return {
    id: "a", title: "Jinx", type: "SINGLE", channel: "DIRECT", status: "AVAILABLE", price: 500,
    quantity: 2, reservedQuantity: 0, isPreorder: false, preorderLimit: null,
    cardnexusUrl: null, cardmarketUrl: null, cardmarketProductId: null, ...p,
  };
}

describe("boutiqueVisible", () => {
  it("ouverte : tout le monde la voit", () => {
    expect(boutiqueVisible(true, false, "/boutique/cartes")).toBe(true);
  });
  it("fermée : l'admin la voit, le public non", () => {
    expect(boutiqueVisible(false, true, "/boutique")).toBe(true);
    expect(boutiqueVisible(false, false, "/boutique")).toBe(false);
    expect(boutiqueVisible(false, false, "/cgv")).toBe(false);
    expect(boutiqueVisible(false, false)).toBe(false);
  });
  it("fermée : le suivi d'une commande passée reste joignable", () => {
    expect(boutiqueVisible(false, false, "/boutique/commande")).toBe(true);
    expect(boutiqueVisible(false, false, "/boutique/retractation")).toBe(true);
    expect(boutiqueVisible(false, false, "/boutique/merci")).toBe(true);
    // Un préfixe ne suffit pas : /boutique/commandes n'est pas /boutique/commande.
    expect(boutiqueVisible(false, false, "/boutique/commandes")).toBe(false);
  });
});

describe("descriptionCourte", () => {
  it("ne répète pas le nom du jeu quand le titre le porte déjà", () => {
    const d = descriptionCourte({ titre: "Display Riftbound Origines (Origins) FR, 24 boosters", type: "SEALED", isPreorder: false }, 12500);
    expect(d).toMatch(/^Produit scellé : Display Riftbound Origines \(Origins\) FR, 24 boosters, à partir de 125,00/);
    expect(d.match(/Riftbound/g)).toHaveLength(1);
    expect(descriptionCourte({ titre: "Display Riftbound Héritage", type: "SEALED", isPreorder: true }, null)).toBe("Précommande : Display Riftbound Héritage. Vendu par UwUTCG, expédié depuis la France.");
  });
  it("nomme le jeu devant une carte, dont le nom ne le dit pas", () => {
    expect(descriptionCourte({ titre: "Jinx, Loose Cannon", type: "SINGLE", isPreorder: false }, null)).toBe("Carte à l'unité Riftbound Jinx, Loose Cannon. Vendu par UwUTCG, expédié depuis la France.");
  });
});

describe("actionArticle", () => {
  it("vente directe ouverte : au panier, ou épuisé", () => {
    expect(actionArticle(article(), ouvert)).toEqual({ genre: "panier" });
    expect(actionArticle(article({ reservedQuantity: 2 }), ouvert)).toEqual({ genre: "epuise" });
    expect(actionArticle(article({ price: null }), ouvert)).toEqual({ genre: "epuise" });
  });
  it("vente directe coupée : CardNexus si on a de quoi, sinon bientôt", () => {
    const coupe = { ...ouvert, directSalesEnabled: false };
    expect(actionArticle(article({ cardmarketProductId: 12 }), coupe)).toEqual({ genre: "cardnexus" });
    expect(actionArticle(article({ cardnexusUrl: "https://x" }), coupe)).toEqual({ genre: "cardnexus" });
    expect(actionArticle(article(), coupe)).toEqual({ genre: "bientot" });
  });
  it("Cardmarket : jamais de lien depuis le site, l'article ne paraît pas", () => {
    expect(actionArticle(article({ channel: "CARDMARKET", cardmarketUrl: "https://cardmarket.com/x" }), ouvert)).toBeNull();
  });
  it("brouillons et archives ne paraissent pas", () => {
    expect(actionArticle(article({ status: "DRAFT" }), ouvert)).toBeNull();
    expect(actionArticle(article({ status: "ARCHIVED" }), ouvert)).toBeNull();
  });
  it("précommande : toujours en direct, masquée si les précommandes sont fermées", () => {
    const p = article({ isPreorder: true, channel: "CARDNEXUS", quantity: 0 });
    expect(actionArticle(p, ouvert)).toEqual({ genre: "panier" });
    expect(actionArticle(p, { ...ouvert, preordersEnabled: false })).toBeNull();
  });
});

describe("stockDisponible", () => {
  it("retire les réservations, et une précommande sans limite ne manque jamais", () => {
    expect(stockDisponible(article({ quantity: 3, reservedQuantity: 1 }))).toBe(2);
    expect(stockDisponible(article({ quantity: 1, reservedQuantity: 3 }))).toBe(0);
    expect(stockDisponible(article({ isPreorder: true, quantity: 0 }))).toBe(Infinity);
    expect(stockDisponible(article({ isPreorder: true, preorderLimit: 10, quantity: 4, reservedQuantity: 1 }))).toBe(3);
  });
});

describe("verifierPanier", () => {
  it("relit les prix de la base et additionne les lignes en double", () => {
    const v = verifierPanier([{ listingId: "a", quantity: 1 }, { listingId: "a", quantity: 1 }], [article()], ouvert);
    expect(v).toMatchObject({ ok: true, type: "STANDARD", sousTotal: 1000 });
  });
  it("refuse plus que le stock", () => {
    const v = verifierPanier([{ listingId: "a", quantity: 3 }], [article()], ouvert);
    expect(v.ok).toBe(false);
  });
  it("refuse un panier mixte précommande et stock", () => {
    const v = verifierPanier(
      [{ listingId: "a", quantity: 1 }, { listingId: "p", quantity: 1 }],
      [article(), article({ id: "p", isPreorder: true })],
      ouvert,
    );
    expect(v).toEqual({ ok: false, erreur: MESSAGE_PANIER_MIXTE });
  });
  it("refuse un article qui n'est pas en vente directe, ou une quantité nulle", () => {
    expect(verifierPanier([{ listingId: "a", quantity: 1 }], [article({ channel: "CARDNEXUS" })], ouvert).ok).toBe(false);
    expect(verifierPanier([{ listingId: "a", quantity: 0 }], [article()], ouvert).ok).toBe(false);
    expect(verifierPanier([{ listingId: "x", quantity: 1 }], [article()], ouvert).ok).toBe(false);
  });
  it("une commande de précommandes porte le type PREORDER", () => {
    const v = verifierPanier([{ listingId: "p", quantity: 2 }], [article({ id: "p", isPreorder: true })], ouvert);
    expect(v).toMatchObject({ ok: true, type: "PREORDER" });
  });
});

describe("code collector", () => {
  it("lit les trois formes imprimées, langue comprise", () => {
    expect(lireCodeCollector("VEN • 110/166 • EN")).toEqual({ set: "VEN", numero: 110, suffixe: "", total: 166, langue: "EN" });
    expect(lireCodeCollector("OGN • 164a/298")).toMatchObject({ set: "OGN", numero: 164, suffixe: "a", total: 298, langue: null });
    expect(lireCodeCollector("UNL • 237*/219")).toMatchObject({ numero: 237, suffixe: "*", total: 219 });
  });
  it("répare les confusions courantes de l'OCR", () => {
    expect(lireCodeCollector("ven . 1l0/l66 - EN")).toMatchObject({ set: "VEN", numero: 110, total: 166 });
    expect(lireCodeCollector("OGN 0O7/298")).toMatchObject({ numero: 7 });
  });
  it("rend null sur un texte sans code", () => {
    expect(lireCodeCollector("Mel DEFIANT SOUL")).toBeNull();
  });
  it("forme l'identifiant de la base et la variante", () => {
    const alt = lireCodeCollector("OGN • 164a/298")!;
    expect(riftboundIdDuCode(alt)).toBe("ogn-164a-298");
    expect(varianteDuCode(alt)).toBe("ALT_ART");
    const sur = lireCodeCollector("UNL • 238/219")!;
    expect(riftboundIdDuCode(sur)).toBe("unl-238-219");
    expect(varianteDuCode(sur)).toBe("OVERNUMBERED");
    expect(varianteDuCode(lireCodeCollector("UNL • 237*/219")!)).toBe("SIGNED");
    expect(riftboundIdDuCode(lireCodeCollector("OGN 7/298")!)).toBe("ogn-007-298");
  });
});

describe("cleFusion", () => {
  it("même carte, langue, état, variante et canal : même clé", () => {
    const base = { type: "SINGLE" as const, cardId: "c1", title: "Jinx", language: "FR" as const, condition: "NM" as const, variant: "NORMAL" as const, channel: "DIRECT" as const };
    expect(cleFusion(base)).toBe(cleFusion({ ...base, title: "autre titre" }));
    expect(cleFusion(base)).not.toBe(cleFusion({ ...base, condition: "EX" }));
    expect(cleFusion(base)).not.toBe(cleFusion({ ...base, channel: "CARDMARKET" }));
  });
  it("le scellé se reconnaît à son EAN", () => {
    const s = { type: "SEALED" as const, cardId: null, title: "Booster", language: "FR" as const, condition: null, variant: "NORMAL" as const, channel: "DIRECT" as const };
    expect(cleFusion({ ...s, ean: "123" })).toBe(cleFusion({ ...s, ean: "123", title: "Autre" }));
  });
});

describe("CSV", () => {
  it("relit ce qu'il écrit, guillemets et virgules compris", () => {
    const lignes = [["nom", "prix"], ['Kai\'Sa, "Survivor"', "1,50"]];
    expect(lireCsv(ecrireCsv(lignes))).toEqual(lignes);
  });
  it("reconnaît le point-virgule d'Excel", () => {
    expect(lireCsv("a;b\n1;2\n")).toEqual([["a", "b"], ["1", "2"]]);
  });
  it("importe un inventaire et refuse les lignes fausses avec leur numéro", () => {
    const r = lireInventaire("Nom;Extension;Numéro;Langue;État;Variante;Prix;Quantité;Canal\nJinx;ogn;10;FR;NM;foil;2,50;3;DIRECT\nX;OGN;1;Klingon;NM;;1;1;\n");
    expect(r.lignes).toEqual([{ nom: "Jinx", extension: "OGN", numero: "10", langue: "FR", etat: "NM", variante: "FOIL", prix: 250, quantite: 3, canal: "DIRECT" }]);
    expect(r.refus).toEqual([{ ligne: 3, raison: "Langue inconnue : Klingon" }]);
  });
});

describe("csvCardnexus", () => {
  it("écrit les en-têtes de CardNexus et écarte les articles sans identifiant Cardmarket", () => {
    const { csv, ecartes } = csvCardnexus([
      { id: "l1", title: "Jinx, Rebel", setCode: "OGN", numero: "202", cardmarketProductId: 812345, language: "FR", condition: "EX", variant: "FOIL", price: 1250, quantity: 2 },
      { id: "l2", title: "Booster", setCode: null, numero: null, cardmarketProductId: null, language: "EN", condition: null, variant: "NORMAL", price: 500, quantity: 1 },
    ]);
    expect(lireCsv(csv)).toEqual([
      ["cardmarketId", "finish", "condition", "language", "quantity", "listingPrice", "listingCurrency", "customId", "comment"],
      ["812345", "Foil", "LP", "fr", "2", "12.50", "EUR", "l1", "Jinx, Rebel OGN 202"],
    ]);
    expect(ecartes).toEqual(["Booster"]);
  });
});

describe("validerArticle", () => {
  const base = { type: "SINGLE", title: "Jinx", language: "FR", variant: "NORMAL", channel: "DIRECT", quantity: 1, status: "DRAFT" };
  it("accepte un brouillon sans prix et normalise", () => {
    const r = validerArticle({ ...base, setCode: " ogn ", price: "" });
    expect(r).toMatchObject({ ok: true, article: { setCode: "OGN", price: null } });
  });
  it("refuse un article en vente sans prix, une précommande hors direct, un lien en http", () => {
    expect(validerArticle({ ...base, status: "AVAILABLE" }).ok).toBe(false);
    expect(validerArticle({ ...base, isPreorder: true, channel: "CARDNEXUS" }).ok).toBe(false);
    expect(validerArticle({ ...base, cardnexusUrl: "http://x" }).ok).toBe(false);
    expect(validerArticle({ ...base, variant: "HOLO" })).toEqual({ ok: false, erreur: "Variante invalide" });
    expect(validerArticle({ ...base, quantity: -1 }).ok).toBe(false);
  });
  it("poids : un scellé en vente en exige un, une carte non", () => {
    const enVente = { ...base, status: "AVAILABLE", price: 500 };
    expect(validerArticle(enVente).ok).toBe(true);
    expect(validerArticle({ ...enVente, type: "SEALED" }).ok).toBe(false);
    expect(validerArticle({ ...enVente, type: "SEALED", weightGrams: "25" })).toMatchObject({ ok: true, article: { weightGrams: 25 } });
    expect(validerArticle({ ...base, weightGrams: 0 }).ok).toBe(false);
  });
  it("deck monté : un scellé hors précommande, un slug d'adresse", () => {
    const scelle = { ...base, type: "SEALED", status: "DRAFT" };
    expect(validerArticle({ ...scelle, deckSlug: "viktor-top-8" })).toMatchObject({ ok: true, article: { deckSlug: "viktor-top-8" } });
    expect(validerArticle({ ...base, deckSlug: "viktor-top-8" }).ok).toBe(false);
    expect(validerArticle({ ...scelle, isPreorder: true, deckSlug: "viktor-top-8" }).ok).toBe(false);
    expect(validerArticle({ ...scelle, deckSlug: "../admin" }).ok).toBe(false);
    expect(validerArticle({ ...scelle, deckSlug: "" })).toMatchObject({ ok: true, article: { deckSlug: null } });
  });
});

describe("divers", () => {
  it("lireEuros", () => {
    expect(lireEuros("12,5")).toBe(1250);
    expect(lireEuros("0.99 €")).toBe(99);
    expect(lireEuros("abc")).toBeNull();
    expect(lireEuros("1.234")).toBeNull();
  });
  it("tarifs : écarte les entrées fausses, le scellé l'emporte", () => {
    const { tarifs, rejets } = lireTarifs([
      { id: "lettre", label: "Lettre suivie", amount: 250, pour: "SINGLE" },
      { id: "colis", label: "Colissimo", amount: 790, pour: "SEALED" },
      { id: "relais", label: "Mondial Relay", amount: 450, pour: "ALL" },
      { id: "faux", amount: -1 },
    ]);
    expect(rejets).toBe(1);
    expect(tarifsPourPanier(tarifs, ["SINGLE"]).map((t) => t.id)).toEqual(["lettre", "relais"]);
    expect(tarifsPourPanier(tarifs, ["SINGLE", "SEALED"]).map((t) => t.id)).toEqual(["colis", "relais"]);
  });
  it("port d'un article seul : le mode le moins cher, offert au-delà du seuil, null sans poids", () => {
    const { tarifs } = lireTarifs([
      { id: "lettre", label: "Lettre suivie", amount: 0, pour: "SINGLE", tranches: [{ jusqua: 20, amount: 230, cout: 217 }] },
      { id: "colis", label: "Colissimo", amount: 790, pour: "SEALED" },
      { id: "relais", label: "Mondial Relay", amount: 450, pour: "ALL" },
    ]);
    const carte = { type: "SINGLE" as const, title: "Jinx" };
    expect(portArticleSeul(tarifs, carte, 500, null, 5)).toBe(230);
    expect(portArticleSeul(tarifs, carte, 500, null, null)).toBe(450); // sans poids de carte, la lettre au poids disparaît
    expect(portArticleSeul(tarifs, carte, 6000, 5000, 5)).toBe(0);
    expect(portArticleSeul(tarifs, { type: "SEALED", title: "Booster", weightGrams: 30 }, 500, null, 5)).toBe(450);
    expect(portArticleSeul(tarifs, { type: "SEALED", title: "Display" }, 500, null, 5)).toBe(450);
    expect(portArticleSeul([], carte, 500, null, 5)).toBeNull();
  });
  it("tarifs au poids : la tranche du colis, emballage compris ; trop lourd, le mode disparaît", () => {
    const { tarifs, rejets } = lireTarifs([
      // Grille Lettre suivie 2027 de La Poste, début (data/tarifs-la-poste.json).
      { id: "lettre", label: "Lettre suivie", amount: 0, pour: "SINGLE", emballagePoids: 15, emballageCout: 40,
        tranches: [{ jusqua: 100, amount: 400, cout: 384 }, { jusqua: 20, amount: 230, cout: 217 }] },
      { id: "colis", label: "Colissimo", amount: 0, pour: "ALL", tranches: [{ jusqua: 250, amount: 579, cout: 579 }] },
    ]);
    expect(rejets).toBe(0);
    const lettre = tarifs[0];
    // Les tranches sont rangées par poids, quel que soit l'ordre saisi.
    expect(lettre.tranches.map((x) => x.jusqua)).toEqual([20, 100]);
    expect(trancheDuPoids(lettre, 5)?.amount).toBe(230); // 5 + 15 = 20 g
    expect(trancheDuPoids(lettre, 6)?.amount).toBe(400); // 21 g
    expect(trancheDuPoids(lettre, 86)).toBeNull(); // 101 g
    expect(tarifsPourPanier(tarifs, ["SINGLE"], 1000, null, 5).map((x) => [x.id, x.amount])).toEqual([["lettre", 230], ["colis", 579]]);
    expect(tarifsPourPanier(tarifs, ["SINGLE"], 1000, null, 200).map((x) => x.id)).toEqual(["colis"]);
    // Poids inconnu : aucun mode à tranches n'est proposé, le prix ne se devine pas.
    expect(tarifsPourPanier(tarifs, ["SINGLE"], 1000, null, null)).toEqual([]);
    // Au-delà du seuil, gratuit, mais seulement dans la limite du poids.
    expect(tarifsPourPanier(tarifs, ["SINGLE"], 5000, 4000, 5).map((x) => x.amount)).toEqual([0, 0]);
  });
  it("tarifs au poids : deux tranches au même poids sont refusées", () => {
    expect(lireTarifs([{ id: "a", label: "A", amount: 0, pour: "ALL", tranches: [{ jusqua: 20, amount: 1, cout: null }, { jusqua: 20, amount: 2, cout: null }] }]).rejets).toBe(1);
  });
  it("poidsPanier : la carte prend le poids du réglage, le scellé le sien ; sans poids, inconnu", () => {
    const carte = { type: "SINGLE" as const, weightGrams: null, title: "Jinx" };
    const booster = { type: "SEALED" as const, weightGrams: 25, title: "Booster" };
    expect(poidsPanier([{ article: carte, quantity: 3 }, { article: booster, quantity: 2 }], 6)).toEqual({ grammes: 68, sansPoids: [] });
    expect(poidsPanier([{ article: carte, quantity: 1 }], null)).toEqual({ grammes: null, sansPoids: ["Jinx"] });
    expect(poidsPanier([{ article: { ...booster, weightGrams: null }, quantity: 1 }], 6).sansPoids).toEqual(["Booster"]);
  });
  it("fraisStripe : 1,5 % + 0,25 €", () => {
    expect(fraisStripe(1000)).toBe(40);
    expect(fraisStripe(0)).toBe(0);
  });
  it("simulerLivraison : port facturé, envoi, commission et reste", () => {
    const { tarifs } = lireTarifs([
      { id: "lettre", label: "Lettre suivie", amount: 0, pour: "SINGLE", emballagePoids: 15, emballageCout: 40, tranches: [{ jusqua: 20, amount: 300, cout: 217 }] },
    ]);
    const [s] = simulerLivraison(tarifs, 5, 1000, null);
    expect(s.portFacture).toBe(300);
    expect(s.coutEnvoi).toBe(257);
    expect(s.stripe).toBe(fraisStripe(1300));
    // Commission due au port : 45 (sur 13 €) - 40 (sur 10 €) = 5 centimes.
    expect(s.resteSurPort).toBe(300 - 257 - 5);
    expect(simulerLivraison(tarifs, 50, 1000, null)[0].portFacture).toBeNull();
    expect(simulerLivraison(tarifs, 5, 5000, 4000)[0].resteSurPort).toBe(0 - 257 - 0);
  });
  it("lireMessageContact : champs obligatoires, une ligne pour l'en-tête du mail", () => {
    const bon = { nom: "Jinx", email: "Jinx@Exemple.fr", sujet: "Une commande", message: "Où est mon colis ?", commande: " F000012 " };
    expect(lireMessageContact(bon)).toEqual({
      ok: true,
      m: { nom: "Jinx", email: "jinx@exemple.fr", sujet: "Une commande", message: "Où est mon colis ?", commande: "F000012" },
    });
    expect(lireMessageContact({ ...bon, commande: "" })).toMatchObject({ ok: true, m: { commande: null } });
    // Un retour à la ligne glissé dans le nom ne doit pas ouvrir une ligne d'en-tête.
    expect(lireMessageContact({ ...bon, nom: "Jinx\r\nBcc: x@y.z" })).toMatchObject({ ok: true, m: { nom: "Jinx Bcc: x@y.z" } });
    expect(lireMessageContact({ ...bon, email: "pas-un-mail" }).ok).toBe(false);
    expect(lireMessageContact({ ...bon, sujet: "Pub" }).ok).toBe(false);
    expect(lireMessageContact({ ...bon, message: "court" }).ok).toBe(false);
    expect(lireMessageContact(null).ok).toBe(false);
  });
  it("repartirStockPrecommandes : premier payé, premier servi ; une commande ne se coupe pas", () => {
    const j = (n: number) => new Date(Date.UTC(2026, 10, n));
    const commandes = [
      { id: "c", unites: 1, payeeLe: j(3) },
      { id: "a", unites: 2, payeeLe: j(1) },
      { id: "b", unites: 2, payeeLe: j(2) },
    ];
    expect(repartirStockPrecommandes(commandes, 5)).toEqual({ servies: ["a", "b", "c"], enAttente: [], reste: 0 });
    // 3 reçus : a (2) passe, b (2) ne tient plus, c (1) passe derrière elle.
    expect(repartirStockPrecommandes(commandes, 3)).toEqual({ servies: ["a", "c"], enAttente: ["b"], reste: 0 });
    expect(repartirStockPrecommandes(commandes, 0)).toEqual({ servies: [], enAttente: ["a", "b", "c"], reste: 0 });
    expect(repartirStockPrecommandes(commandes, 8).reste).toBe(3);
  });
  it("alertesPrecommande : date passée, paiement trop ancien pour certains remboursements", () => {
    const maintenant = new Date(Date.UTC(2026, 11, 5));
    const passee = { releaseDate: new Date(Date.UTC(2026, 11, 1)) };
    const ancienne = { payeeLe: new Date(Date.UTC(2026, 5, 1)) };
    const recente = { payeeLe: new Date(Date.UTC(2026, 10, 30)) };
    expect(alertesPrecommande(passee, [], maintenant)).toEqual([]);
    expect(alertesPrecommande(passee, [recente], maintenant)).toHaveLength(1);
    expect(alertesPrecommande({ releaseDate: null }, [ancienne, recente], maintenant)).toEqual([expect.stringContaining("1 commande(s)")]);
  });
  it("point relais : un mode relais n'est proposé qu'avec un point de son réseau", () => {
    const { tarifs } = lireTarifs([
      { id: "lettre", label: "Lettre suivie", amount: 250, pour: "SINGLE" },
      { id: "relais", label: "Point relais", amount: 410, pour: "ALL", reseauRelais: "MONR_LOCKERS_EXCLUDED_UP_TO_30_KG_NETWORK" },
    ]);
    const ids = (r: string | null) => tarifsPourPanier(tarifs, ["SINGLE"], 0, null, null, r).map((x) => x.id);
    expect(ids("tous")).toEqual(["lettre", "relais"]);
    expect(ids(null)).toEqual(["lettre"]);
    expect(ids("MONR_LOCKERS_EXCLUDED_UP_TO_30_KG_NETWORK")).toEqual(["lettre", "relais"]);
    expect(ids("CHRP_SHOP_ONLY_NETWORK")).toEqual(["lettre"]);
    expect(lireTarifs([{ id: "x", label: "X", amount: 1, pour: "ALL", reseauRelais: "mondial relay" }]).rejets).toBe(1);
  });
  it("point relais : la carte Boxtal relue, le reste refusé", () => {
    // La forme du type ParcelPoint de @boxtal/parcel-point-map 0.0.10.
    const boxtal = {
      code: "066974", name: "Tabac du Centre", network: "MONR_LOCKERS_EXCLUDED_UP_TO_30_KG_NETWORK",
      location: { street: "4 rue de la Gare", zipCode: "95000", city: "Cergy", country: "FR", position: { latitude: 49, longitude: 2 } },
      openingDays: [],
    };
    const p = pointDepuisBoxtal(boxtal);
    expect(p).toEqual({
      code: "066974", reseau: "MONR_LOCKERS_EXCLUDED_UP_TO_30_KG_NETWORK", nom: "Tabac du Centre", rue: "4 rue de la Gare",
      codePostal: "95000", ville: "Cergy", pays: "FR",
    });
    expect(lignePointRelais(p!)).toBe("Tabac du Centre, 4 rue de la Gare, 95000 Cergy (point 066974)");
    expect(lirePointRelais({ ...p, code: "" })).toBeNull();
    expect(lirePointRelais({ ...p, reseau: "pas un code" })).toBeNull();
    expect(lirePointRelais({ ...p, pays: "France" })).toBeNull();
    expect(lirePointRelais("066974")).toBeNull();
    expect(pointDepuisBoxtal({ code: "1" })).toBeNull();
  });
  it("codes : saisie relue, réduction sur les articles seuls", () => {
    expect(lireCodePromo(" bienvenue-5 ")).toBe("BIENVENUE-5");
    expect(lireCodePromo("ab")).toBeNull();
    expect(lireCodePromo("code promo")).toBeNull();
    const pourcent = { id: "p", code: "DIX", pourcentage: 10, montant: null, minimum: null };
    expect(reductionCode(pourcent, 2345)).toEqual({ reduction: 235 });
    const fixe = { id: "f", code: "CINQ", pourcentage: null, montant: 500, minimum: 2000 };
    expect(reductionCode(fixe, 1999)).toEqual({ erreur: expect.stringMatching(/^Ce code demande au moins 20,00\s€ d'articles\.$/) });
    expect(reductionCode(fixe, 2000)).toEqual({ reduction: 500 });
    expect(reductionCode({ ...fixe, minimum: null }, 300)).toEqual({ reduction: 300 });
  });
  it("fidélité : le plus haut palier atteint, et le suivant à viser", () => {
    const paliers = lirePaliers([{ seuil: 10000, offert: 1200 }, { seuil: 5000, offert: 500 }])!;
    expect(paliers.map((p) => p.seuil)).toEqual([5000, 10000]);
    expect(recompenseFidelite(4999, paliers)).toEqual({ offert: 0, prochain: { seuil: 5000, offert: 500 } });
    expect(recompenseFidelite(7500, paliers)).toEqual({ offert: 500, prochain: { seuil: 10000, offert: 1200 } });
    expect(recompenseFidelite(12000, paliers)).toEqual({ offert: 1200, prochain: null });
    expect(lirePaliers(null)).toEqual([]);
    expect(lirePaliers([{ seuil: 5000, offert: 5000 }])).toBeNull();
    expect(lirePaliers([{ seuil: 5000, offert: 500 }, { seuil: 5000, offert: 800 }])).toBeNull();
  });
  it("une seule réduction : la plus forte des deux", () => {
    expect(reductionRetenue(0, 0)).toBeNull();
    expect(reductionRetenue(300, 500)).toBe("offre");
    expect(reductionRetenue(500, 500)).toBe("code");
    expect(reductionRetenue(200, 0)).toBe("code");
  });
  it("offre de précommande : ce qu'il reste, puis la réduction ou le cadeau", () => {
    const montant = lireOffrePrecommande({ actif: true, seuil: 10000, genre: "montant", valeur: 500 })!;
    expect(etatOffrePrecommande(montant, 7000)).toEqual({ atteinte: false, reste: 3000, reduction: 0, cadeau: null });
    expect(etatOffrePrecommande(montant, 12000)).toEqual({ atteinte: true, reste: 0, reduction: 500, cadeau: null });
    const cadeau = lireOffrePrecommande({ actif: true, seuil: 10000, genre: "cadeau", cadeau: " un booster Origins " })!;
    expect(etatOffrePrecommande(cadeau, 10000)).toEqual({ atteinte: true, reste: 0, reduction: 0, cadeau: "un booster Origins" });
    expect(libelleOffre(cadeau)).toBe("un booster Origins");
    const pourcent = lireOffrePrecommande({ actif: false, seuil: 5000, genre: "pourcentage", valeur: 10 })!;
    expect(pourcent.actif).toBe(false);
    expect(etatOffrePrecommande(pourcent, 8000).reduction).toBe(800);
    expect(lireOffrePrecommande({ actif: true, seuil: 5000, genre: "montant", valeur: 6000 })).toBeNull();
    expect(lireOffrePrecommande({ actif: true, seuil: 5000, genre: "cadeau", cadeau: "" })).toBeNull();
  });
  it("numeroFacture", () => {
    expect(numeroFacture(42)).toBe("F000042");
  });
  it("consignes au changement de canal", () => {
    const c = consignesChangementCanal("CARDNEXUS", "DIRECT", { cardnexusUrl: "https://cn", cardmarketUrl: null, cardmarketListedAt: null });
    expect(c).toEqual([{ texte: "Retire l'annonce CardNexus", lien: "https://cn" }]);
    expect(consignesChangementCanal("DIRECT", "DIRECT", { cardnexusUrl: null, cardmarketUrl: null, cardmarketListedAt: null })).toEqual([]);
  });
});

describe("prix automatique", () => {
  it("20 % sous CardNexus, arrondi aux 50 centimes dès 5 €", () => {
    expect(prixDepuisCardnexus(46)).toBe(3700); // 36,80 € → 37 €
    expect(prixDepuisCardnexus(46.5)).toBe(3700); // 37,20 € → 37 €
    expect(prixDepuisCardnexus(10)).toBe(800);
  });

  it("sous 5 €, arrondi aux 10 centimes", () => {
    expect(prixDepuisCardnexus(1.23)).toBe(100); // 0,984 € → 1,00 €
    expect(prixDepuisCardnexus(3.1)).toBe(250); // 2,48 € → 2,50 €
    expect(prixDepuisCardnexus(0.3)).toBe(20); // 0,24 € → 0,20 €, ni 0 ni 0,50 €
    expect(prixDepuisCardnexus(0.1)).toBe(10); // 0,08 € → 0,10 €
  });

  it("jamais sous 0,05 €, même quand l'arrondi tombe à 0", () => {
    expect(prixDepuisCardnexus(0.05)).toBe(5); // 0,04 € → 0 → 0,05 €
    expect(prixDepuisCardnexus(0.02)).toBe(5);
    expect(prixDepuisCardnexus(0)).toBe(5);
  });

  it("une foil prend le prix foil, une normale le prix standard", () => {
    const p = { eur: 0.5, finition: "Standard", finitions: { Standard: 0.5, Foil: 4 } };
    expect(prixCardnexusExemplaire(p, "NORMAL")).toBe(0.5);
    expect(prixCardnexusExemplaire(p, "FOIL")).toBe(4);
  });

  // Catalogue CardNexus du 8 décembre 2026 : Blind Fury (rare) n'existe qu'en Foil. Rangée
  // « normale » au scan, elle restait sans prix et sa fiche disait « Normale ».
  it("une carte imprimée seulement en foil devient une foil, et prend son prix foil", () => {
    const p = { eur: 0.05, finition: "Foil", finitions: { Foil: 0.05 }, foilSeule: true };
    const v = varianteReelle("NORMAL", p);
    expect(v).toBe("FOIL");
    expect(prixCardnexusExemplaire(p, v)).toBe(0.05);
    expect(varianteReelle("ALT_ART", p)).toBe("ALT_ART");
  });

  // « Bomb » existe en normale sans aucun prix normal : déduire la finition des prix en
  // aurait fait une foil.
  it("une normale sans prix normal reste normale et sans prix", () => {
    const p = { eur: 0.1, finition: "Foil", finitions: { Foil: 0.1 }, foilSeule: false };
    expect(varianteReelle("NORMAL", p)).toBe("NORMAL");
    expect(prixCardnexusExemplaire(p, "NORMAL")).toBeNull();
    expect(varianteReelle("NORMAL", {})).toBe("NORMAL");
  });

  it("une foil ne prend jamais le prix de la normale", () => {
    expect(prixCardnexusExemplaire({ eur: 0.01, finition: "Standard", finitions: { Standard: 0.01 } }, "FOIL")).toBeNull();
  });

  it("sans détail des finitions, la finition retenue doit être la bonne", () => {
    expect(prixCardnexusExemplaire({ eur: 0.5, finition: "Standard" }, "FOIL")).toBeNull();
    expect(prixCardnexusExemplaire({ eur: 2, finition: "Foil" }, "FOIL")).toBe(2);
    expect(prixCardnexusExemplaire({ eur: 30, finition: "Foil" }, "ALT_ART")).toBe(30);
  });

  it("une signée ou une carte sans prix reste à la main", () => {
    expect(prixCardnexusExemplaire({ eur: 30, finition: "Foil" }, "SIGNED")).toBeNull();
    expect(prixCardnexusExemplaire(undefined, "NORMAL")).toBeNull();
  });

  it("gèle un gros écart, applique un petit", () => {
    expect(decisionPrix(null, 300)).toBe("appliquer");
    expect(decisionPrix(300, 300)).toBe("rien");
    expect(decisionPrix(300, 350)).toBe("appliquer");
    expect(decisionPrix(300, 600)).toBe("geler");
    expect(decisionPrix(600, 250)).toBe("geler");
    // +150 % mais 15 centimes : pas de quoi déranger Allan.
    expect(decisionPrix(10, 25)).toBe("appliquer");
  });
});

describe("etapesCommande", () => {
  const etats = (e: ReturnType<typeof etapesCommande>) => e?.map((x) => x.etat);

  it("une commande payée est en préparation", () => {
    expect(etats(etapesCommande("STANDARD", "PAID"))).toEqual(["fait", "en_cours", "a_venir"]);
  });

  it("une commande expédiée a tout fait", () => {
    expect(etats(etapesCommande("STANDARD", "SHIPPED"))).toEqual(["fait", "fait", "fait"]);
  });

  it("une précommande attend la sortie, puis se prépare", () => {
    expect(etats(etapesCommande("PREORDER", "PREORDER_PAID"))).toEqual(["fait", "en_cours", "a_venir", "a_venir"]);
    expect(etats(etapesCommande("PREORDER", "READY_TO_SHIP"))).toEqual(["fait", "fait", "en_cours", "a_venir"]);
  });

  it("rien à suivre avant le paiement ni après une annulation", () => {
    expect(etapesCommande("STANDARD", "PENDING")).toBeNull();
    expect(etapesCommande("STANDARD", "CANCELLED")).toBeNull();
    expect(etapesCommande("PREORDER", "REFUNDED")).toBeNull();
  });
});

describe("delaiExpedition", () => {
  it("reprend le réglage de l'admin, ou 5 jours ouvrés s'il est vide", () => {
    expect(delaiExpedition(" sous 48 h ")).toBe("sous 48 h");
    expect(delaiExpedition(null)).toBe("sous 5 jours ouvrés");
    expect(delaiExpedition("  ")).toBe("sous 5 jours ouvrés");
  });
});

describe("rétractation en ligne", () => {
  const items = [{ id: "a" }, { id: "b" }];

  it("s'ouvre à toute commande payée qu'on n'a pas fini de rembourser", () => {
    const c = { total: 1000, refundedAmount: 0 };
    for (const status of ["PAID", "PREORDER_PAID", "READY_TO_SHIP", "SHIPPED"] as const) {
      expect(retractationPossible({ ...c, status })).toBe(true);
    }
    expect(retractationPossible({ ...c, status: "PENDING" })).toBe(false);
    expect(retractationPossible({ ...c, status: "CANCELLED" })).toBe(false);
    expect(retractationPossible({ status: "REFUNDED", total: 1000, refundedAmount: 400 })).toBe(true);
    expect(retractationPossible({ status: "REFUNDED", total: 1000, refundedAmount: 1000 })).toBe(false);
  });

  it("tient le nom sur une ligne et ne garde que les articles de la commande", () => {
    expect(lireRetractation({ nom: "  Ana\n  Test ", email: " a@exemple.test ", articles: ["b", "zzz"] }, items)).toEqual({
      ok: true,
      saisie: { nom: "Ana Test", email: "a@exemple.test", articles: ["b"] },
    });
  });

  it("refuse un nom vide, un mail faux ou aucun article", () => {
    const bonne = { nom: "Ana Test", email: "a@exemple.test", articles: ["a"] };
    for (const faute of [{ nom: " " }, { email: "a@" }, { articles: ["zzz"] }, { articles: "a" }]) {
      expect(lireRetractation({ ...bonne, ...faute }, items).ok).toBe(false);
    }
    expect(lireRetractation(null, items).ok).toBe(false);
  });

  it("écrit le contenu avec la date et l'heure de Paris", () => {
    const texte = texteRetractation({
      numero: "F000002", nom: "Ana Test", email: "a@exemple.test",
      articles: [{ titleSnapshot: "Display Origins", quantity: 2 }],
      envoyeeLe: new Date("2026-12-03T23:30:05Z"),
    });
    expect(texte).toContain("Commande : F000002");
    expect(texte).toContain("- 2 x Display Origins");
    expect(texte).toMatch(/4 décembre 2026.*00:30:05 \(heure de Paris\)/);
  });
});

describe("lireBanniere", () => {
  const ok = { image: "/img/boutique/bannieres/cartes.webp", titre: " Les cartes à l'unité ", texte: "  ", lien: "/boutique/cartes", active: true };

  it("rend la bannière nettoyée, texte vide = null", () => {
    expect(lireBanniere(ok)).toEqual({ image: ok.image, titre: "Les cartes à l'unité", texte: null, lien: "/boutique/cartes", active: true });
  });

  it("garde une bannière coupée : la vitrine la tait, l'admin la garde", () => {
    expect(lireBanniere({ ...ok, active: false })?.active).toBe(false);
  });

  it("accepte une image envoyée dans l'admin", () => {
    expect(lireBanniere({ ...ok, image: "/api/boutique/images/clx9abc123" })?.image).toBe("/api/boutique/images/clx9abc123");
  });

  it.each(["https://autre.fr/a.png", "/img/autre/a.webp", "/img/boutique/bannieres/../x.webp", ""])("refuse l'image %s", (image) => {
    expect(lireBanniere({ ...ok, image })).toBeNull();
  });

  // Un lien externe ferait de la vitrine une redirection ouverte.
  it.each(["https://x.fr", "//x.fr", "/\\x.fr", "javascript:alert(1)", "", "/a b"])("refuse le lien %s", (lien) => {
    expect(lireBanniere({ ...ok, lien })).toBeNull();
  });

  it("refuse un titre vide ou trop long, un texte trop long", () => {
    expect(lireBanniere({ ...ok, titre: "  " })).toBeNull();
    expect(lireBanniere({ ...ok, titre: "x".repeat(LIMITES_BANNIERE.titre + 1) })).toBeNull();
    expect(lireBanniere({ ...ok, titre: "x".repeat(LIMITES_BANNIERE.titre) })).not.toBeNull();
    expect(lireBanniere({ ...ok, texte: "x".repeat(LIMITES_BANNIERE.texte + 1) })).toBeNull();
  });

  it("refuse une forme abîmée au lieu de casser la vitrine", () => {
    expect(lireBanniere({})).toBeNull();
    expect(lireBanniere(null)).toBeNull();
    expect(lireBanniere("x")).toBeNull();
    expect(lireBanniere({ ...ok, active: "oui" })).toBeNull();
  });
});

describe("paysLivrable", () => {
  it.each(["FR", "BE", "CH", "GB", "XK"])("accepte %s", (c) => expect(paysLivrable(c)).toBe(true));
  // UK s'affichait « Royaume-Uni » alors que Stripe attend GB : chaque paiement échouait.
  it.each(["UK", "FX", "AN", "EU", "EZ", "UN", "ZZ", "QO", "XA", "AA", "fr", "FRA", ""])("refuse %s", (c) => expect(paysLivrable(c)).toBe(false));
});

// « 3.5 » g d'emballage répondait « emballage illisible » : le point et la virgule passent,
// arrondis au gramme supérieur pour ne jamais sous-peser un colis (7 décembre 2026).
describe("lireGrammes", () => {
  it.each([["3", 3], ["3,5", 4], ["3.5", 4], ["0.2", 1], ["1 000", 1000], ["120 g", 120]])("lit %s", (saisie, g) => expect(lireGrammes(saisie)).toBe(g));
  it("vide : null", () => expect(lireGrammes("  ")).toBeNull());
  it.each(["1.000", "abc", "-3", "3,555"])("refuse %s", (saisie) => expect(lireGrammes(saisie)).toBeNaN());
});

describe("audit du 7 décembre : argent et stock", () => {
  it("un remboursement partiel garde la commande, sans remise en stock", () => {
    expect(effetRemboursement(520, 0, 100, false)).toEqual({ ok: true, complet: false });
    const r = effetRemboursement(520, 0, 100, true);
    expect(r.ok).toBe(false);
  });
  it("le remboursement qui solde la commande la passe en remboursée, stock rendu si demandé", () => {
    expect(effetRemboursement(520, 0, 520, true)).toEqual({ ok: true, complet: true });
    expect(effetRemboursement(520, 100, 420, true)).toEqual({ ok: true, complet: true });
  });
  it("refuse un montant nul, décimal ou au-delà du reste", () => {
    for (const somme of [0, 1.5, 421]) expect(effetRemboursement(520, 100, somme, false).ok).toBe(false);
  });

  it("session restée en attente : on n'annule jamais un paiement différé en cours", () => {
    expect(suiteSessionEnAttente({ status: "complete", payment_status: "paid" })).toBe("encaisser");
    expect(suiteSessionEnAttente({ status: "complete", payment_status: "no_payment_required" })).toBe("encaisser");
    expect(suiteSessionEnAttente({ status: "complete", payment_status: "unpaid" })).toBe("attendre");
    expect(suiteSessionEnAttente({ status: "open", payment_status: "unpaid" })).toBe("expirer");
    expect(suiteSessionEnAttente({ status: "expired", payment_status: "unpaid" })).toBe("liberer");
  });
  it("une commande à 0 € (code à 100 %, port offert) compte comme payée", () => {
    expect(sessionPayee({ payment_status: "no_payment_required" })).toBe(true);
    expect(sessionPayee({ payment_status: "unpaid" })).toBe(false);
  });

  it("précommande fermée par un arrivage partiel : plus en vente, ses places ne reviennent pas", () => {
    const fermee = article({ isPreorder: true, preorderLimit: null, status: "SOLD_OUT", quantity: 2 });
    expect(precommandeFermee(fermee)).toBe(true);
    expect(actionArticle(fermee, ouvert)).toEqual({ genre: "epuise" });
    expect(placeRendueAAnnulation(fermee)).toBe(false);
  });
  it("précommande limitée : l'annulation rend la place ; sans limite, rien à rendre", () => {
    const limitee = article({ isPreorder: true, preorderLimit: 6, status: "SOLD_OUT", quantity: 0 });
    expect(precommandeFermee(limitee)).toBe(false);
    expect(placeRendueAAnnulation(limitee)).toBe(true);
    expect(placeRendueAAnnulation(article({ isPreorder: true, preorderLimit: null }))).toBe(false);
    expect(actionArticle(article({ isPreorder: true, preorderLimit: null, status: "AVAILABLE" }), ouvert)).toEqual({ genre: "panier" });
  });

  it("fiche admin périmée : une vente a changé la quantité depuis son ouverture", () => {
    expect(quantitePerimee(0, { quantity: 1, quantiteLue: 1 })).toBe(true);
    expect(quantitePerimee(1, { quantity: 3, quantiteLue: 1 })).toBe(false);
    expect(quantitePerimee(0, { price: 500 })).toBe(false);
    expect(quantitePerimee(0, { quantity: 1 })).toBe(false);
  });

  it("export CSV : une cellule qui commence par une formule est neutralisée", () => {
    expect(ecrireCsv([["=HYPERLINK(\"x\")", "+1", "-2", "@a", "Jinx", 12]])).toBe("\"'=HYPERLINK(\"\"x\"\")\",'+1,'-2,'@a,Jinx,12\r\n");
  });
});
