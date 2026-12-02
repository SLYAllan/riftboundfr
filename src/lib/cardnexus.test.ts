import { describe, it, expect } from "vitest";
import { cleCatalogue, prixRetenu, lienProduit, lienPanier, lienAchatDeck, achatDisponible, cartesDeck, chiffrerDeck, lignesListe, impressionsAchat, prixPerimes, releveAMaigri, lienArticleBoutique } from "./cardnexus";

describe("lienArticleBoutique", () => {
  it("annonce copiée, puis identifiant Cardmarket, puis recherche", () => {
    expect(lienArticleBoutique({ title: "Jinx", cardnexusUrl: "https://af.cardnexus.link/x" })).toBe("https://af.cardnexus.link/x");
    expect(lienArticleBoutique({ title: "Kai'Sa, Survivor", cardmarketProductId: 812345 })).toBe(
      "https://af.cardnexus.link/7595319/cm/812345/Kai'Sa%2C%20Survivor",
    );
    expect(lienArticleBoutique({ title: "Booster Vendetta" })).toBe("https://af.cardnexus.link/7595319/Booster%20Vendetta");
  });
});

describe("cleCatalogue", () => {
  it("propose le numéro avec et sans zéro de tête", () => {
    expect(cleCatalogue("ogn-091-298")).toEqual(["OGN-091", "OGN-91"]);
  });

  it("garde le suffixe de variante, qui distingue l'alt-art de la carte de base", () => {
    expect(cleCatalogue("unl-060a-219")).toEqual(["UNL-060A", "UNL-60A"]);
    expect(cleCatalogue("unl-237*-219")).toEqual(["UNL-237*"]);
  });

  it("complète à trois chiffres quand notre numéro est plus court", () => {
    expect(cleCatalogue("ven-3-166")).toEqual(["VEN-3", "VEN-003"]);
  });

  it("rend une liste vide sur une forme inattendue plutôt qu'une clé fausse", () => {
    expect(cleCatalogue("sfd-t03")).toEqual([]);
  });
});

describe("prixRetenu", () => {
  const cn = (low: number) => ({ cardnexus: { regions: { eu: { currency: "EUR", low } } } });

  it("préfère le plancher CardNexus européen, c'est ce que le visiteur paiera", () => {
    expect(prixRetenu({ Standard: { ...cn(3.5), cardmarket: { currency: "EUR", low: 9 } } })).toEqual({
      eur: 3.5,
      source: "cardnexus",
      finition: "Standard",
    });
  });

  it("retombe sur Cardmarket quand aucune annonce n'est en ligne", () => {
    expect(prixRetenu({ Standard: { cardmarket: { currency: "EUR", low: 2.4 } } })).toEqual({
      eur: 2.4,
      source: "cardmarket",
      finition: "Standard",
    });
  });

  it("ignore un prix en dollars : le convertir donnerait un chiffre inventé", () => {
    expect(prixRetenu({ Standard: { cardmarket: { currency: "USD", low: 2.4 } } })).toBeNull();
    expect(prixRetenu({})).toBeNull();
    expect(prixRetenu(undefined)).toBeNull();
  });

  it("retient la finition la moins chère", () => {
    expect(prixRetenu({ Standard: cn(1.2), Foil: cn(8) })?.eur).toBe(1.2);
  });
});

describe("liens", () => {
  it("porte l'identifiant de partenaire et encode le nom", () => {
    const l = lienProduit(151340, "Jinx - Rebel");
    expect(l).toContain("/7595319/cn/151340/");
    expect(l).toContain("Jinx%20-%20Rebel");
  });

  it("met les cartes du panier dans le lien, une ligne par produit", () => {
    expect(lienPanier([{ productId: 151526, quantity: 3 }, { productId: 151525, quantity: 1 }])).toBe(
      "https://af.cardnexus.link/7595319/products/cn/151526.3.en~151525.1.en",
    );
  });
});

