import { describe, expect, it } from "vitest";
import { loadCoreRules } from "./core-rules";

// 56 sous-règles du dernier niveau (« 135.2.b.5.a ») étaient collées dans le texte de
// leur parente : la page les affichait dans un seul paragraphe, sans leur numéro.
describe("règles de base", () => {
  it.each(["fr", "en"] as const)("ne colle aucune sous-règle dans sa parente (%s)", async (langue) => {
    const regles = await loadCoreRules(langue);
    expect(regles.length).toBeGreaterThan(2000);
    const collees = regles.filter((r) => {
      const suite = r.text.split(`${r.id}.`).slice(1);
      return suite.some((s) => /^(?:\d+|[a-z])\.\s/.test(s));
    });
    expect(collees.map((r) => r.id)).toEqual([]);
  });

  it("numérote pareil en français et en anglais", async () => {
    const [fr, en] = await Promise.all([loadCoreRules("fr"), loadCoreRules("en")]);
    expect(fr.map((r) => r.id)).toEqual(en.map((r) => r.id));
  });
});
