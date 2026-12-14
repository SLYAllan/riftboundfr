import { describe, it, expect } from "vitest";
import {
  grouperProduits, prixMin, stockProduit, lireFiltres, filtrerProduits, compterFacette, trierProduits, correspond,
  slugProduit, cleDuSlug, tarifsPourPanier, verifierPanier, repartirDeck, prebuildsDuStock, brouillonDeckMonte, formatEuros, lirePanierSuivi, resumerPaniers, couvertureDeck, couleurRune, texteStock, enRupture, rayonArticle, validerArticle, COUVERTURE_MIN_DECK, etatAuMoins, lireNumeroSeul, varianteDeCarte, lireLignesCardmarket, lireVentesCardmarket, slugCardmarket, cleNomCardmarket, finitionsProduit, exemplairesDeFinition, type Exemplaire, type ArticlePanier,
} from "./boutique";

describe("lignes de l'extension Cardmarket", () => {
  it("garde les lignes lisibles et dit pourquoi les autres sont refusées", () => {
    const r = lireLignesCardmarket({
      lignes: [
        { idProduct: 812345, nom: "Jinx", langue: "FR", etat: "NM", prix: 250, quantite: 2, foil: true, url: "https://www.cardmarket.com/fr/Riftbound/x" },
        { nom: "Kai'Sa", extension: "ven", numero: "12", langue: "EN", etat: "EX", prix: 100, quantite: 1, url: "https://ailleurs.example/x" },
        { nom: "Sans repère", langue: "FR", etat: "NM", prix: 100, quantite: 1 },
        { nom: "Langue ?", idProduct: 1, langue: "DE", etat: "NM", prix: 1, quantite: 1 },
      ],
    });
    expect(r.lignes.map((l) => [l.nom, l.idProduct, l.extension, l.foil, l.url])).toEqual([
      ["Jinx", 812345, null, true, "https://www.cardmarket.com/fr/Riftbound/x"],
      ["Kai'Sa", null, "VEN", false, null],
    ]);
    expect(r.refus).toEqual(["Sans repère : ni identifiant produit, ni extension et numéro", "Langue ? : langue illisible"]);
  });
  it("lit le nom anglais dans l'adresse, quelle que soit la langue du compte", () => {
    // Adresse relevée sur le stock d'Allan le 7 décembre 2026 (compte en français).
    expect(slugCardmarket("https://www.cardmarket.com/fr/Riftbound/Products/Singles/Origins/Pouty-Poro")).toBe("Pouty-Poro");
    expect(slugCardmarket("https://www.cardmarket.com/en/Riftbound/Products/Singles/Spiritforged/Deserts-Call?language=2")).toBe("Deserts-Call");
    expect(slugCardmarket("https://www.cardmarket.com/fr/Riftbound/Expansions/Origins")).toBeNull();
    expect(slugCardmarket(null)).toBeNull();
    expect(cleNomCardmarket("Pouty-Poro")).toBe(cleNomCardmarket("Pouty Poro"));
    expect(cleNomCardmarket("Deserts-Call")).toBe(cleNomCardmarket("Desert's Call"));
    expect(cleNomCardmarket("Jinx-Rebel")).toBe(cleNomCardmarket("Jinx, Rebel"));
    expect(cleNomCardmarket("Jinx-Rebel")).not.toBe(cleNomCardmarket("Jinx, Demolitionist"));
  });
  it("refuse une vente sans commande ou sans article", () => {
    expect(lireVentesCardmarket({ ventes: [{ commande: "123", idArticle: "a9", quantite: 1 }] })).toEqual([
      { commande: "123", idArticle: "a9", idProduct: null, quantite: 1, langue: undefined, etat: undefined },
    ]);
    expect(lireVentesCardmarket({ ventes: [{ commande: "123", quantite: 1 }] })).toBeNull();
  });
});

