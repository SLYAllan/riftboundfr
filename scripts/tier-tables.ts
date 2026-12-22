/**
 * Les cinq tier lists, telles qu'elles sont RÉDIGÉES.
 *
 * Séparées du seed pour que `scripts/tier-ecarts.mts` puisse les relire sans
 * écrire en base : `seed-tier-lists.ts` ouvre un client Prisma et seede dès
 * l'import, l'importer pour vérifier aurait tout réécrit.
 *
 * Les lettres et les commentaires s'écrivent à la main, d'après
 * `npx tsx --env-file=.env scripts/tier-stats.mts <set|tous>`. Un rang est un
 * choix éditorial appuyé sur un test statistique, pas une sortie de calcul.
 * `npm run maj:stats` dit ce qui ne colle plus ; c'est un humain qui tranche.
 */

export interface TierEntry {
  legendName: string;
  tier: string;
  comment?: string;
  /**
   * Rang assumé CONTRE le test statistique, et pourquoi. `tier-ecarts.mts` cesse
   * alors de le signaler à chaque passage : un rapport qui répète deux lignes
   * qu'on a déjà tranchées finit par ne plus être lu du tout. Ce champ ne sort
   * pas sur le site, il n'existe que pour le contrôle.
   */
  assume?: string;
}

// Recalculé sur 6799 decks classés Origins (Shanghai NO + Beijing/Guangzhou/Chongqing/Hangzhou RO + City Challenges)
export const originsTier: TierEntry[] = [
  // Relevé du 27 août 2026, sur 6 673 joueurs classés répartis sur 26 tournois.
  // Chiffres par `npx tsx scripts/tier-stats.mts Origins`. Conversion moyenne du
  // format : 10,2 %, sur une coupe proportionnelle à 10 % du champ.
  //
  // **Aucun classement complet n'est relevé pour Origines.** Les chiffres portent
  // donc sur les tournois qui publient plus de 90 % de leurs listes, tous chinois.
  // Trois tournois sont écartés faute de couverture : Houston (80 listes sur
  // 1 347 joueurs), Beijing Regional Open jour 1 (7 sur 512) et la City Challenge
  // de Chengdu du 9 novembre (64 sur 128). Riftdecks ne publie pas leur
  // classement : vérifié, ce n'est pas un scrape manquant.
  { legendName: "Kai'Sa, Daughter of the Void", tier: "S", comment: "27,7 % du champ (1 846 joueurs) ET 13,4 % de conversion contre 10,2 % pour le format (p < 0,001), avec 12 titres. La reine d'Origines, sans discussion." },
  { legendName: "Master Yi, Wuju Bladesman", tier: "S", comment: "23,0 % du champ (1 536 joueurs), 12,5 % de conversion (p = 0,004), 6 titres. Le seul autre écart qui tient un test." },
  { legendName: "Darius, Hand of Noxus", tier: "A", comment: "11,6 % de conversion sur 173 joueurs. Au-dessus de la moyenne, sur un échantillon court. Aggro Corps/Fureur." },
  { legendName: "Annie, Dark Child", tier: "A", comment: "10,0 % sur 219 joueurs, 1 titre. Exactement la moyenne du format, pour une Légende quatre fois moins jouée que les deux du dessus." },
  { legendName: "Miss Fortune, Bounty Hunter", tier: "A", comment: "9,2 % sur 368 joueurs, 1 titre. Rampe Aurora Corps/Chaos." },
  { legendName: "Viktor, Herald of the Arcane", tier: "B", comment: "Troisième du champ avec 776 joueurs (11,6 %) mais 8,6 % de conversion, 2 titres. Beaucoup joué, à peine sous la moyenne." },
  { legendName: "Teemo, Swift Scout", tier: "B", comment: "8,0 % sur 364 joueurs, 1 titre. Tempo et gêne." },
  { legendName: "Sett, The Boss", tier: "B", comment: "7,8 % sur 357 joueurs, mais 4 titres : il gagne plus qu'il ne place. Midrange Corps/Ordre." },
  { legendName: "Lee Sin, Blind Monk", tier: "B", comment: "5,8 % sur 139 joueurs. Sous la moyenne, sans que l'écart tienne." },
  { legendName: "Volibear, Relentless Storm", tier: "B", comment: "4,7 % sur 85 joueurs. Échantillon trop court pour trancher." },
  { legendName: "Ahri, Nine-Tailed Fox", tier: "C", comment: "299 joueurs pour 6,4 % : écart en dessous établi (p = 0,028). Un titre, mais pas de régularité." },
  { legendName: "Jinx, Loose Cannon", tier: "C", comment: "3,4 % sur 146 joueurs, écart établi (p = 0,004). Aggro Chaos/Fureur." },
  { legendName: "Yasuo, Unforgiven", tier: "C", comment: "3,2 % sur 157 joueurs, écart établi (p = 0,001)." },
  { legendName: "Leona, Radiant Dawn", tier: "D", comment: "2,7 % sur 110 joueurs, écart établi (p = 0,007). Midrange défensif." },
  { legendName: "Lux, Lady of Luminosity", tier: "D", comment: "65 joueurs, zéro place en coupe (p = 0,002)." },
  { legendName: "Garen, Might of Demacia", tier: "D", comment: "33 joueurs, zéro place en coupe. Le moins joué du pool Origines." },
];

export const spiritforgedTier: TierEntry[] = [
  // Relevé du 27 août 2026, sur 9 685 joueurs classés répartis sur 28 tournois,
  // dont DEUX au classement complet scrapé : Atlanta (1 514 classés) et Lille
  // (1 804). Chiffres par `npx tsx scripts/tier-stats.mts Spiritforged`.
  // Conversion moyenne du format : 10,1 %, coupe proportionnelle à 10 %.
  //
  // Trois tournois restent écartés faute de couverture : Bologna (120 listes sur
  // 1 719 joueurs), Las Vegas (153 sur 1 670) et Fuzhou (511 sur 800). Vérifié :
  // riftdecks ne publie pas leur classement complet, seulement leurs decks. Ce
  // n'est donc pas un scrape à relancer, c'est une donnée qui n'existe pas.
  { legendName: "Draven, Glorious Executioner", tier: "S", comment: "17,9 % du champ (1 732 joueurs) ET 18,0 % de conversion contre 10,1 % pour le format (p < 0,001), avec 15 titres. Le roi du set, sur les deux tableaux à la fois." },
  { legendName: "Irelia, Blade Dancer", tier: "S", comment: "1 204 joueurs, 15,4 % de conversion (p < 0,001), 3 titres. Tempo équipement." },
  { legendName: "Darius, Hand of Noxus", tier: "A", comment: "12,0 % sur 117 joueurs. Au-dessus de la moyenne, sur un échantillon court." },
  { legendName: "Annie, Dark Child", tier: "A", comment: "11,3 % sur 240 joueurs et 2 titres. Toujours sous-jouée pour ce qu'elle rend." },
  { legendName: "Kai'Sa, Daughter of the Void", tier: "A", comment: "1 095 joueurs (11,3 % du champ), 11,2 % de conversion, 4 titres. La reine d'Origines tient son rang dans le set suivant." },
  { legendName: "Master Yi, Wuju Bladesman", tier: "B", comment: "9,5 % sur 401 joueurs, aucun titre en Spiritforged. Il chute nettement par rapport à Origines." },
  { legendName: "Viktor, Herald of the Arcane", tier: "B", comment: "594 joueurs, 8,8 %, 2 titres. Contrôle Esprit/Ordre." },
  { legendName: "Lucian, Purifier", tier: "B", comment: "8,5 % sur 270 joueurs. Sous la moyenne, écart non établi." },
  { legendName: "Ezreal, Prodigal Explorer", tier: "B", comment: "429 joueurs, 7,9 %. Contrôle exigeant." },
  { legendName: "Sett, The Boss", tier: "B", comment: "7,6 % sur 198 joueurs, 1 titre." },
  { legendName: "Sivir, Battle Mistress", tier: "B", comment: "7,6 % sur 198 joueurs. Rampe Aurora." },
  { legendName: "Azir, Emperor of the Sands", tier: "B", comment: "7,2 % sur 334 joueurs, 1 titre. Frôle le seuil statistique (p = 0,084)." },
  { legendName: "Lee Sin, Blind Monk", tier: "B", comment: "6,7 % sur 105 joueurs, échantillon court." },
  { legendName: "Jax, Grandmaster At Arms", tier: "C", comment: "6,0 % sur 168 joueurs (p = 0,093)." },
  { legendName: "Fiora, Grand Duelist", tier: "C", comment: "473 joueurs pour 7,0 % : écart en dessous établi (p = 0,026), malgré 1 titre." },
  { legendName: "Rek'Sai, Void Burrower", tier: "C", comment: "5,7 % sur 283 joueurs, écart établi (p = 0,013), 1 titre." },
  { legendName: "Miss Fortune, Bounty Hunter", tier: "C", comment: "5,3 % sur 151 joueurs, tout près du seuil (p = 0,057)." },
  { legendName: "Ahri, Nine-Tailed Fox", tier: "C", comment: "4,1 % sur 218 joueurs, écart établi (p = 0,002)." },
  { legendName: "Lux, Lady of Luminosity", tier: "C", comment: "4,0 % sur 175 joueurs, écart établi (p = 0,005)." },
  { legendName: "Yasuo, Unforgiven", tier: "D", comment: "2,7 % sur 185 joueurs, écart établi (p < 0,001)." },
  { legendName: "Ornn, Fire Below the Mountain", tier: "D", comment: "2,2 % sur 225 joueurs, écart établi (p < 0,001)." },
  { legendName: "Teemo, Swift Scout", tier: "D", comment: "2,2 % sur 139 joueurs, écart établi (p = 0,001)." },
  { legendName: "Rumble, Mechanized Menace", tier: "D", comment: "2,2 % sur 186 joueurs, écart établi (p < 0,001)." },
  { legendName: "Volibear, Relentless Storm", tier: "D", comment: "1,6 % sur 128 joueurs, deux places en coupe." },
  { legendName: "Jinx, Loose Cannon", tier: "D", comment: "1,5 % sur 136 joueurs, deux places en coupe." },
  { legendName: "Leona, Radiant Dawn", tier: "D", comment: "0,8 % sur 125 joueurs, une seule place en coupe." },
  { legendName: "Renata Glasc, Chem-Baroness", tier: "D", comment: "105 joueurs, zéro place en coupe." },
  { legendName: "Garen, Might of Demacia", tier: "D", comment: "71 joueurs, zéro place en coupe." },
];

