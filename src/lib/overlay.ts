export type OverlayFormat = "BO1" | "BO3" | "BO5";

/** Décor : avec cadres webcam, ou sans. */
export type OverlayLayout = "cams" | "nocam";

/**
 * Formats acceptés pour une image envoyée depuis un fichier. Lus des deux côtés : le
 * champ de fichier du tableau de bord et la route qui reçoit. Pas de SVG — servi sur
 * notre domaine, il peut porter du script.
 */
export const TYPES_IMAGE = ["image/png", "image/jpeg", "image/webp", "image/gif"];

/** Les images qu'un streamer peut fournir. Un décor par mode : le compact n'a pas les
 * découpes des deux autres, et avec ou sans caméra on ne veut pas forcément le même.
 * Les genres en `2` sont les décors de la nouvelle version (`overlay-version.ts`) : avec
 * une seule case par mode, envoyer le sien avant la bascule l'aurait posé aussi sur
 * l'ancienne version, celle du direct. */
export type GenreMedia = "logo" | "background" | "backgroundNocam" | "backgroundCompact" | "background2" | "backgroundNocam2" | "backgroundCompact2" | "fondDecklist" | "fondMetagame" | "plaqueCaster";

/** Où vit l'adresse d'une image envoyée, dans `event`. Partagée par le tableau de
 * bord et par la route qui supprime : les deux doivent viser le même champ. */
export const CLE_URL_MEDIA = {
  logo: "logoUrl",
  background: "backgroundUrl",
  backgroundNocam: "backgroundNocamUrl",
  backgroundCompact: "backgroundCompactUrl",
  background2: "background2Url",
  backgroundNocam2: "backgroundNocam2Url",
  backgroundCompact2: "backgroundCompact2Url",
  fondDecklist: "fondDecklistUrl",
  fondMetagame: "fondMetagameUrl",
  plaqueCaster: "plaqueCasterUrl",
} as const satisfies Record<GenreMedia, string>;

export function estGenreMedia(v: string): v is GenreMedia {
  return Object.hasOwn(CLE_URL_MEDIA, v);
}

/**
 * Côté le plus long après réduction dans le navigateur, et poids maximum accepté.
 * Le décor doit rester en 1920x1080 : il se pose au pixel près sur les découpes du
 * gabarit. Le logo, lui, s'affiche dans une case de 275x184.
 */
export const COTE_MAX_MEDIA: Record<GenreMedia, number> = { logo: 512, background: 1920, backgroundNocam: 1920, backgroundCompact: 1920, background2: 1920, backgroundNocam2: 1920, backgroundCompact2: 1920, fondDecklist: 1920, fondMetagame: 1920, plaqueCaster: 1024 };

/**
 * Le vrai format d'une image, lu dans ses premiers octets.
 *
 * L'en-tête `Content-Type` d'un envoi est déclaré par celui qui envoie : il suffit
 * d'écrire `image/png` au-dessus de n'importe quoi. On ne garde donc en base que ce
 * qu'on a reconnu, et on le sert sous CE type-là, jamais sous le type annoncé.
 * Rend `null` si la signature n'est pas reconnue.
 */
export function typeReel(octets: Uint8Array): string | null {
  const a = (i: number) => octets[i];
  if (octets.length >= 8 && a(0) === 0x89 && a(1) === 0x50 && a(2) === 0x4e && a(3) === 0x47) return "image/png";
  if (octets.length >= 3 && a(0) === 0xff && a(1) === 0xd8 && a(2) === 0xff) return "image/jpeg";
  if (octets.length >= 4 && a(0) === 0x47 && a(1) === 0x49 && a(2) === 0x46 && a(3) === 0x38) return "image/gif";
  if (
    octets.length >= 12 &&
    a(0) === 0x52 && a(1) === 0x49 && a(2) === 0x46 && a(3) === 0x46 &&
    a(8) === 0x57 && a(9) === 0x45 && a(10) === 0x42 && a(11) === 0x50
  ) return "image/webp";
  return null;
}
const DECOR_MAX = 3 * 1024 * 1024;
export const TAILLE_MAX_MEDIA: Record<GenreMedia, number> = { logo: 512 * 1024, background: DECOR_MAX, backgroundNocam: DECOR_MAX, backgroundCompact: DECOR_MAX, background2: DECOR_MAX, backgroundNocam2: DECOR_MAX, backgroundCompact2: DECOR_MAX, fondDecklist: DECOR_MAX, fondMetagame: DECOR_MAX, plaqueCaster: DECOR_MAX };