describe("lireNumeroSeul", () => {
  it("garde numéro, suffixe et total quand l'extension est illisible", () => {
    expect(lireNumeroSeul("GN 310/298")).toEqual({ numero: 310, suffixe: "", total: 298 });
    expect(lireNumeroSeul("0 164a/298")).toEqual({ numero: 164, suffixe: "a", total: 298 });
    expect(lireNumeroSeul("L")).toBeNull();
  });
  it("variante d'une carte de la base", () => {
    expect(varianteDeCarte("ogn-164a-298")).toBe("ALT_ART");
    expect(varianteDeCarte("unl-237*-219")).toBe("SIGNED");
    expect(varianteDeCarte("unl-238-219")).toBe("OVERNUMBERED");
    expect(varianteDeCarte("ven-sp4-006")).toBe("NORMAL");
  });
});

describe("repartirDeck", () => {
  const offre = (p: object) => ({ id: "o", cardId: "c1", name: "A", condition: "NM" as const, language: "FR" as const, variant: "NORMAL" as const, price: 100, dispo: 1, maxPerOrder: null, ...p });
  it("additionne les lignes, prend le moins cher, laisse le reste à CardNexus", () => {
    const r = repartirDeck(
      [
        { cardId: "c1", riftboundId: "ogn-001-298", name: "A", quantity: 2 },
        { cardId: "c1", riftboundId: "ogn-001-298", name: "A", quantity: 1 },
        { cardId: "c2", riftboundId: "ogn-002-298", name: "B", quantity: 3 },
      ],
      [offre({ id: "cher", price: 500, dispo: 5 }), offre({ id: "pascher", price: 100, dispo: 1 }), offre({ id: "abime", cardId: "c2", condition: "PL", dispo: 9 })],
      "NM",
    );
    expect(r.enStock.map((x) => [x.offre.id, x.quantite])).toEqual([["pascher", 1], ["cher", 2]]);
    expect(r.manquantes).toEqual([{ cardId: "c2", riftboundId: "ogn-002-298", name: "B", quantity: 3 }]);
  });
  // Chaque extension imprime ses runes : celles en stock servent tous les decks de leur couleur.
  it("une rune couvre la même couleur, quelle que soit son extension", () => {
    const r = repartirDeck(
      [
        { cardId: "rad-fury", riftboundId: "rad-r01", name: "Fury Rune", quantity: 6 },
        { cardId: "ogn-fury", riftboundId: "ogn-007-298", name: "Fury Rune", quantity: 1 },
        { cardId: "rad-calm", riftboundId: "rad-r02", name: "Calm Rune", quantity: 5 },
      ],
      [
        offre({ id: "fury-alt", cardId: "ogn-fury-alt", name: "Fury Rune (Alternate Art)", price: 210, dispo: 3 }),
        offre({ id: "fury", cardId: "ogn-fury", name: "Fury Rune", price: 5, dispo: 999 }),
      ],
      "NM",
    );
    expect(r.enStock.map((x) => [x.offre.id, x.quantite])).toEqual([["fury", 7]]);
    expect(r.manquantes.map((c) => [c.name, c.quantity])).toEqual([["Calm Rune", 5]]);
  });
  // Demande d'Allan du 14 décembre 2026 : une foil, une alt-art ou une surnumérotée en stock
  // couvre la carte du deck, la moins chère d'abord, même si seule elle est disponible.
  it("une carte compte à son nom : foil, alt-art et surnumérotée comprises", () => {
    const deck = [{ cardId: "c1", riftboundId: "unl-060-219", name: "Vilemaw", quantity: 3 }];
    const r = repartirDeck(
      deck,
      [
        offre({ id: "ovn", cardId: "c3", name: "Vilemaw (Overnumbered)", price: 4000, dispo: 1 }),
        offre({ id: "foil", cardId: "c1", name: "Vilemaw", variant: "FOIL", price: 300, dispo: 1 }),
        offre({ id: "alt", cardId: "c2", name: "Vilemaw (Alternate Art)", price: 900, dispo: 1 }),
        offre({ id: "autre", cardId: "c9", name: "Vilemaw's Lair", dispo: 9 }),
      ],
      "NM",
    );
    expect(r.enStock.map((x) => x.offre.id)).toEqual(["foil", "alt", "ovn"]);
    expect(r.manquantes).toEqual([]);
    const seuleAlt = repartirDeck(deck, [offre({ id: "alt", cardId: "c2", name: "Vilemaw (Alternate Art)", dispo: 1 })], "NM");
    expect(seuleAlt.enStock.map((x) => [x.offre.id, x.quantite])).toEqual([["alt", 1]]);
    expect(seuleAlt.manquantes.map((c) => c.quantity)).toEqual([2]);
  });
  it.each([["Fury Rune", "Fury"], ["Order Rune (Alternate Art)", "Order"], ["Calm Rune", "Calm"], ["Rune Prison", null], ["Runeterran Strength", null], ["Fury", null]])("couleurRune(%s) = %s", (nom, couleur) => {
    expect(couleurRune(nom)).toBe(couleur);
  });
  it("ne propose la boutique que si elle couvre assez du deck", () => {
    const deck = [{ cardId: "c1", riftboundId: "x", name: "A", quantity: 8 }, { cardId: "c2", riftboundId: "y", name: "B", quantity: 2 }];
    const avec = (dispo: number) => couvertureDeck(repartirDeck(deck, [offre({ dispo })], "NM"));
    expect(COUVERTURE_MIN_DECK).toBe(0.8);
    expect(avec(8)).toEqual({ chezNous: 8, total: 10, suffisante: true });
    expect(avec(7)).toEqual({ chezNous: 7, total: 10, suffisante: false });
    expect(couvertureDeck(repartirDeck([], [], "NM")).suffisante).toBe(false);
  });
  // 999 runes toujours en stock feraient passer la boutique avec les trois quarts des autres cartes.
  it("le seuil ne compte pas les runes, le décompte affiché si", () => {
    const deck = [
      { cardId: "c1", riftboundId: "x", name: "A", quantity: 8 },
      { cardId: "c2", riftboundId: "y", name: "B", quantity: 2 },
      { cardId: "r1", riftboundId: "rad-r01", name: "Fury Rune", quantity: 12 },
    ];
    const runes = offre({ id: "runes", cardId: "r2", name: "Fury Rune", dispo: 999, price: 5 });
    expect(couvertureDeck(repartirDeck(deck, [offre({ dispo: 7 }), runes], "NM"))).toEqual({ chezNous: 19, total: 22, suffisante: false });
    expect(couvertureDeck(repartirDeck(deck, [offre({ dispo: 8 }), runes], "NM"))).toEqual({ chezNous: 20, total: 22, suffisante: true });
  });
  it("état minimum", () => {
    expect(etatAuMoins("MT", "NM")).toBe(true);
    expect(etatAuMoins("EX", "NM")).toBe(false);
    expect(etatAuMoins(null, "PL")).toBe(false);
  });
});