describe("chiffrerDeck", () => {
  // ogs-009 et opp-009 sont la même carte sous deux préfixes, donc un seul produit.
  const prix = {
    fetchedAt: "2026-08-13T00:00:00.000Z",
    cards: {
      "ogn-091-298": { eur: 2, productId: 1, nom: "Pit Crew", source: "cardnexus", finition: "Standard" },
      "ogs-009-024": { eur: 1.5, productId: 9, nom: "Master Yi - Honed", source: "cardnexus", finition: "Standard" },
      "opp-009-024": { eur: 1.5, productId: 9, nom: "Master Yi - Honed", source: "cardnexus", finition: "Standard" },
      // Deux impressions de la même carte : l'ordinaire, et celle numérotée au-delà
      // du set. Même carte à la table, 90 EUR d'écart au marché.
      "unl-120-219": { eur: 15, productId: 20, nom: "Rengar - Trophy Hunter", source: "cardnexus", finition: "Foil" },
      "ven-179-166": { eur: 90, productId: 21, nom: "Rengar - Trophy Hunter", source: "cardnexus", finition: "Foil" },
      "ven-134-166": { eur: 0.18, productId: 22, nom: "Kayle - Justified", source: "cardnexus", finition: "Foil" },
      "ven-185-166": { eur: 150, productId: 23, nom: "Kayle - Justified (Overnumbered)", source: "cardmarket", finition: "Foil" },
    },
  };

  it("multiplie par la quantité", () => {
    const d = chiffrerDeck([{ riftboundId: "ogn-091-298", name: "Pit Crew", quantity: 3 }], prix);
    expect(d.total).toBe(6);
    expect(d.lignes[0].eur).toBe(6);
  });

  it("réunit en une ligne la carte jouée au deck principal et en réserve", () => {
    const d = chiffrerDeck(
      [
        { riftboundId: "ogn-091-298", name: "Pit Crew", quantity: 3 },
        { riftboundId: "ogn-091-298", name: "Pit Crew", quantity: 1 },
      ],
      prix,
    );
    expect(d.lignes).toHaveLength(1);
    expect(d.lignes[0].quantite).toBe(4);
    expect(d.total).toBe(8);
  });

  it("compte les exemplaires sans prix au lieu de les escamoter", () => {
    const d = chiffrerDeck(
      [
        { riftboundId: "ogn-091-298", name: "Pit Crew", quantity: 1 },
        { riftboundId: "inconnue", name: "Inconnue", quantity: 2 },
      ],
      prix,
    );
    expect(d.total).toBe(2);
    expect(d.exemplairesSansPrix).toBe(2);
    expect(d.lignes[1].eur).toBeNull();
    expect(d.lignes[1].lien).toBeNull();
  });

  it("réunit deux impressions du même produit, sinon le panier n'en reçoit qu'une", () => {
    const d = chiffrerDeck(
      [
        { riftboundId: "ogs-009-024", name: "Master Yi, Honed", quantity: 1 },
        { riftboundId: "opp-009-024", name: "Master Yi, Honed", quantity: 1 },
      ],
      prix,
    );
    expect(d.lignes).toHaveLength(1);
    expect(d.lignes[0].quantite).toBe(2);
    expect(lignesListe(
      [
        { riftboundId: "ogs-009-024", name: "Master Yi, Honed", quantity: 1 },
        { riftboundId: "opp-009-024", name: "Master Yi, Honed", quantity: 1 },
      ],
      prix,
    ).items).toEqual([{ productId: 9, quantity: 2 }]);
  });

  it("additionne une carte présente deux fois, sinon CardNexus remplace la quantité", () => {
    const { items, absentes } = lignesListe(
      [
        { riftboundId: "ogn-091-298", name: "Pit Crew", quantity: 3 },
        { riftboundId: "ogn-091-298", name: "Pit Crew", quantity: 2 },
        { riftboundId: "inconnue", name: "Inconnue", quantity: 1 },
      ],
      prix,
    );
    expect(items).toEqual([{ productId: 1, quantity: 5 }]);
    expect(absentes).toEqual(["Inconnue"]);
  });

  // Une decklist de tournoi note l'impression enregistrée par le joueur. Chiffrer
  // dessus affichait un prix que personne ne paie, et le panier envoyait acheter la
  // carte chère alors que la même carte existe à 15 EUR.
  it("chiffre la carte sur son impression la moins chère, pas sur celle notée", () => {
    const d = chiffrerDeck([{ riftboundId: "ven-179-166", name: "Rengar, Trophy Hunter", quantity: 3 }], prix);
    expect(d.total).toBe(45);
    expect(d.lignes[0].eurUnitaire).toBe(15);
  });

  it("met la moins chère au panier, pas celle de la decklist", () => {
    expect(lignesListe([{ riftboundId: "ven-179-166", name: "Rengar, Trophy Hunter", quantity: 3 }], prix).items).toEqual([
      { productId: 20, quantity: 3 },
    ]);
  });

  it("ramène une overnumbered au nom de sa carte avant de choisir le prix", () => {
    const d = chiffrerDeck([{ riftboundId: "ven-185-166", name: "Kayle, Justified", quantity: 3 }], prix);
    expect(d.total).toBeCloseTo(0.54);
    expect(d.lignes[0].lien).toContain("/22/");
  });

  it("lienAchatDeck : le lien du panier, ou rien si une carte manque au catalogue", () => {
    const pitCrew = { riftboundId: "ogn-091-298", name: "Pit Crew", quantity: 3 };
    expect(lienAchatDeck([pitCrew], prix)).toBe(lienPanier([{ productId: 1, quantity: 3 }]));
    expect(lienAchatDeck([pitCrew, { riftboundId: "inconnue", name: "Inconnue", quantity: 1 }], prix)).toBeNull();
    expect(lienAchatDeck([], prix)).toBeNull();
    expect(lienAchatDeck([pitCrew], null)).toBeNull();
  });

  it("achatDisponible : une liste vendable suffit, aucune veut dire que le relevé a lâché", () => {
    const vendable = [{ riftboundId: "ogn-091-298", name: "Pit Crew", quantity: 3 }];
    const invendable = [{ riftboundId: "inconnue", name: "Inconnue", quantity: 1 }];
    expect(achatDisponible([invendable, vendable], prix)).toBe(true);
    expect(achatDisponible([invendable], prix)).toBe(false);
    expect(achatDisponible([vendable], null)).toBe(false);
    expect(achatDisponible([], prix)).toBe(true);
  });

  it("cartesDeck : la forme d'un deck en base devient celle du panier", () => {
    const lignes = [{ quantity: 3, card: { riftboundId: "ogn-091-298", name: "Pit Crew" } }];
    expect(cartesDeck(lignes)).toEqual([{ riftboundId: "ogn-091-298", name: "Pit Crew", quantity: 3 }]);
  });

  it("sans relevé, rend un total nul et tout en manquant plutôt que de planter", () => {
    const d = chiffrerDeck([{ riftboundId: "ogn-091-298", name: "Pit Crew", quantity: 4 }], null);
    expect(d.total).toBe(0);
    expect(d.exemplairesSansPrix).toBe(4);
    expect(d.releveLe).toBeNull();
  });
});