export interface OverlayPlayer {
  name: string;
  legendId: string | null;
  legendName: string;
  championName: string;
  battlefields: string[];
  gamesWon: number;
  // Texte libre (« 2nd », « Top 8 », « 13-0-3 ») : aucun site ne le fournit pour une
  // locale. Vide, la pastille dorée disparaît.
  classement?: string;
  // Lien « view » VDO.Ninja : chacun colle le sien, la camera arrive dans le cadre
  // sans passer par OBS. Vide = cadre laisse transparent (une source OBS peut se
  // poser dessous).
  camUrl?: string;
  // Fond de webcam optionnel (image fournie) : à cocher pour ne pas laisser le cadre
  // vide quand on n'a pas de caméra. Le flux, s'il arrive, se pose par-dessus.
  camBackground?: boolean;
  // Change à chaque « Relancer » : l'overlay s'en sert comme clé d'iframe, ce qui
  // recharge le flux. Un VDO.Ninja figé ne repart pas tout seul, et la seule
  // parade était de retirer le lien puis de le recoller.
  camNonce?: number;
  // La decklist collée dans le tableau de bord, en texte brut (`parseDeckCode`). Elle
  // nourrit l'écran decklist ; le compagnon n'y touche pas.
  deck?: string;
}

/** Une plaque de caster : le nom, et une seconde ligne facultative (pseudo, rôle). */
export interface Caster {
  nom: string;
  detail: string;
}

/** Une ligne du metagame saisie à la main, quand aucun tournoi ne donne les Légendes. */
export interface LigneManuelle {
  legende: string;
  joueurs: number;
}

export const CASTERS_MAX = 4;
export const CASTER_TEXTE_MAX = 60;
export const DECK_MAX = 4_000;
export const MANUEL_MAX = 64;
export const COUPE_MAX = 512;
export const JOUEURS_MAX = 10_000;

export interface OverlayStateData {
  // `logoUrl` : logo de la compétition, vide par défaut (emplacement réservé).
  // `endsAt` : instant de fin du chrono, en ISO. Le décompte se calcule à l'affichage,
  // sinon il faudrait pousser une mise à jour chaque seconde.
  // `timerVisible` : le chrono n'a pas sa place partout, on doit pouvoir l'éteindre
  // sans perdre l'heure de fin qui tourne.
  // `pointsVisible` : même chose pour la rangée de points. Une partie hors match
  // (démo, deck tech, pause) n'a pas de score à montrer, et on ne veut pas perdre
  // les points en cours pour autant.
  // `paused` : secondes restantes figées quand le chrono est en pause (null = il
  // tourne). En pause on gèle l'affichage ; reprendre repose un `endsAt`. Peut être
  // NÉGATIF quand le chrono a dépassé zéro : sinon mettre en pause une prolongation
  // la ramenait à 00:00.
  // `timerDepassement` : le chrono continue après zéro au lieu de s'y arrêter, et
  // compte le temps de dépassement, affiché en rouge avec un plus devant.
  // `timerMonte` : chrono qui monte. Il part de zéro, ne s'arrête jamais, et
  // s'affiche comme un temps écoulé ordinaire — ni plus, ni rouge : rien n'est
  // dépassé, on mesure. Sert aux rondes libres et aux pauses annoncées.
  // `layout` : "cams" = une caméra par joueur. "nocam" = pour les locales qui n'ont
  // qu'une caméra plateau : la Légende occupe alors la case de la caméra.
  // `backgroundUrl` / `backgroundNocamUrl` : décor fourni par le streamer, envoyé
  // depuis un fichier à partir du gabarit Photoshop. Un par mode. Vide = le décor du
  // site. Les mêmes en `2` (`background2Url`…) servent la nouvelle version seule.
  // `couleurPoint` / `couleurChiffres` : fond du point marqué et couleur des chiffres,
  // en `#rrggbb`. Vide = les couleurs de `COULEURS_POINTS`.
  event: { title: string; round: string; logoUrl?: string; endsAt?: string | null; timerVisible?: boolean; pointsVisible?: boolean; paused?: number | null; timerDepassement?: boolean; timerMonte?: boolean; layout?: OverlayLayout; backgroundUrl?: string; backgroundNocamUrl?: string; backgroundCompactUrl?: string; background2Url?: string; backgroundNocam2Url?: string; backgroundCompact2Url?: string; fondDecklistUrl?: string; fondMetagameUrl?: string; plaqueCasterUrl?: string; couleurPoint?: string; couleurChiffres?: string };
  format: OverlayFormat;
  maxPoints: number;
  points: { a: number; b: number };
  players: [OverlayPlayer, OverlayPlayer];
  // Cartes à l'écran. `lists` porte une decklist par JOUEUR (0 = joueur 1, 1 = joueur
  // 2), pas par cadre. `mode` décide de l'affichage :
  //   - "none"  : rien ;
  //   - "mixed" : UN cadre, à droite, où défilent les cartes des deux decks mêlées
  //     (la gauche garde le chrono et le logo, elle a déjà les infos) ;
  //   - "split" : DEUX cadres, un par joueur (gauche = joueur 1, droite = joueur 2).
  // `auto` = diapo automatique ; en auto seulement, `ignored` retire des cartes du
  // défilé. En manuel on choisit la carte d'un clic (`index`, par cadre : gauche,
  // droite). `seconds` = durée d'une carte en diapo. Le chrono et le logo se cachent
  // seulement quand le cadre GAUCHE montre des cartes (mode "split").
  cards: {
    lists: [string[], string[]];
    ignored: [string[], string[]];
    mode: "none" | "mixed" | "split";
    auto: boolean;
    index: [number, number];
    seconds: number;
  };
  // Les écrans du stream, une source OBS chacun. Seul le tableau de bord les écrit.
  // `metagame.coupe` : taille du Top, 0 = celle que donne le tournoi UVS.
  ecrans: {
    casters: { visible: boolean; liste: Caster[] };
    metagame: { titre: string; lienTournoi: string; coupe: number; manuel: LigneManuelle[] };
  };
}