// Recalculé le 21 juillet 2026 sur 9 555 decks classés Unleashed via scripts/tier-unleashed.py
// (S3 City Challenges + Xi'an/Tianjin/Changsha RO + Suzhou RQ + Sydney + Vancouver + Utrecht
//  + Hartford, classement complet 1 659 + S3 National Open, classement complet 2 030).
// Taux de Top 8 moyen des decks = 2,76 % : c'est la barre qui sépare les légendes qui convertissent de celles qui sont surjouées.
// NB dev : deux légendes Master Yi distinctes, Wuju Bladesman et Wuju Master.
// Le champion NE permet PAS de les distinguer : mesuré sur les 307 Bladesman du National Open
// (scrape complet), 82 % jouent Tempered et 18 % Honed, et les Wuju Master jouent Tempered aussi.
// Toujours lire la légende réelle du deck, jamais la déduire du champion ni du set.
export const unleashedTier: TierEntry[] = [
  // Relevé du 27 août 2026, refait sur 13 979 joueurs classés répartis sur
  // 34 tournois : 5 dont le classement COMPLET a été scrapé (Utrecht, Hartford,
  // Vancouver, Sydney, Suzhou) et 29 dont plus de 90 % des listes sont publiées.
  // Corpus par `scripts/classements-tournois.mts`, chiffres par
  // `scripts/tier-stats.mts Unleashed`.
  //
  // Le relevé du 21 juillet était faux, et pas d'un peu. Il comptait les listes
  // publiées, or les Regional Qualifier occidentaux n'en publient presque aucune :
  // Utrecht 3 %, Hartford 5 %, Vancouver 7 %, Sydney 3 %. Le « méta Unleashed »
  // n'était donc qu'un méta chinois, et les Légendes surtout jouées en Occident
  // n'apparaissaient qu'à travers leur top.
  //
  // Deux verdicts sont retournés par le nouveau corpus :
  //   - **Miss Fortune** était en D, « 0,4 %, la pire conversion du set ». Elle
  //     est à 10,7 % sur 394 joueurs, soit la moyenne exacte du format.
  //   - **Vex** était en C pour « piège volume, ça ne se traduit jamais ». Elle
  //     est à 8,6 % sur 537 joueurs, indistinguable de la moyenne.
  // Les deux étaient des artefacts de la publication, pas des faits de jeu.
  //
  // Conversion moyenne du format : 10,3 %. La coupe est proportionnelle, 10 % du
  // champ de chaque tournoi, jamais un Top 8 fixe : un Top 8 sur 128 joueurs vaut
  // 6,3 % du champ, sur 1 807 il en vaut 0,4 %.
  //
  // Règle du S : seul y entre l'écart qui tient un test binomial (p < 0,05), avec
  // un échantillon de plus de mille joueurs. Cinq Légendes passent le test ;
  // Annie et Sivir le passent aussi mais sur trois à cinq fois moins de monde,
  // elles sont donc en A.

  { legendName: "Master Yi, Wuju Bladesman", tier: "S", comment: "1 471 joueurs, 16,7 % de conversion contre 10,3 % pour le format (p < 0,001), et 7 titres. Le plus joué du set ET le mieux converti : c'est rare, et ça se voit." },
  { legendName: "Irelia, Blade Dancer", tier: "S", comment: "1 149 joueurs, 14,9 % (p < 0,001), 9 titres, le record du set. A gagné le S3 National Open, dont la finale opposait deux Irelia." },
  { legendName: "Diana, Scorn of the Moon", tier: "S", comment: "1 009 joueurs, 14,8 % (p < 0,001), 3 titres dont Vancouver. La plus régulière des trois." },

  { legendName: "Annie, Dark Child", tier: "A", assume: "l'écart tient, mais sur cinq fois moins de monde que le trio de tête", comment: "15,3 % sur 274 joueurs (p = 0,010) et 3 titres : l'écart tient, mais sur quatre fois moins de monde que le trio de tête. Aggro Chaos/Fureur qui reste sous-jouée." },
  { legendName: "Sivir, Battle Mistress", tier: "A", assume: "l'écart tient, mais sur trois fois moins de monde que le trio de tête", comment: "13,4 % sur 432 joueurs (p = 0,040), 2 titres. Rampe Aurora, la meilleure économie de runes du format." },
  { legendName: "Viktor, Herald of the Arcane", tier: "A", comment: "12,3 % sur 456 joueurs. Au-dessus de la moyenne sans que l'écart tienne un test. Contrôle Esprit/Ordre." },
  { legendName: "Rek'Sai, Void Burrower", tier: "A", comment: "12,2 % sur 188 joueurs. 3e à Tianjin, 5e au National, Top 8 à Utrecht. Peu jouée, elle rend." },
  { legendName: "Ezreal, Prodigal Explorer", tier: "A", comment: "11,9 % sur 302 joueurs, 3e à Hartford. Contrôle Chaos/Esprit exigeant." },
  { legendName: "Draven, Glorious Executioner", tier: "A", comment: "11,6 % sur 292 joueurs. Aggro Chaos/Fureur, sans titre en Unleashed mais régulier en coupe." },
  { legendName: "Sett, The Boss", tier: "A", comment: "11,5 % sur 278 joueurs et 3 titres. Midrange Corps/Ordre." },
  { legendName: "LeBlanc, Deceiver", tier: "A", comment: "11,5 % sur 869 joueurs, 2 titres. Quatrième du set en présence, et au-dessus de la moyenne : le relevé de juillet la faisait tomber en B sur un corpus qui la voyait mal." },
  { legendName: "Fiora, Grand Duelist", tier: "A", comment: "11,3 % sur 477 joueurs, 3 titres. Midrange Corps/Ordre." },

  { legendName: "Lux, Lady of Luminosity", tier: "B", comment: "11,3 % sur 177 joueurs. Au-dessus de la moyenne, sur un échantillon court." },
  { legendName: "Azir, Emperor of the Sands", tier: "B", comment: "10,8 % sur 526 joueurs, 2 titres dont Utrecht. La moyenne du format, à la décimale." },
  { legendName: "Miss Fortune, Bounty Hunter", tier: "B", comment: "10,7 % sur 394 joueurs. Elle était classée D avec « 0,4 %, la pire du set » : c'était un artefact du corpus, elle est à la moyenne." },
  { legendName: "Rengar, Pridestalker", tier: "B", comment: "9,8 % sur 348 joueurs, finaliste de Vancouver." },
  { legendName: "Darius, Hand of Noxus", tier: "B", comment: "9,8 % sur 123 joueurs. Aggro Corps/Fureur, Top 8 à Utrecht." },
  { legendName: "Kai'Sa, Daughter of the Void", tier: "B", comment: "9,6 % sur 408 joueurs, aucun titre en Unleashed. La reine d'Origines tient sans dominer." },
  { legendName: "Lillia, Bashful Bloom", tier: "B", comment: "8,8 % sur 489 joueurs, 1 titre. Contrôle tempo Calme/Esprit." },
  { legendName: "Vex, Gloomist", tier: "B", comment: "8,6 % sur 537 joueurs. Elle était en C pour « piège volume » : l'écart à la moyenne ne tient aucun test. Le verdict venait du corpus, pas du jeu." },
  { legendName: "Kha'Zix, Voidreaver", tier: "B", comment: "8,1 % sur 357 joueurs. Aggro combo, un cran sous la moyenne." },
  { legendName: "Teemo, Swift Scout", tier: "B", comment: "8,0 % sur 199 joueurs. Sous la moyenne, sans que l'écart tienne." },
  { legendName: "Lucian, Purifier", tier: "B", comment: "7,3 % sur 151 joueurs. Échantillon court, écart non établi." },

  { legendName: "Pyke, Bloodharbor Ripper", tier: "C", comment: "7,0 % sur 345 joueurs, écart en dessous établi (p = 0,041). 4e à Tianjin, 8e à Hartford, mais rien de régulier." },
  { legendName: "Ornn, Fire Below the Mountain", tier: "C", comment: "5,6 % sur 251 joueurs, écart établi (p = 0,012)." },
  { legendName: "Poppy, Keeper of the Hammer", tier: "C", comment: "5,4 % sur 166 joueurs, écart établi (p = 0,040)." },
  { legendName: "Jax, Grandmaster At Arms", tier: "C", comment: "4,5 % sur 133 joueurs, écart établi (p = 0,022)." },
  { legendName: "Vi, Piltover Enforcer", tier: "C", comment: "4,1 % sur 172 joueurs, écart établi (p = 0,004)." },
  { legendName: "Volibear, Relentless Storm", tier: "C", comment: "3,9 % sur 180 joueurs, écart établi (p = 0,003). Rampe midrange." },
  { legendName: "Master Yi, Wuju Master", tier: "C", comment: "3,7 % sur 164 joueurs, écart établi. À ne pas confondre avec le Wuju Bladesman, qui est en S." },

  { legendName: "Jhin, Virtuoso", tier: "D", comment: "2,4 % sur 210 joueurs, écart établi (p < 0,001)." },
  { legendName: "Jinx, Loose Cannon", tier: "D", comment: "2,4 % sur 168 joueurs, écart établi (p < 0,001). Aggro Chaos/Fureur." },
  { legendName: "Yasuo, Unforgiven", tier: "D", comment: "2,4 % sur 170 joueurs, écart établi (p < 0,001)." },
  { legendName: "Garen, Might of Demacia", tier: "D", comment: "1,9 % sur 106 joueurs, écart établi (p = 0,002)." },
  { legendName: "Ahri, Nine-Tailed Fox", tier: "D", comment: "1,8 % sur 279 joueurs, écart établi (p < 0,001). Elle est bien plus jouée que le relevé de juillet ne le montrait, mais elle ne convertit pas." },
  { legendName: "Leona, Radiant Dawn", tier: "D", comment: "0,9 % sur 227 joueurs : 2 places en coupe sur toute la période." },
  { legendName: "Ivern, Green Father", tier: "D", comment: "0,6 % sur 160 joueurs, une seule place en coupe." },
  { legendName: "Lee Sin, Blind Monk", tier: "D", comment: "127 joueurs, zéro place en coupe." },
  { legendName: "Renata Glasc, Chem-Baroness", tier: "D", comment: "107 joueurs, zéro place en coupe." },
  { legendName: "Rumble, Mechanized Menace", tier: "D", comment: "108 joueurs, zéro place en coupe." },
];

