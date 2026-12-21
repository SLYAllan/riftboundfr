import { describe, expect, it } from "vitest";
import { articlesDuFlux, fluxXml, gtinValide, type ExemplaireFlux, type ProduitFlux } from "./flux-google";

const ex = (o: Partial<ExemplaireFlux> = {}): ExemplaireFlux => ({
  id: "l1", language: "FR", condition: "NM", variant: "NORMAL", price: 250, dispo: 2, action: { genre: "panier" }, isPreorder: false,
  createdAt: 0, releaseDate: null, description: null, weightGrams: null, ean: null, ...o,
});
const prod = (o: Partial<ProduitFlux> = {}): ProduitFlux => ({
  cle: "c1", type: "SINGLE", titre: "Jinx, Loose Cannon", setCode: "OGN", exemplaires: [ex()], slug: "jinx-loose-cannon-c1",
  image: "https://cdn.exemple/jinx.png", deckSlug: null, accessoire: false, ...o,
});
const r = { site: "https://riftboundfrance.fr", tarifs: [], seuilGratuit: null, poidsCarte: 12 };

describe("gtinValide", () => {
  it("accepte un EAN-13 à la clé juste, refuse le reste", () => {
    expect(gtinValide("4006381333931")).toBe("4006381333931");
    expect(gtinValide("4006381333932")).toBeNull();
    expect(gtinValide("abc")).toBeNull();
    expect(gtinValide(null)).toBeNull();
  });
});

describe("articlesDuFlux", () => {
  it("une carte à l'unité : sans GTIN, état et langue dans le titre ; neuve en NM, d'occasion en dessous", () => {
    expect(articlesDuFlux([prod({ exemplaires: [ex({ condition: "EX" })] })], r)[0].etat).toBe("used");
    const [a] = articlesDuFlux([prod()], r);
    expect(a).toMatchObject({
      id: "l1", etat: "new", gtin: null, marque: "Riftbound", categorie: 6997, disponibilite: "in_stock", prix: 250,
      lien: "https://riftboundfrance.fr/boutique/jinx-loose-cannon-c1",
    });
    expect(a.titre).toBe("Jinx, Loose Cannon (Near Mint, Français)");
  });
  it("un scellé : new, avec son EAN ; une précommande porte sa date", () => {
    const date = new Date("2027-03-06T00:00:00Z");
    const [a] = articlesDuFlux([prod({ type: "SEALED", titre: "Display Radiance", exemplaires: [ex({ condition: null, ean: "4006381333931", isPreorder: true, releaseDate: date })] })], r);
    expect(a).toMatchObject({ etat: "new", gtin: "4006381333931", categorie: 1247, disponibilite: "preorder", dateDispo: "2027-03-06T00:00:00.000Z", titre: "Display Radiance" });
  });
  it("un accessoire n'a pas de marque devinée ; un deck monté est used", () => {
    const [acc] = articlesDuFlux([prod({ type: "SEALED", titre: "Sleeves", accessoire: true })], r);
    expect(acc).toMatchObject({ marque: null, categorie: 6853 });
    const [deck] = articlesDuFlux([prod({ type: "SEALED", titre: "Deck Riven", deckSlug: "riven" })], r);
    expect(deck.etat).toBe("used");
  });
  it("donne le poids : celui de l'article, sinon celui d'une carte protégée ; un scellé sans poids n'en a pas", () => {
    expect(articlesDuFlux([prod()], r)[0].poids).toBe(12);
    expect(articlesDuFlux([prod({ exemplaires: [ex({ weightGrams: 30 })] })], r)[0].poids).toBe(30);
    expect(articlesDuFlux([prod({ type: "SEALED", titre: "Display" })], r)[0].poids).toBeNull();
    expect(fluxXml(articlesDuFlux([prod()], r), r.site)).toContain("<g:shipping_weight>12 g</g:shipping_weight>");
  });
  it("écarte ce qui ne s'achète pas ici et ce qui n'a pas d'image", () => {
    expect(articlesDuFlux([prod({ exemplaires: [ex({ action: { genre: "epuise" } })] })], r)).toEqual([]);
    expect(articlesDuFlux([prod({ exemplaires: [ex({ dispo: 0 })] })], r)).toEqual([]);
    expect(articlesDuFlux([prod({ image: null })], r)).toEqual([]);
  });
  it("une image locale devient une adresse complète, la finition passe dans le lien", () => {
    const [n, f] = articlesDuFlux([prod({ image: "/api/boutique/images/x", exemplaires: [ex(), ex({ id: "l2", variant: "FOIL", price: 900 })] })], r);
    expect(n.image).toBe("https://riftboundfrance.fr/api/boutique/images/x");
    expect(f.lien).toContain("?finition=foil");
    expect(f.titre).toContain("Foil");
  });
});

describe("fluxXml", () => {
  it("échappe le texte et déclare l'absence d'identifiant", () => {
    const sortie = fluxXml(articlesDuFlux([prod({ titre: "Kai'Sa & co <test>" })], r), r.site);
    expect(sortie).toContain("Kai&apos;Sa &amp; co &lt;test&gt;");
    expect(sortie).toContain("<g:identifier_exists>no</g:identifier_exists>");
    expect(sortie).toContain("<g:price>2.50 EUR</g:price>");
    expect(sortie.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
  });
});
