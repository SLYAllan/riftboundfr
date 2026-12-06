export interface CarteDeDeck {
  section: string;
  quantity: number;
  card: { name: string; imageUrl: string | null; energy: number | null; type?: string | null };
}

/**
 * Les cartes montrées à côté de la liste à la une : le champion d'abord, puis les
 * cartes du deck principal les plus jouées (trois exemplaires en tête), les plus
 * chères avant les autres à quantité égale. Une carte sans image est sautée : la
 * vignette resterait vide. Le champion figure souvent aussi dans le deck principal,
 * d'où le dédoublonnage par nom. Les listes importées rangent souvent le champion
 * avec la Légende, dans la section « legend », ou dans le deck principal : on le
 * reconnaît alors à son nom, qui commence par celui de la Légende (« Lillia, Fae
 * Fawn » pour Lillia), la carte Légende elle-même mise à part.
 */
export function cartesALaUne<T extends CarteDeDeck>(cartes: T[], max = 6, nomLegende?: string): T[] {
  const estChampion = (c: T) =>
    c.section === "champion" ||
    (!!nomLegende &&
      (c.section === "main" || c.section === "legend") &&
      c.card.type !== "Legend" &&
      c.card.name.startsWith(`${nomLegende},`));
  const champions = cartes.filter(estChampion);
  const principal = cartes
    .filter((c) => c.section === "main")
    .sort(
      (a, b) =>
        b.quantity - a.quantity ||
        (b.card.energy ?? 0) - (a.card.energy ?? 0) ||
        a.card.name.localeCompare(b.card.name),
    );
  const vus = new Set<string>();
  const choisies: T[] = [];
  for (const c of [...champions, ...principal]) {
    if (!c.card.imageUrl || vus.has(c.card.name)) continue;
    vus.add(c.card.name);
    choisies.push(c);
    if (choisies.length === max) break;
  }
  return choisies;
}