// Recalculé le 21 juillet 2026 sur 23 780 decks classés toutes ères (Origins + Spiritforged + Unleashed),
// classements complets de Hartford et du S3 National Open inclus. Taux de Top 8 moyen = 3,23 %.
// Commande : python -X utf8 scripts/tier-unleashed.py Global
export const globalTier: TierEntry[] = [
  // Relevé du 22 décembre 2026, toutes ères confondues : **55 374 joueurs classés
  // sur 178 tournois**, dont 97 au classement complet scrapé. Chiffres par
  // `npx tsx scripts/tier-stats.mts tous 0.10 100`, titres par `bilanParLegende`
  // de `corpus-tournois.ts`. Conversion moyenne : 10,1 %, sur une coupe
  // proportionnelle à 10 % du champ de chaque tournoi.
  //
  // Lire ce classement pour ce qu'il est : un cumul d'Origines à Radiance, cinq
  // formats qui n'ont ni la même liste de cartes ni les mêmes bans. Une Légende
  // n'a pas la même puissance dans chacun, et une moyenne sur cinq ères ne
  // remplace pas la tier list du format en cours. Pour jouer aujourd'hui, c'est
  // la tier list Radiance qui compte.
  //
  // Neuf écarts tiennent un test binomial au-dessus de la moyenne, et les neuf
  // sont en S. Riven y est entrée le 7 novembre, sur un seul set. Annie
  // (p = 0,048) s'y tient de justesse : un p juste sous 0,05 ne tient pas toujours
  // d'un relevé à l'autre. Lillia, repassée en C le 7 novembre, l'a montré : elle
  // tenait le test en dessous (p = 0,049), elle ne le tient plus le 10 (p = 0,074).
  // Le 22 novembre, lettres inchangées : les neuf écarts au-dessus tiennent toujours.
  // Le 7 décembre aussi, après Budapest, Hangzhou et le Regional Open de Qingdao ;
  // Annie tient à p = 0,032. Le 14 décembre, après les épreuves annexes de Qingdao et
  // les City Challenge du 12, lettres inchangées. Le 22 décembre, après Las Vegas et
  // Mexico, inchangées aussi ; Nasus ne tient plus le test en dessous (p = 0,065).

  { legendName: "Riven, The Exile", tier: "S", comment: "1 120 joueurs, tous sur Radiance, et 17,2 % de conversion, la meilleure jamais mesurée après celle de Kennen, et 9 titres. Un seul set : il est trop tôt pour dire qu'elle domine le jeu, et le ban du 23 novembre l'a fait reculer." },
  { legendName: "Master Yi, Wuju Bladesman", tier: "S", comment: "4 991 joueurs, la Légende la plus jouée de l'histoire du jeu (9,0 % du champ toutes ères), 13,7 % de conversion et 23 titres. Présente et gagnante d'Origines à Radiance." },
  { legendName: "Draven, Glorious Executioner", tier: "S", comment: "2 431 joueurs, 15,8 % de conversion, 14 titres. Meilleure conversion des grosses Légendes. Roi du Spiritforged, où il signe l'essentiel de ses titres." },
  { legendName: "Irelia, Blade Dancer", tier: "S", comment: "3 875 joueurs, 14,2 % de conversion, 16 titres, dont la City Challenge de Shenyang du 31 octobre. Tempo équipement, régulière d'un set à l'autre." },
  { legendName: "Kai'Sa, Daughter of the Void", tier: "S", comment: "4 541 joueurs, 11,5 % de conversion, 20 titres. Reine d'Origines (8,2 % du champ toutes ères à elle seule), toujours jouée en Radiance, où elle gagne deux City Challenge de Pékin." },
  { legendName: "Kennen, Heart of the Tempest", tier: "S", comment: "2 187 joueurs, 18,2 % de conversion, 18 titres, sur deux sets seulement. Domine Vendetta, et gagne en Radiance les Regional Championship d'Europe et d'Amérique du Nord, les Regional Open de Ningbo et de Qingdao, et des City Challenge." },
  { legendName: "Diana, Scorn of the Moon", tier: "S", comment: "1 949 joueurs, 12,2 % de conversion, 10 titres, dont le Showdown de Melbourne et l'épreuve annexe A du Regional Open de Qingdao. Apparue en Déchaînement, immédiatement au sommet." },
  { legendName: "Annie, Dark Child", tier: "S", comment: "781 joueurs, 12,4 % de conversion, 5 titres. Au-dessus de la moyenne dans les quatre sets, et toujours sous-jouée. Elle passe le seuil statistique de justesse (p = 0,032) : un rang à revérifier au prochain relevé." },
  { legendName: "LeBlanc, Deceiver", tier: "S", comment: "1 805 joueurs, 12,1 %, 4 titres, dont la City Challenge de Wuhan du 8 novembre. Moteur d'Agonie. Son écart tient le test depuis Singapour (p = 0,006)." },

  { legendName: "Sivir, Battle Mistress", tier: "A", comment: "761 joueurs, 11,2 %, 2 titres. Rampe Aurora." },
  { legendName: "Rengar, Pridestalker", tier: "A", comment: "1 216 joueurs, 11,8 %, 4 titres, dont le Regional Qualifier de Los Angeles et le City Challenge de Shanghai du 3 octobre." },
  { legendName: "Darius, Hand of Noxus", tier: "A", comment: "420 joueurs, 11,0 %, jamais titré. Aggro Corps/Furie régulier en coupe." },
  { legendName: "Ezreal, Prodigal Explorer", tier: "A", comment: "1 137 joueurs, 10,0 %, 1 titre, la City Challenge de Shenzhen du 12 décembre. Pile la moyenne du jeu toutes ères. En Vendetta il convertit mieux (11,8 %), sans que l'écart tienne le test." },

  { legendName: "Azir, Emperor of the Sands", tier: "B", comment: "1 681 joueurs, 10,1 %, 7 titres dont Utrecht, Lille et le National Open de Chengdu." },
  { legendName: "Jayce, Defender of Tomorrow", tier: "B", comment: "984 joueurs, 9,1 %, 1 titre. Vendetta et Radiance seulement." },
  { legendName: "Rek'Sai, Void Burrower", tier: "B", comment: "1 351 joueurs, 9,8 %, 2 titres." },
  { legendName: "Viktor, Herald of the Arcane", tier: "B", comment: "2 101 joueurs, 9,2 %, 4 titres. Beaucoup joué, jamais dominant." },
  { legendName: "Miss Fortune, Bounty Hunter", tier: "B", comment: "932 joueurs, 9,2 %, 1 titre. Elle valait mieux que le D que les anciens relevés lui donnaient." },
  { legendName: "Fiora, Grand Duelist", tier: "B", comment: "1 684 joueurs, 9,3 %, 8 titres, dont la City Challenge de Shanghai du 12 décembre. Midrange Corps/Ordre." },
  { legendName: "Kha'Zix, Voidreaver", tier: "B", comment: "869 joueurs, 9,3 %, 1 titre, la City Challenge de Hangzhou du 7 novembre." },
  { legendName: "Sett, The Boss", tier: "B", comment: "979 joueurs, 9,8 % mais 8 titres : il gagne plus qu'il ne place." },
  { legendName: "Vex, Gloomist", tier: "B", comment: "1 501 joueurs, 10,9 %, 4 titres, dont les City Challenge de Fuzhou du 31 octobre et de Guangzhou du 8 novembre et du 12 décembre. Au-dessus de la moyenne depuis le ban, écart non établi toutes ères (p = 0,28)." },
  { legendName: "Lucian, Purifier", tier: "B", comment: "587 joueurs, 7,8 %. Sous la moyenne, écart non établi (p = 0,074)." },

  { legendName: "Lillia, Bashful Bloom", tier: "C", comment: "1 284 joueurs, 9,7 %, 7 titres, dont les City Challenge de Chengdu et de Hangzhou et les épreuves annexes B et C de Qingdao, toutes d'après le ban. Sous la moyenne, écart non établi (p = 0,64)." },
  { legendName: "Lux, Lady of Luminosity", tier: "C", comment: "477 joueurs, 6,7 %, écart établi (p = 0,012)." },
  { legendName: "Teemo, Swift Scout", tier: "C", comment: "749 joueurs, 6,8 %, écart établi (p = 0,002)." },
  { legendName: "Akali, Rogue Assassin", tier: "C", comment: "1 008 joueurs, 7,6 %, écart établi (p = 0,009), et pourtant 4 titres : Singapour, le Regional Open de Shenyang, les City Challenge de Shanghai et de Guangzhou du 27 septembre. Vendetta et Radiance." },
  { legendName: "Pyke, Bloodharbor Ripper", tier: "C", comment: "675 joueurs, 4,9 %, écart établi (p < 0,001)." },
  { legendName: "Nasus, Curator of the Sands", tier: "C", comment: "882 joueurs, 8,2 %, 4 titres, dont le Showdown de Mexico. Sous la moyenne, écart qui n'est plus établi (p = 0,065) : il convertit mieux depuis le ban. Vendetta et Radiance." },
  { legendName: "Poppy, Keeper of the Hammer", tier: "C", comment: "347 joueurs, 3,5 %, écart établi (p < 0,001)." },
  { legendName: "Ornn, Fire Below the Mountain", tier: "C", comment: "1 019 joueurs, 6,1 %, écart établi, mais 2 titres : Barcelone, le plus gros tournoi jamais joué, et le Showdown de Budapest." },
  { legendName: "Jax, Grandmaster At Arms", tier: "C", comment: "457 joueurs, 3,9 %, écart établi (p < 0,001)." },

  { legendName: "Ahri, Nine-Tailed Fox", tier: "D", comment: "843 joueurs, 4,2 %, 1 titre, écart établi (p < 0,001). Beaucoup jouée sur trois sets, presque jamais récompensée." },
  { legendName: "Lee Sin, Blind Monk", tier: "D", comment: "380 joueurs, 4,2 %, écart établi (p < 0,001)." },
  { legendName: "Master Yi, Wuju Master", tier: "D", comment: "452 joueurs, 2,7 %, écart établi. À ne pas confondre avec le Wuju Bladesman, qui est en S." },
  { legendName: "Volibear, Relentless Storm", tier: "D", comment: "456 joueurs, 3,5 %, écart établi (p < 0,001)." },
  { legendName: "Vi, Piltover Enforcer", tier: "D", comment: "441 joueurs, 2,7 %, écart établi (p < 0,001)." },
  { legendName: "Mel, Soul's Reflection", tier: "D", comment: "349 joueurs, 2,9 %, écart établi (p < 0,001). Vendetta et Radiance." },
  { legendName: "Yasuo, Unforgiven", tier: "D", comment: "530 joueurs, 2,8 %, 1 titre, écart établi (p < 0,001)." },
  { legendName: "Zed, Master of Shadows", tier: "D", comment: "251 joueurs, 3,2 %, écart établi (p < 0,001). Vendetta et Radiance." },
  { legendName: "Jinx, Loose Cannon", tier: "D", comment: "457 joueurs, 2,4 %, 1 titre, écart établi (p < 0,001)." },
  { legendName: "Jhin, Virtuoso", tier: "D", comment: "443 joueurs, 2,9 %, écart établi (p < 0,001)." },
  { legendName: "Leona, Radiant Dawn", tier: "D", comment: "507 joueurs, 1,4 %, écart établi (p < 0,001)." },
  { legendName: "Rumble, Mechanized Menace", tier: "D", comment: "482 joueurs, 1,0 %, écart établi (p < 0,001)." },
  { legendName: "Ivern, Green Father", tier: "D", comment: "410 joueurs, quatre places en coupe sur toute l'histoire du jeu." },
  { legendName: "Garen, Might of Demacia", tier: "D", comment: "213 joueurs, 0,9 %, écart établi (p < 0,001)." },
  { legendName: "Ambessa, Matriarch of War", tier: "D", comment: "240 joueurs, une seule place en coupe, écart établi (p < 0,001). Vendetta et Radiance." },
  { legendName: "Renata Glasc, Chem-Baroness", tier: "D", comment: "338 joueurs, zéro place en coupe sur toute l'histoire du jeu." },
  { legendName: "Shen, Eye of Twilight", tier: "D", comment: "222 joueurs, zéro place en coupe. Vendetta et Radiance." },
  { legendName: "Renekton, Butcher of the Sands", tier: "D", comment: "149 joueurs, deux places en coupe. Vendetta et Radiance." },
];

