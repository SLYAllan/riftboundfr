import { describe, expect, it } from "vitest";
import { compterMetagame, idTournoiUvs, libellesLegendes, lireClassement, lireJoueursRonde, lireTournoiUvs, memoireReleves, metagameManuel } from "./overlay-metagame";

// Formes relevées le 28 novembre 2026 sur l'API publique d'UVS (RC Europe, event 1227032).
const phase = (round_type: string, rondes: [number, number, string][]) => ({
  round_type,
  rounds: rondes.map(([id, round_number, status]) => ({ id, round_number, status })),
});
const evenement = (rondes3: string) => ({
  id: 1227032,
  top_cut_size: 8,
  tournament_phases: [
    phase("SWISS", [[101, 1, "COMPLETE"], [102, 2, "COMPLETE"]]),
    phase("SWISS", [[103, 3, rondes3]]),
    phase("RANKED_SINGLE_ELIMINATION", [[104, 4, "COMPLETE"], [105, 5, "COMPLETE"]]),
  ],
});
const joueur = (id: number, legende: string | null) => ({ user_event_status: { id, deck_defining_card: legende ? { name: legende } : null } });

describe("idTournoiUvs", () => {
  it("lit l'identifiant d'un lien du locator", () => {
    expect(idTournoiUvs("https://locator.riftbound.uvsgames.com/events/1227032")).toBe(1227032);
    expect(idTournoiUvs("https://locator.riftbound.uvsgames.com/events/1227032/standings?x=1")).toBe(1227032);
    expect(idTournoiUvs(" 1227032 ")).toBe(1227032);
  });

  it("refuse tout le reste", () => {
    expect(idTournoiUvs("https://exemple.fr/events/12")).toBeNull();
    expect(idTournoiUvs("")).toBeNull();
    expect(idTournoiUvs("abc")).toBeNull();
  });
});

describe("lireTournoiUvs", () => {
  it("prend la première ronde suisse pour le champ, la dernière terminée pour le classement", () => {
    expect(lireTournoiUvs(evenement("COMPLETE"))).toEqual({ rondeChamp: 101, rondeClassement: 103, coupe: 8 });
  });

  it("lit la coupe sur la phase d'élimination quand le tournoi ne la donne pas ailleurs", () => {
    const e = { ...evenement("COMPLETE"), top_cut_size: null };
    e.tournament_phases[2] = { ...e.tournament_phases[2], rank_required_to_enter_phase: 8 } as never;
    expect(lireTournoiUvs(e).coupe).toBe(8);
    expect(lireTournoiUvs({ ...e, tournament_phases: e.tournament_phases.slice(0, 2) }).coupe).toBe(0);
  });

  it("ne lit pas le classement entre deux rondes, quand les suivantes ne sont pas encore créées", () => {
    // UVS ne crée peut-être une ronde qu'en l'appariant : la dernière ronde listée peut être
    // finie alors que la phase en prévoit d'autres. Une conversion lue là serait fausse.
    const e = evenement("COMPLETE");
    e.tournament_phases[1] = { ...e.tournament_phases[1], number_of_rounds: 6 } as never;
    expect(lireTournoiUvs(e).rondeClassement).toBeNull();
    e.tournament_phases[1] = { ...e.tournament_phases[1], number_of_rounds: 1 } as never;
    expect(lireTournoiUvs(e).rondeClassement).toBe(103);
  });

  it("ne lit pas le classement tant que les rondes suisses ne sont pas finies", () => {
    expect(lireTournoiUvs(evenement("IN_PROGRESS")).rondeClassement).toBeNull();
  });

  it("dit qu'un tournoi n'a pas encore commencé quand ses rondes suisses n'existent pas encore", () => {
    expect(() => lireTournoiUvs({ tournament_phases: [{ round_type: "SWISS", rounds: [] }] })).toThrow("Le tournoi n’a pas encore commencé");
  });

  it("refuse une réponse sans phase", () => {
    expect(() => lireTournoiUvs({ id: 1 })).toThrow("Réponse du tournoi inattendue");
    expect(() => lireTournoiUvs({ tournament_phases: [phase("RANKED_SINGLE_ELIMINATION", [[1, 1, "COMPLETE"]])] })).toThrow("Réponse du tournoi inattendue");
  });
});

describe("lireJoueursRonde", () => {
  it("compte un bye une seule fois, et un joueur sur deux pages une seule fois", () => {
    const pages = [
      { results: [{ player_match_relationships: [joueur(1, "Riven, The Exile"), joueur(2, null)] }] },
      { results: [{ player_match_relationships: [joueur(3, "Kennen, Heart of the Tempest")] }, { player_match_relationships: [joueur(1, "Riven, The Exile")] }] },
    ];
    expect(lireJoueursRonde(pages)).toEqual([
      { id: 1, legende: "Riven, The Exile" },
      { id: 2, legende: null },
      { id: 3, legende: "Kennen, Heart of the Tempest" },
    ]);
  });

  it("refuse une page sans résultats", () => {
    expect(() => lireJoueursRonde([{ detail: "Not found." }])).toThrow("Réponse du tournoi inattendue");
  });
});