const ex = (p: Partial<Exemplaire>): Exemplaire => ({
  id: "e", language: "FR", condition: "NM", variant: "NORMAL", price: 100, dispo: 1,
  action: { genre: "panier" }, isPreorder: false, createdAt: 1, ...p,
});
const produits = grouperProduits([
  { cardId: "c1", type: "SINGLE", titre: "Jinx, Rebel", setCode: "OGN", exemplaire: ex({ id: "a", price: 300 }) },
  { cardId: "c1", type: "SINGLE", titre: "Jinx, Rebel", setCode: "OGN", exemplaire: ex({ id: "b", language: "EN", price: 200, createdAt: 5 }) },
  { cardId: "c2", type: "SINGLE", titre: "Kai'Sa, Survivor", setCode: "VEN", exemplaire: ex({ id: "c", variant: "FOIL", price: 900 }) },
  { cardId: null, type: "SEALED", titre: "Display", setCode: "VEN", exemplaire: ex({ id: "d", price: 12000, dispo: 0, action: { genre: "epuise" } }) },
]);

describe("prebuildsDuStock", () => {
  const offre = (p: object) => ({ id: "o", cardId: "c1", name: "Jinx, Loose Cannon", condition: "NM" as const, language: "FR" as const, variant: "NORMAL" as const, price: 100, dispo: 1, maxPerOrder: null, ...p });
  const deck = (slug: string, cartes: { riftboundId: string; name: string; quantity: number }[]) => ({ slug, cartes });

  it("compte une carte à son nom, toute impression, la moins chère d'abord", () => {
    const [r] = prebuildsDuStock(
      [deck("jinx", [{ riftboundId: "ogn-001-298", name: "Jinx, Loose Cannon", quantity: 3 }])],
      [offre({ id: "normale", cardId: "ogn-001", price: 500, dispo: 5 }), offre({ id: "alt", cardId: "ogn-001a", price: 300, dispo: 2 })],
      "EX",
    );
    expect(r.manque).toBe(0);
    expect(r.enStock.map((x) => [x.offre.id, x.quantite])).toEqual([["alt", 2], ["normale", 1]]);
    expect(r.valeur).toBe(1100);
  });

  it("range les complets d'abord, garde l'ordre reçu à égalité, et rend les manquantes pour CardNexus", () => {
    const r = prebuildsDuStock(
      [
        deck("incomplet", [
          { riftboundId: "ogn-001-298", name: "Jinx, Loose Cannon", quantity: 1 },
          { riftboundId: "ogn-002-298", name: "Absente", quantity: 2 },
        ]),
        deck("complet-1", [{ riftboundId: "ogn-001-298", name: "Jinx, Loose Cannon", quantity: 1 }, { riftboundId: "rad-r01", name: "Fury Rune", quantity: 4 }]),
        deck("complet-2", [{ riftboundId: "ogn-001-298", name: "Jinx, Loose Cannon", quantity: 1 }]),
      ],
      [offre({ dispo: 9 }), offre({ id: "abimee", cardId: "x", name: "Absente", condition: "PL", dispo: 9 }), offre({ id: "rune", cardId: "ogn-fury", name: "Fury Rune", dispo: 999 })],
      "EX",
    );
    expect(r.map((x) => [x.deck.slug, x.manque])).toEqual([["complet-1", 0], ["complet-2", 0], ["incomplet", 2]]);
    expect(r[2].manquantes).toEqual([expect.objectContaining({ riftboundId: "ogn-002-298", name: "Absente", quantity: 2 })]);
    expect(r[2].total).toBe(3);
  });

  it("le brouillon monté garde la langue de la majorité et la liste des exemplaires pris", () => {
    const [r] = prebuildsDuStock(
      [deck("jinx", [{ riftboundId: "ogn-001-298", name: "Jinx, Loose Cannon", quantity: 3 }, { riftboundId: "ogn-002-298", name: "Absente", quantity: 2 }])],
      [offre({ id: "fr", price: 100, dispo: 1 }), offre({ id: "en", language: "EN", condition: "EX", variant: "FOIL", price: 200, dispo: 2 })],
      "EX",
    );
    const b = brouillonDeckMonte(r, "8 décembre 2026");
    expect(b.language).toBe("EN");
    expect(b.notes.split("\n")).toEqual([
      "Monté depuis Prébuilds le 8 décembre 2026.",
      `Pris au stock à l'unité (${formatEuros(500)} au prix boutique) :`,
      "1 × Jinx, Loose Cannon (NM, Français, Normale)",
      "2 × Jinx, Loose Cannon (EX, Anglais, Foil)",
      "À acheter (2) :",
      "2 × Absente",
    ]);
  });
});