export const vendettaTier: TierEntry[] = [
  // Relevé du 7 octobre 2026, sur le CLASSEMENT COMPLET de 46 tournois
  // Vendetta : 13 494 joueurs classés, dont les Regional Qualifier de Barcelone
  // (2 127), de Los Angeles (1 966) et de Singapour (1 883), les Regional Open de
  // Wuhan (1 242) et de Shenyang (1 148), le Showdown d'Ottawa (579) et 40 autres
  // épreuves chinoises. Corpus produit par `scripts/classements-tournois.mts`,
  // chiffres par `scripts/tier-stats.mts`.
  //
  // Deux choix de méthode qui comptent :
  //
  // 1. On compte les JOUEURS CLASSÉS, pas les decklists publiées. Sur Barcelone,
  //    106 listes publiées pour 2 127 joueurs, sur Singapour 38 pour 1 883 : ce
  //    sont ceux qui performent qui publient, donc compter les listes gonflerait
  //    la conversion des Légendes populaires. Une liste incomplète reste écartée
  //    de la publication, mais elle dit quand même quelle Légende a joué et à
  //    quelle place.
  // 2. La coupe est PROPORTIONNELLE, 10 % du champ de chaque tournoi. Un Top 8
  //    sur 128 joueurs vaut 6,3 % du champ, sur 2 127 il vaut 0,4 % : les mêler
  //    revenait à noter deux formats sur le même barème.
  //
  // Conversion moyenne du format : 9,9 %.
  //
  // Règle du S : seul y entre l'écart qui tient un test binomial (p < 0,05).
  // Irelia en sort au relevé de Singapour (p = 0,055) après y être entrée avec
  // Wuhan (p = 0,041), et y revient au relevé du 30 septembre (p = 0,013), avec
  // Los Angeles et les City Challenge chinoises du 26 et du 27. LeBlanc y entre à
  // Singapour et s'y installe (p = 0,005). Ezreal y entre au relevé de Shenyang
  // (p = 0,022), après l'avoir raté de peu (p = 0,055), et en sort au relevé du
  // 7 octobre (p = 0,052). Rengar y entre au relevé
  // du 20 septembre (p = 0,029), après trois relevés au-dessus de la moyenne sans
  // jamais tenir le test. Les rangs A à D restent un classement
  // de lecture, pas un résultat de calcul. Le dire plutôt que le maquiller en science.
  //
  // Les Légendes d'Origines sont en bas parce qu'elles n'ont plus de Best-Of à
  // gagner, pas parce qu'elles sont faibles : quand la rotation retire une
  // Légende de la liste des prix, la salle la range avec. Leur part de champ ne
  // mesure plus rien.

  { legendName: "Kennen, Heart of the Tempest", tier: "S", comment: "La Légende de la période : 1 547 joueurs, 18,8 % de conversion contre 9,9 % pour le format, 10 titres, dont les City Challenge de Shanghai et de Guangzhou du 19 septembre. Finaliste à Barcelone et à Singapour, où il prend quatre des huit places du Top 8." },
  { legendName: "Master Yi, Wuju Bladesman", tier: "S", comment: "1 220 joueurs, 13,8 % de conversion (p < 0,001), 7 titres, le deuxième total du format, dont le City Challenge de Chengdu du 2 octobre. Le plus régulier : il place partout, dans les deux hémisphères." },
  { legendName: "LeBlanc, Deceiver", tier: "S", comment: "668 joueurs, 13,3 % de conversion, et l'écart tient le test (p = 0,004). Un premier titre, au City Challenge de Chongqing du 26 septembre : jusque-là elle plaçait sans gagner." },
  { legendName: "Rengar, Pridestalker", tier: "S", comment: "13,3 % sur 602 joueurs (p = 0,008), 3 titres : le Showdown d'Ottawa, le Regional Qualifier de Los Angeles et le City Challenge de Shanghai du 3 octobre." },
  { legendName: "Irelia, Blade Dancer", tier: "S", comment: "1 267 joueurs, 13,0 % (p < 0,001), 2 titres dont le Regional Open de Wuhan, et la finale de Los Angeles. La Légende la plus jouée du National Open de Chengdu (194 joueurs), et l'écart tient le test plus nettement qu'au dernier relevé." },

  { legendName: "Ezreal, Prodigal Explorer", tier: "A", comment: "347 joueurs, 11,8 % de conversion, la sixième du format, mais l'écart ne tient pas le test (p = 0,242). Sorti du S au relevé du 7 octobre. Sans titre." },
  { legendName: "Azir, Emperor of the Sands", tier: "A", comment: "11,3 % sur 635 joueurs, 4 titres, dont le National Open de Chengdu et les City Challenge de Shanghai du 5 septembre et de Fuzhou du 27. Deux Azir dans le Top 4 de Los Angeles." },
  { legendName: "Rek'sai, Void Burrower", tier: "A", comment: "619 joueurs, 10,0 %, 1 titre, au City Challenge de Shanghai du 7 octobre. Solide partout, dominante nulle part." },
  { legendName: "Draven, Glorious Executioner", tier: "A", comment: "9,3 % sur 387 joueurs, 1 titre. Retombé à la moyenne du format." },

  { legendName: "Kha'Zix, Voidreaver", tier: "B", comment: "349 joueurs, 11,5 %. Au-dessus de la moyenne, sans que l'écart tienne (p = 0,324). Cinquième du National Open de Chengdu." },
  { legendName: "Jayce, Defender of Tomorrow", tier: "B", comment: "791 joueurs, 8,7 %, 1 titre, à l'épreuve annexe A du National Open de Chengdu. Un peu sous la moyenne du format, sans que l'écart tienne (p = 0,284)." },
  { legendName: "Diana, Scorn of the Moon", tier: "B", comment: "556 joueurs, 8,1 %, mais 5 titres : sous la moyenne en coupe, et pourtant le troisième total de victoires du format. Elle gagne plus qu'elle ne place." },
  { legendName: "Fiora, Grand Duelist", tier: "B", comment: "575 joueurs, 9,0 %, 3 titres : deux au City Challenge de Nanjing (15 août et 26 septembre), un à celui de Guangzhou du 1er octobre. La moyenne du format, ou presque." },
  { legendName: "Kai'Sa, Daughter of the Void", tier: "B", comment: "498 joueurs mais 8,4 %, pour 2 titres : très présente en Chine, presque absente à Barcelone et à Singapour. Le méta n'est pas le même des deux côtés." },
  { legendName: "Lillia, Bashful Bloom", tier: "B", comment: "372 joueurs, 7,3 %, 2 titres, dont l'épreuve annexe B du National Open de Chengdu. En dessous, mais l'écart ne tient plus le test (p = 0,098)." },
  { legendName: "Ornn, Fire Below the Mountain", tier: "B", comment: "Vainqueur de Barcelone avec 2,7 % du champ, Top 8 à Los Angeles. Sa conversion reste basse, 7,6 % sur 433 joueurs, sans que l'écart en dessous tienne (p = 0,126) : un titre n'est toujours pas une tendance." },
  { legendName: "Viktor, Herald of the Arcane", tier: "B", comment: "197 joueurs, 8,1 %. Sous la moyenne, sans que l'écart tienne (p = 0,474)." },

  { legendName: "Sivir, Battle Mistress", tier: "C", comment: "9,4 % de conversion sur 128 joueurs, sans que l'écart tienne (p = 1,000). La moyenne, sur un petit échantillon." },
  { legendName: "Lux, Lady of Luminosity", tier: "C", comment: "52 joueurs, 9,6 %. Échantillon trop mince pour en tirer un rang." },
  { legendName: "Annie, Dark Child", tier: "C", comment: "38 joueurs. Rien de mesurable." },
  { legendName: "Vex, Gloomist", tier: "C", comment: "455 joueurs, 11,2 %, 1 titre, au City Challenge de Hangzhou du 19 septembre, et la finale du National Open de Chengdu. Au-dessus de la moyenne, sans que l'écart tienne (p = 0,346)." },
  { legendName: "Lucian, Purifier", tier: "C", comment: "159 joueurs, 7,5 %. Trop peu pour trancher, assez pour douter." },
  { legendName: "Akali, Rogue Assassin", tier: "C", comment: "4 titres, à Singapour avec Gorica, au Regional Open de Shenyang et aux City Challenge de Shanghai et de Guangzhou du 27 septembre, et pourtant 7,6 % de conversion sur 792 joueurs : l'écart en dessous tient le test (p = 0,028). Elle gagne, elle ne place pas." },
  { legendName: "Nasus, Curator of the Sands", tier: "C", comment: "519 joueurs pour 5,6 % : l'écart en dessous est établi (p < 0,001). Beaucoup jouée, peu récompensée, malgré 2 titres et une troisième place au National Open de Chengdu." },
  { legendName: "Sett, The Boss", tier: "C", comment: "33 joueurs sur 15 642. Le format l'a oubliée." },
  { legendName: "Poppy, Keeper of the Hammer", tier: "C", comment: "103 joueurs, deux places en coupe. Écart en dessous établi (p = 0,003)." },

  { legendName: "Mel, Soul's Reflection", tier: "D", comment: "234 joueurs, 3,0 %. Écart en dessous établi (p < 0,001)." },
  { legendName: "Master Yi, Wuju Master", tier: "D", comment: "170 joueurs, 2,9 %, écart établi (p = 0,001). À ne pas confondre avec le Wuju Bladesman, qui est en S." },
  { legendName: "Jhin, Virtuoso", tier: "D", comment: "148 joueurs, six places en coupe, 4,1 %. Sous la moyenne, et l'écart tient de nouveau le test (p = 0,013)." },
  { legendName: "Pyke, Bloodharbor Ripper", tier: "D", comment: "217 joueurs, 2,3 %. Écart établi (p < 0,001)." },
  { legendName: "Zed, Master of Shadows", tier: "D", comment: "170 joueurs, 1,8 %, trois places en coupe sur toute la période. Écart établi (p < 0,001)." },
  { legendName: "Vi, Piltover Enforcer", tier: "D", comment: "168 joueurs, trois places en coupe. Écart établi (p < 0,001)." },
  { legendName: "Ambessa, Matriarch of War", tier: "D", comment: "183 joueurs, une seule place en coupe. Écart établi (p < 0,001)." },
  { legendName: "Rumble, Mechanized Menace", tier: "D", comment: "171 joueurs, une seule place en coupe. Écart établi (p < 0,001)." },
  { legendName: "Jax, Grandmaster At Arms", tier: "D", comment: "153 joueurs, deux places en coupe (p < 0,001)." },
  { legendName: "Ivern, Green Father", tier: "D", comment: "164 joueurs, trois places en coupe (p < 0,001)." },
  { legendName: "Shen, Eye of Twilight", tier: "D", comment: "159 joueurs, zéro place en coupe (p < 0,001). Des Best-Of, jamais une place en coupe." },
  { legendName: "Renata Glasc, Chem-Baroness", tier: "D", comment: "126 joueurs, zéro place en coupe (p < 0,001)." },
  { legendName: "Renekton, Butcher of the Sands", tier: "D", comment: "97 joueurs, deux places en coupe (p = 0,006)." },

  { legendName: "Leona, Radiant Dawn", tier: "D", comment: "29 joueurs sur toute la période. Légende d'Origines : plus de Best-Of à gagner avec elle, donc plus personne pour la jouer. Sa place ici ne dit pas sa puissance." },
  { legendName: "Teemo, Swift Scout", tier: "D", comment: "28 joueurs. Même cause que Leona : la rotation l'a sortie de la liste des prix." },
  { legendName: "Miss Fortune, Bounty Hunter", tier: "D", comment: "12 joueurs. Origines, hors rotation." },
  { legendName: "Volibear, Relentless Storm", tier: "D", comment: "16 joueurs. Origines, hors rotation." },
  { legendName: "Ahri, Nine-Tailed Fox", tier: "D", comment: "25 joueurs. Origines, hors rotation." },
  { legendName: "Yasuo, Unforgiven", tier: "D", comment: "11 joueurs. Origines, hors rotation." },
  { legendName: "Jinx, Loose Cannon", tier: "D", comment: "6 joueurs. Origines, hors rotation." },
  { legendName: "Darius, Hand of Noxus", tier: "D", comment: "4 joueurs. Origines, hors rotation." },
  { legendName: "Lee Sin, Blind Monk", tier: "D", comment: "6 joueurs sur 13 494. Origines, hors rotation." },
];