function emptyPlayer(name: string): OverlayPlayer {
  return { name, legendId: null, legendName: "", championName: "", battlefields: [], gamesWon: 0, classement: "", camUrl: "", camBackground: false, deck: "" };
}

/**
 * Pas une limite d'usage : la pastille s'élargit avec le texte, et un score ou une phase
 * n'en approchent pas. C'est ce qu'un texte ordinaire peut faire sans être coupé dans la
 * pastille la plus large, une fois réduit par `FitText`.
 */
export const CLASSEMENT_MAX = 40;

/**
 * « Kai'Sa, Daughter of the Void » en deux lignes : le nom, puis le titre. La virgule
 * chinoise compte aussi, les noms du figurier chinois l'emploient.
 */
export function nomEtTitre(nom: string): [string, string] {
  const m = nom.match(/^(.+?)\s*(?:[,，]|\s-\s)\s*(.+)$/);
  return m ? [m[1], m[2]] : [nom, ""];
}

export function defaultOverlayState(): OverlayStateData {
  return {
    event: { title: "Riftbound France", round: "", logoUrl: "", endsAt: null, timerVisible: true, pointsVisible: true, timerDepassement: false, timerMonte: false, layout: "cams", backgroundUrl: "", backgroundNocamUrl: "", backgroundCompactUrl: "", background2Url: "", backgroundNocam2Url: "", backgroundCompact2Url: "", fondDecklistUrl: "", fondMetagameUrl: "", plaqueCasterUrl: "", couleurPoint: "", couleurChiffres: "" },
    format: "BO3",
    maxPoints: 8,
    points: { a: 0, b: 0 },
    players: [emptyPlayer("Joueur 1"), emptyPlayer("Joueur 2")],
    cards: { lists: [[], []], ignored: [[], []], mode: "none", auto: false, index: [0, 0], seconds: 5 },
    ecrans: normaliserEcrans(undefined),
  };
}

/** Une ligne vide laisserait une plaque vide à l'écran. */
export function castersAffiches(liste: Caster[]): Caster[] {
  return liste.filter((c) => c.nom.trim() !== "");
}

// Deux decks mêlés en un seul défilé : on alterne une carte de chacun (joueur 1,
// joueur 2, joueur 1…) au lieu de coller les listes bout à bout, pour que les deux
// decks se voient dès les premières cartes. Servi par l'overlay et le tableau de bord.
export function entrelace(a: string[], b: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (i < a.length) out.push(a[i]);
    if (i < b.length) out.push(b[i]);
  }
  return out;
}

/**
 * La carte qu'un cadre montre en manuel (0 = gauche, 1 = droite), ou `null` s'il est
 * vide. En « un cadre », seul celui de droite existe et il lit les deux decks mêlés.
 */
export function carteAuCadre(cards: OverlayStateData["cards"], cadre: 0 | 1): string | null {
  if (cards.mode === "none" || (cards.mode === "mixed" && cadre === 0)) return null;
  const liste = cards.mode === "mixed" ? entrelace(cards.lists[0], cards.lists[1]) : cards.lists[cadre];
  return liste.length && cards.index[cadre] >= 0 ? liste[cards.index[cadre] % liste.length] : null;
}