describe("finition", () => {
  const fiche = grouperProduits([
    { cardId: "c1", type: "SINGLE", titre: "Jinx", setCode: "OGN", exemplaire: ex({ id: "n1", price: 300 }) },
    { cardId: "c1", type: "SINGLE", titre: "Jinx", setCode: "OGN", exemplaire: ex({ id: "n2", price: 250 }) },
    { cardId: "c1", type: "SINGLE", titre: "Jinx", setCode: "OGN", exemplaire: ex({ id: "f1", variant: "FOIL", price: 900 }) },
    { cardId: "c1", type: "SINGLE", titre: "Jinx", setCode: "OGN", exemplaire: ex({ id: "s1", variant: "SIGNED", price: 5000 }) },
  ])[0];
  it("les finitions présentes et leur prix de départ ; une signée n'est ni normale ni foil", () => {
    expect(finitionsProduit(fiche)).toEqual([{ finition: "normale", prix: 250 }, { finition: "foil", prix: 900 }]);
    expect(finitionsProduit({ ...fiche, exemplaires: fiche.exemplaires.filter((e) => e.variant === "FOIL") })).toEqual([{ finition: "foil", prix: 900 }]);
  });
  it("filtre la fiche ; une finition inconnue ou absente la montre entière", () => {
    expect(exemplairesDeFinition(fiche.exemplaires, "foil").map((e) => e.id)).toEqual(["f1"]);
    expect(exemplairesDeFinition(fiche.exemplaires, "normale").map((e) => e.id)).toEqual(["n1", "n2"]);
    expect(exemplairesDeFinition(fiche.exemplaires, "holo")).toHaveLength(4);
    expect(exemplairesDeFinition(fiche.exemplaires, undefined)).toHaveLength(4);
    expect(exemplairesDeFinition(fiche.exemplaires.slice(0, 2), "foil")).toHaveLength(2);
  });
});