describe("impressionsAchat", () => {
  it("rend deux listes vides sans relevé", () => {
    expect(impressionsAchat(null)).toEqual({ connues: [], conseillees: [] });
  });

  it("ne conseille que l'impression la moins chère d'une même carte", () => {
    const choix = impressionsAchat({
      fetchedAt: "2026-08-13T00:00:00.000Z",
      cards: {
        "unl-120-219": { eur: 15, productId: 20, nom: "Rengar - Trophy Hunter", source: "cardnexus", finition: "Standard" },
        "ven-179-166": { eur: 90, productId: 21, nom: "Rengar - Trophy Hunter", source: "cardnexus", finition: "Foil" },
      },
    });

    expect(choix).toEqual({ connues: ["unl-120-219", "ven-179-166"], conseillees: ["unl-120-219"] });
  });

  it("garde un conseil distinct pour chaque nom", () => {
    const choix = impressionsAchat({
      fetchedAt: "2026-08-13T00:00:00.000Z",
      cards: {
        a: { eur: 2, productId: 1, nom: "Carte A", source: "cardnexus", finition: "Standard" },
        b: { eur: 3, productId: 2, nom: "Carte B", source: "cardnexus", finition: "Standard" },
      },
    });
    expect(choix.conseillees).toEqual(["a", "b"]);
  });

  it("regroupe toutes les variantes cosmétiques du catalogue", () => {
    const cartes = Object.fromEntries(
      ["alt", "Alt Art", "Alternate Art", "Metal", "Overnumbered", "Signature", "Starter", "Ultimate"].map((variante, i) => [
        `variante-${i}`,
        { eur: i + 2, productId: i + 2, nom: `Carte A (${variante})`, source: "cardnexus", finition: "Foil" },
      ]),
    );
    const choix = impressionsAchat({
      fetchedAt: "2026-08-13T00:00:00.000Z",
      cards: {
        normale: { eur: 1, productId: 1, nom: "Carte A", source: "cardnexus", finition: "Standard" },
        ...cartes,
        recrue: { eur: 0.5, productId: 9, nom: "Recruit (DE)", source: "cardnexus", finition: "Standard" },
      },
    });

    expect(choix.conseillees).toEqual(["normale", "recrue"]);
  });
});

describe("prixPerimes", () => {
  const maintenant = Date.parse("2026-09-02T12:00:00.000Z");

  it("laisse passer un relevé du jour", () => {
    expect(prixPerimes({ fetchedAt: "2026-09-01T12:00:00.000Z", cards: {} }, maintenant)).toBe(false);
  });

  it("signale un relevé de plus de quinze jours", () => {
    expect(prixPerimes({ fetchedAt: "2026-08-15T12:00:00.000Z", cards: {} }, maintenant)).toBe(true);
  });

  it("ne dit rien quand il n’y a pas de relevé", () => {
    expect(prixPerimes(null, maintenant)).toBe(false);
  });
});

describe("releveAMaigri", () => {
  const releve = (n: number) => ({
    fetchedAt: "",
    cards: Object.fromEntries(Array.from({ length: n }, (_, i) => [`c${i}`, { eur: 1, productId: i, nom: "", source: "", finition: "" }])),
  });

  it("accepte une petite baisse et refuse une chute de plus de 10 %", () => {
    expect(releveAMaigri(releve(100), releve(95))).toBe(false);
    expect(releveAMaigri(releve(100), releve(80))).toBe(true);
  });

  it("accepte tout quand il n'y avait pas de relevé", () => {
    expect(releveAMaigri(null, releve(0))).toBe(false);
  });
});
