import visagesLegendes from "../../data/legendes-visages.json";
export const BANNER_MAP: Record<string, string> = {
  irelia: "irelia",
  sivir: "sivir",
  diana: "diana",
  vex: "vex",
  "master yi": "maitreyi_1",
  leblanc: "leblanc",
  fiora: "fiora",
  "miss fortune": "missfortune",
  sett: "sett",
  draven: "draven",
  rengar: "rengar",
  azir: "azir",
  poppy: "poppy",
  annie: "annie",
  viktor: "viktor",
  ezreal: "ezreal",
  "kha'zix": "khazix",
  khazix: "khazix",
  "kai'sa": "kaisa",
  kaisa: "kaisa",
  lillia: "lillia",
  teemo: "teemo",
  lucian: "lucian",
  ornn: "ornn",
  pyke: "pyke",
  darius: "darius",
  jax: "jax",
  "rek'sai": "reksai",
  reksai: "reksai",
  jhin: "Jhin",
  "renata glasc": "renataglasc",
  volibear: "volibear",
  vi: "vi",
  jinx: "jinx",
  ahri: "ahri",
  leona: "leona",
  lux: "lux",
  "lee sin": "leesin",
  yasuo: "yasuo",
  rumble: "rumble",
  ivern: "ivern",
  garen: "garen",
  akali: "akali",
  ambessa: "ambessa",
  jayce: "jayce",
  kennen: "kennen",
  mel: "mel",
  nasus: "nasus",
  renekton: "renekton",
  shen: "shen",
  zed: "zed",
  ekko: "ekko",
  evelynn: "evelynn",
  "jarvan iv": "jarvaniv",
  "k'sante": "ksante",
  ksante: "ksante",
  mordekaiser: "mordekaiser",
  orianna: "orianna",
  riven: "riven",
  seraphine: "seraphine",
  ziggs: "ziggs",
};

/**
 * La clé des deux tables : le nom du champion seul, avant la virgule.
 * « Annie, Dark Child » et « Annie - Fiery » cherchent tous deux « annie ».
 *
 * Exportée pour que la routine `maj:overlay` inventorie les Légendes sans habillage
 * avec CETTE règle et pas une copie : une copie finit par diverger, et l'inventaire
 * déclarerait alors complet un cadre qui reste vide à l'écran.
 */
export function cleLegende(legendName: string): string {
  return legendName.toLowerCase().split(",")[0].split(" -")[0].trim();
}

export function getBannerUrl(legendName: string): string | null {
  const file = BANNER_MAP[cleLegende(legendName)];
  return file ? `/bannieres/${file}.webp` : null;
}

/**
 * Où est le visage dans chaque bannière (700x300), en % de la largeur et de la hauteur,
 * relevé sur une grille au dixième le 7 décembre 2026, sur les fichiers de `public/bannieres`. Le même
 * `50% 22%` pour toutes coupait les visages décentrés dans les tuiles étroites (Ornn,
 * Garen, Kennen) : l'image y remplit la hauteur et seule la position horizontale décide.
 * Une bannière neuve sans entrée retombe sur `50% 22%`.
 */
const VISAGES_BANNIERES: Record<string, [number, number]> = {
  "Jhin": [53, 27],
  "ahri": [63, 38],
  "akali": [53, 45],
  "ambessa": [66, 40],
  "annie": [55, 40],
  "azir": [55, 45],
  "darius": [49, 45],
  "diana": [53, 22],
  "draven": [63, 45],
  "ekko": [45, 40],
  "evelynn": [53, 25],
  "ezreal": [53, 35],
  "fiora": [45, 35],
  "garen": [27, 45],
  "irelia": [40, 30],
  "ivern": [55, 35],
  "jarvaniv": [45, 25],
  "jax": [66, 45],
  "jayce": [48, 30],
  "jinx": [49, 40],
  "kaisa": [66, 40],
  "kennen": [66, 40],
  "khazix": [52, 35],
  "ksante": [77, 22],
  "leblanc": [39, 25],
  "leesin": [50, 60],
  "leona": [50, 40],
  "lillia": [44, 40],
  "lucian": [34, 30],
  "lux": [53, 35],
  "maitreyi_1": [49, 35],
  "mel": [53, 35],
  "missfortune": [53, 40],
  "mordekaiser": [50, 30],
  "nasus": [46, 40],
  "orianna": [44, 30],
  "ornn": [42, 25],
  "poppy": [50, 30],
  "pyke": [54, 40],
  "reksai": [55, 40],
  "renataglasc": [50, 25],
  "renekton": [60, 35],
  "rengar": [49, 40],
  "riven": [50, 25],
  "rumble": [44, 40],
  "seraphine": [26, 30],
  "sett": [43, 40],
  "shen": [50, 30],
  "sivir": [44, 35],
  "teemo": [50, 45],
  "vex": [50, 45],
  "vi": [46, 30],
  "viktor": [40, 40],
  "volibear": [50, 40],
  "yasuo": [50, 45],
  "zed": [66, 30],
  "ziggs": [55, 45],
};