describe("vitrine", () => {
  it("une tuile par carte, les exemplaires regroupés", () => {
    expect(produits.map((p) => [p.cle, p.exemplaires.length])).toEqual([["c1", 2], ["c2", 1], ["d", 1]]);
    expect(prixMin(produits[0])).toBe(200);
    expect(stockProduit(produits[0])).toBe(2);
    expect(stockProduit(produits[2])).toBe(0);
  });

  it("filtre par exemplaire : le « dès » suit la langue choisie", () => {
    const r = filtrerProduits(produits, lireFiltres({ langue: "FR" }));
    expect(r.map((p) => p.cle)).toEqual(["c1", "c2", "d"]);
    expect(prixMin(r[0])).toBe(300);
    expect(filtrerProduits(produits, lireFiltres({ stock: "1" })).map((p) => p.cle)).toEqual(["c1", "c2"]);
    expect(filtrerProduits(produits, lireFiltres({ set: "ogn,ven", prixMax: "5" })).map((p) => p.cle)).toEqual(["c1"]);
  });

  it("compte une facette sans s'appliquer à elle-même", () => {
    const f = lireFiltres({ langue: "EN" });
    expect(Object.fromEntries(compterFacette(produits, f, "langue"))).toEqual({ FR: 3, EN: 1 });
    expect(Object.fromEntries(compterFacette(produits, f, "set"))).toEqual({ OGN: 1 });
  });

  it("ignore les valeurs inconnues de l'adresse", () => {
    expect(lireFiltres({ langue: "FR,XX", variante: "HOLO", set: "<script>" })).toMatchObject({ langue: ["FR"], variante: [], set: [] });
  });

  it("trie par prix, nouveautés et numéro", () => {
    expect(trierProduits(produits, "prix").map((p) => p.cle)).toEqual(["c1", "c2", "d"]);
    expect(trierProduits(produits, "nouveautes")[0].cle).toBe("c1");
    expect(trierProduits(produits, "numero", { numero: (p) => (p.cle === "c2" ? "9" : "10") })[0].cle).toBe("c2");
  });

  it("recherche tolérante aux fautes", () => {
    expect(correspond("Jinx, Rebel", "jimx")).toBe(true);
    expect(correspond("Kai'Sa, Survivor", "kaisa")).toBe(true);
    expect(correspond("Kai'Sa, Survivor", "survivr")).toBe(true);
    expect(correspond("Jinx, Rebel", "ahri")).toBe(false);
    expect(correspond("Shen, Scourge of Shadows", "shen")).toBe(true);
  });

  it("slug et clé", () => {
    const s = slugProduit("Kai'Sa, Survivor", "69bc5becd308c64675ca898d");
    expect(s).toBe("kai-sa-survivor--69bc5becd308c64675ca898d");
    expect(cleDuSlug(s)).toBe("69bc5becd308c64675ca898d");
    expect(cleDuSlug("rien")).toBeNull();
    expect(cleDuSlug(slugProduit("Life from Stone", "rad-029-167"))).toBe("rad-029-167");
  });

  it("livraison offerte au-delà du seuil, limite par commande", () => {
    const t = [{ id: "l", label: "Lettre", amount: 250, pour: "SINGLE" as const, tranches: [], emballagePoids: 0, emballageCout: 0, reseauRelais: null }];
    expect(tarifsPourPanier(t, ["SINGLE"], 5000, 4000)[0]).toMatchObject({ amount: 0, label: "Lettre (offerte)" });
    expect(tarifsPourPanier(t, ["SINGLE"], 3000, 4000)[0].amount).toBe(250);
    const a: ArticlePanier = {
      id: "a", title: "Jinx", type: "SINGLE", channel: "DIRECT", status: "AVAILABLE", price: 500, quantity: 5,
      reservedQuantity: 0, isPreorder: false, preorderLimit: null, cardnexusUrl: null, cardmarketUrl: null,
      cardmarketProductId: null, maxPerOrder: 1,
    };
    const r = { directSalesEnabled: true, preordersEnabled: true };
    expect(verifierPanier([{ listingId: "a", quantity: 2 }], [a], r)).toEqual({ ok: false, erreur: "« Jinx » est limité à 1 par commande." });
  });
});

