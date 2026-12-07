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
 * relevé à l'œil le 7 décembre 2026 sur les fichiers de `public/bannieres`. Le même
 * `50% 22%` pour toutes coupait les visages décentrés dans les tuiles étroites (Ornn,
 * Garen, Kennen) : l'image y remplit la hauteur et seule la position horizontale décide.
 * Une bannière neuve sans entrée retombe sur `50% 22%`.
 */
const VISAGES_BANNIERES: Record<string, [number, number]> = {
  "Jhin": [49, 28],
  "ahri": [39, 45],
  "akali": [47, 43],
  "ambessa": [53, 51],
  "annie": [43, 44],
  "azir": [43, 37],
  "darius": [39, 40],
  "diana": [53, 30],
  "draven": [51, 43],
  "ekko": [54, 39],
  "evelynn": [54, 29],
  "ezreal": [51, 35],
  "fiora": [47, 31],
  "garen": [23, 36],
  "irelia": [43, 30],
  "ivern": [51, 36],
  "jarvaniv": [40, 37],
  "jax": [40, 55],
  "jayce": [50, 41],
  "jinx": [53, 45],
  "kaisa": [57, 39],
  "kennen": [67, 37],
  "khazix": [49, 49],
  "ksante": [71, 33],
  "leblanc": [39, 33],
  "leesin": [51, 51],
  "leona": [51, 41],
  "lillia": [37, 52],
  "lucian": [59, 30],
  "lux": [51, 35],
  "maitreyi_1": [36, 38],
  "mel": [59, 51],
  "missfortune": [51, 47],
  "mordekaiser": [49, 40],
  "nasus": [49, 44],
  "orianna": [46, 37],
  "ornn": [40, 30],
  "poppy": [57, 26],
  "pyke": [64, 37],
  "reksai": [46, 40],
  "renataglasc": [43, 28],
  "renekton": [69, 39],
  "rengar": [43, 37],
  "riven": [54, 47],
  "rumble": [34, 46],
  "seraphine": [29, 31],
  "sett": [50, 40],
  "shen": [49, 45],
  "sivir": [50, 40],
  "teemo": [46, 45],
  "vex": [43, 40],
  "vi": [39, 31],
  "viktor": [37, 33],
  "volibear": [40, 48],
  "yasuo": [51, 39],
  "zed": [63, 52],
  "ziggs": [51, 38],
};

/** `object-position` d'une bannière de Légende, centré sur son visage. */
export function cadrageBanniere(legendName: string): string {
  const fichier = getBannerUrl(legendName)?.replace("/bannieres/", "").replace(".webp", "");
  const visage = fichier ? VISAGES_BANNIERES[fichier] : undefined;
  return visage ? `${visage[0]}% ${visage[1]}%` : "50% 22%";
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
