/**
 * Lecture de la galerie officielle de Riot et conversion vers nos lignes `Card`.
 * Séparé de `sync-set-riot.mts` pour être testé : un script qui se lance à
 * l'import ne se teste pas.
 */

// L'API que la page playriftbound.com/en-us/card-gallery interroge elle-même. Elle
// n'est documentée nulle part ; l'adresse vient du bloc `async` de la page.
const API = "https://content.publishing.riotgames.com/publishing-content/v2.0/public/channel/riftbound_website/list/riftbound_gallery_cards";

type Valeur = { value?: { id: string | number; label: string } };
export type CarteRiot = {
  id: string;
  collectorNumber: number;
  name: string;
  subtitle?: string;
  set: { value: { id: string; label: string } };
  cardType: { type?: { id: string; label: string }[]; superType?: { label: string }[] };
  rarity: Valeur;
  domain?: { values: { label: string }[] };
  cardImage?: { url: string };
  illustrator?: { values: { label: string }[] };
  text?: { richText?: { body: string } };
  effect?: { richText?: { body: string } };
  energy?: Valeur;
  might?: Valeur;
  power?: Valeur;
  tags?: { tags: string[] };
};

async function pageGalerie(from: number, limit: number): Promise<{ data: CarteRiot[]; total: number }> {
  const r = await fetch(`${API}?locale=en_US&from=${from}&limit=${limit}`, {
    headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130" },
  });
  if (!r.ok) throw new Error(`Galerie Riot : ${r.status}`);
  const recu = (await r.json()) as { data?: CarteRiot[]; metadata?: { totalItems?: number } };
  if (!Array.isArray(recu.data) || !recu.metadata?.totalItems) throw new Error("Galerie Riot : la réponse a changé de forme");
  return { data: recu.data, total: recu.metadata.totalItems };
}

/**
 * Toutes les cartes, lues deux fois avec des pages de tailles différentes.
 *
 * Riot trie par nom sans départager les homonymes : quand deux « Jax » tombent à
 * cheval sur deux pages, l'une sort deux fois et l'autre jamais. Le 21 décembre 2026,
 * `sfd-054` manquait ainsi à la galerie, sans erreur. Un second découpage place les
 * coupures ailleurs et rattrape la perdue.
 */
export async function lireGalerie(): Promise<{ cartes: CarteRiot[]; annoncees: number; rattrapees: string[] }> {
  const parId = new Map<string, CarteRiot>();
  const rattrapees: string[] = [];
  let annoncees = 0;
  for (const [passage, limite] of [200, 150].entries()) {
    const premiere = await pageGalerie(0, limite);
    annoncees = premiere.total;
    const debuts = Array.from({ length: Math.ceil(premiere.total / limite) - 1 }, (_, i) => (i + 1) * limite);
    const suite = await Promise.all(debuts.map((d) => pageGalerie(d, limite)));
    for (const c of [premiere, ...suite].flatMap((p) => p.data)) {
      if (passage > 0 && !parId.has(c.id)) rattrapees.push(`${c.id} ${c.name}`);
      parId.set(c.id, c);
    }
  }
  return { cartes: [...parId.values()], annoncees, rattrapees };
}

/** Riot écrit une carte signée `ven-189-star-166`, Riftcodex et notre base `ven-189*-166`. */
export const idMaison = (idRiot: string) => idRiot.replace("-star-", "*-");

/** Un jeton (`lgc-t03`) n'entre pas en base : le deckbuilder le proposerait comme une carte à jouer. */
export const estJeton = (idRiot: string) => /^[a-z0-9]+-t\d+/.test(idRiot);

/**
 * Le type de la carte. Héritage a des cartes à deux types (Piltovan Demolisher,
 * équipement ET unité) quand la base n'en garde qu'un : l'unité l'emporte, sinon la
 * carte perdrait sa puissance.
 */
export function typeDeCarte(c: CarteRiot): string | undefined {
  const types = (c.cardType.type ?? []).map((t) => t.label);
  return types.includes("Unit") ? "Unit" : types[0];
}

// Le numéro tel que les deux figuriers l'impriment : « rad-020a-167 » → « 020A ».
export const numero = (riftboundId: string) => riftboundId.split("-")[1]?.toUpperCase() ?? "";
const nombre = (v?: Valeur) => (typeof v?.value?.id === "number" ? v.value.id : null);
// Même règle que les cleanName de Riftcodex : tiret → espace, ponctuation retirée.
const nomPropre = (nom: string) => nom.replace(/-/g, " ").replace(/[^\p{L}\p{N}\s]/gu, "").replace(/\s+/g, " ").trim();

const sansBalises = (texte: string) => texte.replace(/<[^>]+>/g, "");

/**
 * Le texte d'une carte, suivi de ce que fait l'équipement une fois attaché. Riot range
 * cette partie dans `effect` et Riftcodex ne la recopie pas : 34 équipements
 * n'affichaient que leur coût. Un effet sans une seule lettre est un reste de saisie
 * (« 1 » sur Shadows of the Past, un sort). Rejouable : un effet déjà là n'est pas répété.
 */