// Une carte à l'unité a souvent un ou deux exemplaires : « Plus que 2 » s'affichait partout.
describe("texteStock", () => {
  it("le scellé garde l'urgence", () => {
    expect(texteStock(1, { type: "SEALED" })).toEqual({ texte: "Dernier exemplaire", urgent: true });
    expect(texteStock(3, { type: "SEALED" })).toEqual({ texte: "Plus que 3", urgent: true });
    expect(texteStock(1, { type: "SEALED", precommande: true })).toEqual({ texte: "Dernière place", urgent: true });
    expect(texteStock(4, { type: "SEALED" })).toEqual({ texte: "4 en stock", urgent: false });
  });
  it("une carte à l'unité montre son stock sans urgence", () => {
    expect(texteStock(1, { type: "SINGLE" })).toEqual({ texte: "1 en stock", urgent: false });
    expect(texteStock(3, { type: "SINGLE" })).toEqual({ texte: "3 en stock", urgent: false });
  });
  it("épuisé pour tous, rien pour une précommande sans limite", () => {
    expect(texteStock(0, { type: "SINGLE" })).toEqual({ texte: "Épuisé", urgent: false });
    expect(texteStock(Infinity, { type: "SEALED", precommande: true })).toBeNull();
    expect(texteStock(5, { type: "SEALED", precommande: true })).toEqual({ texte: "5 places", urgent: false });
  });
});

// Vente directe coupée : l'article reste en stock mais n'est pas en vente. La fiche disait
// « Épuisé » et proposait un mail de retour qui ne partirait jamais (relevé le 7 décembre).
describe("enRupture", () => {
  const p = (dispos: number[]) => ({ cle: "x", type: "SEALED" as const, titre: "Display", setCode: null, exemplaires: dispos.map((dispo, i) => ({ id: `e${i}`, dispo, action: { genre: "bientot" as const } })) }) as unknown as Parameters<typeof enRupture>[0];
  it("en stock mais pas en vente : pas en rupture", () => expect(enRupture(p([6]))).toBe(false));
  it("plus aucun exemplaire : en rupture", () => expect(enRupture(p([0, 0]))).toBe(true));
  it("une précommande sans limite n'est jamais en rupture", () => expect(enRupture(p([Infinity]))).toBe(false));
});

