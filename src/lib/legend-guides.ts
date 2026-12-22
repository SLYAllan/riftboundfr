// Guides "Comment jouer" par Légende, en prose HUMAINE.
//
// Source : les champs `bref` / `gagne` / `plan` de scripts/seed-fiche-articles.mts
// (textes écrits à la main, avec références de cartes [[Nom]] et gras **). On les
// recopie ici VERBATIM pour que la page /legendes/[slug] puisse les afficher sans
// importer le script de seed.
//
// Clé = slug de la fiche (le nom de fichier dans data/fiches/, ex. "irelia-blade-dancer"),
// PAS le slug d'article. On dérive : slug d'article "meilleur-deck-irelia-blade-dancer"
// -> "irelia-blade-dancer".

export interface LegendGuide {
  slug: string;
  bref?: string;
  gagne?: string;
  plan?: string;
}

export const LEGEND_GUIDES: Record<string, LegendGuide> = {
  "mel-souls-reflection": {
    slug: "mel-souls-reflection",
    bref: `Mel est un deck **Esprit/Chaos** d'**amplification et de sorts pris à l'adversaire**. Depuis le ban du 23 novembre, 71 joueurs classés sur 11 tournois, 2 dans les 10 % de tête, aucun titre. Le deck est Difficile à piloter.`,
    gagne: `Chaque fois que vous amplifiez une autre carte, Mel s'amplifie aussi. Vous pouvez ensuite la désamplifier et l'épuiser pour retirer 2 Puissance à une unité au combat. **[[Applied Researchers]]** s'amplifie pour 3 énergie et baisse le coût de vos sorts ; **[[Mel, Defiant Soul]]** s'amplifie en défaussant un sort et bannit une unité adverse de 3 Puissance ou moins.

Le deck gagne aussi les échanges de sorts. **[[Rebuttal]]**, dans 98 % des listes, prend le contrôle d'un sort adverse de 4 énergie ou moins si vous payez une Puissance, et le contre sinon.`,
    plan: `**Début de partie.** **[[Rebuttal]]** et **[[Stupefy]]** répondent pour une énergie. **[[Traveling Merchant]]** trie votre main à chaque déplacement.

**Milieu de partie.** **[[Applied Researchers]]** amplifié baisse le coût de vos sorts. **[[Shock Blast]]** inflige 4 à une unité, pour 2 énergie de moins si vous contrôlez quelque chose d'amplifié.

**Fin de partie.** **[[Mel, Defiant Soul]]** bannit une unité adverse. **[[Hwei, Brooding Painter]]** pioche à chaque déplacement.

**Ce qui le bat.** Depuis le ban, 71 joueurs et deux places dans les 10 % de tête, dont la treizième du Regional Open de Qingdao : 2,8 % de conversion, un écart en dessous de la moyenne qui tient le test, de justesse.`,
  },
  "zed-master-of-shadows": {
    slug: "zed-master-of-shadows",
    bref: `Zed est un deck **Furie/Chaos** de **bannissement et de rotation de main** : chaque carte bannie l'amplifie, et il s'en sert pour trier sa main. Depuis le ban du 23 novembre, 40 joueurs classés sur 9 tournois, 5 dans les 10 % de tête (12,5 %), aucun titre. Le deck est Difficile à piloter.`,
    gagne: `Chaque carte que vous bannissez amplifie Zed. Vous pouvez ensuite le désamplifier et l'épuiser pour défausser une carte, puis en piocher une. **[[Runeblade Anvil]]** bannit la carte du dessus de votre deck en arrivant et en partant, et vous laisse la jouer : deux bannissements pour une carte.

**[[Zed, Without a Sound]]**, dans 85 % des listes, pose un Clone d'Ombre à chaque conquête, puis échange sa place avec lui pour frapper ailleurs.`,
    plan: `**Début de partie.** **[[Traveling Merchant]]** échange une carte à chacun de ses déplacements. **[[Runeblade Anvil]]** commence à amplifier Zed.

**Milieu de partie.** **[[Zed, Without a Sound]]** conquiert et laisse son Clone. **[[Perfect Execution]]** prépare une unité et lui donne Assaut 3.

**Fin de partie.** **[[Star-Crossed]]** renvoie en main une unité de chaque camp.

**Ce qui le bat.** Depuis le ban, 40 joueurs seulement : trop peu pour juger ses 12,5 % de conversion.`,
  },
  "ambessa-matriarch-of-war": {
    slug: "ambessa-matriarch-of-war",
    bref: `Ambessa est un deck **Corps/Ordre** d'**amplification** : chaque unité amplifiée la charge, et elle prépare une unité pour un second combat. Depuis le ban du 23 novembre, 27 joueurs classés sur 7 tournois, aucun dans les 10 % de tête, aucun titre. Le deck est de difficulté Moyenne.`,
    gagne: `Chaque fois que vous amplifiez une autre carte, Ambessa s'amplifie aussi. Vous pouvez ensuite la désamplifier, payer une Puissance et l'épuiser pour préparer une unité. Le deck amplifie beaucoup : **[[Legion Marauder]]** pour une énergie, **[[Ambessa, The Wolf]]** pour 3 énergie et une Puissance de Corps, **[[Kayle, Justified]]** jusqu'à trois fois.

**[[Guttural Roar]]** donne +4 Puissance à une unité amplifiée, et **[[Public Execution]]** tue une unité adverse moins forte qu'une des vôtres.`,
    plan: `**Début de partie.** **[[Legion Marauder]]** et **[[Noxian Emissary]]** s'amplifient tôt et chargent la Légende.

**Milieu de partie.** **[[Ambessa, The Wolf]]** amplifiée gagne +3 Puissance et ne subit de dégâts qu'en combat. **[[Punch First]]** et **[[Rampage]]** gagnent les combats.

**Fin de partie.** La Légende prépare l'unité qui vient de gagner pour un second combat. **[[Rengar, Trophy Hunter]]** se pose sur un champ de bataille occupé.

**Ce qui le bat.** Depuis le ban, 27 joueurs seulement et aucun dans les 10 % de tête : trop peu pour juger.`,
  },
  "nasus-curator-of-the-sands": {
    slug: "nasus-curator-of-the-sands",
    bref: `Nasus est un deck **Calme/Esprit** de **gros coûts remboursés** : chaque carte à 7 énergie ou plus lui rend deux runes. Depuis le ban du 23 novembre, 254 joueurs classés sur 15 tournois, 35 dans les 10 % de tête (13,8 %, contre 9,8 % pour le format), et deux titres, le Showdown de Mexico et la City Challenge de Shanghai du 28 novembre. Le deck est de difficulté Moyenne.`,
    gagne: `Quand vous jouez une unité, un équipement ou une capacité qui coûte 7 énergie ou plus, la Légende prépare jusqu'à deux runes. **[[Thousand-Tailed Watcher]]**, dans toutes les listes, coûte 7 et retire 3 Puissance à toutes les unités adverses. **[[The Empyrean]]** en coûte 8 et pioche deux cartes. **[[Steel Paws]]** s'amplifie pour 7 énergie et gagne +7 Puissance.

Au bout, **[[Nasus, Ascended]]**, dans 97 % des listes, a Protection 2. Amplifié pour 8 énergie, il marque un point à chaque conquête.`,
    plan: `**Début de partie.** **[[Scuttle Crab]]** pioche en arrivant. **[[Defy]]**, **[[Stupefy]]** et **[[Discipline]]** répondent pendant le tour adverse.

**Milieu de partie.** **[[Find Your Center]]** pioche et canalise une rune. **[[Steel Paws]]**, amplifié, gagne 7 Puissance, et la Légende vous rend deux runes.

**Fin de partie.** **[[Thousand-Tailed Watcher]]** affaiblit tout le terrain adverse. **[[Nasus, Ascended]]** marque à chaque conquête. **[[Time Warp]]** donne un tour de plus.

**Ce qui le bat.** Les premiers tours : le deck attend ses cartes à 7 énergie. Depuis le ban, 13,8 % de conversion, un écart avec la moyenne qui tient le test de justesse, et deux titres, à Mexico et à Shanghai.`,
  },
  "akali-rogue-assassin": {
    slug: "akali-rogue-assassin",
    bref: `Akali joue en Furie et en Calme. Son archétype : mouvement et retrait ciblé. Le deck est Difficile à piloter. Depuis le ban du 23 novembre, 87 joueurs classés sur 14 tournois, 6 dans les 10 % de tête (6,9 %), aucun titre.`,
    gagne: `La Légende s'épuise pendant votre tour pour ramener une de vos unités engagées à la base, et la remettre prête si elle est amplifiée. En clair : vous retirez votre unité d'un combat perdu avant qu'il ne se résolve. L'unité survit et peut attaquer ailleurs.

Les cartes qui font tourner ce plan : **[[Shuriken Flip]]** (100 % des listes) inflige 2 dégâts et déplace une unité pour une énergie. **[[Defy]]** (100 % des listes) annule le sort adverse. **[[Kai'Sa, Survivor]]** (97 % des listes) pioche à chaque conquête. **[[Akali, Deadly Weapon]]** (88 % des listes) inflige des dégâts à chaque déplacement. Le but : garder la main pleine et ne rien perdre dans un combat perdu.`,
    plan: `**Début de partie.** **[[Scuttle Crab]]** (83 % des listes) occupe le terrain en piochant. **[[Shuriken Flip]]** inflige 2 dégâts et déplace une unité pour une énergie. Vous posez des unités et vous gardez les retraits pour les combats qui comptent.

**Milieu de partie.** **[[Kai'Sa, Survivor]]** pioche à chaque conquête, ce qui garde votre main pleine. La Légende sort votre unité du combat perdu avant qu'il ne se résolve. **[[Long Sword]]** (94 % des listes) s'attache en réaction.

**Fin de partie.** **[[Falling Star]]** inflige 3 dégâts deux fois, et **[[Blitzcrank, Impassive]]** attire une unité adverse sur son champ de bataille. C'est maintenant que le deck doit gagner.

**Ce qui le bat.** Retirer vos unités du combat ne marque aucun point. Depuis le ban, 87 joueurs classés, 6 dans les 10 % de tête (6,9 %, contre 9,8 % pour le format), aucun titre : la meilleure place reste une sixième, à Manille.`,
  },
  "jayce-defender-of-tomorrow": {
    slug: "jayce-defender-of-tomorrow",
    bref: `Jayce est un deck **Esprit/Corps** de **montée en ressources** : il accélère son énergie pour poser de grosses unités, des Dragons pour la plupart, avant l'adversaire. Depuis le ban du 23 novembre, 51 joueurs classés sur 11 tournois, 4 dans les 10 % de tête (7,8 %), aucun titre. Le deck est de difficulté Moyenne.`,
    gagne: `Pour une énergie, la Légende prépare un équipement ; amplifiée, elle en prépare deux. **[[Platewyrm Egg]]** donne 2 énergie une fois amplifié : préparé, il en donne de nouveau. **[[Jayce, Brilliant Inventor]]** prépare lui aussi quelque chose à son arrivée et au premier équipement joué chaque tour.

Ce surplus paie le haut du deck. **[[Herald of Scales]]** baisse de 2 énergie le coût de vos Dragons, **[[Gentle Gemdragon]]** prépare deux runes à chaque Dragon joué, et **[[Elder Dragon]]** rend mortel le moindre dégât que vous infligez.`,
    plan: `**Début de partie.** **[[Platewyrm Egg]]** monte vos ressources. **[[Dredge Up]]** pioche, puis se rejoue depuis la défausse grâce à Flux.

**Milieu de partie.** **[[Herald of Scales]]** arrive avant vos Dragons. **[[Cloud Drake]]** pioche, **[[Gentle Gemdragon]]** prépare deux runes.

**Fin de partie.** **[[The Empyrean]]** pioche deux cartes s'il exhibe une carte en arrivant, **[[Elder Dragon]]** tue tout ce qu'il touche.

**Ce qui le bat.** Les decks qui frappent tôt : le deck a peu d'unités bon marché. Depuis le ban, 7,8 % de conversion sur 51 joueurs, sous la moyenne du format, et une sixième place à Guangzhou pour meilleur résultat.`,
  },
  "kennen-heart-of-the-tempest": {
    slug: "kennen-heart-of-the-tempest",
    bref: `Kennen est un deck **Ordre/Chaos** de **défausse** : il joue ses cartes depuis partout sauf sa main. Depuis le ban du 23 novembre, 151 joueurs classés sur 14 tournois, 25 dans les 10 % de tête : 16,6 % de conversion contre 9,8 % pour le format, et deux titres, le Regional Championship d'Amérique du Nord et le Regional Open de Qingdao. C'est aussi un deck **difficile** : tout dépend de ce que vous remplissez, et du moment où vous le dépensez.`,
    gagne: `Chaque carte jouée ailleurs que depuis votre main amplifie Kennen. Désamplifiez-le et épuisez-le, et une unité gagne **Assaut 2** pour le tour. Le bonus ne vous coûte rien d'autre que d'avoir rempli votre défausse avant.

La défausse sert ensuite de seconde main : **[[Fizz, Trickster]]** y reprend un sort, **[[Tail-Cloaked Matriarch]]** une unité, et **[[Lightning Rush]]** s'y rejoue grâce à Flux.`,
    plan: `**Début de partie.** **[[Lightning Rush]]** est dans 98 % des listes, en trois exemplaires : elle regarde trois cartes, en pioche une et envoie les deux autres dans la défausse. **[[Trifarian Captain]]**, dans 73 % des listes, cherche une petite unité ou un équipement dans les quatre cartes du dessus.

**Milieu de partie.** **[[Lightning Rush]]** se rejoue depuis la défausse grâce à Flux, et chaque carte jouée hors de la main amplifie la Légende. **[[Zaun Warrens]]** et **[[Minefield]]**, dans 79 % et 60 % des listes, pèsent sur les combats : le premier défausse puis pioche à chaque conquête, le second envoie deux cartes dans la défausse. **[[Tail-Cloaked Matriarch]]**, une fois amplifiée, joue gratuitement depuis la défausse une unité de 3 énergie au plus.

**Fin de partie.** **[[Fizz, Trickster]]** rejoue un sort de la défausse en arrivant, **[[Kennen, Storm of Shuriken]]** rend un sort de la défausse rejouable après une conquête. L'Assaut 2 gratuit tranche le combat qui compte.

**Ce qui le bat.** Les départs rapides. Remplir prend des tours, et tant que rien n'est joué hors de votre main, la Légende reste désamplifiée et ne donne rien. Cela ne l'a pas empêché de gagner le Regional Open de Qingdao puis le Regional Championship d'Amérique du Nord, et de finir troisième aux Showdowns de Manille et de Mexico.`,
  },
  "master-yi-wuju-bladesman": {
    slug: "master-yi-wuju-bladesman",
    bref: `Master Yi est un deck **Corps/Calme** de **contrôle de terrain**, de difficulté facile à moyenne. Depuis le ban du 23 novembre, 155 joueurs classés sur 16 tournois, 21 dans les 10 % de tête : 13,5 % de conversion contre 9,8 % pour le format, et un titre, la City Challenge de Guangzhou. Il apprend les fondamentaux du jeu : les combats, la pioche et l'interaction.`,
    gagne: `Il y a deux façons de marquer à Riftbound : conquérir un champ de bataille, ou le **contrôler**, c'est-à-dire commencer votre tour en tenant un terrain déjà conquis. Master Yi est bâti pour la seconde. Vous conquérez une fois, votre unité seule défend avec +2 Puissance, et chaque tour tenu rapporte un point.

La carte centrale est **[[Ruin Runner]]** : une unité à 6 d'énergie et 5 de Puissance que **les sorts et capacités adverses ne peuvent pas cibler**. En défense avec le +2 de la Légende, elle encaisse 7, ne part pas sur un retrait ciblé, et verrouille un terrain à elle seule. **[[Master Yi, Tempered]]** gagne de l'XP à chaque terrain tenu.`,
    plan: `**Début de partie.** Posez tôt un défenseur, comme **[[Scuttle Crab]]**, qui pioche et révèle la main adverse, ou **[[Lonely Poro]]**, et installez-vous sur un premier terrain. Les premiers tours servent à exister et à tenir, pas à tuer.

**Milieu de partie.** Déployez vos grosses unités, **[[Rengar, Trophy Hunter]]**, qui arrive en Embuscade là où l'adversaire a des unités, puis **[[Ruin Runner]]**, et marquez en contrôlant. **[[Discipline]]** donne +2 Puissance à un défenseur au bon moment et fait piocher, **[[En Garde]]** ajoute +1, et +1 de plus si l'unité est seule.

**Fin de partie.** Il reste à conserver le terrain : **[[Sabotage]]** retire de la main adverse une carte qui n'est pas une unité, **[[Charm]]** déplace une unité adverse, **[[Defy]]** contre le sort qui renverserait la partie.`,
  },
  "diana-scorn-of-the-moon": {
    slug: "diana-scorn-of-the-moon",
    bref: `Diana est un deck **Chaos/Esprit** de **combats gagnés à la réaction** : elle garde toujours un sort d'avance. Depuis le ban du 23 novembre, 290 joueurs classés sur 16 tournois, 32 dans les 10 % de tête (11,0 %, contre 9,8 % pour le format), et un titre, l'épreuve annexe A du Regional Open de Qingdao. Le deck est Difficile à piloter.`,
    gagne: `La Légende s'épuise en réaction et vous donne une énergie, à dépenser pendant un combat. À chaque combat, vous avez donc un sort de plus que prévu : **[[Gust]]** renvoie en main une petite unité, **[[Stupefy]]** affaiblit et pioche, **[[Eclipse]]** retire 4 Puissance.

**[[Diana, Lunari]]**, dans toutes les listes, remplit la main pendant ces combats : pour une énergie, elle regarde le dessus du deck et pioche la carte si c'est un sort.`,
    plan: `**Début de partie.** **[[Tideturner]]** se pose caché. **[[Ravenbloom Student]]** gagne +1 Puissance à chaque sort joué.

**Milieu de partie.** **[[Moonfall]]** attire une unité adverse sur votre champ de bataille et retire 2 Puissance aux unités adverses là-bas. **[[Ride The Wind]]** déplace une de vos unités et la prépare.

**Fin de partie.** **[[Hwei, Brooding Painter]]** pioche en se déplaçant. **[[Fizz, Trickster]]** rejoue un sort depuis la défausse. **[[Star-Crossed]]** renvoie en main une unité de chaque camp.

**Ce qui le bat.** Les adversaires qui évitent le combat : l'énergie de la Légende n'y sert pas. Depuis le ban, un titre sur l'épreuve annexe A de Qingdao, trois deuxièmes places, au Regional Open de Qingdao, à Chengdu et à Hangzhou : l'écart avec le format ne tient toujours pas le test.`,
  },
  "irelia-blade-dancer": {
    slug: "irelia-blade-dancer",
    bref: `Irelia est un deck **Calme/Chaos** de **tempo** : elle prépare ses unités pour qu'elles combattent deux fois. Depuis le ban du 23 novembre, 150 joueurs classés sur 15 tournois, 22 dans les 10 % de tête (14,7 %), et trois deuxièmes places : aux Showdowns de Mexico et de Budapest, et à la City Challenge de Shanghai du 12 décembre. Le deck est de difficulté Moyenne à Difficile.`,
    gagne: `Quand vous choisissez une de vos unités, la Légende peut la préparer pour une Puissance. Une unité qui a déjà attaqué ou s'est déplacée repart. Le deck est plein de sorts qui choisissent vos unités : **[[Discipline]]**, **[[Defiant Dance]]**, **[[Ride The Wind]]**.

**[[Irelia, Fervent]]**, dans toutes les listes, en profite le plus : elle a Protection, et gagne +1 Puissance chaque fois qu'on la choisit ou qu'on la prépare.`,
    plan: `**Début de partie.** **[[Scuttle Crab]]** pioche en arrivant. **[[Tideturner]]**, caché, échange sa place avec une de vos unités au bon moment.

**Milieu de partie.** **[[Defiant Dance]]** donne +2 Puissance à une unité et en retire 2 à une autre, pour une énergie. **[[Discipline]]** donne +2 Puissance et pioche. Chacun permet à la Légende de préparer l'unité choisie.

**Fin de partie.** **[[Ride The Wind]]** déplace une unité et la prépare. **[[Guardian Angel]]** et **[[Boots of Swiftness]]** s'équipent sur l'unité qui porte l'attaque, et **[[Vex, Apathetic]]** étourdit ce que l'adversaire pose.

**Ce qui le bat.** Chaque unité préparée coûte une Puissance : le deck manque vite de runes. Depuis le ban, 14,7 % de conversion et trois deuxièmes places, mais pas encore de titre, et l'écart avec la moyenne ne tient plus le test, de peu.`,
  },
  "leblanc-deceiver": {
    slug: "leblanc-deceiver",
    bref: `LeBlanc est un deck **Esprit/Ordre** de **morts rentables** : ses unités valent plus mortes que vivantes. Depuis le ban du 23 novembre, 148 joueurs classés sur 15 tournois, 19 dans les 10 % de tête (12,8 %, contre 9,8 % pour le format), aucun titre. Le deck est de difficulté Moyenne.`,
    gagne: `Presque chaque unité du deck laisse quelque chose en mourant : une rune avec **[[Soaring Scout]]**, une carte avec **[[Watchful Sentry]]**, 4 dégâts avec **[[Ruined Rex]]**. **[[Karthus, Eternal]]**, dans 82 % des listes, fait déclencher ces effets deux fois.

Pour les faire mourir quand vous le voulez, **[[Sacrifice]]** tue une de vos unités Puissantes en réaction, pioche deux cartes et canalise une rune, et **[[Deathgrip]]** donne la Puissance de l'unité tuée à une autre. La Légende, elle, pose une copie temporaire d'une unité quand vous conquérez ou contrôlez un champ de bataille.`,
    plan: `**Début de partie.** **[[Soaring Scout]]** et **[[Watchful Sentry]]** se posent pour deux énergie et rendent une rune ou une carte en mourant.

**Milieu de partie.** **[[Karthus, Eternal]]** arrive, et chaque Agonie compte double. **[[Mirror Image]]** copie une unité, la vôtre ou celle de l'adversaire. **[[Sacrifice]]** change une unité condamnée en deux cartes.

**Fin de partie.** **[[Glasc Mixologist]]** rejoue en mourant une petite unité depuis la défausse. **[[Thousand-Tailed Watcher]]** retire 3 Puissance à toutes les unités adverses.

**Ce qui le bat.** Sans Karthus, chaque Agonie ne compte qu'une fois. Depuis le ban, aucun titre : sa meilleure place est une quatrième, au Showdown de Mexico.`,
  },
  "sivir-battle-mistress": {
    slug: "sivir-battle-mistress",
    bref: `Sivir est un deck **Corps/Chaos** de **rampe** construit autour de Dazzling Aurora. Le plan est clair, mais il faut bien gérer ses ressources et survivre à la phase de mise en place. Attention : depuis Xi'an, le méta s'est chargé en retrait d'équipement (Salvage, Turn to Dust, Adaptatron, Akshan) qui vise directement Aurora, donc les meilleures listes savent encore gagner sans dépendre uniquement de cette carte. Un deck adapté pour qui aime préparer ses ressources avant de prendre l'avantage en fin de partie.`,
    gagne: `Le plan tient en deux temps. D'abord, vous accélérez : **[[Mobilize]]**, **[[Catalyst of Aeons]]** et vos équipements bon marché vous donnent de l'avance sur l'énergie pendant que vous résistez. Ensuite, vous déployez **[[Dazzling Aurora]]**, qui invoque une grosse unité chaque tour et nettoie le plateau adverse, puis **[[Elder Dragon]]**, un finisher de 10 de Puissance dont les dégâts suffisent toujours à tuer. À ce stade, l'adversaire n'a plus les moyens de suivre.`,
    plan: `**Début de partie.** Résistez et accélérez. Vos sorts de rampe et vos équipements bon marché préparent le terrain pendant que vous gérez les premières unités adverses.

**Milieu de partie.** Piochez pour trouver **[[Dazzling Aurora]]** et installez-la. **[[Mindsplitter]]** retire la meilleure carte de la main adverse, **[[Sabotage]]** fait de même côté sorts.

**Fin de partie.** Aurora tourne, **[[Elder Dragon]]** verrouille les combats, et vous conquérez un plateau que personne ne peut vous disputer.`,
  },
  "azir-emperor-of-the-sands": {
    slug: "azir-emperor-of-the-sands",
    bref: `Azir est un deck **Calme/Ordre** d'**équipements et de jetons** : il arme une armée de Soldats des Sables. Depuis le ban du 23 novembre, 123 joueurs classés sur 16 tournois, 14 dans les 10 % de tête (11,4 %, contre 9,8 % pour le format), aucun titre. Le deck est de difficulté Moyenne.`,
    gagne: `Chaque tour où vous jouez un équipement, la Légende pose un Soldat des Sables de 2 Puissance pour une énergie. Vos Soldats sont Experts en armes : ils s'équipent à moindre coût. Huit cartes sont dans toutes les listes : cinq équipements, **[[Arise!]]** qui pose des Soldats, **[[Defy]]** et **[[Discipline]]**.

**[[Arise!]]** pose un Soldat par équipement que vous contrôlez et en prépare deux. **[[Azir, Sovereign]]** amène tous vos jetons sur son champ de bataille quand il attaque.`,
    plan: `**Début de partie.** **[[Doran's Shield]]** et **[[Eye of the Herald]]** coûtent une énergie : chacun ouvre la Légende. **[[Guards!]]** pose un Soldat caché.

**Milieu de partie.** **[[Brutalizer]]** et **[[B.F. Sword]]** équipent vos Soldats. **[[Back Off]]** étourdit une unité adverse et pioche.

**Fin de partie.** **[[Arise!]]** remplit le terrain de Soldats. **[[Azir, Sovereign]]** les amène tous au combat.

**Ce qui le bat.** Sans équipement joué dans le tour, la Légende ne fait rien. Depuis le ban, une quatrième place au Regional Championship d'Amérique du Nord et une autre au Regional Open de Qingdao, mais aucun titre : avec 11,4 % de conversion, l'écart avec la moyenne ne tient pas le test.`,
  },
  "ezreal-prodigal-explorer": {
    slug: "ezreal-prodigal-explorer",
    bref: `Ezreal est un deck **Chaos/Esprit** de **sorts en chaîne** : chaque tour où il répond deux fois, il pioche. Depuis le ban du 23 novembre, 41 joueurs classés sur 14 tournois, 2 dans les 10 % de tête, et un titre, la City Challenge de Shenzhen du 12 décembre. Le deck est Très Difficile à piloter.`,
    gagne: `La Légende pioche une carte si vous avez choisi deux fois des unités ou des équipements adverses dans le tour. Le deck est fait pour ça : **[[Bellows Breath]]**, **[[Stupefy]]** et **[[Gust]]**, dans toutes les listes, coûtent une énergie et visent l'adversaire.

**[[Ezreal, Prodigy]]** remplit la main en arrivant, **[[Wages of Pain]]** et **[[Deadly Flourish]]** retirent une unité et laissent de l'or.`,
    plan: `**Début de partie.** **[[Bellows Breath]]** et **[[Stupefy]]** gênent les premières unités adverses, et la Légende pioche. **[[Bewitching Spirit]]** fait défausser une carte.

**Milieu de partie.** **[[Ezreal, Prodigy]]** défausse une carte puis en pioche deux. **[[Wages of Pain]]** et **[[Star-Crossed]]** répondent aux menaces.

**Fin de partie.** **[[Thousand-Tailed Watcher]]** affaiblit tout le terrain adverse. **[[Fizz, Trickster]]** rejoue un sort depuis la défausse. **[[Singularity]]** inflige 6 dégâts à deux unités.

**Ce qui le bat.** Un adversaire qui pose peu d'unités : sans cibles, la Légende ne pioche pas. Depuis le ban, 41 joueurs seulement, trop peu pour juger, titre de Shenzhen compris.`,
  },
  "fiora-grand-duelist": {
    slug: "fiora-grand-duelist",
    bref: `Fiora est un deck **Ordre/Corps** de **duel** : une grosse unité, protégée, qui gagne ses combats un par un. Depuis le ban du 23 novembre, 122 joueurs classés sur 15 tournois, 17 dans les 10 % de tête (13,9 %), et un titre, la City Challenge de Shanghai du 12 décembre. Le deck est de difficulté Moyenne.`,
    gagne: `Quand une de vos unités atteint 5 Puissance, la Légende canalise une rune épuisée. **[[Punch First]]** et **[[Rampage]]** y suffisent en un sort. **[[Fiora, Victorious]]**, dans 91 % des listes, en tire le plus : tant qu'elle est Puissante, elle a Protection, Gank et Bouclier.

**[[Riposte]]**, dans 99 % des listes, protège l'ensemble : elle contre un sort adverse et donne à votre unité autant de Puissance que le coût de ce sort.`,
    plan: `**Début de partie.** **[[Pit Rookie]]** et **[[Shepherd's Heirloom]]** donnent les premiers bonus. **[[First Mate]]** prépare une autre unité.

**Milieu de partie.** **[[Punch First]]** rend **[[Fiora, Victorious]]** Puissante pour une énergie. **[[Riposte]]** répond au sort qui devait l'abattre.

**Fin de partie.** **[[Mordekaiser, Dominating]]** tue une unité ou un équipement en arrivant. **[[Rengar, Trophy Hunter]]** se pose sur un champ de bataille occupé.

**Ce qui le bat.** Tout repose sur peu d'unités : un retrait au bon moment coûte cher. Depuis le ban, un titre à Shanghai le 12 décembre, une troisième place au Regional Open de Qingdao, une cinquième au Showdown de Mexico et une huitième au Regional Championship d'Amérique du Nord, mais l'écart avec la moyenne ne tient pas encore le test.`,
  },
  "vex-gloomist": {
    slug: "vex-gloomist",
    bref: `Vex est un deck **Calme/Chaos** de **contrôle défensif** bâti sur les cartes cachées et l'attrition. Depuis le ban du 23 novembre, c'est la Légende la plus jouée : 314 joueurs classés sur 16 tournois, 46 dans les 10 % de tête, soit 14,6 % de conversion contre 9,8 % pour le format, un écart qui tient le test, et un titre, la City Challenge de Guangzhou du 12 décembre. C'est un deck **difficile** à piloter, pour qui aime frustrer l'adversaire.`,
    gagne: `Le principe, c'est l'incertitude. **[[Tornado Warrior]]**, **[[Evelynn, Entrancing]]** et **[[Edge of Night]]** se posent face cachée et se révèlent au moment où ça fait le plus mal. L'adversaire ne sait jamais ce que vous tenez, donc il attaque mal. Révélé, **[[Tornado Warrior]]** amplifie une carte de son champ de bataille : sur **[[Steel Paws]]**, c'est +7 Puissance pour le tour. Autour, **[[Defy]]** contre les sorts de 4 énergie ou moins et **[[Discipline]]** donne +2 Puissance à une unité en plein combat, en vous faisant piocher. La Légende pioche en plus à chaque champ de bataille tenu.`,
    plan: `**Début de partie.** Posez **[[Steel Paws]]**, une unité à 1 énergie, et vos unités clés sur un champ de bataille, et gardez-les en vie. **[[Scuttle Crab]]**, dans 53 % des listes, pioche en arrivant et peut tenir malgré ses 0 Puissance. Chaque tour tenu fait piocher la Légende.

**Milieu de partie.** Posez vos cartes face cachée et protégez vos positions avec vos réactions Calme. **[[Vex, Apathetic]]** étourdit les unités que l'adversaire pose tant qu'elle est sur un champ de bataille, et **[[Bedeviling Stranger]]** renvoie une unité adverse en main quand le champ de bataille compte 4 unités ou plus.

**Fin de partie.** **[[Astral Heron]]**, dans 90 % des listes, fait baisser le coût de votre deuxième carte du tour, et **[[Back Off]]** étourdit un attaquant. L'adversaire s'use sur vos défenses, et vous gardez l'initiative tant que votre position tient.`,
  },
  "viktor-herald-of-the-arcane": {
    slug: "viktor-herald-of-the-arcane",
    bref: `Viktor est un deck **Esprit/Ordre** de **contrôle** : il retire toutes les unités adverses et tient le terrain avec des jetons. Depuis le ban du 23 novembre, 33 joueurs classés sur 12 tournois, 1 dans les 10 % de tête, aucun titre. Le deck est difficile à piloter.`,
    gagne: `Pour une énergie, la Légende pose un jeton Recrue de 1 Puissance chaque tour. **[[Viktor, Leader]]** en pose un de plus chaque fois qu'une autre de vos unités meurt. Ces jetons servent de bloqueurs, et de monnaie pour **[[Cull the Weak]]**, qui oblige chaque joueur à tuer une de ses unités.

Le reste du deck retire : **[[Hidden Blade]]** tue une unité, **[[Imperial Decree]]** tue toute unité blessée ce tour-là, et **[[Bellows Breath]]** blesse trois unités d'un coup.`,
    plan: `**Début de partie.** **[[Sprite Fountain]]** pose un Esprit de 3 Puissance. La Légende pose une Recrue par tour.

**Milieu de partie.** **[[Cull the Weak]]** coûte un jeton à vous et une vraie unité à l'adversaire. **[[Wages of Pain]]** inflige 3 dégâts et laisse un jeton d'or.

**Fin de partie.** **[[Bellows Breath]]** puis **[[Imperial Decree]]** vident le terrain adverse.

**Ce qui le bat.** Depuis le ban, 33 joueurs seulement et 1 dans les 10 % de tête : trop peu pour juger.`,
  },
  "rengar-pridestalker": {
    slug: "rengar-pridestalker",
    bref: `Rengar est un deck **Corps/Furie** d'**embuscades** : il pose ses unités en plein combat et gagne les échanges d'un point de Puissance. Depuis le ban du 23 novembre, 113 joueurs classés sur 13 tournois, 17 dans les 10 % de tête (15,0 %, contre 9,8 % pour le format), aucun titre.`,
    gagne: `Chaque unité que vous jouez donne +1 Puissance à une unité pour le tour. Le deck en joue beaucoup, et souvent là où l'adversaire ne les attend pas : **[[Inferna]]** et **[[Grim Apothecary]]** arrivent en Embuscade, **[[Rengar, Trophy Hunter]]** se pose sur un champ de bataille occupé par l'adversaire.

**[[Thrill of the Hunt]]**, dans toutes les listes, bannit une de vos unités et la rejoue gratuitement sur le champ de bataille de votre choix, en réaction. Elle compte comme une unité jouée : la Légende donne son bonus une fois de plus.`,
    plan: `**Début de partie.** **[[Pit Rookie]]** et **[[Inferna]]** se posent pour deux énergie. **[[Irresistible Faefolk]]** attire une unité adverse sur le champ de bataille où il se déplace. **[[Sabotage]]** vous montre la main adverse et lui fait recycler une carte qui n'est pas une unité.

**Milieu de partie.** **[[Grim Apothecary]]** arrive en Embuscade et peut renvoyer en main une de vos unités, pour la rejouer plus tard. **[[First Mate]]** prépare une autre unité. **[[Punch First]]** donne +5 Puissance pour une énergie.

**Fin de partie.** **[[Rengar, Trophy Hunter]]** frappe là où l'adversaire se croyait tranquille. **[[Kai'Sa, Survivor]]**, avec Accélération, pioche à chaque conquête.

**Ce qui le bat.** Une main sans unités : la Légende ne donne rien. Depuis le ban, 15,0 % de conversion, au-dessus de la moyenne, mais aucun titre : une cinquième place à Guangzhou, une huitième et une dixième au Showdown de Mexico.`,
  },
  "khazix-voidreaver": {
    slug: "khazix-voidreaver",
    bref: `Kha'Zix est un deck **Corps/Chaos** d'**XP et de combats gagnés** : il isole une unité adverse, la bat, et dépense l'XP pour la suite. Depuis le ban du 23 novembre, 97 joueurs classés sur 15 tournois, 5 dans les 10 % de tête (5,2 %), aucun titre. Le deck est de difficulté Moyenne à Difficile.`,
    gagne: `Chaque combat gagné donne 1 XP à la Légende, qui le dépense pour renforcer une unité ou ramener une unité épuisée à la base. **[[Kha'Zix, Mutating Horror]]**, dans toutes les listes, arrive en Embuscade, et gagne +2 Puissance et 2 XP quand il combat une unité adverse seule.

Le deck sert à créer ce face-à-face. **[[Irresistible Faefolk]]** attire une unité adverse là où il se déplace, **[[Void Assault]]** déplace une de vos unités puis une unité adverse.`,
    plan: `**Début de partie.** **[[Irresistible Faefolk]]** se pose pour deux énergie. **[[Sabotage]]** vous montre la main adverse.

**Milieu de partie.** **[[Void Assault]]** isole une unité adverse, **[[Kha'Zix, Mutating Horror]]** la combat. **[[Punch First]]** et **[[Rampage]]** gagnent les combats serrés.

**Fin de partie.** **[[Rengar, Trophy Hunter]]** se pose sur un champ de bataille occupé. **[[Fizz, Trickster]]** rejoue un sort depuis la défausse.

**Ce qui le bat.** Un adversaire qui ne laisse jamais une unité seule. Depuis le ban, 5,2 % de conversion, sous la moyenne du format, et une cinquième place à Pékin pour meilleur résultat.`,
  },
  "miss-fortune-bounty-hunter": {
    slug: "miss-fortune-bounty-hunter",
    bref: `Miss Fortune est un deck **Corps/Chaos** de **rampe** taillé autour de Dazzling Aurora et du Gank. Un peu technique, c'est un choix adapté pour qui aime les fins de partie décisives. Comme pour Sivir, le méta tech désormais le retrait d'équipement contre Aurora : elle reste forte en première partie, mais devient prévisible sur la durée d'un Bo3.`,
    gagne: `Comme Sivir, vous accélérez, vous résistez, et vous visez Dazzling Aurora pour invoquer des monstres chaque tour. La différence, c'est la finition : votre capacité donne le Gank, c'est-à-dire la possibilité de déplacer une unité d'un champ de bataille à l'autre. Une seule créature massive, comme **[[Baron Nashor]]** ou **[[Elder Dragon]]**, peut alors marquer sur deux terrains d'un coup. C'est souvent comme ça que tombe le huitième point.`,
    plan: `**Début de partie.** Résistez et accélérez avec **[[Mobilize]]** et vos équipements bon marché.

**Milieu de partie.** Trouvez **[[Dazzling Aurora]]**, installez-la, et commencez à déployer vos monstres pendant que **[[Flurry of Blades]]** nettoie les petites unités adverses.

**Fin de partie.** Lance le Gank sur une grosse unité pour conquérir deux champs de bataille dans le même tour, et referme la partie d'un coup.`,
  },
  "draven-glorious-executioner": {
    slug: "draven-glorious-executioner",
    bref: `Draven est un deck **Chaos/Furie** de **midrange** explosif, roi du set précédent et toujours dangereux. Accessible et agressif, c'est un bon deck pour qui aime mettre la pression tout en gardant la main pleine.`,
    gagne: `La capacité centrale est la capacité de Draven : gagne un combat, pioche une carte. Vos unités de milieu de partie comme **[[Darius, Trifarian]]** et **[[Noxus Hopeful]]** dominent les échanges, **[[Spinning Axe]]** s'attache gratuitement pour gonfler un attaquant, et chaque combat remporté vous donne une avance en cartes. L'adversaire ne peut pas se permettre de vous combattre, ni de vous laisser tranquille.`,
    plan: `**Début de partie.** Développez vos unités et imposez des combats que vous pouvez gagner pour lancer la pioche.

**Milieu de partie.** **[[Darius, Trifarian]]** et **[[Noxus Hopeful]]** prennent le contrôle du plateau. Chaque échange gagné vous rapporte une carte.

**Fin de partie.** Votre avance en cartes finit par étouffer l'adversaire. Vous attaquez les derniers points pendant qu'il manque de ressources.`,
  },
  "sett-the-boss": {
    slug: "sett-the-boss",
    bref: `Sett est un deck **Corps/Ordre** de **bonus** : chaque unité qui en porte un se défend mieux, et la Légende la sauve si elle devait mourir. Depuis le ban du 23 novembre, 80 joueurs classés sur 16 tournois, 15 dans les 10 % de tête (18,8 %, contre 9,8 % pour le format), aucun titre. Le deck est Difficile à piloter.`,
    gagne: `Si une de vos unités avec un bonus devait mourir, la Légende dépense ce bonus pour la soigner et la ramener à la base, pour une Puissance. Le deck en donne partout : **[[Pit Rookie]]**, **[[Pillaged Armory]]**, **[[Showstopper]]**.

**[[Sett, Kingpin]]**, dans 94 % des listes, a Tank et gagne +1 Puissance par unité alliée avec un bonus à ses côtés. **[[Call to Glory]]** donne +3 Puissance, sans rien coûter si vous dépensez un bonus.`,
    plan: `**Début de partie.** **[[Pit Rookie]]** et **[[Pillaged Armory]]** posent les premiers bonus. **[[Irresistible Faefolk]]** attire une unité adverse là où il se déplace.

**Milieu de partie.** **[[Showstopper]]** renforce une unité de votre base et l'envoie au combat. **[[Sett, Kingpin]]** grossit avec chaque unité renforcée à ses côtés.

**Fin de partie.** **[[Fiora, Victorious]]**, Puissante, a Protection, Gank et Bouclier. **[[Vi, Peacekeeper]]** étourdit une unité adverse quand elle attaque. **[[Call to Glory]]** et **[[Punch First]]** gagnent les combats serrés.

**Ce qui le bat.** Depuis le ban, 80 joueurs seulement, et pas de titre : ses meilleures places sont deux deuxièmes, au Regional Championship d'Amérique du Nord et à l'épreuve annexe B du Regional Open de Qingdao.`,
  },
  "ahri-nine-tailed-fox": {
    slug: "ahri-nine-tailed-fox",
    bref: `Ahri est un deck **Calme/Esprit** de **contrôle** très dense en sorts. Depuis le ban du 23 novembre, 11 joueurs classés sur 9 tournois seulement, dont 2 dans les 10 % de tête : trop peu pour juger. C'est une Légende pour les joueurs qui aiment réfléchir à chaque échange.`,
    gagne: `Le plan, c'est de transformer chaque sort en avantage. **[[Ravenbloom Student]]** gagne +1 Puissance à chaque sort joué, et **[[Stupefy]]** comme **[[Discipline]]** piochent une carte au passage. La Légende retire 1 Puissance à chaque unité adverse qui attaque un champ de bataille que vous contrôlez, et **[[Ahri, Confident]]** gagne +1 Puissance chaque fois que vous baissez celle d'une unité adverse là où elle se trouve. **[[Defy]]** contre le sort qui renverserait la partie.`,
    plan: `**Début de partie.** Posez **[[Ravenbloom Student]]** sur un champ de bataille et gardez vos sorts de Réaction pour le tour adverse.

**Milieu de partie.** **[[Back Off]]**, caché, étourdit une unité adverse, et **[[Fox-Fire]]** tue sur un champ de bataille autant d'unités que vous voulez, tant que leur Puissance totale ne dépasse pas 4.

**Fin de partie.** **[[Thousand-Tailed Watcher]]** retire 3 Puissance à toutes les unités adverses pour le tour, **[[The Empyrean]]** pioche deux cartes, et **[[Time Warp]]** vous donne un tour de plus.

**Ce qui le bat.** Rien de sûr à dire : depuis le ban, 11 joueurs seulement, avec une cinquième place à Hangzhou et une sixième à Shanghai pour meilleurs résultats.`,
  },
  "lillia-bashful-bloom": {
    slug: "lillia-bashful-bloom",
    bref: `Lillia est un deck **Calme/Esprit** de **jetons temporaires** : elle remplit le terrain d'Esprits de 3 Puissance qui ne restent qu'un temps. Depuis le ban du 23 novembre, 271 joueurs classés sur 16 tournois, 36 dans les 10 % de tête, soit 13,3 % de conversion contre 9,8 % pour le format, et quatre titres : les City Challenge de Chengdu et de Hangzhou, les épreuves annexes B et C du Regional Open de Qingdao. Le deck est de difficulté Moyenne.`,
    gagne: `La Légende pose un Esprit de 3 Puissance, temporaire, pour quatre énergie. Chaque unité temporaire déjà en jeu lui retire une énergie : plus vous avez d'Esprits, moins le suivant coûte.

**[[Sprite Fountain]]**, dans toutes les listes, et **[[Sprite Burst]]**, dans 83 %, en posent d'autres, et **[[Lillia, Fae Fawn]]** en laisse un derrière elle chaque fois qu'elle quitte un endroit. Autour, **[[Defy]]**, **[[Discipline]]** et **[[Stupefy]]** répondent en plein combat.`,
    plan: `**Début de partie.** **[[Sprite Fountain]]** pose un Esprit préparé, puis un autre quand il meurt. **[[Ravenbloom Student]]** gagne +1 Puissance à chaque sort joué.

**Milieu de partie.** **[[Sprite Burst]]** pose deux Esprits d'un coup, et la Légende devient presque gratuite. **[[Smoke and Mirrors]]** échange deux de vos unités de place et pioche une carte. **[[Charm]]** déplace une unité adverse.

**Fin de partie.** **[[Unchecked Power]]**, dans 46 % des listes, épuise vos unités, puis inflige 12 à toutes les unités sur les champs de bataille. Vous y perdez des jetons, l'adversaire de vraies unités.

**Ce qui le bat.** Les Esprits ne restent pas : un adversaire qui tient le temps qu'ils disparaissent reprend la main. Depuis le ban, 13,3 % de conversion et quatre titres, à Chengdu, à Hangzhou et sur deux épreuves annexes de Qingdao, mais l'écart avec la moyenne ne tient plus le test.`,
  },
  "leona-radiant-dawn": {
    slug: "leona-radiant-dawn",
    bref: `Leona est un deck **Calme/Ordre** de **midrange** défensif. Facile à prendre en main, avec un noyau très consistant, c'est un bon deck pour apprendre à défendre et à retourner les combats.`,
    gagne: `Leona gagne en transformant chaque combat en piège. **[[Call to Glory]]** se joue en réaction pour rallier vos unités au pire moment pour l'adversaire, et **[[Zhonya's Hourglass]]** sauve votre pièce clé d'un échange perdu. Vos défenseurs, comme **[[Vi, Peacekeeper]]** qui surgit et étourdit, tiennent les champs de bataille pendant que **[[Stellacorn Herder]]** fait tourner votre main. Vous avancez prudemment et vous punissez chaque attaque mal calculée.`,
    plan: `**Début de partie.** Établissez votre plateau avec **[[Scuttle Crab]]** et vos petites unités, et gardez une réponse cachée en réserve.

**Milieu de partie.** **[[Vi, Peacekeeper]]** et vos défenseurs prennent le contrôle des combats. **[[Call to Glory]]** retourne un échange que l'adversaire pensait gagné.

**Fin de partie.** Vous défendez vos positions conquises avec vos réponses fourrés et vous marquez régulièrement jusqu'à conclure.`,
  },
  "ornn-fire-below-the-mountain": {
    slug: "ornn-fire-below-the-mountain",
    bref: `Ornn est un deck **Calme/Esprit** d'**équipements** : ses unités les portent, et la Légende aide à les payer. Depuis le ban du 23 novembre, 78 joueurs classés sur 15 tournois, 8 dans les 10 % de tête (10,3 %, contre 9,8 % pour le format), et un titre, le Showdown de Budapest.`,
    gagne: `Le plan, c'est l'accumulation. Vos équipements bon marché, **[[Poro Snax]]**, **[[Seal of Focus]]**, **[[Brutalizer]]**, se posent dès les premiers tours : le premier pioche, le deuxième ajoute une rune Calme. **[[Pit Crew]]** se prépare à chaque équipement joué, et peut donc agir plusieurs fois par tour. **[[Ornn, Blacksmith]]** va chercher l'équipement suivant dans le deck, et **[[Aspiring Engineer]]** ramène celui qui est tombé.`,
    plan: `**Début de partie.** Posez vos équipements bon marché pour installer le plateau, piocher et accumuler des ressources. **[[Sprite Fountain]]** pose un Esprit de 3 Puissance en même temps.

**Milieu de partie.** **[[Pit Crew]]** se prépare à chaque équipement joué. **[[Sterak's Gage]]** s'attache en réaction. Protégez votre mise en place.

**Fin de partie.** **[[Ornn, Blacksmith]]** va chercher un équipement quand il arrive, puis chaque fois qu'il tient. Équipez l'unité qui porte l'attaque, gagnez le combat et conquérez.

**Ce qui le bat.** Le retrait d'équipement : le deck perd d'un coup ce qu'il a monté. Depuis le ban, un titre au Showdown de Budapest, mais une conversion à peine au-dessus de la moyenne.`,
  },
  "teemo-swift-scout": {
    slug: "teemo-swift-scout",
    bref: `Teemo est un deck **Esprit/Chaos** de **tempo** basé sur les cartes cachées. Exigeant à piloter, c'est une Légende qui récompense la ruse et la lecture de l'adversaire.`,
    gagne: `Comme Diana, Teemo enchaîne les sorts bon marché pour gagner les combats, mais il y ajoute une couche de bluff. **[[Tideturner]]** et ses cartes cachées créent une incertitude permanente : l'adversaire ne sait jamais ce que vous tenez en réserve. **[[Ravenbloom Student]]** grossit à chaque sort, **[[Gust]]** et **[[Stupefy]]** retournent les échanges, et **[[Hwei, Brooding Painter]]** fait tourner votre main. Vous prenez la tête tôt et vous gardez l'adversaire dans le flou.`,
    plan: `**Début de partie.** Prenez l'avantage avec vos petites unités gonflées par vos sorts, et posez vos premières cartes cachées.

**Milieu de partie.** **[[Hwei, Brooding Painter]]** alimente votre main pendant que vos menaces cachées dissuadent l'adversaire d'attaquer.

**Fin de partie.** Vous concluez avec ce qu'il n'a pas vu venir : une réaction cachée au bon moment, et les derniers points tombent.`,
  },
  "volibear-relentless-storm": {
    slug: "volibear-relentless-storm",
    bref: `Volibear est un deck **Corps/Furie** de **Dragons** : chaque grosse unité rapporte une rune, et les runes paient des Dragons de plus en plus gros. Depuis le ban du 23 novembre, 18 joueurs classés sur 10 tournois, 1 dans les 10 % de tête, aucun titre. Le deck est de difficulté Moyenne.`,
    gagne: `Quand vous jouez une unité de 5 Puissance ou plus, la Légende canalise une rune épuisée. Le deck en joue beaucoup : **[[Blazing Scorcher]]**, **[[Gentle Gemdragon]]**, **[[Kadregrin the Infernal]]**. **[[Gentle Gemdragon]]** prépare deux runes à chaque Dragon joué, **[[Seraphic Wyvern]]** ajoute une rune chaque fois que vous en canalisez.

Au bout, **[[Elder Dragon]]**, dans toutes les listes, rend mortel le moindre dégât que vous infligez.`,
    plan: `**Début de partie.** **[[Mobilize]]** canalise une rune. **[[Dragonsoul Sage]]** donne une énergie en réaction. **[[Herald of Scales]]** baisse le coût de vos Dragons.

**Milieu de partie.** **[[Blazing Scorcher]]** arrive prêt et déclenche la Légende. **[[Gentle Gemdragon]]** et **[[Seraphic Wyvern]]** accélèrent les runes.

**Fin de partie.** **[[Kadregrin the Infernal]]** pioche une carte par unité de 5 Puissance ou plus. **[[Elder Dragon]]** et **[[Volibear, Furious]]** finissent la partie. **[[Sky Splitter]]** retire une unité adverse.

**Ce qui le bat.** Les decks rapides : le deck passe ses premiers tours à préparer ses runes. Depuis le ban, 18 joueurs seulement, et une neuvième place à Hangzhou pour meilleur résultat.`,
  },
  "master-yi-wuju-master": {
    slug: "master-yi-wuju-master",
    bref: `Master Yi, Wuju Master est un deck **Corps/Calme** de **montée en niveau** : chaque combat gagné rapporte de l'XP, et l'XP rend toute l'armée plus forte. Depuis le ban du 23 novembre, 61 joueurs classés sur 9 tournois, aucun dans les 10 % de tête, aucun titre. Le deck est Difficile à piloter.`,
    gagne: `La Légende ne fait rien au début. À 6 XP, toutes vos unités gagnent +1 Puissance ; à 11 XP, elles arrivent prêtes. L'XP vient des combats : **[[Gemhand Hunter]]** et **[[Wuju Apprentice]]** ont Chasse, **[[Herald of Spring]]** donne 2 XP en arrivant, **[[Grim Resolve]]** en donne 2 quand l'unité qu'il renforce gagne son combat.

Au bout, **[[Master Yi, Unstoppable]]** coûte 12 énergie, mais de moins en moins à chaque palier d'XP.`,
    plan: `**Début de partie.** **[[Gemhand Hunter]]** et **[[Wuju Apprentice]]** se posent pour deux énergie et cherchent le combat. **[[Defy]]** et **[[Discipline]]** les protègent.

**Milieu de partie.** **[[Master Yi, Tempered]]** a Chasse 2, puis Protection et Gank au niveau 6. **[[Punch First]]** et **[[Grim Resolve]]** font gagner les combats qui comptent.

**Fin de partie.** À 11 XP, vos unités arrivent prêtes. **[[Master Yi, Unstoppable]]** arrive à prix réduit.

**Ce qui le bat.** Un adversaire qui refuse les combats vous prive d'XP, et la Légende reste muette. Depuis le ban, 61 joueurs et aucun dans les 10 % de tête : l'écart en dessous de la moyenne tient le test.`,
  },
  // ── Legendes ajoutees le 22 juillet 2026 ──────────────────────────────────
  // Ecrits a partir de la capacite reelle de chaque Legende et des cartes coeur
  // mesurees sur les decklists de tournoi (data/fiches/*.json). Les taux de jeu
  // cites viennent du comptage, pas d'une impression.
  "kaisa-daughter-of-the-void": {
    slug: "kaisa-daughter-of-the-void",
    bref: `Kai'Sa est un deck **Furie/Esprit** de **tempo par les sorts**. Depuis le ban du 23 novembre, 206 joueurs classés sur 16 tournois, 15 dans les 10 % de tête : 7,3 % de conversion contre 9,8 % pour le format, et un titre, la City Challenge de Pékin du 29 novembre.`,
    gagne: `Sa capacité tient en une ligne : épuise-la et vous obtenez une rune, mais uniquement pour lancer un sort. Autrement dit, vous avez chaque tour un sort presque gratuit de plus que l'adversaire. Tout le deck est bâti là-dessus.

Le résultat, c'est un deck qui répond à tout. **[[Falling Star]]** inflige 3 dégâts deux fois, de quoi nettoyer deux petites unités ou en abattre une grosse. **[[Hextech Ray]]** frappe à distance sur un champ de bataille. **[[Stupefy]]** affaiblit et repioche pour une énergie. Et quand vous voulez reprendre la main d'un coup, **[[Thousand-Tailed Watcher]]** arrive avec 7 de Puissance et retire 3 à toutes les unités adverses.`,
    plan: `**Début de partie.** Ne vous précipitez pas. Posez **[[Lecturing Yordle]]**, qui pioche en arrivant, ou **[[Bilgewater Tracker]]**, qui touche deux petites unités, et laissez l'adversaire s'engager le premier.

**Milieu de partie.** C'est là que vous prenez le dessus. Chaque combat où vous lancez un sort de plus se gagne, et votre capacité vous en offre un. **[[Smoke Screen]]** et **[[Stupefy]]**, jouables en Réaction, affaiblissent l'unité adverse au bon moment.

**Fin de partie.** **[[Thousand-Tailed Watcher]]** remet le plateau à plat, **[[The Empyrean]]** recharge la main, **[[Time Warp]]** vous donne un tour de plus pour 10 énergie. Depuis le ban, ce plan a gagné une fois, à la City Challenge de Pékin du 29 novembre, mais sa conversion reste sous la moyenne.`,
  },
  "annie-dark-child": {
    slug: "annie-dark-child",
    bref: `Annie est un deck **Furie/Chaos** de **mouvement**, et une Légende rare en Vendetta : 38 joueurs classés sur 21 tournois, 4 dans les 10 % de tête (10,5 %), aucun titre.`,
    gagne: `Sa capacité prépare jusqu'à deux runes à la fin de votre tour. Concrètement, vous jouez pendant le tour adverse avec des ressources que les autres n'ont plus. C'est une invitation à remplir votre deck de réactions et à ne jamais rester passif.

Le reste du deck sert à déplacer les unités, les tiennes comme celles d'en face. **[[Flash]]** renvoie des unités à la base, **[[Rebuke]]** en renvoie une carrément en main, **[[Ride the Wind]]** repositionne au bon moment. Un champ de bataille que l'adversaire croyait tenir se vide juste avant qu'il ne marque.`,
    plan: `**Début de partie.** Développez sans vous exposer. **[[Traveling Merchant]]** échange une carte morte contre une neuve à chaque déplacement.

**Milieu de partie.** Choisissez vos combats et refusez les autres. Vous n'avez pas besoin de gagner un affrontement : sortir votre unité au dernier moment suffit à annuler celui de l'adversaire.

**Fin de partie.** **[[Kai'Sa, Survivor]]** pioche quand elle conquiert, **[[Vi, Destructive]]** passe d'un terrain à l'autre pour aller chercher le point qui manque. Gardez toujours deux runes prêtes : c'est ce qui rend vos fins de partie imprévisibles.`,
  },
  "darius-hand-of-noxus": {
    slug: "darius-hand-of-noxus",
    bref: `Darius est un deck **Furie/Ordre** d'**agression en série**, construit autour du mot-clé Légion. 419 joueurs classés sur 73 tournois, 46 dans les 10 % de tête (11,0 %) : régulier en haut de tableau, mais toujours pas de titre à son palmarès.`,
    gagne: `Sa capacité vous rend une énergie dès que vous avez déjà joué une carte dans le tour. Le deck entier récompense la même chose : enchaîner. **[[Noxus Hopeful]]** coûte deux énergies de moins si ce n'est pas votre première carte du tour, **[[Vanguard Captain]]** amène deux recrues avec lui dans les mêmes conditions.

Vous ne cherchez pas à survivre longtemps, vous cherchez à poser plus de corps que l'adversaire ne peut en gérer, puis à convertir. **[[Cleave]]** ajoute 3 de Puissance à un attaquant, **[[Grand Strategem]]** en ajoute 5 à toute votre armée d'un coup : le combat que l'adversaire pensait tenir est perdu d'avance.`,
    plan: `**Début de partie.** Visez deux cartes par tour dès que possible. Une seule carte jouée, et la moitié de votre deck fonctionne au tarif plein.

**Milieu de partie.** Saturez un champ de bataille. **[[Hidden Blade]]**, posée face cachée, retire gratuitement le défenseur qui bloquait tout, même en plein combat.

**Fin de partie.** **[[Grand Strategem]]** est votre carte de finition : gardez-la pour le tour où l'adversaire s'est enfin stabilisé, et retirez le verrou d'un seul sort.`,
  },
  "reksai-void-burrower": {
    slug: "reksai-void-burrower",
    bref: `Rek'Sai est un deck **Furie/Ordre** d'**agression large** : beaucoup de petites unités, et des cartes tirées du deck à chaque conquête. Depuis le ban du 23 novembre, 89 joueurs classés sur 15 tournois, 13 dans les 10 % de tête (14,6 %, contre 9,8 % pour le format), aucun titre.`,
    gagne: `Quand vous conquérez, la Légende révèle les deux cartes du dessus de votre deck : vous en jouez une, le reste repart sous le deck. **[[Rek'Sai, Breacher]]**, dans toutes les listes, donne Accélération à ces unités-là, qui arrivent prêtes à combattre. Et **[[Undertitan]]** rend 2 énergie quand il est révélé ainsi.

Le reste du deck sert à conquérir. **[[Cull the Weak]]** oblige chaque joueur à tuer une de ses unités : avec vos jetons, vous y perdez peu. **[[Falling Star]]** inflige 3 dégâts deux fois.`,
    plan: `**Début de partie.** **[[Inferna]]** arrive en Embuscade avec Assaut 2. **[[Carrion Dredger]]** laisse un Oiseau en mourant, **[[Faithful Manufactor]]** pose un jeton Recrue en arrivant : de quoi nourrir **[[Cull the Weak]]**.

**Milieu de partie.** Chaque conquête déclenche la Légende. **[[Falling Star]]** et **[[Bilgewater Tracker]]** dégagent le chemin.

**Fin de partie.** **[[Undertitan]]** donne +2 Puissance à toutes vos autres unités pour le tour. **[[Noxus Hopeful]]** coûte 2 énergie de moins grâce à Légion.

**Ce qui le bat.** Un adversaire qui vous empêche de conquérir : sans conquête, la Légende ne fait rien. Depuis le ban, aucun titre, et sa meilleure place est une troisième, au Regional Championship d'Amérique du Nord.`,
  },
  "pyke-bloodharbor-ripper": {
    slug: "pyke-bloodharbor-ripper",
    bref: `Pyke est un deck **Furie/Chaos** de **retours en main** : il rejoue ses unités pour en tirer deux fois l'effet, et récupère de l'or au passage. Depuis le ban du 23 novembre, 55 joueurs classés sur 11 tournois, aucun dans les 10 % de tête, aucun titre.`,
    gagne: `Pour une énergie, la Légende renvoie une de vos unités en main et pose un jeton d'or épuisé. Une unité condamnée est sauvée, et une unité qui fait quelque chose en arrivant peut le refaire. **[[Bewitching Spirit]]**, dans 90 % des listes, fait défausser une carte à chaque arrivée. **[[Pyke, Dockside Butcher]]**, dans 98 % des listes, rejoué en payant une Puissance de Furie de plus, arrive préparé avec +2 Puissance.

Autour, **[[Falling Star]]** et **[[Star-Crossed]]** nettoient le terrain adverse.`,
    plan: `**Début de partie.** **[[Bewitching Spirit]]** vide la main adverse. **[[Amateur Demolitionist]]** pose une Bombe sur un champ de bataille.

**Milieu de partie.** La Légende sauve vos unités et rapporte de l'or. **[[Pack of Wonders]]** renvoie lui aussi une carte en main. **[[Falling Star]]** inflige 3 dégâts deux fois.

**Fin de partie.** **[[Fizz, Trickster]]** rejoue un sort depuis la défausse. **[[Vex, Apathetic]]** étourdit les unités que l'adversaire joue.

**Ce qui le bat.** Cinq cartes seulement sont dans 90 % des listes ou plus : le reste change d'un joueur à l'autre. Depuis le ban, 55 joueurs et aucun dans les 10 % de tête : l'écart en dessous de la moyenne tient le test.`,
  },
  "jax-grandmaster-at-arms": {
    slug: "jax-grandmaster-at-arms",
    bref: `Jax est un deck **Calme/Corps** d'**équipement mobile**. 153 joueurs classés sur 26 tournois, 2 dans les 10 % de tête (1,3 %), aucun titre : jouable, jamais dominant. Un deck de patience plus que de pression.`,
    gagne: `Sa capacité déplace votre équipement d'une unité à l'autre, même déjà attaché. Vous n'avez donc pas besoin de protéger l'unité équipée : si elle meurt, l'équipement repart ailleurs. La menace, c'est le matériel, pas le porteur.

À partir de là, le deck protège ses unités avec ses réactions. **[[Guardian Angel]]** et **[[Brutalizer]]** s'attachent pour une seule rune Calme, et la muraille de réactions fait le reste : **[[Counter Strike]]** empêche les prochains dégâts et repioche, **[[Not So Fast]]** contre tout ce qui vise vos unités ou votre équipement, **[[Defy]]** contre le reste.`,
    plan: `**Début de partie.** Équipez une unité bon marché et installez-vous sur un terrain. Vous n'avez pas besoin d'aller vite.

**Milieu de partie.** Faites payer chaque tentative de retrait. Entre **[[Counter Strike]]**, **[[Not So Fast]]** et **[[Discipline]]**, l'adversaire doit dépenser deux ou trois cartes pour en tuer une seule.

**Fin de partie.** **[[Challenge]]** force un duel entre votre unité équipée et la leur : à ce stade la tienne est plus grosse, et l'échange est gagné d'avance.`,
  },
  "lucian-purifier": {
    slug: "lucian-purifier",
    bref: `Lucian est un deck **Furie/Corps** d'**équipement agressif**. 159 joueurs classés sur 28 tournois, 12 dans les 10 % de tête (7,5 %), aucun titre : le plan de jeu est clair, mais il convertit mal face aux decks qui savent retirer les unités.`,
    gagne: `Sa capacité donne Assaut à tous vos équipements : chaque unité équipée frappe plus fort en attaque. Vous n'équipez donc pas pour survivre, vous équipez pour marquer.

**[[Relentless Pursuit]]**, présente dans la totalité des listes, déplace une unité, y attache un équipement et lui permet de rentrer à la base après avoir conquis. Vous attaquez sans vous exposer au retour de bâton. **[[Lucian, Merciless]]** s'équipe à coût réduit en arrivant et se prépare la première fois qu'il conquiert chaque tour.`,
    plan: `**Début de partie.** Posez une unité et un équipement bon marché, **[[Doran's Blade]]** pour une seule rune Corps, et commencez à pousser.

**Milieu de partie.** **[[First Mate]]** prépare une autre unité en arrivant, ce qui vous donne deux attaques dans le même tour. **[[Punch First]]** ajoute 5 de Puissance pour une énergie et vole les combats que l'adversaire croyait perdus.

**Fin de partie.** **[[Challenge]]** nettoie le dernier défenseur en le forçant à échanger avec votre unité équipée. Attention : tout votre plan repose sur des unités qui portent le matériel, et un retrait bien placé vous coûte deux cartes d'un coup.`,
  },
  "garen-might-of-demacia": {
    slug: "garen-might-of-demacia",
    bref: `Garen est un deck **Corps/Ordre** de **rampe et de nombre**. 213 joueurs classés sur 39 tournois, 2 dans les 10 % de tête (0,9 %), aucun titre : une Légende de fin de partie, lente à démarrer et vulnérable en attendant.`,
    gagne: `Sa capacité récompense la masse : conquérez un champ de bataille avec au moins quatre unités dessus et vous piochez deux cartes. Ce n'est pas un deck qui frappe fort, c'est un deck qui frappe nombreux.

Avant ça, vous augmentez vos ressources. **[[Mobilize]]** et **[[Catalyst of Aeons]]** canalisent des runes en avance, et vous font piocher quand vous ne pouvez plus. Au bout, **[[Dazzling Aurora]]** pose une unité gratuite à chaque fin de tour, indéfiniment.`,
    plan: `**Début de partie.** Résistez et canalisez. Vos premiers tours ne marquent rien, ils préparent la suite.

**Milieu de partie.** Déployez large plutôt que gros. **[[Confront]]** fait entrer prêtes toutes les unités que vous posez ce tour et repioche : c'est votre tour de bascule.

**Fin de partie.** Avec **[[Dazzling Aurora]]** en jeu, vous produisez plus vite que l'adversaire ne nettoie. **[[Harnessed Dragon]]** tue une unité en arrivant et referme la partie.`,
  },
  "lux-lady-of-luminosity": {
    slug: "lux-lady-of-luminosity",
    bref: `Lux est un deck **Esprit/Ordre** de **contrôle par les gros sorts**. Sur Vendetta, 52 joueurs classés sur 20 tournois, 5 dans les 10 % de tête (9,6 %), aucun titre : elle répond à tout, mais elle a du mal à conclure avant que le temps ne tombe.`,
    gagne: `Sa capacité vous fait piocher chaque fois que vous lancez un sort à cinq énergies ou plus. Là où un deck normal se ruine à jouer cher, Lux se rembourse. Son deck est donc rempli de sorts que personne d'autre ne peut se permettre.

**[[Singularity]]** inflige 6 dégâts à deux unités d'un coup. **[[Imperial Decree]]** tue tout ce qui subit le moindre dégât pendant le tour. **[[Falling Comet]]** et **[[Drag Under]]** règlent les menaces isolées. Et **[[Time Warp]]**, à dix énergies, vous donne carrément un tour de plus.`,
    plan: `**Début de partie.** Vous allez concéder des points, c'est normal. Gardez **[[Bellows Breath]]** et **[[Cull the Weak]]** pour contenir les premières vagues à moindre coût.

**Milieu de partie.** Nettoyez le plateau au bon moment. Un **[[Singularity]]** sur deux unités bien choisies annule trois tours de développement adverse.

**Fin de partie.** C'est votre phase. Chaque gros sort repioche, vous enchaînez les réponses, et **[[Time Warp]]** vous donne le tour supplémentaire qui transforme l'avantage en victoire. Le vrai risque n'est pas de perdre le plateau, c'est de manquer de temps.`,
  },
  "renata-glasc-chem-baroness": {
    slug: "renata-glasc-chem-baroness",
    bref: `Renata Glasc est un deck **Esprit/Ordre** de **contrôle par les ressources**. Soyons honnêtes : 126 joueurs classés sur 14 tournois, aucun dans les 10 % de tête, aucun titre. Le deck est plaisant à piloter, mais il n'a rien prouvé en compétition.`,
    gagne: `Sa capacité fabrique de l'or dès que vous ou un allié contrôlez un terrain, et cet or rapporte une énergie de plus quand vous approchez du score de victoire. Vous jouez donc de plus en plus vite à mesure que la partie avance.

Le deck accumule les jetons d'or par tous les bouts : **[[Plundering Poro]]** en crée en conquérant, **[[Honest Broker]]** en laisse un en mourant, **[[Wages of Pain]]** en donne un en retirant une unité. Puis vous convertissez, souvent brutalement, avec **[[Hostile Takeover]]** qui prend le contrôle d'une unité adverse et l'active aussitôt.`,
    plan: `**Début de partie.** Tenez un terrain, même modeste. Sans contrôle, votre capacité ne se déclenche jamais.

**Milieu de partie.** Accumulez l'or et retire les menaces avec **[[Hidden Blade]]** et **[[Cull the Weak]]**. Vous ne cherchez pas à dominer le plateau, seulement à ne pas mourir.

**Fin de partie.** Près du score de victoire, votre or vaut double. **[[Hostile Takeover]]** puis **[[Time Warp]]** enchaînés dans le même tour sont votre meilleure fin de partie.`,
  },
  "yasuo-unforgiven": {
    slug: "yasuo-unforgiven",
    bref: `Yasuo est un deck **Calme/Chaos** de **repositionnement**. Toutes ères confondues, 526 joueurs classés, 15 dans les 10 % de tête (2,9 %), 1 titre : très choisi, très rarement payant. À jouer parce qu'il vous plaît, pas parce qu'il gagne.`,
    gagne: `Sa capacité déplace une unité amie vers sa base ou depuis sa base, pour deux énergies. Vous pouvez donc retirer un défenseur d'un combat perdu, ou en faire surgir un là où l'adversaire ne l'attendait pas.

Le reste est un socle de réactions solide mais sans surprise : **[[Defy]]** contre les sorts, **[[Discipline]]** et **[[En Garde]]** gonflent une unité et repiochent, **[[Zhonya's Hourglass]]** sauve une unité de la mort en la renvoyant à la base.`,
    plan: `**Début de partie.** Posez peu, gardez vos énergies. La force du deck, c'est de réagir.

**Milieu de partie.** Servez-vous de votre capacité comme d'un sort gratuit : chaque combat que vous refusez au dernier moment est une carte gagnée.

**Fin de partie.** Le problème du deck reste le même : il sait ne pas perdre, il sait mal gagner.`,
  },
  "jinx-loose-cannon": {
    slug: "jinx-loose-cannon",
    bref: `Jinx est un deck **Furie/Chaos** d'**agression main vide**. 456 joueurs classés sur 66 tournois, 11 dans les 10 % de tête (2,4 %), 1 titre : le plan est direct et amusant, le rendement reste faible.`,
    gagne: `Sa capacité vous fait piocher au début de votre tour si vous avez une carte ou moins en main. Vider sa main n'est donc pas une faiblesse ici, c'est la condition pour continuer à jouer.

Tout le deck consomme des cartes volontiers. **[[Chemtech Enforcer]]** défausse en arrivant, **[[Traveling Merchant]]** défausse et repioche à chaque déplacement, et **[[Super Mega Death Rocket!]]** revient de la défausse quand vous conquérez, contre une défausse de plus.`,
    plan: `**Début de partie.** Jouez tout. Garder des cartes en main coupe votre pioche et ralentit le deck.

**Milieu de partie.** Attaquez un terrain et conquérez pour ramener le missile. **[[Noxus Hopeful]]** à coût réduit remplit le plateau au passage.

**Fin de partie.** Vous finissez souvent la main vide face à un adversaire qui a des réponses. C'est le défaut de structure du deck : votre pioche est régulière mais lente, et une carte par tour ne suffit pas face à un contrôle installé.`,
  },
  "lee-sin-blind-monk": {
    slug: "lee-sin-blind-monk",
    bref: `Lee Sin est un deck **Calme/Corps** de **renfort progressif**. 380 joueurs classés sur 62 tournois, 16 dans les 10 % de tête (4,2 %), aucun titre : honnête en partie libre, en retrait en compétition.`,
    gagne: `Sa capacité renforce une unité amie chaque tour pour une énergie. Ce n'est pas décisif, mais c'est gratuit et ça s'accumule : une unité renforcée deux ou trois fois devient un mur que peu de decks savent franchir.

Autour, vous protégez cette pièce. **[[Zhonya's Hourglass]]** la sauve d'une mort certaine, **[[Defy]]** contre le sort qui la viserait, **[[Discipline]]** ajoute 2 de Puissance et repioche au moment du combat.`,
    plan: `**Début de partie.** Posez une unité que vous comptez garder longtemps et commencez à la renforcer dès que vous avez une énergie de libre.

**Milieu de partie.** **[[First Mate]]** et **[[Pit Rookie]]** vous donnent une deuxième action dans le tour, l'un en préparant une unité, l'autre en renforçant.

**Fin de partie.** **[[Charm]]** déplace le défenseur adverse hors du terrain que vous convoitez, et votre unité renforcée conquiert seule. Le point faible reste la lenteur : contre un deck qui marque tôt, vous renforcez une unité pendant qu'il prend des points.`,
  },
  "rumble-mechanized-menace": {
    slug: "rumble-mechanized-menace",
    bref: `Rumble est un deck **Furie/Esprit** **tribal Mechs**, le plus thématique du format. 171 joueurs classés sur 21 tournois, 1 dans les 10 % de tête (0,6 %), aucun titre : un deck de passionné, pas un choix de tournoi.`,
    gagne: `Sa capacité donne Bouclier à tous vos Mechs : ils gagnent en Puissance quand ils défendent. Chaque autre carte du deck empile un bonus supplémentaire sur la même famille. **[[Rumble, Scrapper]]** ajoute 1 de Puissance à tous les Mechs, **[[Rumble, Hotheaded]]** leur donne Assaut, **[[Breakneck Mech]]** leur ajoute Protection et le déplacement libre entre terrains.

Empilés, ces effets transforment des unités quelconques en armée cohérente que l'adversaire ne peut ni cibler facilement ni bloquer proprement.`,
    plan: `**Début de partie.** **[[Forecaster]]** et **[[Gem Jammer]]** posent les bases : le premier donne Vision à vos Mechs, le second offre le déplacement libre à une unité.

**Milieu de partie.** Enchaîne les Mechs qui se renforcent entre eux. **[[Bubble Bot]]** prépare un autre Mech en arrivant, ce qui vous donne une action de plus.

**Fin de partie.** **[[Ferrous Forerunner]]** laisse deux Mechs derrière lui en mourant : votre armée ne disparaît jamais vraiment. Le défaut du deck est là : il lui faut plusieurs pièces en jeu pour fonctionner, et il perd sèchement s'il se fait démonter avant de les avoir posées.`,
  },
  "evelynn-agonys-embrace": {
    slug: "evelynn-agonys-embrace",
    bref: `Evelynn est un deck **Corps/Chaos** de **cartes cachées** : elle pose ses cartes face cachée, les révèle au bon moment, et pioche à chaque fois. Depuis le ban du 23 novembre, 167 joueurs classés sur 14 tournois, 18 dans les 10 % de tête (10,8 %, contre 9,8 % pour le format), et un titre : la première et la deuxième place du Showdown de Manille.`,
    gagne: `Une fois par tour, quand vous jouez une carte depuis face cachée, la Légende pioche une carte. Le deck en est plein : **[[Evelynn, Entrancing]]**, dans toutes les listes, **[[Pyke, Returned]]**, dans 99 %, **[[Gutter Guardian]]**, **[[Bedeviling Stranger]]** et **[[Edge of Night]]**. L'adversaire ne sait jamais ce qui l'attend.

**[[Evelynn, Entrancing]]**, révélée pendant votre tour, attire sur son champ de bataille une unité adverse venue d'ailleurs. **[[Edge of Night]]** s'attache à une de vos unités en sortant de face cachée.`,
    plan: `**Début de partie.** Posez **[[Gutter Guardian]]** et **[[Bedeviling Stranger]]** face cachée. Chaque révélation fait piocher.

**Milieu de partie.** **[[Evelynn, Entrancing]]** attire une unité adverse là où vous voulez la combattre. **[[Punch First]]** donne +5 Puissance, **[[Hold 'Em]]** +3, pour moins cher si vous avez posé une unité ou un équipement sur un champ de bataille ce tour.

**Fin de partie.** **[[Rengar, Trophy Hunter]]** se pose sur un champ de bataille occupé par l'adversaire. **[[Vex, Apathetic]]** étourdit chaque unité que l'adversaire y joue.

**Ce qui le bat.** Hors de votre tour, la Légende pioche puis défausse : elle ne fait que trier. Depuis le ban, un titre à Manille, mais l'écart avec la moyenne ne tient pas le test.`,
  },
  "ivern-green-father": {
    slug: "ivern-green-father",
    bref: `Ivern est un deck **Calme/Ordre** d'**unités défensives** et de familles d'animaux : Oiseaux, Chats, Chiens et Poros. Depuis le ban du 23 novembre, 47 joueurs classés sur 10 tournois, aucun dans les 10 % de tête, aucun titre.`,
    gagne: `Le deck tient le terrain avec des unités bon marché qui défendent bien : **[[Mutated Mouser]]** a Bouclier 2 et Tank, **[[Stalwart Poro]]** a Bouclier. Quand vous conquérez ou tenez un champ de bataille, la Légende peut le remplacer par un jeton Brush.

Les familles servent la fin de partie. **[[Daisy!]]** coûte une énergie de moins par famille réunie parmi vos unités et arrive préparée.`,
    plan: `**Début de partie.** **[[Stalwart Poro]]**, **[[Mutated Mouser]]** et **[[Trusty Ramhound]]** se posent pour deux énergie. **[[Defy]]** contre le premier sort qui compte.

**Milieu de partie.** **[[Ivern, Nurturer]]** va chercher une unité dans le deck à chaque arrivée ou champ de bataille tenu. **[[Iridescent Avian]]** donne un bonus chaque tour.

**Fin de partie.** **[[Daisy!]]** arrive à prix réduit. **[[Raucous Anthem]]** prépare toutes vos unités et leur donne +3 Puissance.

**Ce qui le bat.** Les decks qui frappent fort avant que les familles soient réunies. Depuis le ban, 47 joueurs et aucun dans les 10 % de tête : l'écart en dessous de la moyenne tient le test.`,
  },
  "jarvan-iv-exemplar-of-demacia": {
    slug: "jarvan-iv-exemplar-of-demacia",
    bref: `Jarvan IV est un deck **Corps/Ordre** d'**équipements posés sur les champs de bataille** : il choisit où se battre, y amène ses unités et gagne le combat avec ses bonus. Depuis le ban du 23 novembre, 43 joueurs classés sur 11 tournois, aucun dans les 10 % de tête, aucun titre.`,
    gagne: `Quand vous jouez un équipement qui se pose sur un champ de bataille, la Légende y déplace une de vos unités pour une Puissance. **[[Pillaged Armory]]** et **[[Demacian Standard]]**, dans toutes les listes, se posent ainsi : le premier donne un bonus à votre unité, le second +2 Puissance à celle qui attaque là.

**[[Jarvan IV, Martial Paragon]]**, dans 92 % des listes, permet de les jouer en Action, pendant un combat, et canalise une rune quand il conquiert un champ de bataille où l'un d'eux se trouve.`,
    plan: `**Début de partie.** **[[Pillaged Armory]]** et **[[Concert Poster]]** se posent pour une énergie sur le champ de bataille visé. **[[Trifarian Captain]]** cherche une petite unité ou un équipement.

**Milieu de partie.** **[[Jarvan IV, Martial Paragon]]** arrive, et chaque équipement posé amène une unité au combat. **[[Punch First]]** et **[[Rampage]]** font gagner les combats serrés.

**Fin de partie.** **[[Rengar, Trophy Hunter]]** se pose sur un champ de bataille occupé par l'adversaire. **[[Call to Glory]]** donne +3 Puissance en réaction, gratuitement si vous dépensez un bonus.

**Ce qui le bat.** Un adversaire qui tient les champs de bataille fait tomber les équipements posés. Depuis le ban, 43 joueurs et aucun dans les 10 % de tête : l'écart en dessous de la moyenne tient le test.`,
  },
  "orianna-lady-of-clockwork": {
    slug: "orianna-lady-of-clockwork",
    bref: `Orianna est un deck **Calme/Esprit** d'**équipements qui deviennent des unités**. Depuis le ban du 23 novembre, 104 joueurs classés sur 13 tournois, 4 dans les 10 % de tête (3,8 %, contre 9,8 % pour le format), aucun titre.`,
    gagne: `Au début de votre phase principale, pour une énergie, la Légende transforme un de vos équipements en unité, de Puissance égale à son coût en énergie. Le deck pose donc beaucoup d'équipements : **[[Cloth Armor]]**, **[[Mask of Foresight]]**, **[[Brutalizer]]**, **[[Sprite Fountain]]**.

**[[Orianna, Exquisite]]**, dans 94 % des listes, a Bouclier, mais n'inflige de dégâts de combat que si un de vos équipements est avec elle.`,
    plan: `**Début de partie.** **[[Cloth Armor]]** et **[[Mask of Foresight]]** se posent pour une ou deux énergie. **[[Defy]]** et **[[Discipline]]** répondent pendant le tour adverse.

**Milieu de partie.** **[[Patched Porobot]]** pioche dès trois autres équipements en jeu. **[[Pit Crew]]** se prépare à chaque équipement joué. **[[Blossoming Dreamroot]]** pioche à chaque combat gagné là où il est.

**Fin de partie.** **[[The Ball]]**, devenu unité, pioche ou inflige 2 à chaque unité adverse là où il arrive ou se déplace.

**Ce qui le bat.** La Légende coûte une énergie à chaque tour, et **[[Orianna, Exquisite]]** n'inflige aucun dégât de combat sans équipement à ses côtés. Depuis le ban, 4 joueurs sur 104 ont fini dans les 10 % de tête : l'écart en dessous de la moyenne tient le test, de justesse.`,
  },
  "riven-the-exile": {
    slug: "riven-the-exile",
    bref: `Riven est un deck **Calme/Chaos** de **tempo et de réactions** : ses unités arrivent prêtes sur les champs de bataille qu'elle tient. Le ban du 23 novembre l'a frappée : depuis, 117 joueurs classés sur 16 tournois, 10 dans les 10 % de tête (8,5 %, contre 9,8 % pour le format), aucun titre.`,
    gagne: `Les unités que vous jouez sur un champ de bataille que vous contrôlez arrivent préparées : elles attaquent ou défendent tout de suite. Autour, le deck répond pendant le tour adverse : **[[Defy]]**, dans 96 % des listes, contre un sort jusqu'à 4 énergie, **[[Discipline]]** donne +2 Puissance et pioche, **[[Gust]]** renvoie en main une petite unité.

**[[Riven, Deserter]]**, dans 96 % des listes, gagne +1 Puissance chaque fois qu'une autre unité alliée s'épuise, et prépare une unité une fois par tour.`,
    plan: `**Début de partie.** **[[Bedeviling Stranger]]** attend caché. **[[Scuttle Crab]]** pioche en arrivant et peut conquérir malgré ses 0 Puissance.

**Milieu de partie.** **[[Reckless Innovator]]** pose un équipement Gold ou fait piocher quand il s'épuise. **[[Blade of the Exile]]** s'équipe en épuisant une unité alliée. **[[Vex, Apathetic]]** étourdit chaque unité que l'adversaire pose sur son champ de bataille.

**Fin de partie.** **[[Astral Heron]]**, posé sur un champ de bataille, baisse le coût de la deuxième carte du tour. **[[Baron Nashor]]** donne +2 Puissance à toutes vos autres unités.

**Ce qui le bat.** La Légende n'aide que sur un champ de bataille déjà tenu. Depuis le ban, 8,5 % de conversion et une quatrième place au Showdown de Manille pour meilleur résultat.`,
  },
  "jhin-virtuoso": {
    slug: "jhin-virtuoso",
    bref: `Jhin est un deck **Furie/Esprit** de **gros sorts** : chaque sort à 4 énergie ou plus le rapproche d'un coup de quatre runes. Depuis le ban du 23 novembre, 43 joueurs classés sur 5 tournois, 1 dans les 10 % de tête, aucun titre.`,
    gagne: `Quand vous jouez un sort en dépensant 4 énergie ou plus, vous pouvez le bannir sous la Légende. Au quatrième, ils retournent tous dans la défausse, vous canalisez 4 runes et piochez une carte. **[[Curtain Call]]** et **[[Deadly Flourish]]**, dans 97 % des listes, **[[Sprite Burst]]** et **[[Consult the Past]]**, dans 94 %, coûtent tous 4 énergie ou plus.

**[[Jhin, Meticulous Killer]]**, dans toutes les listes, se joue pour une seule Puissance d'Esprit le tour où vous avez dépensé 4 énergie pour un sort.`,
    plan: `**Début de partie.** **[[Plundering Poro]]** laisse un jeton d'or à chaque conquête. **[[Stupefy]]** affaiblit une unité et pioche pour une énergie.

**Milieu de partie.** **[[Curtain Call]]** choisit entre piocher, blesser ou affaiblir, et peut se répéter. **[[Consult the Past]]** pioche deux cartes en réaction. Chaque gros sort nourrit la Légende.

**Fin de partie.** Les quatre runes de la Légende paient **[[Singularity]]**, **[[Thousand-Tailed Watcher]]** ou **[[Time Warp]]**.

**Ce qui le bat.** Les premiers tours sont lents : presque tous les sorts coûtent 4 énergie ou plus. Depuis le ban, 43 joueurs et 1 seul dans les 10 % de tête : 2,3 % de conversion, loin sous la moyenne du format.`,
  },
  "mordekaiser-iron-revenant": {
    slug: "mordekaiser-iron-revenant",
    bref: `Mordekaiser est un deck **Furie/Ordre** d'**unités à Agonie** : ses unités laissent quelque chose en mourant, et la Légende se sert de la défausse pour payer les suivantes. Depuis le ban du 23 novembre, 116 joueurs classés sur 14 tournois, 7 dans les 10 % de tête (6,0 %, contre 9,8 % pour le format), aucun titre.`,
    gagne: `En réaction, la Légende bannit une unité ou un équipement de votre défausse et vous donne une Puissance, à dépenser pour jouer une unité ou un équipement. Chaque unité morte paie donc la suivante. **[[Honest Broker]]** laisse un jeton d'or, **[[Carrion Dredger]]** un Oiseau à Protection, **[[Ferrous Forerunner]]** deux Mechs de 3 Puissance.

**[[Realm of Death]]**, dans toutes les listes, force le combat : il retire 2 Puissance à une unité adverse, en donne 2 à une des vôtres, et les fait se blesser l'une l'autre.`,
    plan: `**Début de partie.** **[[Honest Broker]]** et **[[Carrion Dredger]]** se posent pour deux énergie. **[[Bilgewater Tracker]]** inflige 1 dégât à deux unités en arrivant.

**Milieu de partie.** **[[Realm of Death]]** gagne les échanges. **[[Kai'Sa, Survivor]]**, dans 91 % des listes, pioche à chaque conquête. **[[Falling Star]]** inflige 3 dégâts deux fois.

**Fin de partie.** **[[Mordekaiser, Dominating]]** peut défausser une carte pour tuer une unité ou un équipement quand il arrive et quand il attaque. **[[Vi, Peacekeeper]]** étourdit une unité adverse en attaquant.

**Ce qui le bat.** Seules **[[Realm of Death]]** et **[[Kai'Sa, Survivor]]** sont dans plus de 90 % des listes : personne n'a encore fixé le reste. Depuis le ban, 6,0 % de conversion, sous la moyenne, et une troisième place à la City Challenge de Shenzhen du 12 décembre pour meilleur résultat.`,
  },
  "poppy-keeper-of-the-hammer": {
    slug: "poppy-keeper-of-the-hammer",
    bref: `Poppy est un deck **Corps/Ordre** de **champs de bataille tenus** : chaque terrain tenu rapporte de l'XP, et l'XP rapporte des cartes. Depuis le ban du 23 novembre, 42 joueurs classés sur 6 tournois, aucun dans les 10 % de tête, aucun titre.`,
    gagne: `Quand vous tenez un champ de bataille, la Légende gagne 1 XP. Dépensez 3 XP et épuisez-la : vous piochez une carte. Le deck donne de l'XP partout : **[[Shepherd's Heirloom]]** et **[[Demacian Diplomat]]** en arrivant, **[[Grim Resolve]]** quand l'unité qu'il renforce gagne son combat, **[[Master Yi, Tempered]]** à chaque conquête.

**[[Poppy, Paragon]]**, dans 97 % des listes, a Protection, et arrive préparée avec 3 XP quand un adversaire approche de la victoire.`,
    plan: `**Début de partie.** **[[Shepherd's Heirloom]]** donne 1 XP et s'équipe en dépensant 1 XP. **[[Irresistible Faefolk]]** attire une unité adverse là où il se déplace.

**Milieu de partie.** Tenez les champs de bataille pour l'XP. **[[Keeper's Verdict]]** renvoie une unité adverse sur le dessus ou le dessous de son deck. **[[Punch First]]** et **[[Rampage]]** gagnent les combats serrés.

**Fin de partie.** **[[Poppy, Paragon]]** arrive prête quand l'adversaire touche au but. **[[Rengar, Trophy Hunter]]** se pose sur un champ de bataille occupé.

**Ce qui le bat.** Un adversaire qui vous empêche de tenir : sans terrain tenu, ni XP ni pioche. Depuis le ban, 42 joueurs sur six tournois, et aucun dans les 10 % de tête.`,
  },
  "seraphine-starry-eyed-songstress": {
    slug: "seraphine-starry-eyed-songstress",
    bref: `Seraphine est un deck **Esprit/Ordre** de **jetons Recrue** : elle remplit le terrain de petites unités et s'en sert pour payer ses sorts moins cher. Depuis le ban du 23 novembre, 74 joueurs classés sur 11 tournois, 1 dans les 10 % de tête, aucun titre.`,
    gagne: `Pour jouer un sort, vous pouvez épuiser la Légende et trois de vos unités : le sort coûte 2 énergie de moins. Les jetons Recrue servent à ça. **[[Concert Poster]]** en pose un à son arrivée puis à chaque conquête, **[[Encore]]**, dans 97 % des listes, en pose deux parmi ses quatre effets, **[[Vanguard Armory]]** en pose trois chaque fois qu'on l'épuise.

**[[Imperial Decree]]**, dans 97 % des listes, tue toute unité qui subit des dégâts ce tour-là : avec **[[Bellows Breath]]**, c'est un terrain adverse vidé.`,
    plan: `**Début de partie.** **[[Concert Poster]]** et **[[Encore]]** posent les premiers jetons. **[[Bellows Breath]]** inflige 1 à trois unités au même endroit.

**Milieu de partie.** La Légende rend vos sorts moins chers. **[[Hidden Blade]]** tue une unité adverse.

**Fin de partie.** **[[Vanguard Armory]]** remplit le terrain. **[[Raucous Anthem]]** prépare toutes vos unités et leur donne +3 Puissance.

**Ce qui le bat.** Depuis le ban, un seul des 74 joueurs a fini dans les 10 % de tête, vingt-sixième à Mexico, et seules deux cartes sont dans plus de 90 % des listes : personne n'a encore trouvé la bonne version.`,
  },
  "vi-piltover-enforcer": {
    slug: "vi-piltover-enforcer",
    bref: `Vi est un deck **Furie/Ordre** de **grosses unités équipées** : elle gagne ses combats avec de la marge et enchaîne les conquêtes. Depuis le ban du 23 novembre, 62 joueurs classés sur 10 tournois, aucun dans les 10 % de tête, aucun titre.`,
    gagne: `Quand vous conquérez un champ de bataille en infligeant au moins 3 dégâts en excès, la Légende prépare une unité : elle peut attaquer de nouveau. **[[Hextech Gauntlets]]**, dans toutes les listes, donne cette marge : il s'équipe pour 3 énergie et une Puissance, moins la Puissance de l'unité choisie, et ne coûte presque rien sur une grosse unité.

**[[Vi, Peacekeeper]]** est dans 96 % des listes, **[[Kai'Sa, Survivor]]** dans 83 % : la première étourdit une unité adverse en attaquant, la seconde pioche à chaque conquête.`,
    plan: `**Début de partie.** **[[Trifarian Captain]]** cherche une petite unité ou un équipement. **[[Gem Jammer]]** donne Gank à une unité pour le tour. **[[Long Sword]]** s'attache en réaction.

**Milieu de partie.** **[[Hextech Gauntlets]]** s'équipe sur la plus grosse unité. **[[Cleave]]** donne Assaut 3 pour une énergie.

**Fin de partie.** Chaque conquête large prépare une unité. **[[Deathgrip]]** tue une de vos unités pour donner sa Puissance à une autre, et pioche.

**Ce qui le bat.** La Légende ne sert que sur une conquête avec 3 dégâts en excès. Depuis le ban, 62 joueurs et aucun dans les 10 % de tête : l'écart en dessous de la moyenne tient le test.`,
  },
  "ekko-boy-who-shattered-time": {
    slug: "ekko-boy-who-shattered-time",
    bref: `Ekko est un deck **Furie/Esprit** de **tempo** : des sorts bon marché pour nettoyer, et une Légende qui baisse le coût d'une unité. Depuis le ban du 23 novembre, 35 joueurs classés sur 8 tournois, 1 dans les 10 % de tête, aucun titre.`,
    gagne: `Pour une énergie, la Légende s'amplifie. Plus tard, désamplifiez-la et épuisez-la : la prochaine unité du tour coûte 2 énergie et 1 Puissance de moins, mais meurt à la fin du tour. Tant qu'elle est amplifiée, **[[Shock Blast]]** coûte aussi 2 énergie de moins.

Autour, le deck nettoie : **[[Falling Star]]** inflige 3 dégâts deux fois, **[[Thousand-Tailed Watcher]]** retire 3 Puissance à toutes les unités adverses.`,
    plan: `**Début de partie.** **[[Stupefy]]** et **[[Bellows Breath]]** gênent les premières unités adverses. **[[Bilgewater Tracker]]** blesse deux unités en arrivant.

**Milieu de partie.** Amplifiez la Légende. **[[Shock Blast]]** devient moins cher, et **[[Ekko, Ingenious]]** se déplace de champ de bataille en champ de bataille.

**Fin de partie.** **[[Thousand-Tailed Watcher]]** affaiblit tout le terrain adverse.

**Ce qui le bat.** Depuis le ban, 35 joueurs seulement et 1 dans les 10 % de tête : trop peu pour juger.`,
  },
  "ksante-pride-of-nazumah": {
    slug: "ksante-pride-of-nazumah",
    bref: `K'Sante est un deck **Calme/Corps** de **Bouclier** : ses unités défendent bien, et la Légende transforme ce Bouclier en Assaut. Depuis le ban du 23 novembre, 43 joueurs classés sur 9 tournois, aucun dans les 10 % de tête, aucun titre.`,
    gagne: `Pour une énergie, la Légende donne à une de vos unités un Assaut égal à son Bouclier pour le tour. **[[Ntofo Strikes]]**, dans 96 % des listes, donne Bouclier 2 et inflige autant de dégâts à une unité adverse, **[[Block]]** donne Bouclier 3 et Tank.

**[[K'Sante, Dauntless]]** double le Bouclier d'une de vos unités quand il attaque ou défend : avec la Légende, l'Assaut double aussi.`,
    plan: `**Début de partie.** **[[Mutated Mouser]]** et **[[Scuttle Crab]]** tiennent le terrain. **[[Defy]]** et **[[Discipline]]** répondent.

**Milieu de partie.** **[[Ntofo Strikes]]** blesse une unité adverse en renforçant une des vôtres. La Légende fait attaquer vos défenseurs.

**Fin de partie.** **[[K'Sante, Courageous]]** canalise une rune à chaque champ de bataille tenu. **[[Rengar, Trophy Hunter]]** se pose sur un champ de bataille occupé.

**Ce qui le bat.** Depuis le ban, 43 joueurs et aucun dans les 10 % de tête : l'écart en dessous de la moyenne tient le test.`,
  },
  "renekton-butcher-of-the-sands": {
    slug: "renekton-butcher-of-the-sands",
    bref: `Renekton est un deck **Furie/Corps** de **grosses unités posées plus tôt**. Depuis le ban du 23 novembre, 28 joueurs classés sur 6 tournois, aucun dans les 10 % de tête, aucun titre.`,
    gagne: `En réaction, la Légende transforme 2 Puissance en 2 énergie, à dépenser pour jouer des unités ou leurs capacités. Vos unités arrivent donc un tour plus tôt. **[[Renekton, Rage Fueled]]**, dans 92 % des listes, inflige 2 à toutes les unités adverses de son champ de bataille quand il attaque, tant que vous contrôlez 4 runes ou moins.

**[[Punch First]]** et **[[Rampage]]** gagnent les combats serrés.`,
    plan: `**Début de partie.** **[[Kinkou Initiate]]** pioche si vos autres unités réunissent 5 Puissance. **[[Sabotage]]** vous montre la main adverse.

**Milieu de partie.** **[[Kai'Sa, Survivor]]** pioche à chaque conquête. La Légende paie l'unité suivante plus tôt.

**Fin de partie.** **[[Renekton, Rage Fueled]]** blesse tout un champ de bataille en attaquant. **[[Rengar, Trophy Hunter]]** se pose sur un champ de bataille occupé.

**Ce qui le bat.** Depuis le ban, 28 joueurs sur six tournois seulement : trop peu pour juger.`,
  },
  "shen-eye-of-twilight": {
    slug: "shen-eye-of-twilight",
    bref: `Shen est un deck **Calme/Ordre** de **défense et de réactions**. Depuis le ban du 23 novembre, 34 joueurs classés sur 7 tournois, aucun dans les 10 % de tête, aucun titre.`,
    gagne: `En Action, la Légende donne Tank à une de vos unités pour le tour : elle prend les coups à la place des autres. **[[Disciple of Shen]]** a Bouclier 3 quand il partage un champ de bataille avec exactement une autre de vos unités.

Autour, **[[Defy]]**, **[[Discipline]]** et **[[Back Off]]** répondent pendant le tour adverse, et **[[Hidden Blade]]** tue une unité adverse.`,
    plan: `**Début de partie.** **[[Disciple of Shen]]** se pose caché. **[[Defy]]** contre le premier sort qui compte.

**Milieu de partie.** La Légende désigne l'unité qui encaisse. **[[Back Off]]** étourdit un attaquant et pioche. **[[Mournful Witness]]** grossit après son premier combat.

**Fin de partie.** **[[Hidden Blade]]** retire l'unité qui menace votre position.

**Ce qui le bat.** Depuis le ban, 34 joueurs seulement et aucun dans les 10 % de tête : trop peu pour juger.`,
  },
  "ziggs-hexplosives-expert": {
    slug: "ziggs-hexplosives-expert",
    bref: `Ziggs est un deck **Furie/Chaos** d'**équipements sacrifiés et de Bombes**. Depuis le ban du 23 novembre, 27 joueurs classés sur 9 tournois, aucun dans les 10 % de tête, aucun titre.`,
    gagne: `Pour une énergie et une Puissance, la Légende pose une Bombe sur un champ de bataille : quand elle meurt, elle inflige 2 à une unité adverse là-bas. **[[Ziggs, Explosive]]**, dans toutes les listes, en pose aussi, et sacrifie un de vos équipements quand il défend pour gagner +2 Puissance.

Les équipements sacrifiés rapportent : **[[Treasure Trove]]** pioche et canalise une rune en quittant le jeu.`,
    plan: `**Début de partie.** **[[Seal of Rage]]** accélère vos ressources. **[[Bilgewater Tracker]]** blesse deux unités en arrivant.

**Milieu de partie.** La Légende et **[[Ziggs, Explosive]]** posent des Bombes. **[[Bewitching Spirit]]** fait défausser une carte.

**Fin de partie.** **[[Falling Star]]** inflige 3 dégâts deux fois. **[[Fizz, Trickster]]** rejoue un sort depuis la défausse.

**Ce qui le bat.** Les grosses unités, que 2 dégâts n'abattent pas. Depuis le ban, 27 joueurs seulement : trop peu pour juger.`,
  },
};