describe("lireClassement", () => {
  it("rend le rang de chaque joueur", () => {
    expect(lireClassement([{ results: [{ rank: 1, user_event_status: { id: 7 } }, { rank: 2, user_event_status: { id: 9 } }] }])).toEqual([
      { id: 7, rang: 1 },
      { id: 9, rang: 2 },
    ]);
  });
});

describe("compterMetagame", () => {
  it("ne rend jamais NaN quand aucune Légende n'est connue", () => {
    expect(compterMetagame([{ id: 1, legende: null }, { id: 2, legende: null }], null, 8)).toEqual({ lignes: [], total: 2, inconnues: 2 });
  });

  it("calcule la part sur les connus et la conversion sur la coupe", () => {
    const champ = [
      { id: 1, legende: "Riven, The Exile" },
      { id: 2, legende: "Riven, The Exile" },
      { id: 3, legende: "Kennen, Heart of the Tempest" },
      { id: 4, legende: null },
    ];
    const m = compterMetagame(champ, [{ id: 1, rang: 1 }, { id: 3, rang: 2 }, { id: 2, rang: 3 }], 2);
    expect(m.lignes[0]).toEqual({ legende: "Riven, The Exile", joueurs: 2, part: 2 / 3, conversion: 0.5 });
    expect(m.lignes[1]).toEqual({ legende: "Kennen, Heart of the Tempest", joueurs: 1, part: 1 / 3, conversion: 1 });
    expect(m).toMatchObject({ total: 4, inconnues: 1 });
  });

  it("ne donne aucune conversion sans classement ou sans coupe", () => {
    const champ = [{ id: 1, legende: "Riven, The Exile" }];
    expect(compterMetagame(champ, null, 8).lignes[0].conversion).toBeNull();
    expect(compterMetagame(champ, [{ id: 1, rang: 1 }], 0).lignes[0].conversion).toBeNull();
  });

  it("départage deux Légendes à égalité par leur nom", () => {
    const m = compterMetagame([{ id: 1, legende: "Viktor, Herald of the Arcane" }, { id: 2, legende: "Ahri, Alluring" }], null, 0);
    expect(m.lignes.map((l) => l.legende)).toEqual(["Ahri, Alluring", "Viktor, Herald of the Arcane"]);
  });
});

describe("metagameManuel", () => {
  it("compte la saisie à la main comme un tournoi sans inconnue ni conversion", () => {
    const m = metagameManuel([{ legende: "Riven, The Exile", joueurs: 3 }, { legende: "Ahri, Alluring", joueurs: 1 }]);
    expect(m).toEqual({
      lignes: [
        { legende: "Riven, The Exile", joueurs: 3, part: 0.75, conversion: null },
        { legende: "Ahri, Alluring", joueurs: 1, part: 0.25, conversion: null },
      ],
      total: 4,
      inconnues: 0,
    });
  });
});

describe("memoireReleves", () => {
  it("partage une relève en cours et ne relance pas un échec avant son délai", async () => {
    let appels = 0;
    let t = 0;
    const lire = memoireReleves(async () => { appels++; throw new Error("Le site du tournoi répond 403"); }, { fraicheur: 60_000, attenteEchec: 30_000, maintenant: () => t });
    const [a, b] = await Promise.all([lire(1), lire(1)]);
    expect(appels).toBe(1);
    expect([a.erreur, b.erreur]).toEqual(["Le site du tournoi répond 403", "Le site du tournoi répond 403"]);
    t = 29_000;
    await lire(1);
    expect(appels).toBe(1);
    t = 31_000;
    await lire(1);
    expect(appels).toBe(2);
  });

  it("garde le dernier relevé réussi pendant une panne, et le relit une fois frais", async () => {
    let t = 0;
    let panne = false;
    const lire = memoireReleves(async (id: number) => { if (panne) throw new Error("panne"); return `relevé ${id} à ${t}`; }, { fraicheur: 60_000, attenteEchec: 30_000, maintenant: () => t });
    expect(await lire(7)).toEqual({ releve: "relevé 7 à 0", le: 0, erreur: null });
    t = 10_000;
    expect((await lire(7)).releve).toBe("relevé 7 à 0");
    t = 70_000;
    panne = true;
    expect(await lire(7)).toEqual({ releve: "relevé 7 à 0", le: 0, erreur: "panne" });
  });
});

describe("libellesLegendes", () => {
  it("donne le nom court, et le titre quand deux Légendes ont le même champion", () => {
    expect(libellesLegendes(["Riven, The Exile", "Master Yi, Wuju Bladesman", "Master Yi, Wuju Master"])).toEqual(["Riven", "Master Yi, Wuju Bladesman", "Master Yi, Wuju Master"]);
  });
});

describe("memoireReleves, relève forcée", () => {
  it("relit un relevé encore frais quand on le force, mais pas plus d'une fois par délai", async () => {
    let appels = 0;
    let t = 0;
    const lire = memoireReleves(async () => ++appels, { fraicheur: 60_000, attenteEchec: 30_000, relanceMin: 15_000, maintenant: () => t });
    await lire(1);
    t = 5_000;
    await lire(1, { forcer: true });
    expect(appels).toBe(1);
    t = 16_000;
    expect((await lire(1, { forcer: true })).releve).toBe(2);
  });
});
