import { describe, expect, it } from "vitest";
import { morceaux, texteBrut } from "./texte-balise";

describe("texte balisé des pages légales", () => {
  it("découpe le gras et les liens", () => {
    expect(morceaux("voir le [guide](/boutique/etats), **Jean EI**.")).toEqual([
      { texte: "voir le " }, { lien: "guide", href: "/boutique/etats" }, { texte: ", " }, { gras: "Jean EI" }, { texte: "." },
    ]);
    expect(morceaux("sans balise")).toEqual([{ texte: "sans balise" }]);
  });
  it("en texte brut, un lien interne garde son adresse complète, un mail une seule fois", () => {
    expect(texteBrut("le [guide](/boutique/etats) ou [a@b.fr](mailto:a@b.fr)", "https://site.fr")).toBe(
      "le guide (https://site.fr/boutique/etats) ou a@b.fr",
    );
  });
});