export function avecEffet(carte: { textRich: string; textPlain: string }, effet: string | undefined) {
  const plat = sansBalises(effet ?? "").trim();
  if (!/\p{L}/u.test(plat) || carte.textPlain.includes(plat)) return { textRich: carte.textRich, textPlain: carte.textPlain };
  if (!carte.textPlain) return { textRich: effet!, textPlain: plat };
  return {
    // Un seul paragraphe et des retours à la ligne, comme tous les textes de la base.
    textRich: `${carte.textRich.replace(/<\/p>$/, "")}<br />${effet!.replace(/^<p>/, "")}`,
    textPlain: `${carte.textPlain} ${plat}`,
  };
}

export function convertir(c: CarteRiot, type: string, rareteDeBase: string | undefined) {
  const tags = c.tags?.tags ?? [];
  const id = idMaison(c.id);
  const signee = id.includes("*");
  const total = Number(/-(\d+)$/.exec(id)?.[1]);
  // Les cartes des decks de départ (`rad-sp1-005`) ont leur propre total : jamais surnumérotées.
  const surnumerote = !signee && !id.includes("-sp") && c.collectorNumber > total;
  const artAlternatif = /^[a-z]+-r?\d+a(-|$)/.test(id);
  // Riot met aussi le champion en sous-titre d'une carte Signature (« Bullet Time, Miss
  // Fortune », « Tibbers, Annie ») : la base ne l'écrit que pour une unité champion.
  const champion = c.cardType.superType?.[0]?.label === "Champion";
  let nom = type === "Legend" ? `${tags.at(-1)}, ${c.name}` : champion && c.subtitle ? `${c.name}, ${c.subtitle}` : c.name;
  if (signee) nom += " (Signature)";
  if (surnumerote) nom += " (Overnumbered)";
  if (artAlternatif) nom += " (Alternate Art)";
  const texte = c.text?.richText?.body ?? "";
  return {
    name: nom,
    cleanName: nomPropre(nom),
    collectorNumber: c.collectorNumber,
    set: c.set.value.id,
    setName: c.set.value.label,
    type,
    supertype: c.cardType.superType?.[0]?.label ?? null,
    rarity: surnumerote || signee ? "Showcase" : artAlternatif && rareteDeBase ? rareteDeBase : (c.rarity.value?.label ?? ""),
    domains: (c.domain?.values ?? []).map((d) => d.label),
    energy: nombre(c.energy),
    might: type === "Gear" ? null : nombre(c.might),
    power: nombre(c.power),
    ...avecEffet({ textRich: texte, textPlain: sansBalises(texte) }, c.effect?.richText?.body),
    imageUrl: c.cardImage?.url ?? null,
    artist: (c.illustrator?.values ?? []).map((a) => a.label).join(" & ") || null,
    tags,
    alternateArt: artAlternatif,
    overnumbered: surnumerote,
    signature: signee,
  };
}

/** Symboles `:rb_…:`, mots entre crochets (sans leur nombre) et balises d'un texte. */
function marques(texte: string): string[] {
  return [...texte.matchAll(/:rb_\w+:|\[[^\]]+\]|<\/?[a-z]+/gi)].map((m) => m[0].replace(/\s*\d+\]$/, "]"));
}

/**
 * Ce que les textes du set emploient et qu'aucun autre set n'a : un mot-clé neuf, ou
 * un symbole que `CardTextRenderer` ne sait pas dessiner. Héritage change la mise en
 * forme des cartes (cibles sur fond gris, flèche des capacités déclenchées).
 */
export function marquesNeuves(duSet: CarteRiot[], autres: CarteRiot[]): string[] {
  const texte = (c: CarteRiot) => `${c.text?.richText?.body ?? ""} ${c.effect?.richText?.body ?? ""}`;
  const connues = new Set(autres.flatMap((c) => marques(texte(c))));
  const neuves = new Map<string, string>();
  for (const c of duSet) for (const m of marques(texte(c))) if (!connues.has(m) && !neuves.has(m)) neuves.set(m, c.name);
  return [...neuves].map(([m, carte]) => `${m} (${carte})`);
}

/**
 * Les cartes dont le domaine jure avec leurs voisines de numéro : un set se numérote
 * domaine par domaine. À lire quand le figurier chinois ne connaît pas encore le set.
 * Sur Radiance, ce contrôle retrouve 14 des 16 domaines que Riot a faux ; sur
 * Vendetta il en signale 6 à tort. Il signale, il ne corrige pas.
 */
export function domainesSuspects(lignes: { name: string; collectorNumber: number; type: string; domains: string[] }[]): string[] {
  const tri = lignes.filter((l) => l.type !== "Legend").sort((a, b) => a.collectorNumber - b.collectorNumber);
  const domaine = (l: (typeof tri)[number]) => l.domains.join("+") || "aucun";
  return tri.flatMap((l, i) => {
    const voisines = [tri[i - 2], tri[i - 1], tri[i + 1], tri[i + 2]].filter(Boolean).map(domaine);
    const majorite = voisines.find((d) => voisines.filter((v) => v === d).length >= 3);
    return majorite && majorite !== domaine(l) ? [`${l.collectorNumber} ${l.name} : ${domaine(l)}, ses voisines ${majorite}`] : [];
  });
}
