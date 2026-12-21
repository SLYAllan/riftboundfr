import { describe, expect, it } from "vitest";
import { corpsAchatGa, itemGa, lireIdsGa, paramsArticles } from "./ga-ecommerce";

describe("ga-ecommerce", () => {
  it("un article en euros, la valeur additionne quantité et prix", () => {
    const items = [itemGa({ id: "a", titre: "Jinx", prix: 250, categorie: "Cartes à l'unité" }, 2), itemGa({ id: "b", titre: "Display", prix: null })];
    expect(items[0]).toEqual({ item_id: "a", item_name: "Jinx", item_category: "Cartes à l'unité", price: 2.5, quantity: 2 });
    expect(paramsArticles(items)).toMatchObject({ currency: "EUR", value: 5 });
  });
  it("n'accepte que des identifiants GA bien formés", () => {
    expect(lireIdsGa({ clientId: "123.456", sessionId: "1734700000" })).toEqual({ clientId: "123.456", sessionId: "1734700000" });
    expect(lireIdsGa({ clientId: "a@b.fr" })).toBeNull();
    expect(lireIdsGa({ clientId: "1.2", sessionId: "x" })).toEqual({ clientId: "1.2", sessionId: null });
  });
  it("l'achat vaut ce que le client a payé et porte la transaction", () => {
    const corps = corpsAchatGa({ transactionId: "F000012", total: 1250, port: 250, code: "CARTON", items: [itemGa({ id: "a", titre: "Jinx", prix: 1000 })] }, { clientId: "1.2", sessionId: "99" });
    expect(corps).toMatchObject({ client_id: "1.2", events: [{ name: "purchase", params: { value: 12.5, shipping: 2.5, transaction_id: "F000012", coupon: "CARTON", session_id: "99" } }] });
    expect(corps.consent).toEqual({ ad_user_data: "DENIED", ad_personalization: "DENIED" });
    expect(JSON.stringify(corps)).not.toMatch(/@/);
  });
});
