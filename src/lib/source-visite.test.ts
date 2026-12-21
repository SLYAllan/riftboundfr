import { describe, expect, it } from "vitest";
import { lireSourceVisite, sourceDeVisite } from "./source-visite";

const SITE = "https://riftboundfrance.fr";

describe("sourceDeVisite", () => {
  it("les UTM passent avant le référent, nettoyées", () => {
    expect(sourceDeVisite(`${SITE}/boutique/merci-colis?utm_source=Carton&utm_medium=print&utm_campaign=colis 2027`, "https://www.google.fr/", SITE)).toEqual({
      source: "carton", medium: "print", campaign: "colis-2027", landing: "/boutique/merci-colis",
    });
  });
  it("reconnaît Google, X et Discord, garde l'hôte d'un autre site", () => {
    expect(sourceDeVisite(`${SITE}/legendes`, "https://www.google.com/", SITE)?.source).toBe("google");
    expect(sourceDeVisite(`${SITE}/`, "https://t.co/abc", SITE)?.source).toBe("x");
    expect(sourceDeVisite(`${SITE}/`, "https://discord.com/channels/1/2", SITE)?.source).toBe("discord");
    expect(sourceDeVisite(`${SITE}/`, "https://www.riftbound.gg/guide", SITE)).toEqual({ source: "riftbound.gg", medium: "referral", campaign: null, landing: "/" });
  });
  it("sans référent : direct ; depuis le site lui-même : pas une arrivée", () => {
    expect(sourceDeVisite(`${SITE}/boutique`, "", SITE)?.source).toBe("direct");
    expect(sourceDeVisite(`${SITE}/boutique`, `${SITE}/decks`, SITE)).toBeNull();
  });
  it("ne garde pas le chemin d'une page de commande", () => {
    expect(sourceDeVisite(`${SITE}/boutique/commande/abc?cle=x`, "", SITE)?.landing).toBeNull();
  });
});

describe("lireSourceVisite", () => {
  it("refuse ce qui sort du format", () => {
    expect(lireSourceVisite({ source: "<script>" })).toBeNull();
    expect(lireSourceVisite(null)).toBeNull();
    expect(lireSourceVisite({ source: "x", medium: "a b", landing: "/a?b=c" })).toEqual({ source: "x", medium: null, campaign: null, landing: null });
    expect(lireSourceVisite({ source: "carton", medium: "print", campaign: null, landing: "/boutique" })).toEqual({ source: "carton", medium: "print", campaign: null, landing: "/boutique" });
  });
});