/**
 * Pose une carte du côté voulu (0 = gauche, joueur 1 ; 1 = droite, joueur 2) et la montre.
 *
 * Une carte cherchée partait toujours dans la liste du joueur 1 : à droite en « un
 * cadre », à gauche en « deux cadres », sans moyen de choisir ni de la changer de côté.
 * Ici elle QUITTE l'autre liste : une carte n'est que d'un côté à la fois.
 *
 * À gauche il faut les deux cadres : celui de gauche n'existe que là. À droite on garde
 * l'affichage en cours, ou un seul cadre si rien n'était montré, pour laisser le chrono
 * et le logo à l'écran. Un seul cadre aussi quand la gauche vient de perdre sa dernière
 * carte : glisser à droite la seule carte de gauche laissait un cadre vide à la place
 * du chrono et du logo (vu dans OBS, dans les deux versions).
 */
export function montrerCarteDuCote(cards: OverlayStateData["cards"], cote: 0 | 1, nom: string): OverlayStateData["cards"] {
  const autre = cote === 0 ? 1 : 0;
  // En diapo auto, c'est l'overlay qui choisit la carte : le tableau de bord l'ignore.
  const avant = cards.auto ? null : carteAuCadre(cards, autre);
  const lists: [string[], string[]] = [[...cards.lists[0]], [...cards.lists[1]]];
  lists[autre] = lists[autre].filter((c) => c !== nom);
  if (!lists[cote].includes(nom)) lists[cote].push(nom);
  const ignored: [string[], string[]] = [cards.ignored[0].filter((c) => c !== nom), cards.ignored[1].filter((c) => c !== nom)];
  const mode = cote === 0 ? "split" : cards.mode === "none" || lists[0].length === 0 ? "mixed" : cards.mode;
  const index: [number, number] = [cards.index[0], cards.index[1]];
  if (mode === "mixed") {
    index[1] = entrelace(lists[0], lists[1]).indexOf(nom);
  } else {
    index[cote] = lists[cote].indexOf(nom);
    // L'autre cadre garde SA carte, pas son numéro : sa liste vient peut-être de perdre
    // une ligne. S'il ne montrait rien, ou une carte qui n'est plus chez lui, il reste vide.
    index[autre] = avant === null ? -1 : lists[autre].indexOf(avant);
  }
  return { ...cards, lists, ignored, mode, auto: false, index };
}

/**
 * Manches à gagner pour emporter le match. Lue par le tableau de bord et par le
 * compagnon : les deux bornaient le compteur de manches chacun de leur côté.
 */
export function manchesPourGagner(format: OverlayFormat): number {
  return format === "BO5" ? 3 : format === "BO3" ? 2 : 1;
}

/**
 * Secondes affichées par le chrono. `null` = pas de chrono lancé.
 *
 * En pause on rend le temps figé tel quel. Sinon on compte depuis `endsAt`. Sans
 * option on s'arrête à zéro ; avec le dépassement ou le chrono qui monte, on passe
 * en négatif et c'est l'affichage qui décide comment le montrer.
 */
export function secondesChrono(
  e: { endsAt?: string | null; paused?: number | null; timerDepassement?: boolean; timerMonte?: boolean },
  maintenant: number,
): number | null {
  const brut = e.paused != null
    ? Math.floor(e.paused)
    : e.endsAt ? Math.floor((new Date(e.endsAt).getTime() - maintenant) / 1000) : null;
  if (brut === null || Number.isNaN(brut)) return null;
  // Le chrono qui monte passe zéro par nature : sans lui laisser le négatif, il
  // resterait figé sur 00:00 dès la première seconde.
  return e.timerDepassement || e.timerMonte ? brut : Math.max(0, brut);
}

export function clampPoints(n: number, max: number): number {
  if (Number.isNaN(n)) return 0;
  return Math.max(0, Math.min(max, Math.round(n)));
}

type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };

export type PatchOverlay = DeepPartial<OverlayStateData> & { players?: Array<Partial<OverlayPlayer>> };

/**
 * Deux patchs en un, le second l'emporte champ par champ.
 *
 * Le tableau de bord postait l'ÉTAT ENTIER. Le compagnon, lui, poste des patchs :
 * un score marqué au téléphone pendant que le streamer changeait un réglage depuis
 * une copie plus ancienne de l'état revenait en arrière à l'écran. Les deux
 * envoient maintenant des patchs, et la file d'envoi les empile avec cette
 * fonction quand plusieurs attendent leur tour.
 */
