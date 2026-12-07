import { describe, expect, it } from "vitest";
import { cleLegende, getBannerUrl, getLegendIconUrl } from "./banners";

describe("cleLegende", () => {
  it("garde le champion, quel que soit le séparateur du titre", () => {
    expect(cleLegende("Annie, Dark Child")).toBe("annie");
    expect(cleLegende("Annie - Fiery")).toBe("annie");
    expect(cleLegende("Rek'Sai, Void Burrower")).toBe("rek'sai");
  });
});

describe("habillage d’une Légende", () => {
  it("rend la bannière et l’icône d’une Légende connue", () => {
    expect(getBannerUrl("Annie, Dark Child")).toBe("/bannieres/annie.webp");
    expect(getLegendIconUrl("Annie, Dark Child")).toBe("/img/legend_icon/annie.webp");
  });

  it("distingue les DEUX Master Yi", () => {
    // Wuju Bladesman et Wuju Master sont deux Légendes différentes. Sans ce cas,
    // les deux tombaient sur la même icône.
    expect(getLegendIconUrl("Master Yi, Wuju Master")).toBe("/img/legend_icon/masteryi_2.webp");
    expect(getLegendIconUrl("Master Yi, Wuju Bladesman")).toBe("/img/legend_icon/masteryi_1.webp");
  });

  it("rend null pour une Légende sans habillage", () => {
    // C'est ce cas que `npm run maj:overlay` inventorie : un cadre vide à l'écran.
    expect(getBannerUrl("Champion inconnu, Titre")).toBeNull();
    expect(getLegendIconUrl("Champion inconnu, Titre")).toBeNull();
  });
});

describe("cadrageBanniere", () => {
  it("centre chaque bannière sur le visage relevé, jamais sur le repli", async () => {
    const { BANNER_MAP, cadrageBanniere } = await import("./banners");
    // Une bannière ajoutée sans visage relevé retomberait sur 50% 22% et couperait la tête.
    const sansVisage = Object.keys(BANNER_MAP).filter((cle) => cadrageBanniere(cle) === "50% 22%");
    expect(sansVisage).toEqual([]);
    expect(cadrageBanniere("Garen, Might of Demacia")).toBe("16% 45%");
    expect(cadrageBanniere("Kai'Sa, Daughter of the Void")).toBe("74% 40%");
    expect(cadrageBanniere("Inconnue, Personne")).toBe("50% 22%");
  });
});

describe("imageLegende", () => {
  it("rend le fichier taillé au format de la tuile, et rien sans fichier", async () => {
    const { imageLegende } = await import("./banners");
    const { existsSync } = await import("node:fs");
    const chemin = imageLegende("Kai'Sa, Daughter of the Void", "portrait");
    expect(chemin).toBe("/img/legendes/kaisa-portrait.webp");
    // Le fichier doit exister : un chemin sans image laisserait une tuile vide.
    expect(existsSync(`public${chemin}`)).toBe(true);
    expect(imageLegende("Inconnue, Personne", "carre")).toBeNull();
  });
});
