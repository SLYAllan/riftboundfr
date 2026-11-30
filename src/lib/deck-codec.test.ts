import { describe, expect, it } from "vitest";
import { decodeDeck, encodeDeckBase64, type DeckCodeData } from "./deck-codec";

const base64 = (brut: string) => btoa(brut).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

describe("decodeDeck : quantités", () => {
  it("relit un code valide", () => {
    const deck: DeckCodeData = {
      legend: { cardId: "OGN-001", quantity: 1 },
      champion: { cardId: "OGN-002", quantity: 2 },
      // 39 Spiderling : jouées telles quelles dans des listes Teemo de tournoi.
      main: [{ cardId: "OGN-003", quantity: 39 }, { cardId: "OGN-004", quantity: 1 }],
      rune: [{ cardId: "OGN-R1", quantity: 12 }],
      battlefield: [{ cardId: "OGN-B1", quantity: 1 }],
      side: [],
    };
    expect(decodeDeck(encodeDeckBase64(deck))).toEqual(deck);
  });

  // Un code forgé passait les règles de publication : NaN échoue aux deux tests
  // « < 40 » et « > 40 », et un -30 compensait un 200 pour tomber sur 40.
  it.each([
    ["non numérique", "L:A|M:B.x,C.3|R:D.12|B:E,F,G"],
    ["négative", "L:A|M:B.-30,C.200|R:D.12|B:E,F,G"],
    ["nulle", "L:A|M:B.0|R:D.12|B:E,F,G"],
    ["trop grande", "L:A|M:B.200|R:D.12|B:E,F,G"],
    ["suivie de lettres", "L:A|M:B.3abc|R:D.12|B:E,F,G"],
    ["du Champion non numérique", "L:A|C:B.x|M:C.3|R:D.12|B:E,F,G"],
    ["de la Réserve non numérique", "L:A|M:C.3|R:D.12|B:E,F,G|S:H.x"],
  ])("refuse une quantité %s (code court)", (_, brut) => {
    expect(decodeDeck(base64(brut))).toBeNull();
  });

  it.each([
    ["nulle", "Legend:\n1 Jinx\nMainDeck:\n0 Get Excited"],
    ["trop grande", "Legend:\n1 Jinx\nMainDeck:\n200 Get Excited"],
  ])("refuse une quantité %s (code texte)", (_, texte) => {
    expect(decodeDeck(texte)).toBeNull();
  });
});