export const radianceTier: TierEntry[] = [
  // AVANT le ban du 23 novembre 2026, gelée telle quelle (choix d'Allan, 30 novembre),
  // seedée sous « Tier List Radiance avant le ban ». L'avis qui la date sur la page est
  // `AVIS_TIER_LIST` (src/lib/apres-ban.ts).
  // Relevé du 10 novembre 2026, sur le CLASSEMENT COMPLET des seize premiers
  // tournois Radiance : les Showdowns de Sacramento (719 classés) et de Melbourne
  // (239), le Regional Championship d'Europe (309), et les treize City Challenge
  // S5 de hexgate du 31 octobre au 8 novembre (1 560), 2 827 joueurs. Même méthode que Vendetta : joueurs classés, coupe à 10 %
  // du champ de chaque tournoi. Chiffres par
  // `scripts/tier-stats.mts Radiance 0.10 15`.
  //
  // Conversion moyenne du format : 9,9 %.
  //
  // Seuil abaissé à 15 joueurs (40 ailleurs) : à 40, trop peu de Légendes
  // passaient. Lettres du 26 octobre gardées, cinq Légendes ajoutées (Rek'Sai,
  // Irelia, Kha'Zix, Azir, Mel), validées par Allan le 31 octobre. Riven et Kennen
  // tiennent le test au-dessus, Mordekaiser et Seraphine en dessous ; tout le reste
  // est une lecture, à revoir à chaque tournoi. Les 18 Légendes sous 15 joueurs n'y
  // sont pas, dont Ambessa et Renekton (14 chacune).
  //
  // Le 7 novembre, à la demande d'Allan (« fais pour la tier list »), trois lettres
  // suivent la règle déjà posée : S pour un écart établi au-dessus, la lettre des
  // voisins de conversion pour le reste. Diana passe de A à S, Master Yi, Wuju
  // Bladesman de C à B (10,8 %, entre Akali et Rengar), et Viktor, qui passe le
  // seuil avec 19 joueurs, entre en C (5,3 %, à côté de Jhin).
  //
  // Le 8 novembre, chiffres refaits, et Allan valide la même règle sur trois
  // lectures. Diana repasse de S à A : son écart ne tient plus le test (p = 0,075).
  // Kha'Zix monte de C à B (9,5 %, à côté de Rengar à 10,1 %). Ivern et Volibear
  // passent le seuil (16 et 15 joueurs, aucune place en coupe) et entrent en D.

  //
  // Le 10 novembre, chiffres refaits, et Allan applique la même règle à tout le
  // tableau. Jayce et Lillia montent de C à B (10,4 %, au niveau de Rengar et de
  // Kai'Sa). Kha'Zix descend de B à C (7,4 %, plus près d'Azir que d'Akali), Evelynn
  // de C à D (écart établi en dessous, p = 0,046). Sett et Fiora passent le seuil :
  // Sett entre en A (20,0 % sur 20 joueurs, à côté de Diana), Fiora en D (19
  // joueurs, aucune place en coupe). Chaque lettre est rangée par conversion.
  //
  // Le 18 novembre, chiffres refaits sur 21 tournois (3 351 joueurs classés), lettres
  // inchangées. Trois lectures attendent Allan : Orianna tient maintenant le test en
  // dessous (p = 0,045) et reste en C ; Evelynn ne le tient plus (p = 0,060) et reste
  // en D ; Jayce (12,5 %) passe devant LeBlanc (11,0 %), qui est en A.
  //
  // Le 22 novembre, chiffres refaits sur 23 tournois (5 135 joueurs classés) : entrent le
  // Showdown d'Orlando (526) et le Regional Open de Ningbo (1 258). Lettres inchangées,
  // lectures pour Allan dans HANDOFF.md (LeBlanc en A sous la moyenne, Kha'Zix en C à
  // 10,9 %, Orianna en C avec un écart établi, Vi en B à 5,1 %).

  { legendName: "Riven, The Exile", tier: "S", comment: "983 joueurs, près d'un joueur sur cinq, et 18,3 % de conversion contre 10,0 % pour le format (p < 0,001). Neuf titres : les Showdowns de Sacramento et d'Orlando, l'Invitational de Houston et les City Challenge de Suzhou, de Pékin, de Shenzhen (31 octobre et 14 novembre) et de Guangzhou (1er et 15 novembre). Quatre places du Top 8 à Orlando, dont les deux premières, quatre au Regional Championship d'Europe, deux au Regional Open de Ningbo." },
  { legendName: "Kennen, Heart of the Tempest", tier: "S", comment: "479 joueurs, 16,5 % de conversion (p < 0,001). Cinq titres : le Regional Open de Ningbo, où il prend aussi la cinquième et la septième place, le Regional Championship d'Europe, avec trois places du Top 8, et les City Challenge de Chengdu du 7 novembre, de Nanjing du 14 et de Shanghai du 15." },
  { legendName: "Sett, The Boss", tier: "A", comment: "15,6 % sur 32 joueurs, cinq places en coupe, sans que l'écart tienne le test (p = 0,24). Deuxième à la City Challenge de Pékin du 31 octobre." },
  { legendName: "Diana, Scorn of the Moon", tier: "A", comment: "A gagné le Showdown de Melbourne. 13,2 % de conversion sur 91 joueurs, sans que l'écart tienne le test (p = 0,29)." },
  { legendName: "LeBlanc, Deceiver", tier: "A", comment: "8,5 % sur 117 joueurs, sous la moyenne du format sans que l'écart tienne le test (p = 0,76). A gagné la City Challenge de Wuhan du 8 novembre." },
  { legendName: "Jayce, Defender of Tomorrow", tier: "B", comment: "12,1 % sur 140 joueurs, sans titre. Deuxième à l'Invitational de Houston, septième et huitième au Showdown d'Orlando." },
  { legendName: "Vi, Piltover Enforcer", tier: "B", comment: "5,1 % sur 39 joueurs, deux places en coupe." },
  { legendName: "Rengar, Pridestalker", tier: "B", comment: "7,9 % sur 151 joueurs, trois troisièmes places en City Challenge. Huitième à Sacramento." },
  { legendName: "Kai'Sa, Daughter of the Void", tier: "B", comment: "11,2 % sur 466 joueurs, la troisième Légende la plus jouée du set. A gagné la City Challenge de Pékin du 8 novembre, quatrième au Showdown d'Orlando, cinquième au Regional Championship d'Europe." },
  { legendName: "Vex, Gloomist", tier: "B", comment: "10,9 % sur 192 joueurs. A gagné les City Challenge de Fuzhou du 31 octobre et de Guangzhou du 8 novembre." },
  { legendName: "Rek'Sai, Void Burrower", tier: "B", comment: "10,5 % sur 172 joueurs, la moyenne du format (p = 0,80). Treizième et seizième au Regional Open de Ningbo, quatrième à la City Challenge de Shenzhen du 14 novembre." },
  { legendName: "Lillia, Bashful Bloom", tier: "B", comment: "11,9 % sur 151 joueurs. Deuxième au Regional Open de Ningbo et à la City Challenge de Chengdu du 7 novembre." },
  { legendName: "Akali, Rogue Assassin", tier: "B", comment: "8,6 % sur 128 joueurs, troisième à Sacramento." },
  { legendName: "Master Yi, Wuju Bladesman", tier: "B", comment: "8,3 % sur 204 joueurs. A gagné les City Challenge de Shanghai du 1er et du 7 novembre, sixième au Regional Open de Ningbo." },
  { legendName: "Kha'Zix, Voidreaver", tier: "C", comment: "A gagné la City Challenge de Hangzhou du 7 novembre, troisième au Showdown d'Orlando et quatrième au Regional Open de Ningbo. 10,9 % sur 64 joueurs." },
  { legendName: "Irelia, Blade Dancer", tier: "C", comment: "A gagné la City Challenge de Shenyang, mais 5,9 % de conversion sur 101 joueurs." },
  { legendName: "Azir, Emperor of the Sands", tier: "C", comment: "4,8 % sur 63 joueurs." },
  { legendName: "Viktor, Herald of the Arcane", tier: "C", comment: "4,4 % sur 45 joueurs, mais deuxième au Showdown de Sacramento." },
  { legendName: "Jhin, Virtuoso", tier: "C", comment: "2,4 % sur 41 joueurs, une place en coupe." },
  { legendName: "Nasus, Curator of the Sands", tier: "C", comment: "7,5 % sur 106 joueurs." },
  { legendName: "Ekko, Boy Who Shattered Time", tier: "C", comment: "4,1 % sur 73 joueurs." },
  { legendName: "Master Yi, Wuju Master", tier: "C", comment: "1,8 % sur 57 joueurs, écart établi en dessous de justesse (p = 0,042)." },
  { legendName: "Orianna, Lady of Clockwork", tier: "C", comment: "1,6 % sur 127 joueurs, deux places en coupe, écart établi en dessous (p < 0,001)." },
  { legendName: "Evelynn, Agony's Embrace", tier: "D", comment: "179 joueurs, 5,0 %, écart établi en dessous (p = 0,024)." },
  { legendName: "Fiora, Grand Duelist", tier: "D", comment: "37 joueurs, 2,7 %, une place en coupe (neuvième à Nanjing), sans que l'écart tienne le test (p = 0,18)." },
  { legendName: "Mordekaiser, Iron Revenant", tier: "D", comment: "142 joueurs, une seule place en coupe (troisième à Nanjing), écart établi (p < 0,001)." },
  { legendName: "Seraphine, Starry-Eyed Songstress", tier: "D", comment: "108 joueurs, aucune place en coupe, écart établi (p < 0,001)." },
  { legendName: "Jarvan IV, Exemplar of Demacia", tier: "D", comment: "68 joueurs, une place en coupe, écart établi (p = 0,013)." },
  { legendName: "Ziggs, Hexplosives Expert", tier: "D", comment: "65 joueurs, une place en coupe, écart établi (p = 0,020)." },
  { legendName: "Pyke, Bloodharbor Ripper", tier: "D", comment: "57 joueurs, 7,0 %, quatre places en coupe, sans que l'écart tienne le test (p = 0,66)." },
  { legendName: "K'Sante, Pride of Nazumah", tier: "D", comment: "52 joueurs, aucune place en coupe, écart établi (p = 0,009)." },
  { legendName: "Zed, Master of Shadows", tier: "D", comment: "41 joueurs, aucune place en coupe, écart établi de justesse (p = 0,031)." },
  { legendName: "Volibear, Relentless Storm", tier: "D", comment: "28 joueurs, aucune place en coupe, sans que l'écart tienne le test (p = 0,11)." },
  { legendName: "Mel, Soul's Reflection", tier: "D", comment: "43 joueurs, 2,3 %, une place en coupe, sans que l'écart tienne le test (p = 0,12)." },
  { legendName: "Shen, Eye of Twilight", tier: "D", comment: "29 joueurs, aucune place en coupe, sans que l'écart tienne le test (p = 0,11)." },
  { legendName: "Ivern, Green Father", tier: "D", comment: "39 joueurs, aucune place en coupe, écart établi de justesse (p = 0,030)." },
];

