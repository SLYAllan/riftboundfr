import { describe, expect, it } from "vitest";
import {
  calculerStats, lirePeriode, mediane, normaliserRecherche, periodePrecedente, rayonStat, resumeMarkdown, semaineDe,
  statsAlertes, statsCodes, statsLivraison, statsPaiement, statsReachat, statsSources, statsVentes, ventesParSemaine,
  type CommandeStat, type LigneStat,
} from "./boutique-stats";

const d = (s: string) => new Date(`${s}Z`);
const ligne = (o: Partial<LigneStat> = {}): LigneStat => ({ listingId: "a", titre: "Jinx", prixUnitaire: 500, quantite: 1, rayon: "cartes", ...o });
let n = 0;
const commande = (o: Partial<CommandeStat> = {}): CommandeStat => ({
  id: `c${n++}`, statut: "PAID", email: "a@x.fr", creeeLe: d("2026-12-10T10:00:00"), payeeLe: d("2026-12-10T10:05:00"),
  expedieeLe: null, total: 1000, port: 250, reduction: 0, code: null, codeFidelite: null, rembourse: 0, livraison: "Lettre suivie",
  retractations: 0, source: null, lignes: [ligne()], ...o,
});
const decembre = { du: d("2026-12-01T00:00:00"), au: d("2027-01-01T00:00:00") };

describe("rayonStat", () => {
  it("met un deck monté à part, le reste suit le rayon de la vitrine", () => {
    expect(rayonStat({ type: "SEALED", isPreorder: false, accessory: false, deckSlug: "riven-1er" })).toBe("deck");
    expect(rayonStat({ type: "SEALED", isPreorder: true, accessory: false, deckSlug: null })).toBe("precommandes");
    expect(rayonStat({ type: "SEALED", isPreorder: false, accessory: true, deckSlug: null })).toBe("accessoires");
    expect(rayonStat({ type: "SINGLE", isPreorder: false, accessory: false, deckSlug: null })).toBe("cartes");
  });
});

describe("lirePeriode", () => {
  const maintenant = d("2026-12-20T12:00:00");
  it("prend les bornes du et au, au comprise", () => {
    const p = lirePeriode({ du: "2026-12-01", au: "2026-12-07" }, maintenant);
    expect(p.du.toISOString()).toBe("2026-12-01T00:00:00.000Z");
    expect(p.au.toISOString()).toBe("2026-12-08T00:00:00.000Z");
  });
  it("retombe sur 30 jours devant une valeur illisible", () => {
    const p = lirePeriode({ jours: "abc", du: "hier" }, maintenant);
    expect((p.au.getTime() - p.du.getTime()) / 86_400_000).toBeCloseTo(30, 3);
  });
  it("la période d'avant a la même durée", () => {
    const p = lirePeriode({ jours: "7" }, maintenant);
    const avant = periodePrecedente(p);
    expect(avant.au).toEqual(p.du);
    expect(avant.au.getTime() - avant.du.getTime()).toBe(p.au.getTime() - p.du.getTime());
  });
});

describe("statsVentes", () => {
  it("compte le chiffre net des remboursements et ignore ce qui n'est pas payé", () => {
    const s = statsVentes([
      commande({ total: 1000 }),
      commande({ total: 2000, rembourse: 500, statut: "REFUNDED" }),
      commande({ statut: "CANCELLED", payeeLe: null }),
      commande({ payeeLe: d("2026-11-30T23:00:00") }),
    ], decembre);
    expect(s.commandes).toBe(2);
    expect(s.chiffre).toBe(2500);
    expect(s.panierMoyen).toBe(1250);
  });
  it("répartit les ventes d'articles par rayon", () => {
    const s = statsVentes([commande({ lignes: [ligne({ quantite: 2 }), ligne({ listingId: "b", rayon: "scelle", prixUnitaire: 9000 })] })], decembre);
    expect(s.parRayon.cartes).toEqual({ ventes: 1000, articles: 2 });
    expect(s.parRayon.scelle).toEqual({ ventes: 9000, articles: 1 });
    expect(s.articlesParCommande).toBe(3);
  });
  it("rend n.d. sans commande", () => {
    expect(statsVentes([], decembre).panierMoyen).toBeNull();
  });
});

describe("statsReachat", () => {
  it("reconnaît un client à son mail sans casse, et mesure le délai avant sa 2e commande", () => {
    const r = statsReachat([
      commande({ email: "Ana@x.fr", payeeLe: d("2026-12-01T10:00:00") }),
      commande({ email: "ana@x.fr ", payeeLe: d("2026-12-11T10:00:00") }),
      commande({ email: "bob@x.fr", payeeLe: d("2026-12-05T10:00:00") }),
      commande({ email: "", payeeLe: d("2026-12-05T10:00:00") }),
    ]);
    expect(r.clients).toBe(2);
    expect(r.recurrents).toBe(1);
    expect(r.partRecurrents).toBe(0.5);
    expect(r.delaiMedianJours).toBe(10);
    expect(r.valeurClient).toBe(1500);
    expect(r.cohortes).toEqual([{ mois: "2026-12", clients: 2, revenus: 1, chiffre: 3000 }]);
  });
});

