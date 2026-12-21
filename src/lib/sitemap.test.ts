import { describe, expect, it } from "vitest";
import { avecAnglais, sansVersionAnglaise } from "./sitemap";

describe("avecAnglais", () => {
  it("ajoute la racine et les pages anglaises avec leurs alternates", () => {
    const pages = avecAnglais(
      [{ url: "https://riftboundfrance.fr" }, { url: "https://riftboundfrance.fr/decks/un-deck" }],
      "https://riftboundfrance.fr",
    );

    expect(pages.map((page) => page.url)).toEqual([
      "https://riftboundfrance.fr",
      "https://riftboundfrance.fr/en",
      "https://riftboundfrance.fr/decks/un-deck",
      "https://riftboundfrance.fr/en/decks/un-deck",
    ]);
    expect(pages[2].alternates?.languages).toEqual({
      fr: "https://riftboundfrance.fr/decks/un-deck",
      en: "https://riftboundfrance.fr/en/decks/un-deck",
    });
  });

  it("laisse la boutique et ses pages légales sans version anglaise", () => {
    const pages = avecAnglais(
      [{ url: "https://riftboundfrance.fr/boutique/jinx-c1" }, { url: "https://riftboundfrance.fr/cgv" }],
      "https://riftboundfrance.fr",
    );
    expect(pages.map((page) => page.url)).toEqual(["https://riftboundfrance.fr/boutique/jinx-c1", "https://riftboundfrance.fr/cgv"]);
    expect(pages[0].alternates).toBeUndefined();
    expect(sansVersionAnglaise("/boutiques")).toBe(false);
    expect(sansVersionAnglaise("/boutique")).toBe(true);
  });
});
