import { afterEach, describe, expect, it, vi } from "vitest";
import { avecEffet, convertir, domainesSuspects, estJeton, idMaison, lireGalerie, marquesNeuves, typeDeCarte, type CarteRiot } from "./galerie-riot";

const v = (id: string | number) => ({ value: { id, label: String(id) } });
// Cartes montrées par Riot le 13 décembre 2026. La forme est celle de la galerie, qui
// ne les a pas encore : seuls le nom, le numéro et les chiffres sont lus sur l'image.
const carte = (c: Partial<CarteRiot> & Pick<CarteRiot, "id" | "name" | "collectorNumber">): CarteRiot => ({
  set: { value: { id: "LGC", label: "Legacy" } },
  cardType: { type: [{ id: "unit", label: "Unit" }] },
  rarity: v("Rare"),
  ...c,
});
const singed = { name: "Mad Chemist", tags: { tags: ["Singed"] }, cardType: { type: [{ id: "legend", label: "Legend" }] } };

afterEach(() => vi.unstubAllGlobals());

describe("convertir", () => {
  it("nomme une Légende par son champion, et distingue ses trois impressions", () => {
    const nom = (id: string, collectorNumber: number) => {
      const l = convertir(carte({ ...singed, id, collectorNumber }), "Legend", undefined);
      return [l.name, l.rarity, l.overnumbered, l.signature];
    };
    expect(nom("lgc-205-239", 205)).toEqual(["Singed, Mad Chemist", "Rare", false, false]);
    expect(nom("lgc-252-239", 252)).toEqual(["Singed, Mad Chemist (Overnumbered)", "Showcase", true, false]);
    expect(nom("lgc-252-star-239", 252)).toEqual(["Singed, Mad Chemist (Signature)", "Showcase", false, true]);
  });

  it("garde la puissance d'une carte à la fois équipement et unité", () => {
    const demolisher = carte({
      id: "lgc-095-239", name: "Piltovan Demolisher", collectorNumber: 95, energy: v(13), might: v(13),
      cardType: { type: [{ id: "gear", label: "Gear" }, { id: "unit", label: "Unit" }] },
    });
    const type = typeDeCarte(demolisher)!;
    expect(type).toBe("Unit");
    expect(convertir(demolisher, type, undefined).might).toBe(13);
  });

  it("ajoute l'effet d'un équipement à son texte", () => {
    const l = convertir(carte({
      id: "sfd-118-221", name: "Boneshiver", collectorNumber: 118,
      text: { richText: { body: "<p>[Equip]</p>" } }, effect: { richText: { body: "<p>When I conquer, channel 1 rune exhausted.</p>" } },
    }), "Gear", undefined);
    expect(l.textPlain).toBe("[Equip] When I conquer, channel 1 rune exhausted.");
  });
});

it("n'ajoute l'effet qu'une fois, et jamais un reste de saisie", () => {
  const cull = { textRich: "<p>[Equip] :rb_rune_chaos:</p>", textPlain: "[Equip] :rb_rune_chaos:" };
  const complet = avecEffet(cull, "<p>When I conquer, play a Gold gear token exhausted.</p>");
  expect(complet).toEqual({
    textRich: "<p>[Equip] :rb_rune_chaos:<br />When I conquer, play a Gold gear token exhausted.</p>",
    textPlain: "[Equip] :rb_rune_chaos: When I conquer, play a Gold gear token exhausted.",
  });
  expect(avecEffet(complet, "<p>When I conquer, play a Gold gear token exhausted.</p>")).toEqual(complet);
  // Shadows of the Past, un sort : Riot y laisse « 1 ».
  expect(avecEffet(cull, "<p>1</p>")).toEqual(cull);
  expect(avecEffet(cull, undefined)).toEqual(cull);
});

it("reconnaît un jeton et écrit une signée comme la base", () => {
  expect(estJeton("unl-t05")).toBe(true);
  expect(estJeton("lgc-020a-239")).toBe(false);
  expect(idMaison("ven-189-star-166")).toBe("ven-189*-166");
});

it("signale un mot-clé neuf, pas un nombre différent ni une balise connue", () => {
  const texte = (body: string) => carte({ id: "x-001-239", name: "Essai", collectorNumber: 1, text: { richText: { body } } });
  expect(marquesNeuves([texte("<p>[United] [Assault 4] :rb_might:</p>")], [texte("<p>[Assault 2] :rb_might:</p>")])).toEqual(["[United] (Essai)"]);
});

it("signale le domaine qui jure avec ses voisines", () => {
  const l = (collectorNumber: number, domaine: string) => ({ name: `n${collectorNumber}`, collectorNumber, type: "Unit", domains: [domaine] });
  expect(domainesSuspects([l(1, "Fury"), l(2, "Fury"), l(3, "Body"), l(4, "Fury"), l(5, "Fury")])).toEqual(["3 n3 : Body, ses voisines Fury"]);
  expect(domainesSuspects([l(1, "Fury"), l(2, "Fury"), l(3, "Calm"), l(4, "Calm")])).toEqual([]);
});

it("rattrape la carte que la pagination de Riot saute", async () => {
  // 201 cartes ; la page de 200 sert deux fois la même à sa coupure et oublie la dernière.
  const toutes = Array.from({ length: 201 }, (_, i) => carte({ id: `lgc-${i}-239`, name: `c${i}`, collectorNumber: i }));
  vi.stubGlobal("fetch", async (url: string) => {
    const p = new URL(url).searchParams;
    const [from, limit] = [Number(p.get("from")), Number(p.get("limit"))];
    const data = limit === 200 && from === 200 ? [toutes[199]] : toutes.slice(from, from + limit);
    return new Response(JSON.stringify({ data, metadata: { totalItems: 201 } }));
  });
  const { cartes, rattrapees } = await lireGalerie();
  expect(cartes).toHaveLength(201);
  expect(rattrapees).toEqual(["lgc-200-239 c200"]);
});
