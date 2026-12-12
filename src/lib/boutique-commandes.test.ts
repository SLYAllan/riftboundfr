import { describe, it, expect } from "vitest";
import { depuis, historiqueCommande, lienPaiementStripe, resumeArticles, resumeCommandes, texteEtiquette } from "./boutique-commandes";

const maintenant = new Date("2026-12-12T23:00:00Z");

describe("resumeCommandes", () => {
  it("compte les commandes à expédier et le chiffre du mois de Paris, net des remboursements", () => {
    const r = resumeCommandes(
      [
        { status: "SHIPPED", total: 13109, refundedAmount: 0, paidAt: new Date("2026-12-12T21:55:00Z") },
        { status: "PAID", total: 5000, refundedAmount: 0, paidAt: new Date("2026-12-10T10:00:00Z") },
        { status: "READY_TO_SHIP", total: 2000, refundedAmount: 0, paidAt: new Date("2026-12-11T10:00:00Z") },
        { status: "REFUNDED", total: 3000, refundedAmount: 3000, paidAt: new Date("2026-12-05T10:00:00Z") },
        { status: "PREORDER_PAID", total: 12000, refundedAmount: 0, paidAt: new Date("2026-12-01T10:00:00Z") },
        // Le 30 novembre à 23 h 30 UTC, c'est déjà le 1er décembre à Paris.
        { status: "SHIPPED", total: 1000, refundedAmount: 0, paidAt: new Date("2026-11-30T23:30:00Z") },
        { status: "SHIPPED", total: 9999, refundedAmount: 0, paidAt: new Date("2026-11-20T10:00:00Z") },
        // Après le 12 novembre à la même heure : hors de la période comparée.
        { status: "SHIPPED", total: 4444, refundedAmount: 0, paidAt: new Date("2026-11-13T10:00:00Z") },
        { status: "SHIPPED", total: 3000, refundedAmount: 1000, paidAt: new Date("2026-11-02T10:00:00Z") },
        { status: "PENDING", total: 700, refundedAmount: 0, paidAt: null },
      ],
      maintenant,
    );
    expect(r.aExpedier).toBe(2);
    expect(r.plusAncienne).toEqual(new Date("2026-12-10T10:00:00Z"));
    expect(r.nombreMois).toBe(6);
    expect(r.chiffreMois).toBe(13109 + 5000 + 2000 + 0 + 12000 + 1000);
    expect(r.panierMoyen).toBe(Math.round(33109 / 6));
    expect(r.enRetard).toBe(true);
    expect([r.nombreMoisDernier, r.chiffreMoisDernier, r.panierMoyenMoisDernier]).toEqual([1, 2000, 2000]);
  });
  it("pas d'alerte sous 48 h d'attente", () => {
    expect(resumeCommandes([{ status: "PAID", total: 100, refundedAmount: 0, paidAt: new Date("2026-12-11T00:00:00Z") }], maintenant).enRetard).toBe(false);
  });
  it("sans commande payée ce mois, pas de panier moyen", () => {
    expect(resumeCommandes([], maintenant)).toEqual({
      aExpedier: 0, plusAncienne: null, enRetard: false, nombreMois: 0, chiffreMois: 0, panierMoyen: null,
      nombreMoisDernier: 0, chiffreMoisDernier: 0, panierMoyenMoisDernier: null,
    });
  });
});

describe("depuis", () => {
  it("en heures sous deux jours, en jours au-delà", () => {
    expect(depuis(new Date("2026-12-12T22:30:00Z"), maintenant)).toBe("moins d'1 h");
    expect(depuis(new Date("2026-12-12T20:00:00Z"), maintenant)).toBe("3 h");
    expect(depuis(new Date("2026-12-10T22:00:00Z"), maintenant)).toBe("2 j");
  });
});

describe("resumeArticles", () => {
  it("montre les premiers articles, puis combien il en reste", () => {
    const items = [{ titleSnapshot: "Display", quantity: 1 }, { titleSnapshot: "Jinx", quantity: 3 }, { titleSnapshot: "Poro", quantity: 1 }];
    expect(resumeArticles(items)).toBe("Display, 3 × Jinx +1");
    expect(resumeArticles(items.slice(0, 1))).toBe("Display");
  });
});

describe("historiqueCommande", () => {
  const base = { createdAt: new Date("2026-12-12T21:54:00Z"), paidAt: null, shippedAt: null, trackingNumber: null, refundedAmount: 0, total: 13109, status: "PENDING" as const };
  it("range les étapes datées, puis le remboursement sans date", () => {
    const h = historiqueCommande({
      ...base, status: "REFUNDED", paidAt: new Date("2026-12-12T21:55:00Z"), shippedAt: new Date("2026-12-12T22:32:00Z"),
      trackingNumber: "6A12345678901", refundedAmount: 13109, withdrawals: [{ createdAt: new Date("2026-12-14T09:00:00Z") }],
    });
    expect(h.map((e) => e.texte)).toEqual([
      "Panier passé au paiement", "Payée", "Expédiée, suivi 6A12345678901", "Rétractation reçue", expect.stringMatching(/^Remboursée en entier/),
    ]);
    expect(h.at(-1)!.date).toBeNull();
  });
  it("une commande annulée sans paiement le dit", () => {
    expect(historiqueCommande({ ...base, status: "CANCELLED" }).map((e) => e.texte)).toEqual(["Panier passé au paiement", "Annulée sans paiement"]);
  });
});

describe("lienPaiementStripe", () => {
  it("vise le mode de la session, et refuse un identifiant douteux", () => {
    expect(lienPaiementStripe("pi_3Ul", "cs_live_ag")).toBe("https://dashboard.stripe.com/payments/pi_3Ul");
    expect(lienPaiementStripe("pi_3Ul", "cs_test_ag")).toBe("https://dashboard.stripe.com/test/payments/pi_3Ul");
    expect(lienPaiementStripe("pi_3Ul/../x", "cs_live_ag")).toBeNull();
    expect(lienPaiementStripe(null, "cs_live_ag")).toBeNull();
  });
});

describe("texteEtiquette", () => {
  it("nom, adresse et téléphone, sans ligne vide", () => {
    expect(texteEtiquette("Camille", ["12 rue X", "75011 Paris", "FR"], "")).toBe("Camille\n12 rue X\n75011 Paris\nFR");
    expect(texteEtiquette("Camille", ["12 rue X"], "+33 6")).toBe("Camille\n12 rue X\n+33 6");
  });
});