describe("statsPaiement", () => {
  it("un paiement en cours n'est ni un abandon ni un succès", () => {
    const p = statsPaiement([
      commande(),
      commande({ statut: "CANCELLED", payeeLe: null }),
      commande({ statut: "CANCELLED", payeeLe: null }),
      commande({ statut: "PENDING", payeeLe: null }),
    ], decembre);
    expect(p).toEqual({ debuts: 4, payes: 1, enCours: 1, abandons: 2, tauxAbandon: 2 / 3 });
  });
});

describe("statsLivraison et statsCodes", () => {
  it("donne le délai médian d'expédition en heures et les modes", () => {
    const l = statsLivraison([
      commande({ expedieeLe: d("2026-12-11T10:05:00") }),
      commande({ livraison: "", expedieeLe: d("2026-12-10T22:05:00"), retractations: 1, rembourse: 100 }),
    ], decembre);
    expect(l.delaiExpeditionMedianHeures).toBe(18);
    expect(l.modes).toEqual([{ nom: "Lettre suivie", n: 1 }, { nom: "Non précisé", n: 1 }]);
    expect(l.retractations).toBe(1);
    expect(l.remboursees).toBe(1);
  });
  it("regroupe les codes sans casse et compte la fidélité", () => {
    const c = statsCodes([
      commande({ code: "carton", reduction: 200 }),
      commande({ code: "CARTON", reduction: 200, codeFidelite: "MERCI-1" }),
      commande(),
    ], decembre);
    expect(c.codes).toEqual([{ code: "CARTON", n: 2, reduction: 400, chiffre: 2000 }]);
    expect(c.avecCode).toBe(2);
    expect(c.fidelitesEnvoyees).toBe(1);
  });
});

describe("statsSources et ventesParSemaine", () => {
  it("range sans source sous « inconnue »", () => {
    expect(statsSources([commande({ source: "carton" }), commande()], decembre).map((s) => s.source).sort()).toEqual(["carton", "inconnue"]);
  });
  it("coupe les semaines au lundi", () => {
    expect(semaineDe(d("2026-12-20T23:00:00"))).toBe("2026-12-14");
    expect(semaineDe(d("2026-12-14T00:00:00"))).toBe("2026-12-14");
    expect(ventesParSemaine([commande(), commande({ payeeLe: d("2026-12-15T09:00:00") })], decembre)).toEqual([
      { semaine: "2026-12-07", commandes: 1, chiffre: 1000 },
      { semaine: "2026-12-14", commandes: 1, chiffre: 1000 },
    ]);
  });
});

describe("statsAlertes", () => {
  it("une alerte convertie = même mail, article commandé après le mail de retour", () => {
    const alertes = [
      { listingId: "a", email: "ana@x.fr", creeeLe: d("2026-12-02T00:00:00"), notifieeLe: d("2026-12-09T00:00:00") },
      { listingId: "b", email: "ana@x.fr", creeeLe: d("2026-12-02T00:00:00"), notifieeLe: d("2026-12-09T00:00:00") },
      { listingId: "b", email: "bob@x.fr", creeeLe: d("2026-12-03T00:00:00"), notifieeLe: null },
    ];
    const a = statsAlertes(alertes, [commande({ email: "ANA@x.fr" })], decembre);
    expect(a).toEqual({ posees: 3, notifiees: 2, converties: 1, enAttente: [{ listingId: "b", n: 1 }] });
  });
});

describe("normaliserRecherche, mediane, resumeMarkdown", () => {
  it("normalise une recherche et refuse une lettre seule", () => {
    expect(normaliserRecherche("  Jinx   Loose ")).toBe("jinx loose");
    expect(normaliserRecherche("j")).toBeNull();
  });
  it("médiane paire et impaire", () => {
    expect(mediane([3, 1, 2])).toBe(2);
    expect(mediane([1, 2, 3, 4])).toBe(2.5);
    expect(mediane([])).toBeNull();
  });
  it("le résumé dit la période et le chiffre", () => {
    const s = calculerStats([commande()], [], decembre, { recherchesVides: [{ requete: "kaisa", n: 3 }], evenements: [] });
    const md = resumeMarkdown(s);
    expect(md).toContain("du 2026-12-01 au 2026-12-31");
    expect(md).toContain("« kaisa » : 3 fois");
    expect(md).toMatch(/Commandes payées : \*\*1\*\*/);
  });
});