export const radianceApresBanTier: TierEntry[] = [
  // APRÈS le ban du 23 novembre 2026, la liste courante depuis le 30 novembre (demande
  // d'Allan). Celle d'avant le ban reste en ligne dans son onglet (`radianceTier`).
  //
  // Changer ce relevé oblige à changer son avis, `AVIS_TIER_LIST` (src/lib/apres-ban.ts).
  //
  // Relevé du 22 décembre 2026 sur les seize tournois Radiance joués depuis le ban :
  // le Regional Championship d'Amérique du Nord (372 classés), le Regional Open S5 de
  // Qingdao (1 113) et ses trois épreuves annexes du 6 décembre, les Showdowns de Manille
  // (497), de Budapest (536) et de Mexico (468), et les City Challenge S5 de Shanghai,
  // Hangzhou, Pékin, Guangzhou et Chengdu (28 et 29 novembre), de Shanghai, Shenzhen et
  // Guangzhou (12 décembre), 4 162 joueurs. Chiffres par
  // `scripts/tier-stats.mts Radiance 0.10 15 --apres-ban`.
  //
  // Conversion moyenne du format : 9,8 %. À Mexico, 51 joueurs n'ont pas de Légende
  // connue : ils sortent du compte, et la coupe s'y prend sur les 468 autres.
  //
  // Règle validée par Allan le 30 novembre : S pour un écart établi au-dessus, la
  // lettre des voisins de conversion pour le reste. A au-dessus de 15 %, B de la
  // moyenne à 15 %, C sous la moyenne, D sans place en coupe ou écart établi en
  // dessous. Le 22 décembre, deux tournois de plus : Nasus tient le test (p = 0,044) et
  // passe en S ; Irelia (p = 0,054), Lillia (p = 0,065) et Master Yi, Wuju Bladesman
  // (p = 0,136) ne le tiennent plus et vont en B ; Fiora passe sous les 15 % (B), Rengar
  // au-dessus (A) ; Azir remonte en B ; Orianna et Mel descendent en D ; Volibear entre.
  //
  // Sous le seuil de 15 joueurs, absentes : Draven, Ahri, Annie, Teemo, Rumble, Lux,
  // Miss Fortune, Lucian, Leona, Yasuo, Jax, Sivir.

  { legendName: "Sett, The Boss", tier: "S", comment: "18,8 % sur 80 joueurs (p = 0,013), la meilleure conversion depuis le ban. Deuxième au Regional Championship d'Amérique du Nord, deuxième et troisième aux épreuves annexes B et C de Qingdao, quatrième à la City Challenge de Shanghai du 28 novembre." },
  { legendName: "Kennen, Heart of the Tempest", tier: "S", comment: "A gagné le Regional Championship d'Amérique du Nord, où il prend aussi la cinquième place, et le Regional Open de Qingdao. 16,6 % sur 151 joueurs (p = 0,009). Troisième aux Showdowns de Mexico et de Manille." },
  { legendName: "Vex, Gloomist", tier: "S", comment: "14,6 % sur 314 joueurs (p = 0,006), la Légende la plus jouée depuis le ban. A gagné la City Challenge de Guangzhou du 12 décembre, septième au Regional Championship d'Amérique du Nord, trois places du Top 8 à la City Challenge de Pékin." },
  { legendName: "Nasus, Curator of the Sands", tier: "S", comment: "Entre en S : 13,8 % sur 254 joueurs, un écart qui tient le test de justesse (p = 0,044). A gagné le Showdown de Mexico et la City Challenge de Shanghai du 28 novembre. Sixième au Regional Championship d'Amérique du Nord, où il était la Légende la plus jouée." },
  { legendName: "Rengar, Pridestalker", tier: "A", comment: "15,0 % sur 113 joueurs, sans que l'écart tienne le test (p = 0,079). Huitième et dixième au Showdown de Mexico, neuvième à Qingdao, cinquième à la City Challenge de Guangzhou du 29 novembre." },
  { legendName: "Irelia, Blade Dancer", tier: "B", comment: "14,7 % sur 150 joueurs : l'écart ne tient plus le test, de peu (p = 0,054). Deuxième au Showdown de Mexico, trois places du Top 8 au Showdown de Budapest, dont la deuxième, deuxième à la City Challenge de Shanghai du 12 décembre." },
  { legendName: "Rek'Sai, Void Burrower", tier: "B", comment: "14,6 % sur 89 joueurs, contre 12,5 % au relevé du 14 décembre. Troisième au Regional Championship d'Amérique du Nord, neuvième au Showdown de Mexico, septième à Shanghai fin novembre et à Guangzhou le 12 décembre." },
  { legendName: "Fiora, Grand Duelist", tier: "B", comment: "13,9 % sur 122 joueurs, sous les 15 % qui la tenaient en A. A gagné la City Challenge de Shanghai du 12 décembre, troisième au Regional Open de Qingdao, cinquième au Showdown de Mexico, huitième au Regional Championship d'Amérique du Nord." },
  { legendName: "Master Yi, Wuju Bladesman", tier: "B", comment: "13,5 % sur 155 joueurs : l'écart ne tient plus le test (p = 0,136). A gagné la City Challenge de Guangzhou du 29 novembre, deuxième et quatrième à l'épreuve annexe C de Qingdao, troisième au Showdown de Budapest, mais une seule place en coupe pour 26 joueurs à Las Vegas et à Mexico." },
  { legendName: "Lillia, Bashful Bloom", tier: "B", comment: "13,3 % sur 271 joueurs : l'écart ne tient plus le test (p = 0,065), malgré quatre titres, les City Challenge de Chengdu et de Hangzhou et les épreuves annexes B et C de Qingdao. Sixième au Showdown de Mexico, mais une seule place en coupe pour 26 joueurs au Regional Championship d'Amérique du Nord." },
  { legendName: "LeBlanc, Deceiver", tier: "B", comment: "12,8 % sur 148 joueurs. Quatrième et septième au Showdown de Mexico, cinquième à la City Challenge de Shenzhen du 12 décembre, septième à celle de Chengdu." },
  { legendName: "Zed, Master of Shadows", tier: "B", comment: "12,5 % sur 40 joueurs, trop peu pour en tirer plus. Huitième à l'épreuve annexe A de Qingdao." },
  { legendName: "Azir, Emperor of the Sands", tier: "B", comment: "11,4 % sur 123 joueurs : il repasse au-dessus de la moyenne. Quatrième au Regional Championship d'Amérique du Nord, quatrième et sixième au Regional Open de Qingdao, troisième à l'épreuve annexe B, quatre places en coupe au Showdown de Mexico." },
  { legendName: "Diana, Scorn of the Moon", tier: "B", comment: "A gagné l'épreuve annexe A de Qingdao, où elle prend aussi la cinquième place ; deuxième et cinquième au Regional Open. 11,0 % sur 290 joueurs, la deuxième Légende la plus jouée depuis le ban." },
  { legendName: "Evelynn, Agony's Embrace", tier: "B", comment: "Première et deuxième au Showdown de Manille, huitième à Hangzhou, onzième à Qingdao. 10,8 % sur 167 joueurs. Elle était en D avant le ban." },
  { legendName: "Ornn, Fire Below the Mountain", tier: "B", comment: "A gagné le Showdown de Budapest. 10,3 % sur 78 joueurs." },
  { legendName: "Riven, The Exile", tier: "C", comment: "8,5 % sur 117 joueurs : le ban l'a frappée, près d'un joueur sur cinq la jouait avant. Quatrième au Showdown de Manille, treizième à celui de Mexico." },
  { legendName: "Jayce, Defender of Tomorrow", tier: "C", comment: "7,8 % sur 51 joueurs. Sixième à la City Challenge de Guangzhou du 29 novembre." },
  { legendName: "Kai'Sa, Daughter of the Void", tier: "C", comment: "A gagné la City Challenge de Pékin, septième aux épreuves annexes A et B de Qingdao, mais 7,3 % sur 206 joueurs, et aucune place en coupe pour 22 joueurs au Regional Championship d'Amérique du Nord." },
  { legendName: "Akali, Rogue Assassin", tier: "C", comment: "6,9 % sur 87 joueurs. Sixième au Showdown de Manille." },
  { legendName: "Mordekaiser, Iron Revenant", tier: "C", comment: "6,0 % sur 116 joueurs. Troisième à la City Challenge de Shenzhen du 12 décembre." },
  { legendName: "Volibear, Relentless Storm", tier: "C", comment: "5,6 % sur 18 joueurs, une place en coupe. Il passe tout juste les quinze joueurs demandés pour entrer dans la liste." },
  { legendName: "Kha'Zix, Voidreaver", tier: "C", comment: "5,2 % sur 97 joueurs. Cinquième à la City Challenge de Pékin." },
  { legendName: "Ezreal, Prodigal Explorer", tier: "C", comment: "A gagné la City Challenge de Shenzhen du 12 décembre, mais 4,9 % sur 41 joueurs." },
  { legendName: "Viktor, Herald of the Arcane", tier: "C", comment: "3,0 % sur 33 joueurs, une place en coupe." },
  { legendName: "Ekko, Boy Who Shattered Time", tier: "C", comment: "2,9 % sur 35 joueurs, une place en coupe." },
  { legendName: "Jhin, Virtuoso", tier: "C", comment: "2,3 % sur 43 joueurs, une place en coupe." },
  { legendName: "Orianna, Lady of Clockwork", tier: "D", comment: "3,8 % sur 104 joueurs : l'écart en dessous tient le test de justesse (p = 0,046)." },
  { legendName: "Mel, Soul's Reflection", tier: "D", comment: "Treizième au Regional Open de Qingdao, où elle prend ses deux places en coupe depuis le ban. 2,8 % sur 71 joueurs : l'écart en dessous tient le test de justesse (p = 0,045)." },
  { legendName: "Seraphine, Starry-Eyed Songstress", tier: "D", comment: "74 joueurs, une place en coupe, la 26e au Showdown de Mexico : l'écart en dessous tient le test (p = 0,009)." },
  { legendName: "Master Yi, Wuju Master", tier: "D", comment: "61 joueurs, aucune place en coupe : l'écart en dessous tient le test (p = 0,004)." },
  { legendName: "Vi, Piltover Enforcer", tier: "D", comment: "62 joueurs, aucune place en coupe (p = 0,004)." },
  { legendName: "Pyke, Bloodharbor Ripper", tier: "D", comment: "55 joueurs, aucune place en coupe (p = 0,006)." },
  { legendName: "Ivern, Green Father", tier: "D", comment: "47 joueurs, aucune place en coupe (p = 0,013)." },
  { legendName: "Jarvan IV, Exemplar of Demacia", tier: "D", comment: "43 joueurs, aucune place en coupe (p = 0,019)." },
  { legendName: "K'Sante, Pride of Nazumah", tier: "D", comment: "43 joueurs, aucune place en coupe (p = 0,019)." },
  { legendName: "Poppy, Keeper of the Hammer", tier: "D", comment: "42 joueurs, aucune place en coupe (p = 0,032)." },
  { legendName: "Shen, Eye of Twilight", tier: "D", comment: "34 joueurs, aucune place en coupe." },
  { legendName: "Renekton, Butcher of the Sands", tier: "D", comment: "28 joueurs, aucune place en coupe." },
  { legendName: "Ziggs, Hexplosives Expert", tier: "D", comment: "27 joueurs, aucune place en coupe." },
  { legendName: "Ambessa, Matriarch of War", tier: "D", comment: "27 joueurs, aucune place en coupe." },
];