/**
 * Ce que le COMPAGNON a le droit d'écrire, et lui seul en cours de match.
 *
 * Deux lectures s'appuient dessus : la liste blanche de la route compagnon, et
 * l'adoption de l'état distant par le tableau de bord. Les recopier chacune de
 * son côté les aurait fait diverger, et l'une des deux aurait fini par laisser
 * passer un champ que l'autre refuse.
 */
export const CHAMPS_COMPAGNON = ["format", "maxPoints", "points", "players", "cards"] as const;
export const CHAMPS_JOUEUR_COMPAGNON = ["name", "legendId", "legendName", "championName", "battlefields", "gamesWon", "classement"] as const;

/**
 * Un état local remis d'accord avec ce que le serveur porte, DANS LES DEUX SENS.
 *
 * Ni le tableau de bord ni le compagnon ne relisaient l'état après l'ouverture
 * de leur page. Chacun pilotait donc une copie figée : un point marqué au
 * téléphone n'apparaissait pas sur le tableau de bord, et une Légende changée
 * sur le tableau de bord n'apparaissait pas sur le téléphone.
 *
 * Seuls les champs PARTAGÉS sont repris — ceux que les deux affichent et que les
 * deux peuvent écrire. Le titre, le chrono, le décor et les caméras appartiennent
 * au tableau de bord seul : les adopter ferait revenir en arrière un réglage en
 * cours de frappe, et le compagnon ne les montre même pas.
 */
export function adopterChampsPartages(local: OverlayStateData, distant: OverlayStateData): OverlayStateData {
  return {
    ...local,
    format: distant.format,
    maxPoints: distant.maxPoints,
    points: { ...distant.points },
    cards: { ...distant.cards },
    players: [0, 1].map((i) => {
      const joueur = { ...local.players[i] };
      for (const cle of CHAMPS_JOUEUR_COMPAGNON) {
        (joueur as Record<string, unknown>)[cle] = distant.players[i][cle];
      }
      return joueur;
    }) as [OverlayPlayer, OverlayPlayer],
  };
}

export function fusionnerPatchs(a: PatchOverlay, b: PatchOverlay): PatchOverlay {
  const sortie: PatchOverlay = { ...a, ...b };
  if (a.event || b.event) sortie.event = { ...a.event, ...b.event };
  if (a.points || b.points) sortie.points = { ...a.points, ...b.points };
  // `cards` porte des tableaux (listes, index) : on remplace, on ne concatène pas.
  if (a.cards || b.cards) sortie.cards = { ...a.cards, ...b.cards };
  // Deux niveaux : un patch qui ne touche que `casters.visible` (un bouton de Stream Deck,
  // demain) ne doit pas effacer la liste des casters qu'un autre patch vient d'envoyer.
  if (a.ecrans || b.ecrans) {
    sortie.ecrans = { ...a.ecrans, ...b.ecrans };
    if (a.ecrans?.casters || b.ecrans?.casters) sortie.ecrans.casters = { ...a.ecrans?.casters, ...b.ecrans?.casters };
    if (a.ecrans?.metagame || b.ecrans?.metagame) sortie.ecrans.metagame = { ...a.ecrans?.metagame, ...b.ecrans?.metagame };
  }
  if (a.players || b.players) {
    // Le cast tient à l'intersection du type : `players` y est à la fois un tuple
    // profond et un tableau de Partial, et TypeScript ne réconcilie pas les deux.
    sortie.players = [
      { ...a.players?.[0], ...b.players?.[0] },
      { ...a.players?.[1], ...b.players?.[1] },
    ] as PatchOverlay["players"];
  }
  return sortie;
}

// Remise en forme de l'état.
//
// Le tableau de bord sauve l'état ENTIER. Un état écrit par une version plus
// ancienne (`cards.auto` en TABLEAU, pas de `mode`, champs disparus depuis) repartait
// tel quel : la validation le refuse alors en bloc, le serveur répond 400 et PLUS RIEN
// ne se sauve, sans un mot à l'écran. C'est la panne « aucun bouton ne réagit ».
// Tout ressort d'ici à la forme du jour, donc la première sauvegarde réussie répare
// l'état stocké. Les bornes recopient celles de `overlay-validation.ts` : ce qui sort
// d'ici doit toujours y passer.
const TEXTE_MAX = 120;
const URL_MAX = 2_048;
const CARTES_MAX = 80;

