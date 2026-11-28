import { describe, expect, it } from "vitest";
import { CASES_DECKLIST, CASES_METAGAME, CASES_TERRAINS, casesGrille, colonnesMetagame, LOWER_THIRD, PASTILLE_QUANTITE, positionsLowerThirds, RANGEE_LOWER_THIRD, type Case } from "./overlay-ecrans-decor";

describe("positionsLowerThirds", () => {
  const largeur = (e: number) => LOWER_THIRD.largeur * e;

  it("pose un caster seul en bas à gauche, à pleine taille", () => {
    const [p] = positionsLowerThirds(1);
    expect(p.left).toBe(RANGEE_LOWER_THIRD.gauche);
    expect(p.echelle).toBe(RANGEE_LOWER_THIRD.echelleMax);
    expect(p.top + LOWER_THIRD.hauteur * p.echelle).toBeCloseTo(1080 - RANGEE_LOWER_THIRD.bas);
  });

  it("centre deux casters chacun dans sa moitié de l'écran", () => {
    const [a, b] = positionsLowerThirds(2);
    expect(a.left + largeur(a.echelle) / 2).toBeCloseTo(480);
    expect(b.left + largeur(b.echelle) / 2).toBeCloseTo(1440);
  });

  it.each([2, 3, 4])("tient %i casters dans l'écran sans qu'ils se touchent", (n) => {
    const p = positionsLowerThirds(n);
    expect(p[0].left).toBeGreaterThanOrEqual(RANGEE_LOWER_THIRD.marge - 0.5);
    expect(p[n - 1].left + largeur(p[n - 1].echelle)).toBeLessThanOrEqual(1920 - RANGEE_LOWER_THIRD.marge + 0.5);
    for (let i = 1; i < n; i++) expect(p[i].left).toBeGreaterThan(p[i - 1].left + largeur(p[i - 1].echelle));
  });

  it("ne pose rien sans caster", () => expect(positionsLowerThirds(0)).toEqual([]));
});

describe("casesGrille", () => {
  const dedans = (c: { left: number; top: number; width: number; height: number }) =>
    c.left >= CASES_DECKLIST.grille.left - 0.5 &&
    c.top >= CASES_DECKLIST.grille.top - 0.5 &&
    c.left + c.width <= CASES_DECKLIST.grille.left + CASES_DECKLIST.grille.width + 0.5 &&
    // L'anneau rétrécit avec la carte (`CarteGrille` : diamètre × échelle).
    c.top + c.height + PASTILLE_QUANTITE.debord * (c.width / 152) <= CASES_DECKLIST.grille.top + CASES_DECKLIST.grille.height + 0.5;

  it("pose 23 cartes comme l'officiel : 152 x 212, tous les 180 px, rangées tous les 255", () => {
    const c = casesGrille(23);
    expect(c).toHaveLength(23);
    // Trois rangées de 212 px tous les 255, anneau compris : 740 px, centrés dans le cadre.
    expect(c[0]).toMatchObject({ left: CASES_DECKLIST.grille.left, top: CASES_DECKLIST.grille.top + (CASES_DECKLIST.grille.height - 740) / 2, width: 152, height: 212 });
    expect(c[1].left - c[0].left).toBe(180);
    expect(c[8].top - c[0].top).toBe(255);
  });

  it.each([1, 24, 30, 40, 64])("tient %i cartes dans la zone, pastille comprise", (n) => {
    const c = casesGrille(n);
    expect(c).toHaveLength(n);
    expect(c.every(dedans)).toBe(true);
  });
});

describe("colonnesMetagame", () => {
  const zone = CASES_METAGAME.colonnes;
  it("remplit la zone avec six colonnes, comme l'officiel", () => {
    const c = colonnesMetagame(6);
    expect(c[0].left).toBe(zone.left);
    expect(c[5].left + c[5].width).toBe(zone.left + zone.width);
  });

  it("centre deux colonnes", () => {
    const c = colonnesMetagame(2);
    const gauche = c[0].left - zone.left;
    const droite = zone.left + zone.width - (c[1].left + c[1].width);
    expect(Math.abs(gauche - droite)).toBeLessThanOrEqual(1);
  });

  it.each([1, 3, 6, 9])("ne sort jamais de la zone (%i Légendes)", (n) => {
    const c = colonnesMetagame(n);
    expect(c.length).toBe(Math.min(n, 6));
    expect(c.every((x) => x.left >= zone.left && x.left + x.width <= zone.left + zone.width && x.top === zone.top && x.height === zone.height)).toBe(true);
  });
});

describe("casesGrille, centrage", () => {
  it("centre une grille réduite dans le cadre, en largeur comme en hauteur", () => {
    const c = casesGrille(25);
    const z = CASES_DECKLIST.grille;
    const droite = Math.max(...c.map((x) => x.left + x.width));
    const bas = Math.max(...c.map((x) => x.top + x.height)) + PASTILLE_QUANTITE.debord * (c[0].width / 152);
    expect(c[0].left - z.left).toBeCloseTo(z.left + z.width - droite, 0);
    expect(c[0].top - z.top).toBeCloseTo(z.top + z.height - bas, 0);
  });
});

describe("colonne de la decklist", () => {
  // Le cadre d'une carte déborde de 6 px : 10 px d'écart entre deux cases laissent voir le fond.
  const DEBORD_CADRE = 6;
  const ecartes = (a: Case, b: Case) =>
    a.left + a.width + 10 <= b.left || b.left + b.width + 10 <= a.left || a.top + a.height + 10 <= b.top || b.top + b.height + 10 <= a.top;

  it("range le logo, la Légende, le champion et les trois champs de bataille sans chevauchement", () => {
    const c = CASES_DECKLIST;
    const blocs = [c.logo, c.legende, c.champion, ...CASES_TERRAINS];
    for (const b of blocs) {
      expect(b.left - DEBORD_CADRE).toBeGreaterThanOrEqual(0);
      // 346 : le filet d'or de la colonne.
      expect(b.left + b.width + DEBORD_CADRE).toBeLessThanOrEqual(346);
      expect(b.top + b.height + DEBORD_CADRE).toBeLessThanOrEqual(1050);
    }
    for (let i = 0; i < blocs.length; i++) for (let j = i + 1; j < blocs.length; j++) expect(ecartes(blocs[i], blocs[j])).toBe(true);
  });

  it("montre les champs de bataille en paysage, sur presque toute la largeur de la colonne", () => {
    expect(CASES_TERRAINS).toHaveLength(3);
    for (const t of CASES_TERRAINS) {
      expect(t.width / t.height).toBeCloseTo(88 / 63, 1);
      expect(t.width).toBeGreaterThanOrEqual(0.75 * 346);
    }
  });
});