// Un accessoire reste du scellé (poids, livraison, paiement) : seule sa place en vitrine change.
describe("rayonArticle", () => {
  it("range chaque article dans son rayon", () => {
    expect(rayonArticle({ isPreorder: false, type: "SINGLE", accessoire: false })).toBe("cartes");
    expect(rayonArticle({ isPreorder: false, type: "SEALED", accessoire: false })).toBe("scelle");
    expect(rayonArticle({ isPreorder: false, type: "SEALED", accessoire: true })).toBe("accessoires");
  });
  it("une précommande va aux précommandes, accessoire ou non", () => {
    expect(rayonArticle({ isPreorder: true, type: "SEALED", accessoire: true })).toBe("precommandes");
  });
  it("une carte n'est jamais un accessoire", () => {
    expect(rayonArticle({ isPreorder: false, type: "SINGLE", accessoire: true })).toBe("cartes");
  });
});

describe("validerArticle et les accessoires", () => {
  const base = { type: "SEALED", title: "Sleeves officielles", quantity: 3, status: "DRAFT" };
  it("garde la case accessoire d'un scellé", () => {
    const v = validerArticle({ ...base, accessory: true });
    expect(v.ok && v.article.accessory).toBe(true);
  });
  it("l'ignore sur une carte, et la met à faux par défaut", () => {
    const carte = validerArticle({ ...base, type: "SINGLE", accessory: true });
    expect(carte.ok && carte.article.accessory).toBe(false);
    const sans = validerArticle(base);
    expect(sans.ok && sans.article.accessory).toBe(false);
  });
});

describe("paniers suivis", () => {
  const id = "3f2b8c1e-9a4d-4e6f-8b2a-1c3d5e7f9a0b";
  it("ne garde qu'un identifiant tiré au hasard et des lignes lisibles", () => {
    expect(lirePanierSuivi({ id, lignes: [{ listingId: "cmx1", quantity: 2 }] })).toEqual({ id, lignes: [{ listingId: "cmx1", quantity: 2 }] });
    expect(lirePanierSuivi({ id, lignes: [] })).toEqual({ id, lignes: [] });
    expect(lirePanierSuivi({ id: "allan@example.fr", lignes: [] })).toBeNull();
    expect(lirePanierSuivi({ id, lignes: [{ listingId: "cmx1", quantity: 0 }] })).toBeNull();
    expect(lirePanierSuivi({ id, lignes: [{ listingId: "<script>", quantity: 1 }] })).toBeNull();
  });

  it("chiffre chaque panier au prix du jour et range les articles les plus mis au panier", () => {
    const articles = new Map([["a", { title: "Jinx", price: 500, dispo: 1 }], ["b", { title: "Display", price: 9000, dispo: 0 }]]);
    const r = resumerPaniers(
      [
        { id: "p1", majLe: new Date(0), lignes: [{ listingId: "a", quantity: 2 }, { listingId: "retire", quantity: 1 }] },
        { id: "p2", majLe: new Date(0), lignes: [{ listingId: "a", quantity: 1 }, { listingId: "b", quantity: 1 }] },
      ],
      articles,
    );
    expect(r.paniers.map((p) => [p.id, p.exemplaires, p.total])).toEqual([["p1", 3, 1000], ["p2", 2, 9500]]);
    expect(r.paniers[0].lignes[1].article).toBeNull();
    expect(r.populaires.map((x) => [x.listingId, x.paniers, x.exemplaires])).toEqual([["a", 2, 3], ["retire", 1, 1], ["b", 1, 1]]);
  });
});