function texte(v: unknown, limite = TEXTE_MAX): string {
  return typeof v === "string" ? v.slice(0, limite) : "";
}

function entier(v: unknown, min: number, max: number, defaut: number): number {
  const n = typeof v === "number" && Number.isFinite(v) ? Math.round(v) : defaut;
  return Math.max(min, Math.min(max, n));
}

function listeDeNoms(v: unknown, maximum: number): string[] {
  if (!Array.isArray(v)) return [];
  return v.filter((n) => typeof n === "string").slice(0, maximum).map((n) => texte(n));
}

function normaliserJoueur(v: unknown, nomParDefaut: string): OverlayPlayer {
  const p = (v ?? {}) as Record<string, unknown>;
  const joueur: OverlayPlayer = {
    name: typeof p.name === "string" ? texte(p.name) : nomParDefaut,
    legendId: typeof p.legendId === "string" ? texte(p.legendId) : null,
    legendName: texte(p.legendName),
    championName: texte(p.championName),
    battlefields: listeDeNoms(p.battlefields, 3),
    gamesWon: entier(p.gamesWon, 0, 5, 0),
    classement: texte(p.classement, CLASSEMENT_MAX),
    camUrl: texte(p.camUrl, URL_MAX),
    camBackground: p.camBackground === true,
    deck: texte(p.deck, DECK_MAX),
  };
  // `camNonce` n'existe qu'une fois la caméra relancée. On l'omet plutôt que d'y poser
  // 0 : il sert de clé d'iframe, et le poser à chaque sauvegarde rechargerait le flux.
  if (p.camNonce !== undefined) joueur.camNonce = entier(p.camNonce, 0, 4e12, 0);
  return joueur;
}

/**
 * Couleurs des points, mesurées sur la retransmission officielle : l'or du point
 * marqué et le blanc des chiffres. Le sélecteur du tableau de bord part de là.
 */
export const COULEURS_POINTS = { fond: "#d2a548", chiffres: "#ffffff" };

/**
 * Le chiffre posé sur un point marqué : sombre sur un fond clair, blanc sur un fond
 * sombre. Le streamer choisit le fond, le chiffre doit rester lisible sans qu'il y
 * pense. Le seuil vient du contraste WCAG : 0,179 est le point où noir et blanc se
 * valent.
 */