/** `object-position` d'une bannière de Légende, centré sur son visage. */
export function cadrageBanniere(legendName: string): string {
  const fichier = getBannerUrl(legendName)?.replace("/bannieres/", "").replace(".webp", "");
  const visage = fichier ? VISAGES_BANNIERES[fichier] : undefined;
  if (!visage) return "50% 22%";
  // Dans une tuile 3/4, la bannière (7/3) n'en montre qu'un tiers : `object-position`
  // aligne le point p % de l'image sur le point p % de la tuile, si bien qu'un visage à
  // 66 % tombait au bord. Amplifier l'écart au centre d'environ 1,5 le ramène au milieu.
  const x = Math.min(100, Math.max(0, Math.round(50 + (visage[0] - 50) * 1.5)));
  return `${x}% ${visage[1]}%`;
}

/**
 * Image d'une Légende taillée au format exact d'une tuile (maquettes Nuit), écrite par
 * `scripts/gen-images-legendes.py` depuis la carte officielle et le visage relevé dans
 * `data/legendes-visages.json`. Une bannière 700x300 posée dans une tuile verticale
 * était agrandie 2,6 fois et rognée : floue, et des Légendes y perdaient la tête.
 * `null` pour une Légende sans fichier : l'appelant garde la bannière.
 */
export type FormatTuile = "portrait" | "carre" | "paysage";
export function imageLegende(legendName: string, format: FormatTuile): string | null {
  const icone = getLegendIconUrl(legendName)?.split("/").pop()?.replace(".webp", "");
  return icone && icone in visagesLegendes ? `/img/legendes/${icone}-${format}.webp` : null;
}

/**
 * Hauteur de la carte de Légende dans le bandeau « À la une » de l'accueil, en % pour
 * `object-position`, déduite du visage relevé dans `data/legendes-visages.json`.
 * Un `12 %` fixe, réglé sur Kennen (visage à 26 % de la carte), coupait les yeux de
 * Diana (16 %) et ne montrait que les cheveux de Vex (45 %) : le bandeau rogne le haut
 * de la carte pour cacher son cadre doré. Le facteur 160 vient de la géométrie du
 * bandeau à 1440 px. Sur téléphone, la valeur plafonne à 20 % : au-delà, le bandeau du
 * nom de la carte entrait dans le bas du cadre (Vex, Jax, Rumble).
 * Une carte qui n'est pas celle du relevé (autre impression) garde 12 %.
 */
export function cadrageCarteUne(legendName: string, imageUrl: string): { bureau: number; mobile: number } {
  const icone = getLegendIconUrl(legendName)?.split("/").pop()?.replace(".webp", "");
  const releve = icone ? (visagesLegendes as Record<string, { url: string; visage: number[]; source: number[] }>)[icone] : undefined;
  if (!releve || !imageUrl.startsWith(releve.url)) return { bureau: 12, mobile: 12 };
  const centre = (releve.visage[1] + releve.visage[3] / 2) / releve.source[1];
  const bureau = Math.round(Math.min(100, Math.max(0, 12 + (centre - 0.26) * 160)));
  return { bureau, mobile: Math.min(bureau, 20) };
}

export const ICON_MAP: Record<string, string> = {
  irelia: "irelia",
  sivir: "sivir",
  diana: "diana",
  vex: "vex",
  "master yi": "masteryi_1",
  leblanc: "leblanc",
  fiora: "fiora",
  "miss fortune": "missfortune",
  sett: "sett",
  draven: "draven",
  rengar: "rengar",
  azir: "azir",
  poppy: "poppy",
  annie: "annie",
  viktor: "viktor",
  ezreal: "ezreal",
  "kha'zix": "khazix",
  khazix: "khazix",
  "kai'sa": "kaisa",
  kaisa: "kaisa",
  lillia: "lillia",
  teemo: "teemo",
  lucian: "lucian",
  ornn: "ornn",
  pyke: "pyke",
  darius: "darius",
  jax: "jax",
  "rek'sai": "reksai",
  reksai: "reksai",
  jhin: "jhin",
  "renata glasc": "renataglasc",
  volibear: "volibear",
  vi: "vi",
  jinx: "jinx",
  ahri: "ahri",
  leona: "leona",
  lux: "lux",
  "lee sin": "leesin",
  yasuo: "yasuo",
  rumble: "rumble",
  ivern: "ivern",
  garen: "garen",
  akali: "akali",
  ambessa: "ambessa",
  jayce: "jayce",
  kennen: "kennen",
  mel: "mel",
  nasus: "nasus",
  renekton: "renekton",
  shen: "shen",
  zed: "zed",
  ekko: "ekko",
  evelynn: "evelynn",
  "jarvan iv": "jarvaniv",
  "k'sante": "ksante",
  ksante: "ksante",
  mordekaiser: "mordekaiser",
  orianna: "orianna",
  riven: "riven",
  seraphine: "seraphine",
  ziggs: "ziggs",
};

export function getLegendIconUrl(legendName: string): string | null {
  // Deux Légendes Master Yi : le Wuju Master a sa propre icône, le Bladesman garde
  // celle de la table. Sans ce test, les deux tombaient sur la même image.
  if (legendName.toLowerCase().includes("wuju master")) return "/img/legend_icon/masteryi_2.webp";
  const file = ICON_MAP[cleLegende(legendName)];
  return file ? `/img/legend_icon/${file}.webp` : null;
}