export function encreSur(fond: string): string {
  const canal = (i: number) => {
    const v = parseInt(fond.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const luminance = 0.2126 * canal(1) + 0.7152 * canal(3) + 0.0722 * canal(5);
  return luminance > 0.179 ? "#211a29" : "#ffffff";
}

/** Une couleur `#rrggbb`, ou "" : rien d'autre n'entre dans un `style` de l'overlay. */
export function couleurHex(v: unknown): string {
  return typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : "";
}

function normaliserEvent(v: unknown): OverlayStateData["event"] {
  const e = (v ?? {}) as Record<string, unknown>;
  return {
    title: texte(e.title),
    round: texte(e.round),
    logoUrl: texte(e.logoUrl, URL_MAX),
    endsAt: typeof e.endsAt === "string" ? texte(e.endsAt) : null,
    // Absent = visible : c'est ce que voit un état d'avant ces deux interrupteurs.
    timerVisible: e.timerVisible !== false,
    pointsVisible: e.pointsVisible !== false,
    paused: typeof e.paused === "number" && Number.isFinite(e.paused) ? entier(e.paused, -86_400, 86_400, 0) : null,
    // Absent = faux : un état écrit avant ces options garde le chrono qui s'arrête.
    timerDepassement: e.timerDepassement === true,
    timerMonte: e.timerMonte === true,
    // Absent = décor d'origine : c'est ce que porte tout état écrit avant ce champ.
    layout: e.layout === "nocam" ? "nocam" : "cams",
    backgroundUrl: texte(e.backgroundUrl, URL_MAX),
    backgroundNocamUrl: texte(e.backgroundNocamUrl, URL_MAX),
    backgroundCompactUrl: texte(e.backgroundCompactUrl, URL_MAX),
    background2Url: texte(e.background2Url, URL_MAX),
    backgroundNocam2Url: texte(e.backgroundNocam2Url, URL_MAX),
    backgroundCompact2Url: texte(e.backgroundCompact2Url, URL_MAX),
    fondDecklistUrl: texte(e.fondDecklistUrl, URL_MAX),
    fondMetagameUrl: texte(e.fondMetagameUrl, URL_MAX),
    plaqueCasterUrl: texte(e.plaqueCasterUrl, URL_MAX),
    couleurPoint: couleurHex(e.couleurPoint),
    couleurChiffres: couleurHex(e.couleurChiffres),
  };
}

function normaliserCards(v: unknown): OverlayStateData["cards"] {
  const c = (v ?? {}) as Record<string, unknown>;
  const deuxListes = (x: unknown): [string[], string[]] => {
    const a = Array.isArray(x) ? x : [];
    return [listeDeNoms(a[0], CARTES_MAX), listeDeNoms(a[1], CARTES_MAX)];
  };
  const index = Array.isArray(c.index) ? c.index : [];
  return {
    lists: deuxListes(c.lists),
    ignored: deuxListes(c.ignored),
    mode: c.mode === "mixed" || c.mode === "split" ? c.mode : "none",
    // `=== true` et pas `?? false` : une version plus ancienne stockait `auto` en
    // tableau, et un tableau vaut vrai. Il repartait alors dans la sauvegarde, où la
    // validation l'a toujours refusé.
    auto: c.auto === true,
    // Plancher à -1, pas 0 : -1 veut dire « aucune carte dans ce cadre ». C'est ce
    // qu'écrit le tableau de bord quand on reclique la carte à l'écran pour la retirer.
    index: [entier(index[0], -1, 9_999, 0), entier(index[1], -1, 9_999, 0)],
    seconds: entier(c.seconds, 1, 60, 5),
  };
}

function normaliserEcrans(v: unknown): OverlayStateData["ecrans"] {
  const e = (v ?? {}) as Record<string, unknown>;
  const c = (e.casters ?? {}) as Record<string, unknown>;
  const m = (e.metagame ?? {}) as Record<string, unknown>;
  const liste = Array.isArray(c.liste) ? c.liste : [];
  const manuel = Array.isArray(m.manuel) ? m.manuel : [];
  return {
    casters: {
      visible: c.visible === true,
      liste: liste.slice(0, CASTERS_MAX).map((x) => {
        const o = (x ?? {}) as Record<string, unknown>;
        return { nom: texte(o.nom, CASTER_TEXTE_MAX), detail: texte(o.detail, CASTER_TEXTE_MAX) };
      }),
    },
    metagame: {
      // Le titre par défaut ne sert qu'à un état qui n'en a jamais eu : remis à chaque
      // champ vide, il revenait sous les doigts dès qu'on effaçait la dernière lettre.
      titre: m.titre === undefined ? "METAGAME" : texte(m.titre),
      lienTournoi: texte(m.lienTournoi, URL_MAX),
      coupe: entier(m.coupe, 0, COUPE_MAX, 0),
      manuel: manuel
        .map((x) => {
          const o = (x ?? {}) as Record<string, unknown>;
          return { legende: texte(o.legende), joueurs: entier(o.joueurs, 0, JOUEURS_MAX, 0) };
        })
        .filter((l) => l.legende !== "")
        .slice(0, MANUEL_MAX),
    },
  };
}

export function applyStateUpdate(base: OverlayStateData, patch: DeepPartial<OverlayStateData> & { players?: Array<Partial<OverlayPlayer>> }): OverlayStateData {
  const format = patch.format ?? base?.format;
  const max = entier(patch.maxPoints ?? base?.maxPoints, 8, 10, 8);
  const points = { ...base?.points, ...(patch.points ?? {}) };
  return {
    event: normaliserEvent({ ...base?.event, ...(patch.event ?? {}) }),
    format: format === "BO1" || format === "BO5" ? format : "BO3",
    maxPoints: max === 9 ? 9 : max === 10 ? 10 : 8,
    points: { a: clampPoints(entier(points.a, 0, 10, 0), max), b: clampPoints(entier(points.b, 0, 10, 0), max) },
    players: [
      normaliserJoueur({ ...base?.players?.[0], ...(patch.players?.[0] ?? {}) }, "Joueur 1"),
      normaliserJoueur({ ...base?.players?.[1], ...(patch.players?.[1] ?? {}) }, "Joueur 2"),
    ],
    cards: normaliserCards({
      lists: patch.cards?.lists ?? base?.cards?.lists,
      ignored: patch.cards?.ignored ?? base?.cards?.ignored,
      mode: patch.cards?.mode ?? base?.cards?.mode,
      auto: patch.cards?.auto ?? base?.cards?.auto,
      index: patch.cards?.index ?? base?.cards?.index,
      seconds: patch.cards?.seconds ?? base?.cards?.seconds,
    }),
    ecrans: normaliserEcrans({
      casters: { ...base?.ecrans?.casters, ...patch.ecrans?.casters },
      metagame: { ...base?.ecrans?.metagame, ...patch.ecrans?.metagame },
    }),
  };
}

/**
 * L'état tel qu'il est en base, remis à la forme du jour. Les lecteurs (tableau de bord,
 * API de l'overlay, compagnon) passaient l'état brut : un état écrit avant un champ
 * neuf n'a pas ce champ, et l'écran qui le lit tombait au chargement. Seule une
 * sauvegarde remettait la forme, et un streamer qui n'a rien changé n'en fait pas.
 */
export function lireEtatStocke(brut: unknown): OverlayStateData {
  const base = brut && typeof brut === "object" ? (brut as OverlayStateData) : defaultOverlayState();
  return applyStateUpdate(base, {});
}

/**
 * Recale les adresses d'images sur un nouveau jeton.
 *
 * Les images envoyées sont servies SOUS le jeton (`/api/overlay/<jeton>/media/...`)
 * et leur adresse est gardée dans l'état. « Nouveau lien » changeait le jeton sans y
 * toucher : les adresses pointaient dans le vide, le logo et le décor disparaissaient
 * de l'habillage sans un mot, et il fallait les renvoyer un par un.
 */
export function recalerMedias(event: OverlayStateData["event"], ancien: string, nouveau: string): OverlayStateData["event"] {
  const prefixe = `/api/overlay/${ancien}/media/`;
  const sortie = { ...event };
  for (const cle of Object.values(CLE_URL_MEDIA)) {
    const v = sortie[cle];
    if (v && v.startsWith(prefixe)) sortie[cle] = `/api/overlay/${nouveau}/media/${v.slice(prefixe.length)}`;
  }
  return sortie;
}

/** Toile de l'habillage : tout y est posé au pixel, elle ne change jamais de taille. */
export const TOILE = { largeur: 1920, hauteur: 1080 };

/**
 * De combien réduire (ou agrandir) la toile pour tenir dans la source d'OBS.
 *
 * L'habillage est dessiné sur 1920x1080 fixes, ancrés en haut à gauche. Une source
 * navigateur réglée à autre chose (1600x900 est courant) laissait donc le décor
 * déborder à droite, et TOUT paraissait décalé vers la droite — la rangée de points
 * la première, puisqu'elle est la seule chose que l'œil compare au centre de l'écran.
 * On garde les proportions : le plus petit des deux rapports.
 */
export function echelleOverlay(largeur: number, hauteur: number): number {
  if (!(largeur > 0) || !(hauteur > 0)) return 1;
  return Math.min(largeur / TOILE.largeur, hauteur / TOILE.hauteur);
}

/**
 * De combien réduire un texte pour qu'il tienne en `lignes` lignes de `chars` caractères.
 *
 * Sur une ligne, c'est une règle de trois. Sur plusieurs, il faut compter les mots :
 * « REGIONAL CHAMPIONSHIP EUROPE » fait 28 caractères pour 26 de place, mais aucune
 * coupe entre deux mots ne le range en deux lignes de 14. Compté en caractères seuls, il
 * partait sur trois lignes et la dernière finissait en « … ». On cherche donc la plus
 * petite ligne qui range les mots, et on réduit d'autant.
 *
 * Jamais sous 0,45 : en dessous le texte ne se lit plus, mieux vaut le voir coupé.
 */
export function echelleTexte(texte: string, chars: number, lignes = 1): number {
  const mots = texte.trim().split(/\s+/);
  // Le chinois se coupe entre deux signes : un mot sans espace n'y est pas insécable.
  const secable = (mot: string) => /[⺀-鿿豈-﫿＀-￯]/.test(mot);
  const lignesPour = (capacite: number) => {
    let n = 1;
    let reste = capacite;
    for (const mot of mots) {
      let longueur = mot.length;
      if (longueur > reste && secable(mot)) {
        longueur -= Math.max(reste, 0);
        n += Math.ceil(longueur / capacite);
        reste = capacite - ((longueur - 1) % capacite) - 2;
        continue;
      }
      if (longueur > capacite) return Infinity;
      if (longueur > reste) {
        n++;
        reste = capacite;
      }
      reste -= longueur + 1;
    }
    return n;
  };
  const total = mots.join(" ").length;
  for (let capacite = chars; capacite <= total; capacite++) {
    if (lignesPour(capacite) <= lignes) return Math.max(0.45, chars / capacite);
  }
  return 1;
}

export function makeToken(): string {
  // Token public de l'overlay OBS : aléatoire cryptographique (isomorphe Node 18+/navigateur).
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}
