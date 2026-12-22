# HANDOFF — état des lieux

## 22 décembre 2026 — Regional Championship d'Amérique du Nord, Showdown de Mexico

**En base locale seulement**, branche `tournois/championnat-us` : ni commit, ni seed prod.

**riftdecks cache maintenant les cartes** derrière un contrôle humain (« Verify you are
human to see the cards ») : aucune page de deck relevée, et on ne contourne pas ce
contrôle. Les pages de classement passent encore.

- **Championnat** (riftdecks 21071, Las Vegas, du 11 au 13 décembre, 390 inscrits, 373
  classés) : 28 listes, toutes de l'article de Riot (`north-america-rc-officiel.md`),
  recoupées une à une avec le classement (rang, pseudo, Légende). La 29e, le Vex de
  bsweitz (7e), a 40 cartes et le Champion chez Riot : écartée. riftdecks publie 91 listes.
- **Mexico** (riftdecks 21435, 19 décembre, 519 classés) : classement seul. 18 listes
  publiées, hors d'atteinte. 51 joueurs sans Légende, dont 50 à partir de la
  432e place : la 187e est un titre de deck que le relevé ne sait pas lire.
- hexgate (jusqu'au 368) n'a ni l'un ni l'autre. Il a relayé le RC Europe après coup :
  y repasser. De ses City Challenge du 19 et du 20 décembre (362 à 368), seule Shanghai (365, 104 joueurs) passe la barre des cent : à importer.

**Article** : `scripts/seed-north-america-rc-bestof.mts`, 27 decks, sans Vex. Il lui
manque un visuel du tournoi : la couverture est la bannière de Kennen.

**Preuve** : validateur 36 627 vérifiées, 0 MISMATCH ; eslint, vitest (856) et
`npm run verify` à 0.

**Stats refaites le 22** : `maj:stats` sortie 0, « les cinq tier lists collent aux chiffres ».
Tier list d'après le ban sur 16 tournois et 4 162 joueurs : Nasus entre en S (p = 0,044) ;
Irelia, Lillia et Master Yi, Wuju Bladesman passent de S à B ; Fiora de A à B, Rengar de B à
A, Azir de C à B, Orianna et Mel de C à D ; Volibear entre en C. Globale : chiffres recalés,
lettres inchangées. `META-KNOWLEDGE` v26, `DECKBUILDING-RULES` v25. `maj:stats` demande
`DATABASE_URL` dans le terminal pour son étape 2 : sans elle, il s'arrête là.
Le relevé du championnat perd un joueur : deux lignes portent le rang 162.

**Prose recalée le 22** : 42 fiches Radiance et leurs guides, sur les seize tournois. L'étape 7
de `maj:stats` dit « collent aux chiffres ». Corrigé au passage : les domaines d'Irelia
(Calme/Chaos) et de Kha'Zix (Corps/Chaos) dans leur guide, ceux de Sivir dans sa fiche, et la
« meilleure place » d'Orianna, Master Yi (Wuju Master), Poppy, Pyke, Renekton et Viktor : elle
se lit dans `classements.json`, pas dans `bestPlacements`, qui ne voit que les listes publiées.

**Pas fait** :
- Seed prod, dans l'ordre : `seed-tournament-decks.ts north-america-rc "North America
  Regional Championship" Radiance "tournoi,radiance,regional"`, `mark-bestof-tournois.mts
  "North America Regional Championship"`, puis l'article et les
  tier lists (`seed-tier-lists.ts`). Puis le Deploy.

**Règles du site, corrigé le même jour** : 56 sous-règles du dernier niveau (`135.2.b.5.a`)
étaient collées dans le texte de leur parente, en français et en anglais. Les deux JSON passent
de 2 438 à 2 494 règles, redécoupés depuis leur propre texte, sans les PDF, et la
recherche de `/outils/regles` accepte un numéro de règle. L'anglais est
identique, règle par règle, à celui du dépôt Pocket-Judge. Le motif de `parse-core-rules.py`
est corrigé mais n'a pas tourné sur un PDF ; `core-rules.test.ts` échoue si le défaut revient,
et `scripts/check.sh` le lance.

## 21 décembre 2026 — import d'Héritage (`LGC`) prêt, rien à importer encore

Au 21 décembre, la galerie de Riot n'a aucune carte `LGC` : `sync-set-riot.mts LGC --sec`
sort en 1 et le dit. Riot annonce une mise à jour chaque nuit à 2 h avec les cartes de la
veille, du 5 au 16 janvier, hors week-end.

**Code déployé le 21 décembre** (`LGC` lu dans les scripts servis en ligne).

**Chaque jour de révélation**, une fois le tunnel ouvert par Allan. À lancer
depuis la racine du dépôt, seule à porter `.env.prod.local` ; si elle est en retard sur
`main`, y lancer les scripts du worktree par leur chemin, avec
`TSX_TSCONFIG_PATH=<worktree>/tsconfig.json` devant :

```bash
npx tsx scripts/prod-tunnel.mts --etat
npx tsx scripts/prod-tunnel.mts scripts/sync-set-riot.mts LGC --sec   # à lire en entier
npx tsx scripts/prod-tunnel.mts scripts/sync-set-riot.mts LGC
```

Pas de Deploy à refaire : le filtre « Legacy » de `/cartes` apparaît avec la première carte.

**Lire dans l'essai à blanc** : les noms des Légendes (Riot met le champion dans les tags ;
Héritage joue sur les régions, un « Demacia, … » voudrait dire que l'ordre a changé), les
cartes écartées faute de type, les domaines qui jurent avec leurs voisines (à relire sur
l'image, le figurier chinois n'aura peut-être pas le set), les mots-clés neufs et les
cartes à deux types.

**Essayé en local** en faisant passer Unleashed pour `LGC` sur trois passages (272 neuves,
puis 0, puis 8 neuves, 1 retouchée, 1 disparue), puis effacé : 1 494 cartes, comme avant.
La forme exacte des vraies cartes d'Héritage reste à voir le jour venu.

**À faire après le premier import** :
- bannière et icône (`public/bannieres`, `public/icons`, `banners.ts`) d'Ashe, Heimerdinger,
  Illaoi, Karma, Singed, Tryndamere, Vladimir et des trois Légendes pas encore annoncées :
  sans elles, l'overlay montre un cadre vide. Garen et Lux ont les leurs. `maj:overlay` ;
- le texte et les métadonnées de `/cartes` citent les sets un par un (trois phrases, et
  leurs traductions dans `i18n-en.ts`) ;
- à la sortie, le 29 janvier : `sync-prices`, `maj:cartes-zh`.

**Au premier tournoi joué en Héritage** (le World Showcase, les 22 et 23 janvier) :
`tournament-order.ts`, le type `set` de `tournament-flags.ts`, `S6` dans
`parse-hexgate.mts`, `SETS_A_RESERVE` de `decklist-integrity.ts`, `gen-tierlist-image.mts`,
`tier-list-tabs.tsx`, `home-tier-list.tsx`, et la tier list de l'admin (page et route).

**Effet manquant de 34 équipements : en prod depuis le 21 décembre.** Le site n'affichait
que leur coût (« When I conquer, channel 1 rune exhausted. » de Boneshiver manquait), et le
filtre de mécaniques ne les trouvait pas. `scripts/effets-equipement.mts`, passé par le
tunnel, a complété 41 cartes, sept promos OPP comprises, et n'a touché qu'à leur texte.
Second passage : 0 à compléter. Les 41 fiches relues en ligne montrent l'effet. À rejouer
après `sync-cards` ou la synchronisation de l'admin.

**Les 9 Légendes signées de Vendetta (189* à 197*) : en prod depuis le 21 décembre**, par
`sync-set-riot.mts VEN --neuves`, qui n'écrit que les cartes absentes (un import entier en
aurait changé 124 autres). 1 503 cartes en base. Leur prix arrive au relevé quotidien du
serveur : CardNexus les connaît au même numéro.

**Toujours absentes : les 15 signées de Radiance** (168* à 176*, 178* à 183*). CardNexus les
vend, mais la galerie de Riot n'en montre aucune, donc ni texte ni image à la source. Le
jour où Riot les publie : `sync-set-riot.mts RAD --neuves`.

## 14 décembre 2026 — hexgate 352 à 355, 358, 360 (annexes de Qingdao, City Challenge du 12)

**Poussé sur `main` et seedé en prod le 14 décembre, pas déployé** : 600 listes
(`seed-scraped-decks.ts hexgate-352 … hexgate-360`, 0 erreur) et les sept tier lists.
`--etat` : 38 685 decks publiés, le compte attendu. **Reste le Deploy.**

**Relevé hexgate** (`/api/tournaments?season=all`, 240 tournois, dernier 361). Entrent :
les épreuves annexes A, B et C du Regional Open de Qingdao (352 à 354, 6 décembre, 121,
124 et 104 joueurs, nommées dans `NOMS_PARTICULIERS` de `parse-hexgate.mts`) et les City
Challenge de Shanghai (355, 128), Shenzhen (358, 128) et Guangzhou (360, 106) du
12 décembre. 625 classés, 600 listes converties, 25 au Champion ambigu écartées, aucun
Champion sans titre neuf. Restent dehors : Pékin (356, 88), Hefei (357, 64), Zibo
(359, 66), Baltimore (361, 64, topdeck) et Convergence V (351, en ligne, **règle des
tournois en ligne toujours à trancher par Allan**). Pas de best-of : ce ne sont pas des
Regional Open.

Validateur : 37 199 vérifiées, 0 MISMATCH. Seed local : 600 créées (38 639 decks).
`maj:stats` sortie 0, relancé après les tier lists : « les cinq tier lists collent aux
chiffres ». Tier list d'après le ban sur 14 tournois et 3 322 joueurs : Sett (p = 0,039)
et Master Yi, Wuju Bladesman (p = 0,037) passent en S, Rengar (14,8 %) descend en B.
Globale : chiffres recalés, lettres inchangées. `META-KNOWLEDGE` v25,
`DECKBUILDING-RULES` v24 (32 cores d'après le ban, Ezreal entre).

**Prose recalée le 14** : les 41 fiches Radiance que listait l'étape 7 (en attente
depuis Qingdao) et leurs guides (`src/lib/legend-guides.ts`), sur les joueurs, les
tournois, la coupe, la conversion, les titres, les meilleures places et les parts de
cartes. Ahri, qui passe dix listes depuis le ban, est réécrite en entier : son texte
décrivait encore Blue Sentinel et Sona, Harmonious. Mobilize sort de Jayce, Seraphine,
Not Alone de Seraphine, Falling Star du guide de Zed. `prose-ecarts.mts` : « Les proses
des fiches Radiance collent aux chiffres ».

**Pas fait** : le Deploy.

## 7 décembre 2026 — hexgate 350 (Regional Open S5 de Qingdao)

**Seedé en prod le 7 décembre**, pas déployé : 1 048 listes, 42 best-of, les sept tier
lists. `--etat` : 38 085 decks publiés, le compte attendu. **Reste le Deploy.**

hexgate 350 est le Regional Open S5 de Qingdao (5 décembre, 1 240 joueurs, vainqueur
Kennen). riftdecks le republie (`s5-qingdao-regional-open-tournament-decks-20681`) :
**ne pas l'importer par riftdecks**, il compterait deux fois. 1 237 listes publiées,
1 113 complètes (124 incomplètes à la source : réserve ou runes partielles), 1 048
converties (65 Champion ambigu), aucun Champion sans titre neuf. `青岛` ajouté à
`VILLES` de `parse-hexgate.mts`.

**Best-of : 42**, `mark-bestof-tournois.mts` avec `--sauf` pour Akali, Mordekaiser,
Ambessa et Teemo : leur n°1 (22e, 74e, 324e, 1011e) n'a pas de liste convertie, comme
pour Ningbo. Rek'Sai, Master Yi Wuju Master et Garen n'ont aucune liste convertie.

Validateur : 36 599 vérifiées, 0 MISMATCH. Seed local : 1 048 créées (38 039 decks).
`maj:stats` sortie 0, puis relancé après les tier lists : plus rien à revoir.
Tier list d'après le ban sur 8 tournois et 2 697 joueurs, règle du 30 novembre
appliquée : Kennen, Irelia, Lillia et Vex en S, Sett descend en A (p = 0,109). Tier
list Globale : chiffres et titres recalés, lettres inchangées. `META-KNOWLEDGE` v24,
`DECKBUILDING-RULES` v23 (31 cores d'après le ban).

**Pas fait** :
- La prose de 41 fiches Radiance (`prose-ecarts.mts`, étape 7) : nombres de joueurs
  et parts de cartes d'avant Qingdao. À réécrire à la main, par lots de cinq.
- Le Deploy.

## 6 décembre 2026 — refonte « Nuit » : police, survol, compagnon, logo CardNexus

**Fait, poussé sur `main`, pas déployé (le Deploy se lance dans Coolify) :**
- `3289c0aa4` Grift sur tout le site, tableau de bord de l'overlay et compagnon compris ;
  les écrans `/overlay/<jeton>` gardent leurs polices. Les fichiers Envato sont dans
  `src/app/fonts/grift/` : enregistrer le projet sur Envato avant la mise en ligne.
- `72e087df9` survol « voile » à la place du zoom : decks, Légendes, tournois, articles,
  profil, tier list de l'accueil.
- `37b519a03` compagnon en Nuit, format et points en boutons ; envois et préparation du
  match suivant inchangés.
- `a19325633` logo CardNexus des boutons d'achat dans la couleur du libellé.
- `b2a0b46b8` (plus tôt le même jour) l'accueil Nuit retrouve ce qu'il avait perdu.

**Pas fait :** les autres pages passent en Nuit une par une, depuis leur maquette
(`Documents/Claude/essais-design-decembre/`, port 3007). Boutique : maquettes sur les 16
articles de test (vitrine, rayons, fiche, panier et point relais, commande, achat d'un
deck, aide, admin), à construire dans le worktree `feature/boutique` par sa session.
Règles : `AGENTS.md`, section Interface.

**La preuve :** `npm run verify` EXIT 0 avant les deux premiers commits ; `npx tsc
--noEmit` et `eslint` pour les deux suivants ; captures Playwright à 1440 et 375 px.

## 28 novembre 2026 — écrans du stream : casters, decklist, metagame

Demandés par Allan : trois sources OBS à part. La mise en page de la decklist et du
metagame vient du stream officiel du RC Europe (mesurée sur les VOD de la chaîne Riftbound) ;
le dessin est celui de l'overlay du match (colonne, biseaux, filets d'or doublés, losanges,
pastille de classement), après deux retours d'Allan le même jour : « en sombre comme la DA
de base », puis « c'est moche » sur une première version aux cartes arrondies génériques.
Design et plan :
`docs/superpowers/specs/2026-11-28-overlay-ecrans-stream-design.md` et
`docs/superpowers/plans/2026-11-28-overlay-ecrans-stream.md`.

**Fait, poussé sur `main`, pas déployé (le Deploy se lance dans Coolify) :**
- `/overlay/<jeton>/casters` : le **lower third** des casters, le panneau Légende du match
  agrandi (logo du tournoi dans l'hexagone, nom, seconde ligne). Un caster seul en bas à
  gauche, plusieurs un sous chacun ; il s'ouvre en volet et se replie (Afficher / Masquer).
  La première version copiait les plaques posées sur le bureau des casters de l'officiel :
  ce n'est pas un lower third, et l'officiel n'en montre pas sur ses plans de caster seul.
- `/overlay/<jeton>/decklist?joueur=1|2` : le pseudo, la Légende et le champion, le deck
  (8 par rangée, rangé par type puis énergie) et les runes avec leur quantité ; les trois
  champs de bataille dans la colonne de gauche (choix d'Allan), en paysage sur 280 px, sous
  la Légende et le champion côte à côte, comme la Base dans la retransmission officielle de
  Star Wars Unlimited. Les vignettes de 124 px avec leur nom à côté étaient « pas ouf ».
  En haut de la colonne, le logo rond de Riftbound, pas le logo réglé (demande d'Allan) ;
  pareil sur le metagame. Le deck est le texte collé dans « Cartes à l'écran » puis « Charger ».
  Exception à la règle du visuel de deck unique, acceptée par Allan, notée dans `AGENTS.md`.
- `/overlay/<jeton>/metagame` : les six Légendes les plus jouées (part, joueurs, conversion
  dans le Top), relevées en direct sur l'API publique d'UVS depuis le lien du locator, ou
  saisies à la main. Vérifié sur le RC Europe : Riven 41 %, Kai'Sa 17 %, Kennen 15 %,
  comme la colonne jour 1 de l'écran officiel, et un Top 8 de 4 Riven, 3 Kennen, 1 Kai'Sa.
- Un gabarit PSD et une case de décor envoyé par écran ; `npm run gen:decor` les refait.
- Volet « Écrans du stream » du tableau de bord : liens, gabarits, réglages, état de chaque
  deck et de la relève. Traduit en anglais et en chinois.
- **Aperçu en direct dans le tableau de bord** (d'après les éditeurs Streamlabs et
  StreamElements montrés par Allan) : deux colonnes sur grand écran, l'écran choisi à droite,
  fond damier, sombre ou clair, « Rejouer », lien OBS de l'écran. Les pages `/overlay/`
  acceptent d'être encadrées par le site seul ; `?apercu=1` ne charge pas les caméras.
- Corrigé en passant : `lireEtatStocke`. Le tableau de bord de chaque streamer inscrit
  serait tombé au chargement sur un état d'avant `ecrans`.
- Relecture neuve de toute la branche, quatre défauts corrigés : un bandeau masqué
  réapparaissait au passage de sa scène à l'antenne ; la decklist ne retentait pas une
  requête ratée ; la conversion se lisait avant la fin des rondes suisses ; un lien faux
  faisait partir une requête vers UVS à chaque lecture (`memoireReleves`).

- Les petits défauts de la relecture sont corrigés aussi : patch partiel d'écran, titre du
  metagame effaçable, les deux Master Yi distincts, tournoi pas commencé, « Actualiser » qui
  force une relève (au plus toutes les 15 s), zone de decklist limitée à 4 000 caractères,
  « Copié » seulement si la copie a réussi.

**Pas fait :**
1. **Vérifié dans OBS** (scène d'essai créée puis retirée, ta scène remise à l'antenne) :
   les trois écrans s'affichent, champs de bataille dans la colonne compris, et l'entrée de
   la decklist se déroule au passage à l'antenne (capture de 6 Ko à 81 Ko en une seconde).
   Pas vu dans OBS : l'aperçu du tableau de bord, qui n'y passe pas.
2. **La relève UVS depuis le serveur de production** : pas essayée ; `ssh root@…` refuse ma
   clé (le dépôt passe par PuTTY et un mot de passe). Si
   Cloudflare la bloque, le tableau de bord affiche l'erreur et la saisie à la main reste.
   Commande à lancer sur le serveur :
   `curl -s -o /dev/null -w "%{http_code}" -A riftboundfrance-overlay https://api.cloudflare.riftbound.uvsgames.com/hydraproxy/api/v2/events/1227032/`
3. TopDeck.gg (Légendes des tournois qui y tournent) : il faut une clé d'API d'Allan.

**Preuve :** `npx vitest run` (579 tests verts le 28 novembre), `npm run verify` sortie 0.

## 22 novembre 2026 — hexgate 330 (Regional Open S5 de Ningbo), Orlando, routine

**Seedé en prod le 23 novembre** (à la demande d'Allan), pas déployé : 1 204 listes de
Ningbo, 43 d'Orlando, les deux listes nouvelles du RC Europe (seedées chacune par son
préfixe exact : relancer `seed-tournament-decks.ts europe-rc` supprime et recrée les 55
listes en ligne, et un deck supprimé emporte ses j'aime en cascade), 45 best-of de Ningbo,
les six tier lists. `--etat` : 35 413 decks publiés, le compte attendu. **Reste le Deploy** :
d'ici là `/tier-list` est au 22 et `/legendes` au 18.

**Prose recalée le 23** : 56 phrases de 38 fiches (`data/fiches-prose.json`, puis
`fiches-prose.mts --ecrire`) et 46 passages des guides (`src/lib/legend-guides.ts`), sur
les chiffres de résultat seulement (joueurs, 10 % de tête, conversion, titres, moyenne à
10,0 %, meilleure place). Trois meilleures places étaient déjà fausses avant Ningbo :
Pyke (12e à Nanjing, pas 23e), Ziggs (25e, pas 47e), Mordekaiser (3e à Nanjing, pas 15e).
Les pourcentages de cartes cités dans les plans de jeu n'ont pas été touchés : le premier
`maj:stats` d'après le 23 taira les cartes des fiches Radiance.

**Relevé hexgate** (`/api/tournaments?season=all`, 210 tournois) : 319 à 330 sont neufs.
- **330 entre** : Regional Open S5 de Ningbo, 21 novembre, 1 280 joueurs. 1 280 listes
  publiées, 1 258 relevées (22 incomplètes à la source), 1 204 converties (54 Champion
  ambigu), aucun Champion sans titre neuf. `宁波` ajouté à `VILLES` de
  `parse-hexgate.mts`. Vainqueur Kennen, comme l'annonce hexgate.
- 329 (JHM Cup de Ningbo, 212 joueurs) est une épreuve de boutique (`rune_competition`) : dehors.
- **319 à 328 : hexgate relaie après coup des tournois de Vendetta hors de Chine** (sources
  topdeck et riftwatch). Barcelone, Singapour et Los Angeles (326 à 328) sont déjà en base
  par riftdecks. Les autres ne sont pas importés, **à trancher par Allan** : CCS Showdown de
  Houston du 19 septembre (322, 603 joueurs, absent de la base), CCS Qualifier #6 de Stone
  Mountain (319, 206), Pro-Play Summit d'Orlando (320, 78), CCS Sunday de Houston (321, 96),
  Valley Forge (325, 67), Convergence #2 et #3 en ligne (324, 323 ; la règle des tournois en
  ligne n'est toujours pas posée).

**Best-of de Ningbo : 45**, `mark-bestof-tournois.mts` avec `--sauf` pour Mordekaiser,
Master Yi, Wuju Master et Zed, choix d'Allan du 22 : leur n°1 (132e, 269e, 294e) n'a pas
de liste convertie. Leurs listes restent comptées partout ailleurs.

**Orlando et RC Europe, travail du 19 novembre jamais committé** : le Showdown d'Orlando
(43 listes, 526 classés) et deux listes du RC Europe étaient seedés en local, la routine
lancée, mais rien n'était dans Git ni dans les deux docs. Ils entrent dans ce commit ;
le détail est dans `data/raw-scrapes/riftbound-gg-2026-11-19/RELEVE.md`.

Validateur : 33 927 vérifiées, 0 MISMATCH. Seed local : 1 204 créées (35 367 decks).
`maj:stats` sortie 0 : Radiance 5 135 joueurs classés sur 23 tournois, cumul 51 114 sur
161. 86 commentaires de tier list réécrits (36 Radiance, 50 Globale), « les cinq tier
lists collent aux chiffres ». `META-KNOWLEDGE` v21, `DECKBUILDING-RULES` v20 (le tableau
des paires de domaines datait du 10 novembre, il est refait).

**Lettres inchangées. Lectures pour Allan** (Radiance) : LeBlanc en A à 8,5 %, sous la
moyenne ; Kha'Zix en C à 10,9 % (troisième à Orlando, quatrième à Ningbo) ; Orianna et
Master Yi, Wuju Master en C avec un écart établi en dessous ; Vi en B à 5,1 % ; Pyke en D
à 7,0 % ; Poppy (36), Ornn (30), Ambessa (30), Renekton (23) et Ezreal (18) passent le
seuil de 15 joueurs sans être au tableau.

**Piège** : le `DATABASE_URL` du terminal vise la prod. Tout script de base passe par
`env -u DATABASE_URL` (le `--env-file=.env` ne remplace pas une variable déjà posée).

**Pas fait** :
- Le Deploy.
- L'article best-of de Ningbo est écrit et seedé **en local** (`scripts/seed-ningbo-bestof.mts`,
  `/articles/best-of-regional-open-ningbo`, couverture fournie par Allan le 23 :
  `public/img/articles/ningbo.webp`). L'intro dit que 24 des 45 listes jouent une carte
  interdite depuis le 23. Prod : `npx tsx scripts/prod-tunnel.mts scripts/seed-ningbo-bestof.mts`,
  à lancer sur le oui d'Allan ; l'image, elle, ne part qu'avec le Deploy.

## 21 novembre 2026 — aperçus de lien (Discord, X) : textes et images

**Poussé sur `main` (`251d71529`), pas déployé.** Rien n'est en ligne tant qu'Allan n'a
pas lancé le Deploy dans Coolify.

**Ce qui n'allait pas, relevé en prod avant de toucher au code** : un lien collé dans
Discord montrait le logo seul sur 29 pages sur 33 ; l'image d'un deck était le carré de
2000 px (4,4 Mo, 5 à 7 s par demande) et `robots.txt` fermait `/api/` aux robots
d'aperçu ; X lisait « Riftbound France » en titre partout où la page n'avait pas de bloc
`twitter` ; six pages sortaient avec le titre de l'accueil ; la description d'une carte
gardait ses codes d'icône (`:rb_energy_1:`) et celle d'un tournoi sa date en `2026-11-07`.

**Fait** (détail dans `AGENTS.md`, entrée « `apercu.ts` et `apercu-image.tsx` ») :
- `metaTraduite` passe par `completerApercu` : toute page a son titre, sa description, le
  nom du site et la carte large pour X, sans bloc à recopier.
- Une image 1200x630 par famille : fiche Légende, tournoi, fiche carte, tier list
  (fichiers `opengraph-image.tsx` et `twitter-image.tsx`), et
  `/api/decklist-image?…&format=apercu` pour les decks (`/decks/[slug]` et `/d/[code]`).
  Les maquettes ont été validées par Allan avant le code (deck : illustration de la
  Légende et quatre cartes clés ; tier list : les vraies Légendes par palier).
- `robots.ts` ouvre `/api/decklist-image` aux robots d'aperçu, pas aux moteurs.
- Textes : dates en français, codes d'icône retirés, phrases entières.

**La porte** : `npm run verify` sortie 0 ; `npm test` 85 fichiers, 506 tests ;
`npx eslint src` 0 erreur, 106 avertissements. `AGENTS.md` en annonce 98 au 28 août :
l'écart ne vient pas de ce commit, dont les fichiers lintés seuls n'en rendent aucun.

**Pour le revoir en local** : `npm run dev`, puis ouvrir
`http://localhost:3000/legendes/ahri-nine-tailed-fox/opengraph-image`,
`/tier-list/opengraph-image`, `/tournois/<slug>/opengraph-image`,
`/cartes/<id>/opengraph-image` et `/api/decklist-image?slug=<slug>&format=apercu`.
Mesuré à chaud : 0,23 s pour une Légende ; 0,45 s et 1,2 Mo pour un deck, contre 5,2 s et
4,7 Mo pour le carré.

**Pas vérifié** :
- Le rendu dans Discord et dans X eux-mêmes : à faire après le Deploy, un lien de chaque
  famille. Discord garde l'aperçu d'une adresse déjà collée ; ajouter `?v=2` à la fin
  pour voir le nouveau.
- `/d/[code]` avec un vrai code de partage : la base locale n'en a aucun.
- La limite de 10 images de deck par minute et par adresse vaut aussi pour les robots
  d'aperçu. La réponse est gardée un jour en cache ; à surveiller si un salon colle
  beaucoup de liens d'un coup.

**Pas fait** :
- Les pages sans image propre (guides, liste des bans, deckbuilder, outils) gardent le
  logo, avec leur vrai titre maintenant. Un gabarit « titre sur fond sombre » reste à
  dessiner et à montrer à Allan.
- `/img/og-default.png` pèse 1,6 Mo.
- Les bannières des Légendes font 700x300 : l'illustration est un peu douce à cette taille.
- La méta-description des fiches carte (celle de Google) garde ses codes d'icône, et le
  `<title>` des tournois sa date en chiffres : c'est le terrain de la passe SEO, une page
  et un changement à la fois.

**Overlay au Stream Deck (Bitfocus Companion), demandé le 21, rien de construit.** Lu
dans le code : `POST /api/overlay/[token]/compagnon` accepte déjà Companion (en-tête
`x-cle-compagnon`, et `src/proxy.ts` ne refuse une écriture que si elle porte une
`Origin` étrangère). Le patch ne prend que des valeurs absolues (score, manches, joueurs,
format) : un bouton « +1 point » demande une route d'actions relatives, à écrire quand
Allan aura donné la liste de ses boutons. Le nouvel overlay en avance sur son compte :
`?version=2` le montre déjà, il n'existe pas de réglage par compte.

**Reste** : le Deploy, puis l'essai des liens dans Discord et X. Les restes du
18 novembre, plus bas, tiennent toujours.

## 18 novembre 2026 — hexgate 310, 312, 315, 318, Houston (317) et Sacramento (307)

**Relevé** (`/api/tournaments?season=all`, 208 tournois) : entrent les City Challenge de
Nanjing (310, 105 joueurs), Shanghai (312, 128), Guangzhou (315, 105) et Shenzhen (318,
124), 443 listes. Changsha (311, 75), Pékin (313, 85), Harbin (314, 65) et Jinan (316, 86)
restent dehors. 11 listes écartées pour Champion ambigu, aucun Champion sans titre nouveau.

**Deux tournois hors de Chine, à la demande d'Allan** : l'Invitational CCS de Houston (317,
92 inscrits, 70 listes, `type: "other"` donc tier A) et Sacramento (307), déjà en base par
riftdecks. Sur Sacramento, hexgate et riftdecks partagent 645 places : 634 listes identiques
carte pour carte, 5 Top 8 rangés autrement, 5 petits écarts de cartes (riftdecks gardé).
**Seules les 11 listes absentes de riftdecks entrent** ; les 644 autres fichiers convertis
ont été retirés, et `tournoi-307-conversion.json` ne cite plus que les 11 (champ
`doublonsRiftdecks`). Le classement de Sacramento reste celui de riftdecks, compté une fois
(`classements-tournois.mts` saute un contexte déjà vu). `parse-hexgate.mts` porte les deux
noms dans `NOMS_PARTICULIERS`. `tournois-hexgate.mts` écrit « Chine » partout : la fiche de
Houston a été corrigée à la main. La règle générale pour les tournois en ligne (306, 308)
reste à poser.

Validateur : 32 678 vérifiées, 0 MISMATCH. **524 listes seedées en local et en prod** (prod
33 640 → 34 164, `prisma/seed-scraped-decks.ts hexgate-310 … hexgate-307`). `maj:stats`
sortie 0 : Radiance 3 351 joueurs classés sur 21 tournois. Commentaires de tier list
réécrits (Radiance et Globale), « les cinq tier lists collent aux chiffres ». **Lettres
inchangées ; trois lectures pour Allan** : Orianna tient le test en dessous (p = 0,045) et
reste en C ; Evelynn ne le tient plus (p = 0,060) et reste en D ; Jayce (12,5 %, B) passe
devant LeBlanc (11,0 %, A). Prose des fiches et guides recalée sur les chiffres,
`META-KNOWLEDGE` v20, `DECKBUILDING-RULES` v19.

**Page deck** : le bouton « Acheter ce deck » quitte l'en-tête illustré (Allan : il se
répétait). Restent la colonne de droite sur ordinateur, la barre du bas sur téléphone et le
panneau de couverture.

**`node_modules/@prisma/client` était vide** (depuis le 16 novembre, 00 h 50) : tous les
scripts qui touchent la base tombaient sur « Cannot find module ». `npm install` puis
`npx prisma generate` l'ont réparé.

**Reste** : le Deploy (noms des tournois, fiches, bouton), puis
`npx tsx scripts/prod-tunnel.mts scripts/seed-tier-lists.ts`. Le relevé des listes du RC
Europe prévu vers le 17 n'est pas fait.

## 15 et 16 novembre 2026 — overlay : remis sur une branche, audité, repris avec Allan, revenu sur `main`

**L'overlay est revenu sur `main` le 16 novembre** : la branche
`feat/overlay-retransmission` y est entrée en avance rapide, à la demande d'Allan, après
l'audit final ci-dessous. **En ligne depuis le 16 novembre** : Allan a lancé le Deploy,
la CI était verte sur `23ef94419`. Plus de `git revert` à faire, plus de gel sur les
fichiers de l'overlay.

**Vérifié en prod après le Deploy**, par ce qui est public : `/api/health` 200 ; les
quatre gabarits, les décors et les cadres de cartes servis à l'octet près du commit
fusionné ; le serveur rend `OverlayV1` sur l'adresse habituelle et sur `?version=1`,
`OverlayFull` sur `?version=2` (lu dans la page, avec un jeton qui n'existe pas) ; le
code servi porte le bandeau et ses traductions. **Pas vérifié** : le bandeau tel qu'il
s'affiche, le tableau de bord étant derrière la connexion Discord, et un vrai overlay
de streamer. Allan le voit en ouvrant son tableau de bord.

**Porte sur le commit fusionné** : `tsc` 0, 82 fichiers et 480 tests, `eslint src` 0 erreur.
`next build` 0 sur `280d744ac`, le dernier commit de code, dans une copie à part de la
branche (le serveur de dev tournait pour Allan).
`scripts/decklists-index.test.ts` dépasse ses 5 s quand la machine est chargée (serveur
de dev, navigateur et OBS ensemble) : il passe seul en 3 s, et la suite passe avec
`--testTimeout 30000`. Rien à voir avec l'overlay.

**Audit final du 16 novembre, avant de pousser :**
- Overlay, 7 états × 4 vues (complet, compact, `/zh`, 1280x720), nouvelle version puis
  ancienne : aucune image cassée, aucune erreur console, aucune requête en échec. Seul
  texte rogné : le pseudo de seize « W », limite déjà connue.
- Tableau de bord et compagnon, 5 largeurs de 320 à 1440 px : aucun débordement, aucun
  texte rogné, aucune violation axe-core, aucun champ sous 16 px, aucune erreur console.
- Compagnon rejoué de bout en bout comme un joueur : 18 contrôles sur 18.
- Couleurs des points changées depuis le tableau de bord, vues dans OBS sur les deux
  versions : point seul, point clair (le chiffre passe au sombre), point et chiffres,
  écu du milieu quand un joueur atteint le maximum, retour aux couleurs d'origine.
- Diff de la branche relu : pas de reste d'essai. `origin/main` n'a pas bougé depuis la
  base de la branche.

**Reste à faire :** le tweet (`content/tweets/2026-11-16-overlay-maj-en.md`), prévu
vers 18 h, heure de Paris, avec ses deux réponses.

**Le dossier `RiftboundFr` est en retard sur `origin/main`** : la fusion s'est faite hors
de lui, parce qu'il porte le travail non committé d'autres sessions. Un seul de ces
fichiers croise la fusion, `AGENTS.md` (4 lignes), et sa retouche se repose sans conflit
(essayé avec `git apply --check`). Pour le remettre à jour : committer ou mettre de côté
cette retouche, puis `git pull --ff-only`.

**Audit du code** (revue de la branche, dix constats, chacun vérifié avant correction) :
- Ronde et classement coupés, mesurés sur les avances de la police : `PX_PAR_CARACTERE`
  porte 16,9 (ronde) et 11 (classement). Vu dans OBS.
- Une case, un endroit : le trou de la caméra lit `CASES.camera`, la case du chrono est
  `CASE_CHRONO`. Les neuf dessins sont identiques avant et après, à l'octet.
- `gen:decor` écrit `overlay-decor.empreinte.json`, `overlay-decor.test.ts` échoue si le
  dessin a changé sans ses images.
- Les manches lisent `manchesPourGagner` ; les tests de `nomEtTitre` et `encreSur` sont
  dans `overlay.test.ts`.
- `psd-tools` est installé sur le poste d'Allan depuis le 15 novembre au soir :
  `npm run gen:decor` y passe en entier, sans rien changer aux fichiers committés.

**Audit à l'écran** (demandé par Allan : l'audit du 11 novembre laissait l'overlay, le
tableau de bord et le compagnon de côté). Compte de test local (`seed-test-user.mts`),
qui a son propre overlay : celui d'Allan n'a pas été touché. Mesure dans la page, puis
capture dans OBS sur une scène d'essai retirée ensuite.
- **Overlay**, 7 états × 4 vues (complet, compact, `/zh`, source en 1280x720) : aucune
  image cassée, aucune erreur console. Deux défauts, corrigés et revus dans OBS :
  le chrono perdait son dernier chiffre dès six caractères (« +02:44 », « 120:00 »), et
  un titre avec logo perdait son dernier mot (« REGIONAL CHAMPIONSHIP… »). La règle du
  second vit dans `echelleTexte` (`src/lib/overlay.ts`), que lit `FitText`.
- **Tableau de bord et compagnon**, 5 largeurs de 320 à 1440 px : aucune violation
  axe-core (WCAG 2.2 AA), aucun débordement, aucun texte rogné, aucun champ sous 16 px
  sur téléphone, aucune erreur console.
- **Limites vues, laissées** : un pseudo de seize lettres larges (« WWWW… ») sort de sa
  plaque, `FitText` compte les caractères sans connaître leur largeur ; le plus long
  titre de champion tombe à 9,6 px (8,2 en compact) et un classement de 40 caractères à
  8 px.

**Demandes d'Allan du 15 novembre :**
1. **Une carte se pose du côté qu'on choisit.** Elle partait toujours chez le joueur 1.
   Boutons Gauche et Droite sur chaque résultat de recherche, glisser-déposer vers un
   joueur, flèche pour changer de côté. Règle : `montrerCarteDuCote` (`overlay.ts`).
   Essayé dans le vrai tableau de bord, état relu en base après chaque geste.
   **Vu dans OBS sur les deux versions**, qui partagent le tableau de bord : les quatre
   gestes s'affichent sur l'ancienne comme sur la nouvelle, compact compris. Quand la
   gauche perd sa dernière carte, on revient à un seul cadre : resté en deux cadres, le
   cadre vide gardait la place du chrono et du logo.
2. **Cartes à l'écran 15 % plus grandes**, choix d'Allan sur quatre tailles vues dans OBS
   (actuelle, +10, +15, +20 %). `TAILLE_CARTES = 1.15` dans `overlay-full.tsx` : carte de
   255 x 356 px au lieu de 222 x 310. Le cadre tient jusqu'à 1,2, bord à bord. Le
   paramètre d'essai `?cartes=` est retiré.
3. **Tableau de bord** : le volet « Liens et affichage OBS » se replie dès qu'une
   Légende est posée. Points à 0,9 écran du haut au lieu de 2,4 (1440x900), 1,0 au lieu
   de 3,8 (375x812). **Proposé, pas fait** : remonter points, manches et chrono
   au-dessus des champs qu'on ne remplit qu'une fois (encore 1,4 écran pour le chrono) ;
   alléger `/api/cards`, 715 Ko dont la recherche ne lit que deux champs.

**Retours d'Allan devant l'écran, le 15 au soir :**
- **« Tu es repassé sur le tableau de bord ? »** Non, pas en entier. J'ai alors sorti
  les points, les manches et le champ de bataille des fiches des joueurs pour les
  mettre en tête avec le chrono, et remonté le volet des cartes. **Refusé par Allan**
  (« j'aime pas la façon dont tu as séparé les choses, remets comme avant ») : les deux
  commits sont annulés, le tableau de bord est revenu à l'identique. **Ne pas
  reproposer de séparer le score des fiches des joueurs.**
- **Le tuto** (« Première fois ? Trois étapes. »), repris à sa demande, sans rien
  déplacer : l'étape 2 dit de garder la source au-dessus de la caméra, l'étape 3 dit
  quoi remplir (la Légende de chaque joueur, puis les points).
- **« Le cadre de cartes en bas à gauche est flou. »** Mesuré : ni un côté plus que
  l'autre, ni les cartes (image de 744 px réduite à 255). C'est le cadre doré, une image
  dessinée à taille réelle : son trait fait 2,6 px dans l'ancienne version et 3,8 px
  agrandi de 15 %. Compact : rendu à 97,75 %, remis à 100 % sur des pixels entiers, net
  (vu dans OBS). Complet : la source n'existe pas en plus grand (les calques
  « Deck_left » et « Deck_right » de `layout.psd` portent le cadre à la même taille).
  Le cadre étant un trait d'une seule couleur, `gen:decor` le reconstruit : sa forme
  agrandie quatre fois trop grand, tranchée net, ramenée à +15 %. Il sort déjà placé
  (`cadre_cartes_gauche.webp`, `cadre_cartes_droite.webp`) et l'overlay le pose tel
  quel : trait de 3,3 px au lieu de 3,8, aussi franc que l'original. Vu dans OBS.
- **« Pas fan du fond sur le compact. »** Le socle sombre des deux coins du haut
  (`fondCompact`, posé le 8 novembre pour que les pièces ne flottent plus). Trois
  variantes rendues sur une photo : A socle opaque, B voile à 55 %, C sans fond.
  **Allan a choisi C** : `fondCompact` ne dessine plus rien, décor et gabarit compacts
  refaits par `gen:decor`, vu dans OBS. Le gabarit garde son calque de fond, vide, et
  son masque, pour qui veut peindre un socle.
- **Couleurs des points et des chiffres** : elles passent telles quelles à la nouvelle
  version, c'est le même réglage (`couleurPoint`, `couleurChiffres`), vu sur les deux.
  Ce qui change le 1er décembre pour qui n'a rien choisi : le point marqué passe du bleu
  `#1c60a6` au doré `#d2a548`.
- **« Rechecker le PSD pour tous. »** `gen:decor` relancé en entier. Décor des deux
  nouveaux gabarits : 0 pixel d'écart avec le site. **Leurs repères de cartes étaient
  faux** : restés à la place d'origine du dessin, jusqu'à 27 px à côté de ce que
  l'overlay affiche (le compact les déplace, le +15 % les agrandit). La place vit
  maintenant dans `placementCartes` (`overlay-decor.ts`), lue par la page et par le
  générateur, et comptée dans l'empreinte. `gen:decor` écrit maintenant l'empreinte en
  dernier, après les PSD : écrite avant, elle passait le test au vert quand l'étape
  Photoshop échouait faute de `psd-tools`. Repère du chrono : juste. Anciens gabarits
  (`layout.psd`, `layout_compact.psd`) : identiques à `main`, à l'octet.

**Retours d'Allan du 16 novembre :**
- **Captures pour le tweet** : six vues prises dans OBS, hors du dépôt
  (`Documents/Claude/overlay-tweet-2026-11-16`), textes en anglais. Le complet repose
  sur une image d'une vidéo Solary Riftbound, le compact sur des photos d'articles.
  Tweet dans `content/tweets/2026-11-16-overlay-maj-en.md`, à poster après le Deploy.
- **Gabarits** : le bandeau propose les nouveaux à tout le monde ; leurs calques sont en
  anglais ; les pièces dorées ont chacune leur calque (cadre caméra, plaque, icônes de
  Légende et de champion, cadre doré, plaque du pseudo, bande du terrain). Fondues en
  un seul, on ne pouvait ni cacher ni refaire les icônes. Le décor du site se dessine
  maintenant à partir de ces mêmes pièces (`piecesComplet`, `piecesCompact`) : une
  centaine de pixels de bord y changent de 7 niveaux au plus, invisible.
- **Compagnon** : parcours d'un joueur rejoué de bout en bout sur la branche (lien sans
  compte, création, points, fins de manche, annulation, match terminé, clé refusée) :
  18 contrôles sur 18.

**Deux versions jusqu'au 1er décembre 2026** (demande d'Allan, le 15 au soir : « on met
un avertissement, le 1er décembre on passe sur la nouvelle version »). Règle :
`src/lib/overlay-version.ts`, avec ses tests.
- Le lien collé dans OBS garde l'**ancienne** version jusqu'au 30 novembre : rien ne bouge
  chez personne, décors envoyés compris. `?version=2` montre la nouvelle. Le 1er décembre
  à minuit, heure de Paris, le même lien passe à la nouvelle.
- L'ancienne est `overlay-v1.tsx`, copie de `main`. **Comparée au pixel** au build de
  `main` (5 états, complet et compact) : 0 pixel d'écart, sauf là où `main` a lui-même
  recompressé les icônes d'Ornn et de Draven depuis. Ses images sont revenues à leur
  place ; les trois fichiers de la nouvelle version qui portaient le même nom s'appellent
  `decor_chrono.webp`, `gabarit.psd` et `gabarit_compact.psd`.
- Le tableau de bord porte un bandeau jusqu'à la bascule : lien d'aperçu à copier, et
  les nouveaux gabarits, pour tout le monde (les boutons « Gabarit Photoshop » plus bas
  donnent encore l'ancien jusqu'au 30 novembre, puis le nouveau). Sous « Classement ou score » : ce
  champ n'existe que dans la nouvelle version.
- **Décors des streamers** : la nouvelle version ne pose pas un décor envoyé avant la
  bascule (son adresse porte l'heure de l'envoi). Limite connue : on ne peut pas essayer
  son décor refait avant le 1er décembre, il s'envoie à partir de cette date.
- **Deploy pendant un direct** : une source OBS déjà ouverte retrouve toutes ses images.
- Vu dans OBS : les deux versions, complet et compact, sur le même état.

**Après le 1er décembre, à faire :** supprimer `overlay-v1.tsx`, `fit-text-v1.tsx`,
`overlay-v1.module.css`, les images de l'ancienne version (liste en tête de
`overlay-v1.tsx`), `overlay-version.ts` et son test, le bandeau et la mention sous le
classement dans `overlay-dashboard.tsx`, leurs textes dans `i18n-en.ts` et `i18n-zh.ts`,
et la règle des décors dans `overlay-full.tsx`.

**Reste à trancher par Allan :**
1. Rien pour le Deploy : il est fait (16 novembre).
2. Compter en prod les décors déjà envoyés (`backgroundUrl`, `backgroundNocamUrl`,
   `backgroundCompactUrl` non vides) : plus pour éviter une casse, pour savoir qui
   prévenir. Lecture de la prod pas encore autorisée.

**Trois pièges d'outillage payés ce jour-là :**
- Un `next dev` relancé après un arrêt forcé rechargeait chaque page en boucle, sans
  erreur : le serveur envoyait `reloadPage`, « HMR hash mismatch », à chaque chargement
  (lu sur le WebSocket `/_next/hmr`). Mettre `.next/dev` de côté et relancer. Cause non
  établie : l'arrêt forcé, ou un `next build` lancé dans le même arbre, serveur allumé.
- Un serveur `next dev` engorgé (1,4 Go, 15 s pour `/api/health`) rend à OBS une source
  vide, sans erreur : la capture montre le fond seul. Attendre que la source ait des
  pixels avant de capturer, et relancer le serveur s'il traîne.
- Plusieurs onglets Playwright sur l'overlay : Chromium bride les minuteurs des onglets
  en arrière-plan, trois vues sur quatre restaient sur l'état d'avant. Lancer avec
  `--disable-background-timer-throttling`.

## 13 novembre 2026 — ban du 23 novembre, règles du 9 octobre, best-of du RC Europe, dix propositions appliquées : en local seulement

**Poussé sur `main` le 13 au soir, à la demande d'Allan** (sans la vidéo ni l'overlay, qui
n'étaient pas commités). **Seedé en prod par le tunnel le même soir** : les 10 listes
officielles (33 640 decks publiés), les 22 best-of, l'article. Les 45 listes déjà en prod
n'ont pas été supprimées : deux portaient un j'aime, que le reseed du lot entier aurait
effacés ; les 10 nouvelles sont passées par des copies temporaires au préfixe
`tmpseed-officiel`. **Reste le Deploy d'Allan** : sans lui, la couverture de l'article
(`stuttgart.webp`) répond 404 et rien du code du 11 au 13 n'est en ligne.

**Ban list annoncée le 13, en vigueur le lundi 23 novembre** (relevé :
`data/raw-scrapes/annonces/ban-2026-11-13-en.md`, pas de version française chez Riot) :
Riven, Broken Blade, Zhonya's Hourglass, Stellacorn Herder, Nocturne, Horrifying, Rhasa the
Sunderer, Brynhir Thundersong, Dazzling Aurora, Baited Hook, Emperor's Dais, Star Spring.
Les dix noms sont ceux de la base de cartes, vérifiés un à un.
- **Dès l'annonce** (comme en septembre) : étiquette « Banni », pastille « Interdite »,
  filtre `/decks?legales=1`, page `/guides/ban-list` (nouvelle partie, 22 cartes), cloche
  des membres abonnés aux règles. **Le deckbuilder prévient sans refuser jusqu'au 22**
  (« sera bannie le 23 novembre 2026 ») : en erreur, il aurait empêché de publier un deck
  encore légal. À partir du 23, l'erreur d'avant revient seule. Il ne contrôle pas les
  champs de bataille, bannis ou non : c'était déjà le cas, à voir avec Allan.
- **Daté** : `BAN_ENTRIES` porte `effet: "2026-11-23"`. La page d'un deck écrit « Liste
  bientôt injouable. … seront interdites le 23 novembre 2026 » jusqu'au 22, puis la phrase
  d'avant, sans qu'on y touche.
- **Stats à partir du 23 seulement** : `DATES_BANS` porte `effet`, et `scripts/apres-ban.ts`
  ne compte un ban qu'une fois en vigueur. Sans ça, `maj:stats` aurait tu les cartes de
  toutes les fiches Radiance dès le 13 (72 % des listes jouent une des dix cartes), dix
  jours trop tôt. **Le premier `maj:stats` lancé à partir du 23 les taira** : c'est la règle
  du 17 octobre. Il faudra alors raccourcir la liste de 33 fiches de
  `src/lib/banned-cards.test.ts`.
- **Repli corrigé** (`fiches-maj.mts`) : le set précédent ne sert de repli que s'il est
  compté depuis le même ban. Sinon Vendetta, sans tournoi d'après le 23, aurait recompté
  tout le set et ramené Stacked Deck et les dix cartes dans les fiches.
- **Guides de Légende non réécrits** : douze guides de `legend-guides.ts` et seize passages
  de `fiches-prose.json` conseillent une carte visée. Aucune liste jouée sans elles
  n'existe : la fiche affiche un avis « Écrit avant la ban list. » calculé sur le texte
  (`interdictionsCitees`, `bans.ts`). **À faire après le 23**, sur les premières listes :
  réécrire ces plans, à la main, par lots de cinq.
- Dazzling Aurora et Stellacorn Herder sortent des exemples de `/guides/deckbuilding` et
  de `/guides/domaines`. `bans.ts` disait Scrapheap champ de bataille : c'est un équipement.
- **Les liens d'achat restent sur les listes à carte interdite** (Allan, 13 novembre :
  « les cartes existent même bannies »). La fiche Légende ne les retire plus ; la règle du
  2 novembre est levée. Pastille et encadré signalent, rien ne disparaît. Journal SEO du 13.

**Règles de base : révision du 9 octobre 2026** (le site servait celle du 16 juillet).
PDF des deux langues pris sur le Rules Hub, lus par `parse-core-rules.py` : 2 438 règles en
français comme en anglais (2 317 et 2 316 avant), 414 chapitres, même numérotation. Les PDF
de juillet restent dans `data/rules/*-2026-07-16.pdf` (hors Git). Pour la prochaine
révision : la marche à suivre est en commentaire dans `src/lib/core-rules.ts`.
Lus et NON intégrés : `testing-start-of-game-rules.md` (15 octobre, un essai hors tournois
majeurs, pas une règle) et `radiance-rules-faq.md` (26 octobre, des réponses officielles sur
des interactions de Radiance, que le site ne montre nulle part). Les deux sont dans
`data/raw-scrapes/annonces/`.

**Best-of du Regional Championship d'Europe.** L'article de Riot est sorti le 11
(`best-ofs-for-the-european-championship`, relevé dans `europe-rc-officiel.md`) : 24 fiches,
22 joueurs. `parse-playriftbound.ts` en perdait une en silence (« **Legend Rank**: », les
deux-points hors du gras) : il la lit, et s'arrête désormais sur un en-tête illisible.
10 listes écrites, 12 déjà couvertes sans divergence. Validateur : 32 154 vérifiées,
0 MISMATCH, sortie 0. 55 listes seedées en local, **22 best-of**
(`mark-bestof-tournois.mts "Europe Regional Championship" --sauf "Master Yi, Wuju
Bladesman" --sauf "Lucian, Purifier" --sauf "Viktor, Herald of the Arcane"`) : les 17
« Legend Rank #1 » de Riot, retrouvés un à un, et cinq n°1 du classement qui ont publié
leur liste (Rek'Sai, Sett, Azir, Irelia, Teemo). Les trois écartées ont un n°1 sans liste
complète (#38, #128, #179). **Écart non tranché** : le classement donne un Jayce au 21e
rang (Templar), Riot donne Pjax91 (27e) pour n°1 de Jayce ; on suit Riot.
Article `/articles/best-of-regional-championship-europe` par
`scripts/seed-europe-rc-bestof.mts` (22 decks, 14 avec une carte du ban, compte fait par
le script), couverture `public/img/articles/stuttgart.webp` (le vainqueur et le trophée, photo
55644388688 de l'album Flickr officiel « Riftbound Regional Championship: Europe », choix
d'Allan ; firecrawl refuse Flickr, la page se lit par `curl` avec un User-Agent de navigateur).
Pas de version anglaise de l'article.

**`maj:stats` sortie 0** : tier lists « rien à revoir » (le classement n'a pas bougé), neuf
fiches recomptées avec leur liste de plus, cinq pourcentages de prose recalés
(`fiches-prose.json`), `META-KNOWLEDGE` v19 et `DECKBUILDING-RULES` v18 (tableaux Radiance
sur 2 282 listes, cores de neuf Légendes).

**Les dix propositions de l'audit des autres pages sont sur `main`** (`af32cdbf2` à
`b2b0d43de`, table dans `docs/AUDIT-AUTRES-PAGES-2026-11-12.md`). La branche
`propal/autres-pages` et son arbre de travail ne servent plus.

**Pour finir la mise en ligne** : le Deploy dans Coolify, par Allan. Il enverra aussi tout
le lot des 11 et 12 novembre. **Piège pour le relevé du 17** : `seed-tournament-decks.ts
europe-rc …` supprime puis recrée tout le lot, j'aime compris. Vérifier d'abord en prod si
des listes en portent, et ne seeder que les nouvelles si c'est le cas.

**Reste** : relever à nouveau les listes du RC Europe vers le 17 (Master Yi, Lucian et
Viktor y gagneront peut-être leur best-of) ; les guides après le 23 ; la règle des tournois
en ligne relayés par hexgate (306, 308) ; les décisions du 12 (deck mis en avant sur
l'accueil, un ou deux Deploy).

## 11 novembre 2026 — audit visiteur, temps 1, 2 et 3 faits, en local seulement

Brief : `docs/AUDIT-UX-FRONTEND-2026-11-11.md`. **Commité sur `main`, rien de poussé**
(Allan : « pousse rien pour le moment, full local »). Temps 1 : constats 1, 2, 4, 5, 6, 7,
8, 11, 14, 15 (`e6d0ae35d` à `33a522baf`). Temps 2 : 3 avec 12 et 13 (`de84c98ef`, retouche
`90fb87864`), 9 (`669bc62cd`), 10 (`df15812f0`). Entrées hors passe au journal SEO pour 1,
3, 10 et 11. Temps 3, points « direct » : E8 (`f81644039`) et E10 (`2f8a6130b`).
`npm run verify` sortie 0, `npm test` 430 verts.

**Choix d'Allan du 12 novembre, intégrés et commités** (`e6d6b5d47` à `82fcbe05f`) : E2
réglage 2, E3 sans changement, E4 réglage 2, E5 réglage 3, E6 teinte des bandeaux avec le
niveau de tournoi neutre sauf sur /decks, E7 réglage 3, E9 réglage 2, E11 réglage 1.
E2, E5 et E9 passent par des règles hors calque de `globals.css`, limitées par
`main[data-gabarit="site"]` (posé dans `layout.tsx`) pour laisser l'overlay et le compagnon
tels quels. **À trancher** : E5 grossit aussi les titres de colonne de l'accueil (« Légendes
les plus jouées » sur deux lignes) et l'intertitre de niveau de /tournois.

**Temps 3, points « à choisir » (E2 à E7, E9, E11) : la page de réglages qui a servi au choix.** Page
de réglages sur http://localhost:3004/reglages/ (et `comparaison-audit/reglages-volet-esthetique.html`,
un seul fichier). Chaque réglage est du CSS ou un script appliqué à la volée sur le build
local : le détail est dans `comparaison-audit/outils/reglages.mjs`, c'est la base du commit
une fois le choix fait. E1 attend une réponse (garder ou remplacer `docs/DESIGN.MD`, qui
décrit Miro). Les cases de Top 8 vides de E11 ne se retrouvent plus (aucune sur 159 tournois).

**Page de comparaison avant/après** : `comparaison-audit/` à la racine, exclu de Git par
`.git/info/exclude` (local seulement). L'entrée `comparaison-audit` de `.claude/launch.json`
la sert sur le port 3004 ; `audit-11-novembre-avant-apres.html` est la même page en un seul
fichier. La colonne « avant » vient d'un arbre de travail détaché sur `24edd89ae`, dans le
dossier temporaire de la session, servi par `avant-audit-base-locale` (port 3003) ; à
retirer par `git worktree remove` quand la comparaison ne sert plus.

**E5 limité aux titres de section** (`720305e3f`) : les titres de bloc (`titre-bloc`) gardent
leur taille.

**Temps 4, essai carte blanche : trois directions sur la branche `essai/carte-blanche`
(`f1dc833e1`, `2b31c247a`, puis `129842e69`), rien de fusionné, `noindex`.** 1. le tapis
(`/essai`, groupe de routes `(tapis)`), 2. le relevé (`/essai/releve`), 3. l'affiche
(`/essai/affiche`), jugées « pas ouf » par Allan ; puis, après une veille élargie (LoL,
Arcane, Valorant, Blitz, U.gg, F1, galeries), 4. Zaun (`/essai/zaun`) et 5. le client
(`/essai/client`), plus travaillées. Chacune avec accueil, page de deck et fiche Légende. Données lues par
`src/app/essai/donnees.ts` (copie courte des lectures des vraies pages). Comparaison
(existant et les cinq directions), 1440 puis 390 px : `comparaison-audit/essai/` (http://localhost:3004/essai/).
Les cinq ont été refusées le 12 novembre (« celles-là ne me plaisent pas »).

**Troisième tour, 12 novembre (`01f9a94f4`, `5e793b97f` sur `essai/carte-blanche`) : le
design actuel en mieux et cinq autres directions.** Allan a recentré la veille sur les
sites de stats (« deeplol, metasrc, dpmlol, opgg », jeux en ligne et gacha) et demandé une
version améliorée du design actuel. `/essai/actuel` (mêmes jetons et composants, dont
`DecklistInteractive` et `BoutonLien`, barre du site gardée), 6. le halo (`/essai/halo`,
dpm.lol), 7. les bandes (`/essai/bandes`, Untapped), 8. les portraits
(`/essai/portraits`, gacha), 9. clair (`/essai/clair`, op.gg en clair), 10. hextech
(`/essai/hextech`, univers LoL). Toutes lisent `src/app/essai/prepare.ts` (mêmes chiffres
partout : tier list, parts de `meta-parts.json`, taux d'inclusion lus dans les fiches,
prix par `cardnexus.ts`). Porte dans la copie de travail : `tsc` EXIT=0, `next build`
EXIT=0 ; premier écran de 49 à 547 Ko. Comparaison (existant, actuel en mieux, cinq
directions, 1440 puis 390 px) : `comparaison-audit/essai/` (http://localhost:3004/essai/) ;
le tour précédent est gardé dans `tour-2.html`. Attend le choix d'Allan.

**12 novembre, soir : la version « actuel en mieux » est appliquée sur `main`, en local.**
Allan : « j'aime bien la version améliorée de l'actuel mais le reste est trop brouillon,
pas pertinent ». Quatre commits, non poussés : `91ecd0775` (accueil : recherche, deck du
dernier vainqueur, tier list en premier avec noms et liens), `0efba5ae2` (`/decks/[slug]` :
en-tête illustré, colonne d'achat qui suit, barre d'achat au téléphone), `64c3211a9`
(`/legendes/[slug]` : chiffres en tuiles, six listes en lignes, colonne), `169450df7` (le
dernier vainqueur se lit sur la date du tournoi). Neuf dans `src/lib/` :
`parts-classement.ts` (rang, part et écart au format, lus par l'accueil et la fiche),
`deck-chiffres.ts`, `vainqueur` et `tournoiLePlusRecent` dans `card-play.ts`, chacun avec
son test. Porte : `npm run verify` EXIT=0, `npm test` 443 verts (le test
`scripts/decklists-index` dépasse ses 5 s si un serveur de dev tourne à côté). Le journal
SEO porte les deux entrées et le retour à essayer si `/legendes/*` recule (rouvrir la
première liste). **À trancher par Allan avant le Deploy** : le deck à la une de l'accueil
suit le tournoi le plus récent, quel qu'il soit ; il peut vouloir les gros tournois
seulement, ou un choix à la main.

**Retouches d'Allan le même soir** (« il me faut le logo et j'aime pas le truc acheter sur
l'accueil ») : `a084b64ec`, `a9d9007be`, `4480194cd`. Le logo revient au-dessus du titre ;
la carte du dernier vainqueur n'a plus ni prix ni bouton d'achat, elle mène à la liste. La
question du deck à la une ne porte donc plus sur l'achat, seulement sur quel tournoi montrer.
`f7ef8cf85` corrige six erreurs `react/jsx-key` de la page de deck (ligne d'en-tête du
11 novembre) : `npx eslint src` sort en 0. `npm run lint` sort encore en 1 sur
`.playwright-mcp/places_9nov.mts`, un fichier de travail ignoré par Git (absent de la CI).

**Essais 11 (épuré) et 12 (illustré), sur `essai/carte-blanche` (`fe2175d18`) : refusés**
(« j'aime pas les essais encore »). Douze directions refusées en quatre tours : ne plus en
proposer, améliorer le site page par page.

**Audit des autres pages : `docs/AUDIT-AUTRES-PAGES-2026-11-12.md`.** 23 pages mesurées à
1 440 et 390 px. Deux corrections faites (`cd1b3228a` noms sous les icônes de `/tier-list`,
`617525d00` libellés de `/meta`), dix propositions classées qui attendent le oui d'Allan.
Les dix sont codées sur la branche **`propal/autres-pages`** (un commit par proposition,
table dans le doc d'audit), vues avant/après dans `comparaison-audit/propal/`
(http://localhost:3004/propal/ ; avant sur 3002, après sur 3006). L'arbre de travail du
dossier temporaire est sur cette branche ; `essai/carte-blanche` reste intacte. Sur la
branche : `npx eslint src` EXIT=0, `next build` EXIT=0. À la validation : cherry-pick des
commits retenus sur `main`, puis `npm run verify`, `npm test` et `npx eslint src`.

**À trancher avant le Deploy** (note relayée à Allan le 12 novembre) : rien n'est en ligne
depuis le 11. Un seul Deploy mêlerait les corrections du 11, le volet esthétique du 12 et
la nouvelle mise en page des pages de deck et de Légende ; le journal SEO ne pourrait plus
dire lequel a joué. Soit deux Deploy à deux semaines d'écart, soit on juge le lot entier.

**L'essai ne se code plus dans ce dossier** : la branche vit dans un arbre de travail à
part, sous le dossier temporaire de la session (`git worktree list` le montre), pour que
`RiftboundFr` reste sur `main` pendant que d'autres sessions y committent. L'entrée
`essai-carte-blanche` de `.claude/launch.json` sert son build local sur le port 3006. Si
le dossier temporaire a disparu : `git worktree prune`, puis
`git worktree add <dossier> essai/carte-blanche`, une jonction vers `node_modules`, un lien
dur vers `.env`, et `turbopack: { root: "C:/Users/Allan" }` dans son `next.config.ts`
(jamais commité).

**Reste** : l'avis d'Allan sur l'essai ; E1 (`docs/DESIGN.MD`). Les 18 `.png` de
`public/img/legend_icon/` (12 Mo, cités nulle part) restent, en attendant Allan.

**Pour revérifier dans le navigateur sans la base de prod** : l'entrée
`prod-local-base-locale` de `.claude/launch.json` (port 3002) lance `next start` avec
`DATABASE_URL` et `SESSION_SECRET` vidés, donc sur la base de `.env`. Une mesure qui
lit `getBoundingClientRect` dans un `<details>` replié voit une hauteur : le contenu
est caché par `content-visibility`, pas retiré de la mise en page.

## 10 novembre 2026 — RC Europe et hexgate 302 à 305, en local seulement

**RC Europe** (riftdecks 18668, Stuttgart, 6 au 8 novembre, Radiance, 315 inscrits, sur
invitation : Top 64 d'un Regional Qualifier). 309 classés, 302 listes publiées, **45
complètes et seedées en local** sous le contexte « Europe Regional Championship »
(`seed-tournament-decks.ts europe-rc … Radiance "tournoi,radiance,regional"`). Les 257 autres
portent « Missing / Not available » à la source pour le Champion et les champs de bataille :
écartées, pas complétées. Les pages de classement sont dans `data/raw-scrapes/europe-rc/`,
d'où les 309 places dans `maj:stats`. **Pas de best-of levé** : la règle les réserve aux
Regional Qualifier, un Regional Championship est au-dessus et n'a pas été tranché.
Pas d'article Riot « Top Decks » le 10 novembre (seule `all-eyes-on-rc-europe`, l'annonce).
**À refaire dans une semaine** : relever les listes complétées, reseeder.

**hexgate relaie maintenant des tournois hors de Chine** (`region: "intl"`). 309 est ce même
RC Europe : ses 43 listes sont toutes parmi les 45 de riftdecks, son relevé brut a été
effacé. 307 (Sacramento Showdown) est déjà en base par riftdecks. 306 Convergence IV et
308 NovaRiftbound sont en ligne : pas importés, règle à poser.

**hexgate 302 à 305** (Pékin, Guangzhou, Chengdu, Wuhan, 7 et 8 novembre, 122 à 128
joueurs) : 472 listes seedées en local (33 584 decks), 13 écartées pour Champion ambigu,
aucun Champion sans titre nouveau. 299 Foshan (71) et 300 Tianjin (85) restent dehors.
hexgate refusait toute connexion le matin du 10, puis a répondu.

Validateur : 32 144 vérifiées, 0 MISMATCH. `maj:stats` sortie 0 : Radiance 2 827 places sur
16 tournois. **Fait le 10, en local et commité** : les 67 commentaires de tier list (lettres
inchangées), la prose de 33 fiches et des guides (chiffres, titres gagnés, meilleures places,
valeurs de p ; plans de jeu non réécrits), `META-KNOWLEDGE` v18 et `DECKBUILDING-RULES` v17.
Seconde passe de `maj:stats` : « Les cinq tier lists collent aux chiffres ». `npm run verify`
sortie 0.

**Lettres Radiance du 10 novembre**, règle appliquée par Allan à tout le tableau : Jayce et
Lillia montent de C à B, Kha'Zix descend de B à C, Evelynn de C à D (écart établi en dessous),
Sett entre en A et Fiora en D. 36 entrées, rangées par conversion dans chaque lettre. Dans la
Globale, Lillia ne tient plus le test en dessous (p = 0,074) et reste en C.

**Pas de best-of pour le RC Europe** (Allan, 10 novembre) : il attend l'article officiel de
Riot. Quand il sort, le lire avec `parse-playriftbound.ts` (voir le skill `scraper-tournoi`),
puis seulement lever les best-of.

**Reste à trancher par Allan** : la règle pour les tournois en ligne relayés par hexgate
(306, 308).

**Poussé et seedé en prod le 10 novembre** : `prisma/seed-scraped-decks.ts hexgate-302 …
hexgate-305` (472 créées, 0 erreur) et `seed-tournament-decks.ts europe-rc "Europe Regional
Championship" Radiance "tournoi,radiance,regional"` (45). `--etat` : 33 113 avant, 33 630
après. **Deploy fait par Allan le 10, puis `seed-tier-lists.ts`** : `/api/v1/tier-list` rend
Radiance à 36 entrées (2 S, 3 A, 9 B, 9 C, 13 D), Sett en A, Fiora en D. Les cinq pages de
tournoi ont leur vrai titre (`/tournois/europe-regional-championship` affiche Stuttgart et
315 joueurs), les fiches de Sett et de Kennen portent la nouvelle prose. **Tout est en ligne.**

## 8 novembre 2026 — overlay recalé sur la retransmission officielle

Demandé par Allan sur deux captures du Regional Championship Europe. Couleurs et
positions mesurées sur les captures. **Vu dans OBS** (trois modes, sans vraie caméra),
sur un état simulé, sans toucher à celui d'Allan.

**Ce qui change à l'écran** : un seul point final, au milieu, dans un écu ; le point
marqué en or ; un panneau Légende et champion avec portrait hexagonal ; le pseudo sur
une plaque au bas de la caméra ; une pastille de classement ou de score (champ
`classement`, vide par défaut et cachée alors ; elle s'élargit avec le texte) ; le champ
de bataille en trapèze ; le chrono orange ; le fond en bleu nuit.
Les manches gardent les logos : Allan ne veut pas des « GAME 1 / GAME 2 ». Le compact
reprend les mêmes pièces, réduites à 0,85, sur un socle qui les relie : sans lui le
panneau dépassait la plaque et la vidéo passait dans les encoches. Le bandeau des points
laisse passer la vidéo, Allan le trouvait trop opaque.

**Police** : Arpona Bold partout, Regular sur le titre du tournoi et sa phase, choix
d'Allan après essais. Refusés : la Regular sur les noms et les points, Lorimer No. 2 et
Bell Centennial Address (linéales étroites), un contour sur la Bold pour l'affiner
(doubles bords).

**Comment c'est fait** : `src/lib/overlay-decor.ts` porte le dessin et les cases,
`npm run gen:decor` en tire les images et les deux PSD. Les 40 images de pastilles,
`points/` et `gen-pastilles-calques.py` sont supprimés. Sans caméra et avec caméra
partagent le même décor.

**Volontairement hors de ce chantier** : « Cards in hand » et la barre Showdown de
l'officiel. Il faudrait les remplir en direct depuis le tableau de bord.

**Les 58 Légendes sont passées dans l'overlay**, sur un état simulé, dans les deux
colonnes, avec leur champion au nom le plus long : image chargée partout, et plus aucun
texte hors de la bannière en mode complet ou compact (marge la plus courte : 9 px et
4 px). Deux défauts trouvés et corrigés : le titre de Shen sortait de la flèche, et
quatre titres touchaient son bord en compact. Une autre police oblige à remesurer
`PX_PAR_CARACTERE`.

**Reste à faire :**
1. Essayer une vraie caméra VDO.Ninja dans OBS. L'OBS d'Allan a rouvert le 8 novembre sur
   une collection vide (« Sans nom ») : sa source d'habillage n'y est plus.
2. Ouvrir `layout.psd` et `layout_compact.psd` dans Photoshop : ils ne sont relus que
   par psd-tools. Le calque de fond porte le masque, plus d'objet dynamique.
3. **Avant le Deploy : les décors déjà envoyés par des streamers vont se décaler**, leurs
   découpes sont les anciennes. Combien : `backgroundUrl`, `backgroundNocamUrl` et
   `backgroundCompactUrl` non vides dans `OverlayState`. Pas lu : la lecture de la prod
   n'a pas été autorisée dans cette session.
4. Refaire les captures des articles : `public/img/articles/overlay-*.webp` montrent
   l'ancien overlay.

## 8 novembre 2026 — hexgate 298 et 301, deux City Challenge du 7 novembre

**Relevé** (`/api/tournaments?season=all`, 181 tournois, rien après 301) : entrent 298
Shanghai et 301 Hangzhou, 128 joueurs chacun. 299 Foshan (71) et 300 Tianjin (85) restent
dehors. 256 listes publiées, 247 complètes, **239 converties et seedées en LOCAL**
(33 067 decks). Écartées : 7 Champions ambigus, 1 liste qui joue Ambessa `T1S`. Validateur :
31 627 vérifiées, 0 MISMATCH. 11 Champions sans titre ajoutés à
`hexgate-cartes-sans-titre.json` : 9 par le script, 2 à la main (Teemo `OGN-197b/298`, Mel
`VEN-069b`), prouvés par `canonical_card_no`, l'image lue et le texte de la base.

`maj:stats` : Radiance compte 2 033 joueurs classés sur 11 tournois, moyenne 9,9 %. Les
commentaires de la Radiance et de la Globale sont réécrits, et l'étape 6 dit « collent aux
chiffres ». Kha'Zix gagne son premier titre, toutes ères confondues. Allan valide trois
lectures de la Radiance selon la règle du 7 novembre : Diana passe de S à A (p = 0,075),
Kha'Zix de C à B (9,5 %, à côté de Rengar à 10,1 %), Ivern et Volibear entrent en D
(16 et 15 joueurs, aucune place en coupe). La table compte 34 entrées, en local.

**Prose recalée** (`data/fiches-prose.json`, `legend-guides.ts`, 34 fiches posées par
`fiches-prose.mts --ecrire`) : comptes, conversions, moyenne, pourcentages de cartes, valeurs
de p, meilleures places. Les plans de jeu n'ont pas été réécrits. Kha'Zix gagne son titre,
Master Yi, Wuju Bladesman son deuxième, Diana perd « tient le test ». Azir, Evelynn, Kennen,
Kai'Sa et Rek'Sai changent de meilleure place ou de nombre de Top. Lux cite ses chiffres de
Vendetta et le dit désormais. **Reste vrai** : 12 guides de Légendes hors du set en cours
(Ahri, Annie, Draven, Jax, Leona, Lucian, Lux, Miss Fortune, Ornn, Rumble, Sivir, Teemo)
citent des cartes absentes de leur fiche ; ce relevé ne les concerne pas, pas touchés.

**Seed prod fait le 9 novembre** : 239 listes créées par `prisma/seed-scraped-decks.ts hexgate-298
hexgate-301`, 0 erreur, prod à 33 113 decks publiés. Validateur juste avant : 31 627 vérifiées,
0 MISMATCH. Pas `seed-tournament-decks.ts`, qui écrirait d'autres adresses qu'en local.

**Deploy fait par Allan le 9 novembre, puis `seed-tier-lists.ts`** : `/api/v1/tier-list` rend
Radiance à 34 entrées (2 S, 2 A, 8 B, 11 C, 11 D). Les deux pages de tournoi ont leur vrai titre,
la fiche de Kha'Zix cite Hangzhou. **Tout est en ligne, sans l'overlay.**

**`META-KNOWLEDGE` (v17) et `DECKBUILDING-RULES` (v16) repassés le 9 novembre** : ils n'avaient
pas bougé depuis le 17 octobre et ne disaient rien de Radiance. Règle d'Allan, écrite dans
`AGENTS.md` : on les repasse à chaque tournoi, à la main, dans le commit du relevé.
**Manque encore** : les mots-clés de Radiance et l'analyse de VOD Radiance.

**Une adresse de tournoi vient du libellé, pas du fichier** :
`/tournois/s5-hangzhou-city-challenge-2026-11-07`, pas `/tournois/s5-hangzhou-cc-301`. Une
adresse fausse répond 200 avec le titre « Tournoi introuvable » et un `noindex`, en local
comme en prod : lire le titre, pas le code. Le contrôle du 7 novembre sur
`/tournois/s5-beijing-cc-296` ne prouvait donc rien ; la vraie adresse de ce tournoi est
bien en ligne (relu le 8 novembre).

## 7 novembre 2026 — hexgate 295 à 297, trois City Challenge S5 de plus

**Relevé** (`/api/tournaments?season=all`, 177 tournois, rien après 297) : entrent
295 Shanghai (1er novembre), 296 Pékin (31 octobre) et 297 Guangzhou (1er novembre),
128 joueurs chacun. 294 Xi'an (72) reste dehors. 381 listes publiées, 365 complètes,
**355 converties et seedées en LOCAL** (32 828 decks). Écartées : 8 Champions ambigus,
5 listes qui jouent une carte `T1S` (Ambessa et Xin Zhao, sans nom anglais).
Validateur : 31 388 vérifiées, 0 MISMATCH. 18 Champions sans titre ajoutés à
`hexgate-cartes-sans-titre.json`, tous prouvés par le script.

`maj:stats` : Radiance compte 1 786 joueurs classés sur 9 tournois. Les commentaires
de la tier list Radiance sont réécrits sur ces chiffres, **lettres inchangées** ; trois
lectures attendent Allan : Diana tient maintenant le test au-dessus (p = 0,04, en A),
Master Yi, Wuju Bladesman monte à 10,8 % (en C), Viktor passe le seuil (19 joueurs)
et n'a pas de lettre. La Globale garde 44 effectifs périmés (42 avant l'import).

**Piège de l'environnement** : la session Claude Code de ce jour portait dans son
environnement `DATABASE_URL` (hôte interne Coolify), `SESSION_SECRET`,
`ADMIN_PASSWORD`, `CARDNEXUS_API_KEY`… Elles passent AVANT `--env-file=.env`, donc
les scripts visaient la prod (injoignable d'ici, rien n'a été écrit). Avant un script
local, contrôler `echo $DATABASE_URL` et lancer avec `env -u DATABASE_URL …`.

**15 fiches créées le même jour, par la routine** : `fiches-maj.mts` (étape 4 de
`maj:stats`) crée maintenant la fiche de toute Légende comptée qui n'en a pas.
Riven (272 joueurs, en S), Evelynn, Mordekaiser, Orianna, Seraphine, Ekko, Jarvan IV,
Ziggs, K'Sante, Vi, Jhin, Shen sur Radiance ; Ivern, Poppy et Renekton sur le repli
Vendetta. 58 fiches en tout. Pages vérifiées sur un `next start` local (200,
cartes affichées). **Prose écrite à la main pour les quinze**, sur le texte des
cartes de la base et les chiffres de la fiche, dans `fiches-prose.json` ; un script
a contrôlé que chaque carte citée est sur la fiche. Ivern, Poppy et Renekton disent
que leurs chiffres viennent de Vendetta. Aucune des quinze n'a de guide
(`legend-guides.ts`) ni de `difficulty`.

**Seed prod fait le 7 novembre**, tunnel rouvert par Allan : 355 listes créées,
0 erreur, prod à 32 874 decks publiés (`--etat`). Tier lists seedées en prod le même
jour, vérifiées sur `/api/v1/tier-list` : Radiance à 32 entrées (Diana en S, Master
Yi Wuju Bladesman en B, Viktor entre en C), Globale à 50 (recalée sur le relevé du
7 novembre, Riven entre en S, Lillia passe en C). Ces lettres suivent la règle des
listes, tranchées sur « fais pour la tier list » d'Allan. **Deploy fait le
7 novembre**, en ligne après environ 5 minutes : fiches de Riven et Mordekaiser,
prose et guide de Kennen et Zed, `/tournois/s5-beijing-cc-296` vérifiés (200).
Refermer le tunnel après usage.

**Prose des fiches et des guides sur Radiance : les 25 fiches faites.** La prose
citait les cartes Vendetta alors que la page affiche les cartes Radiance. Kennen,
Kai'Sa, Vex, Master Yi Wuju Bladesman et Akali par un sous-agent Sonnet, relus ; les
20 autres écrites à la main, en quatre commits, archétype et capacité gardés, guides
raccourcis. Chaque carte citée a été contrôlée sur la fiche, les 20 pages répondent
200 après build. « Stacked Deck » qui reste sur certaines pages est la pastille des
listes jouées avant le ban, voulue. Méthode pour la prochaine passe :
`scripts/prose-radiance-dossiers.mts <dossier>`, un rédacteur par lot avec
`docs/prose-radiance-consignes.md`, puis `node scripts/prose-radiance-appliquer.mjs
<dossier>` (contrôle), `--ecrire`, et `npx tsx scripts/fiches-prose.mts --ecrire`.
Relire à la main ce que le contrôle ne voit pas : chez Kennen, « cimetière » au lieu
de « défausse », et une capacité réduite aux sorts. DeepSeek (pi) est à court de
crédit ce jour-là.

## 2 novembre 2026 — lien d'achat sur les pages de Légende

**Fait, en ligne depuis le Deploy du 2 novembre.** L'encart de la page de deck (`DeckCoveragePanel` :
prix, « Acheter ce deck », collection) passe sous les trois premières listes de
`/legendes/[slug]`, sauf une liste qui joue une carte bannie. Point de départ de la mesure
dans `docs/seo/journal.md`. La fiche carte dit maintenant qu'un achat rapporte une
commission. Le texte d'achat est traduit sous `/en`, il sortait en français.
`cartesDeck` remplace la conversion recopiée, `achatDisponible` porte la règle du contrôle.

**`/api/health?achat=1`** rend 503 si aucune des cinq dernières listes du set en cours n'a
de lien d'achat : `lienAchatDeck` rend `null` et le bouton disparaît sans erreur. Pas relié au
`HEALTHCHECK` : une clé morte ne justifie pas de remplacer le conteneur. L'adresse est dans
`projets.ts` du Dashboard (`5ab56ff`, en service depuis le 2 novembre) : contrôlée chaque
minute, 200 au premier tour. L'échec n'a été vu qu'en local (503 avant le relevé), jamais
provoqué en production.

**Relevé refait** : `data/prices/card-prices.json` passe de 1 227 cartes (21 août, aucune
Radiance) à 1 441 sur 1 494, dont 213 Radiance sur 219. La clé vit dans `.env.prod.local`,
pas dans `.env` (commande dans `AGENTS.md`).

**`/cartes` a aussi son lien** : un « Acheter » sous chaque carte qui a un prix, vers le
produit, avec la mention de commission sous la grille. Sans prix affiché, selon le choix
d'Allan du 22 septembre. Point de départ dans `docs/seo/journal.md`.

## 31 octobre 2026 — hexgate 290 à 293, premières City Challenge S5 (Radiance)

**Relevé** (`/api/tournaments?season=all`, 173 tournois) : rien de neuf en S4 depuis le
289. Quatre City Challenge S5 du 31 octobre entrent, toutes d'au moins 100 joueurs :
290 Shenyang (111), 291 Suzhou (128), 292 Shenzhen (128), 293 Fuzhou (115).
481 listes publiées, 460 complètes, **442 converties et seedées en LOCAL** (32 473 decks).
Écartées : 15 Champions ambigus, 3 listes qui jouent une carte `T1S`. Validateur :
31 033 vérifiées, 0 MISMATCH. `maj:stats` passé : Radiance compte 1 418 joueurs
classés sur 6 tournois.

**Ce que S5 a changé chez hexgate**, corrigé dans les scripts :
- un champ `canonical_card_no` entre `card_no` et `card_name` : le motif de
  `scrape-hexgate.mts` ne lisait plus aucune carte, les 481 listes sortaient écartées ;
- des images à empreinte (`RAD-110_167.6930bfff.webp`) et l'étoile des signées écrite
  `__` : `hexgate-sans-titre.mts` ne trouvait pas la carte, 25 Champions sans titre ;
- les numéros de deck de départ (`VEN-SP2`) ne passaient pas le contrôle de numéro.
- le set n'est plus écrit « Vendetta » en dur : `parse-hexgate.mts` le lit dans la
  saison (`SETS_PAR_SAISON`, S4 et S5 ; une saison inconnue arrête la conversion),
  `tournois-hexgate.mts` et `classements-tournois.mts` le lisent dans les listes.

Deux lignes posées à la main dans `hexgate-cartes-sans-titre.json`, prouvées par le
numéro, l'énergie et le texte de l'API : Rengar `SFD-025a/221-P` et Sett `RAD-183*/167`.

**Tier list Radiance** refaite le même jour (`scripts/tier-tables.ts`), lettres
validées par Allan : celles du 26 gardées, Rek'Sai en B, Irelia, Kha'Zix et Azir en C,
Mel en D. `maj:stats` : « rien à revoir » sur Radiance, 31 Légendes seedées en local.

**Seed prod fait le 1er novembre** : 442 listes créées, 0 erreur, prod à 32 519 decks
publiés (`prod-tunnel.mts --etat`). Deploy fait, puis `seed-tier-lists.ts` lancé par
Allan : `/api/v1/tier-list` rend Radiance à 31 entrées (2 S, 2 A, 6 B, 12 C, 9 D).
**Tout est en ligne.** `pg-tunnel` recoupé après le seed : le port 15432 ne répond plus. La tier list Globale avait déjà 42 chiffres
périmés avant cet import.

## 31 octobre 2026 — audit de la bascule vers le serveur maison

Le plan de la bascule (Hetzner et Coolify vers Dokploy à la maison) vit dans le dépôt
du serveur : `C:\Users\Allan\Documents\Claude\serveur\docs\superpowers\plans\2026-10-10-phase-4-migration.md`,
tâches 4, 10, 11, 12 et 16. Rien n'en est fait côté site. L'audit qui le relit contre le
code d'aujourd'hui : `docs/AUDIT-BASCULE-MAISON-2026-10-31.md`.

**Fait le 31 : `next` 16.4.3 et `sharp` 0.35.5, en ligne** (failles critiques, dont une
exécution de code à distance dans `next/og`). Le premier Deploy Coolify a échoué (cause
non relevée), le second a pris. Les deux balayages rejoués après : mêmes résultats qu'à
midi (détail dans l'audit).

Reste, dans l'ordre : changer les NS chez OVH avant le 5 novembre (sinon Cloudflare
supprime la zone en attente), fermer le panneau Coolify
(`http://178.104.237.33:8000`).

**R1 fait le 31** (`a9154d937`) : l'IP des visiteurs vient de `cf-connecting-ip`, mais
seulement si `DERRIERE_CLOUDFLARE=1`. **Ne jamais poser cette variable dans Coolify** :
sans Cloudflare devant, le visiteur forgerait l'en-tête. Elle ira dans
`compose.dokploy.yaml` (plan du serveur mis à jour, `d24026d`).

**S3 fait le 31** : `/api/decklist-image` est limité à 10 rendus par minute et par IP,
en production seulement. Le serveur de dev n'est pas limité : on y génère les visuels
des best-of à la suite. Part en ligne avec le prochain Deploy Coolify.

**Faille critique trouvée et corrigée le 31 (S0, `21405807d`)** : la session Discord
d'un membre, recopiée dans le cookie `riftbound_admin`, ouvrait le back-office (même
secret, même format, préfixe jamais vérifié). `src/lib/jeton-signe.ts` signe et vérifie
désormais les deux sessions. **En ligne seulement après le Deploy Coolify.** Avec elle
S5 (comparaison en temps constant, session admin à 7 jours côté serveur) et S4
(`.dockerignore` ferme les secrets et les dumps).

Les deux balayages du 31 (6 907 adresses en HTTP, 86 pages en navigateur, propres sauf
`/favicon.ico` et un 502 passager) se rejouent sur `essai.riftboundfrance.fr` avec
`scripts/audit-bascule-http.mjs` et `scripts/audit-bascule-pages.mjs`.

## 30 octobre 2026 — audit « Vendetta » avant le passage de la prod sur Radiance

95 pages françaises de la prod relues (sitemap sans les pages de deck, de carte et de
tournoi). Ce qui y dit « Vendetta » comme set actuel (tier list « Vendetta (actuelle) »,
titre de `/meta`, `/decks` ouvert sur Vendetta) vient du code d'avant le 26 : `main` le
règle déjà par `SET_EN_COURS`. Il part en ligne avec le seed et le Deploy de la section
suivante. Le reste est historique et reste : articles, ban de juillet, glossaire, réserve
à 10 « depuis Vendetta », fiches en repli sur Vendetta. L'overlay ne nomme aucun set, et
ses listes en prod ont les 9 Légendes et les champs de bataille Radiance.

Corrigé : `llms.txt` (Radiance, chiffres arrondis, fiches Légendes au lieu des articles
« meilleur deck » supprimés en juin), traduction anglaise du titre et de la description
de `/meta` et de « joueurs en » sur l'accueil (absentes déjà du temps de Vendetta), trois
phrases mortes du dictionnaire anglais.

**Badge de méta du deckbuilder retiré** (choix d'Allan) : il appelait `/api/legends/meta`,
une route absente du dépôt depuis le premier commit. Il ne s'affichait jamais et
laissait un 404 dans la console à chaque Légende choisie. `npm run verify` sortie 0.

**Prose des fiches et guides : on attend plus de tournois Radiance** (Allan). 15 fiches
(`fiches-prose.json`, « N listes sur les 8 919 du set Vendetta ») et 3 guides
(`legend-guides.ts`) citent des chiffres Vendetta. En attendant, proposé à Allan, pas
encore validé : une phrase en tête des fiches en repli (« Radiance ne compte encore que
deux tournois : ces chiffres viennent de Vendetta… »), affichée tant que
`setDesChiffres` n'est pas le set en cours.

**Radiance en ligne le 30.** Validateur : 30 591 listes, 0 écart. Seed PROD :
`sacramento-showdown` (695) et `melbourne-showdown` (24), set `Radiance`, tags
`showdown,radiance` ; prod 31 358 → 32 077 decks. `apply-errata.ts` : les 4 errata
Radiance posés, les 8 de Vendetta déjà en place. Deploy d'Allan, puis
`seed-tier-lists.ts` : Tier List Radiance courante, 26 Légendes. Vérifié en ligne :
`/tier-list` et l'accueil sur Radiance (S : Riven, Kennen), `/decks` 719 decks
Radiance, `/tournois` 2 tournois Radiance, fiches comptées sur Radiance (Kennen 54
listes). Juste après le Deploy, l'accueil, `/decks` et `/tournois` ont montré l'état
d'avant le seed (tier list absente, 0 deck) : leur cache d'une minute s'était rempli
entre le Deploy et le seed, il s'est rafraîchi seul. Le seed ne fait rien de cassé.

## Session du 26 octobre 2026 — premiers tournois Radiance, le site passe sur Radiance

**Showdowns de Sacramento et de Melbourne** (riftdecks 18559 et 18554), les deux
premiers tournois Radiance du site. Sacramento : 24 octobre, 755 inscrits, 719 classés,
717 listes publiées, 695 complètes ; 22 écartées (réserve de 0 à 9 cartes, ou deck
principal à 40), pas complétées. Melbourne : 23 octobre, 251 inscrits, 239 classés,
24 listes publiées, toutes complètes. Contextes `Riftbound Showdown Sacramento
(2026-10-24)` et `Riftbound Showdown Melbourne (2026-10-23)`, tags `showdown,radiance`,
aucun best-of (un Showdown n'est pas un RQ, comme Ottawa). Top 8 de Sacramento recoupé
avec le classement de la page. Validateur : 30 591 listes, 0 écart. **Seedés en LOCAL.**

**Le set en cours est Radiance** (choix d'Allan, 26 octobre). `SET_EN_COURS`
(`src/lib/tournament-order.ts`) remplace huit copies écrites en dur. Le contrôle de
liste complète (66 cartes, réserve de 10) couvre Radiance dans le parseur et le
validateur : écrit `set === "Vendetta"`, il laissait passer une liste Radiance amputée.
`legend-map.json` a reçu les 9 Légendes Radiance ; sans elles, leurs decks sautaient en
silence. `data/fiches-stats-vendetta.json` devient `data/fiches-stats.json`.

**Fiches : Radiance, et repli sur Vendetta** (choix d'Allan). Sur deux tournois, 15
fiches sur 43 seulement ont 10 listes Radiance (le premier commit disait 16, compté à
vue : faux). Les autres prennent leurs chiffres Vendetta, d'après le ban, avec
« Vendetta » écrit sur la fiche : `maj:stats` calcule le set précédent
(`data/fiches-stats-repli.json`) et `fiches-maj --repli` s'en sert. 31 fiches montrent
des cartes ; les 12 autres sont des Légendes ni Vendetta ni Radiance, comme avant. La
règle de l'après-ban (`apres-ban.ts`) vaut maintenant pour tout set joué après le ban :
devenu « ancien », Vendetta recomptait sinon Stacked Deck.

**Tier list Radiance**, lettres validées par Allan : `radianceTier`, 26 Légendes d'au
moins 15 joueurs (seuil abaissé : à 40, trois passaient), courante sur `/tier-list`,
l'accueil et `/meta`. S : Riven et Kennen, seuls à tenir le test.

**Errata Radiance du 9 octobre posés** (annonce Riot `radiance-errata-updates`) :
`src/lib/errata.ts` (ex-`errata-2026-07.ts`), une section sur `/guides/ban-list`, la
bonne date sur la fiche carte. **En base LOCALE** par `scripts/apply-errata.ts`. La
description de `/guides/ban-list` les cite (journal SEO du 26). Pas de ban avec
Radiance : aucune annonce de Riot entre le 28 septembre et le 22 octobre.

**Scrape à plusieurs clés.** `fc.sh` accepte plusieurs ouvriers, chacun avec sa clé
(`FIRECRAWL_API_KEYS`) et son fichier d'état (`FC_ETAT`). Des ouvriers lancés sur des
tronçons de la liste d'URL, arrêtés à la première liste déjà sur le disque, ont pris
les 717 listes de Sacramento en 1 h 30 environ, contre 2 h 30 pour un seul.

**Reste** :
- prod : seed des deux tournois et `apply-errata.ts` par `prod-tunnel.mts`. Le tunnel
  (`178.104.237.33:15432`) était fermé le 26 au soir : Allan doit relancer le socat ;
- prod : `seed-tier-lists.ts` APRÈS le Deploy (les fiches viennent avec le code) ;
- les 9 Légendes Radiance n'ont pas de fiche dans `data/fiches/` : leur page montre les
  decks, sans chiffres ni guide. La prose s'écrit dans `fiches-prose.json` ;
- les guides (`legend-guides.ts`) et la prose des fiches citent des chiffres Vendetta ;
- ~~hexgate : `set: "Vendetta"` en dur dans trois scripts~~ réglé le 31 octobre, au
  premier tournoi S5 ;
- `META-KNOWLEDGE.md` et `DECKBUILDING-RULES.md` n'ont pas de section Radiance.

## 20 octobre 2026 — Radiance en prod, côté visible remis

**Radiance importé en PROD** le 20 (`sync-set-riot.mts RAD` par `prod-tunnel.mts`,
sur le oui d'Allan) : 1 275 → 1 494 cartes. L'essai à blanc sur la prod donnait les
mêmes 36 écarts qu'en local. **Filtres remis sur `main`** (`git show 5927e03b4 -- src/
| git apply`), `npm run verify` sortie 0. **Deploy fait le 20 par Allan**, vérifié en
ligne : `/cartes?set=radiance` ne rend que des cartes RAD, le deckbuilder porte 207
cartes RAD et les Légendes, bannières, icônes et `riot.txt` répondent 200.

Rien n'a bougé depuis le 18. Riftcodex : toujours 8 sets, pas de RAD. Galerie Riot :
les 219 cartes RAD identiques à la base locale (texte et image), errata du 9 octobre
toujours absents, pas de signées, 13 types encore vides. Figurier chinois : +0 / -0.
hexgate : dernier tournoi 289 (Chengdu) ; la saison `S5` existe mais reste vide. La
liste marche avec `?season=all` (voir `AGENTS.md`).

**Bannières et icônes des 9 Légendes Radiance** posées (visuels d'Allan, webp
qualité 85) ; `maj:overlay` : 57 Légendes sur 57. Pas encore vues dans OBS.

## Session du 18 octobre 2026 — coupures du site, Radiance en local, riot.txt

**Coupures de 2 minutes, 3 à 4 fois par jour (alertes « HTTP 503 » du tableau de bord).**
Base, mémoire (8 Go, rien de tué), table des connexions et réseau écartés, preuves dans
la conversation. Les pics de connexions sortantes ratées (`UND_ERR_CONNECT_TIMEOUT`)
tombent pile sur les coupures, et ils sortent de `/api/decklist-image` : chaque page de
deck annonce cette image en aperçu, et une image coûtait 9 s de processeur (32 s en
prod). Mécanisme probable, pas prouvé : la sonde Docker (5 s, 3 essais) déclare le
conteneur malade et le proxy de Coolify répond 503. Corrigé (`decklist-image: …`) :
141 masques SVG emboîtés retirés, cartes demandées à leur taille. 40 images en même
temps : 29 s au lieu de 138 s en local. **À juger après le Deploy** : si une coupure
revient sans ligne `[sante]` dans les journaux, c'est la sonde Docker, pas la base.

**`public/riot.txt`** : vérification du domaine pour une clé d'API Riot. En ligne au Deploy.

### Radiance (RAD) en base locale

**Source** : Riftcodex s'arrête à Vendetta (`/sets`, 8 sets). La galerie officielle de
Riot (playriftbound.com) a Radiance en anglais : 219 fiches, dont 167 cartes de base,
18 arts alternatifs, 17 surnumérotés, 12 runes et 5 cartes de decks de départ. Les
versions signées « * » n'y sont pas encore (le figurier chinois les a).
`scripts/sync-set-riot.mts RAD` les a écrites en base LOCALE ; 13 types manquaient chez
Riot et viennent du figurier chinois. Recoupement : 36 écarts sur 1 135 cartes déjà en
base, tous côté base (surnumérotés Vendetta sans suffixe, « Rek'sai », « Corina »).

**Neuf Légendes** : Ekko, Evelynn, Jarvan IV, K'Sante, Mordekaiser, Orianna, Riven,
Seraphine, Ziggs. Bannières et icônes posées le 20.

**Noms et images chinois** : `data/cards-zh.json`, 198 cartes RAD.

Le côté visible, retiré de `main` le 18, est revenu le 20 avec l'import en prod.

**Reste** :
- errata Radiance du 9 octobre (Elnuk Herd, Last Caress, Forbidden Technique, Neeko) :
  pas posé, la galerie garde l'ancien texte ;
- mots-clés nouveaux `Deploy`, `Disarm`, `Show Off` : absents du glossaire, faute de
  nom français officiel ; le texte des cartes les affiche quand même ;
- les listes de sets liées aux tournois (`tournament-flags.ts`, `/decks`, tier list,
  méta, `tournament-order.ts`) attendent le premier tournoi Radiance ;
- 47 cartes d'avant Radiance ont un texte différent chez Riot et en base. Ce n'est pas
  une faute de la base : la galerie garde le texte imprimé (Astral Heron y a encore son
  texte d'avant l'errata du 23 juillet, la base a le bon). Ne JAMAIS recopier un texte de
  la galerie sur une carte déjà en base sans l'annonce d'errata de Riot qui le prouve.

## Session du 17 octobre 2026 — hexgate 281 à 289, National Open S4 de Chengdu

**Relevé hexgate** : 281 à 289 (rien au-delà, 404). La liste `/api/tournaments`
répond vide : les identifiants se sondent un par un. Entrent 281 Shanghai du
7 octobre (104 joueurs, 94 listes), 287 et 288, annexes A et B du National Open
du 11 (128 chacune ; 122 et 124 listes), et **289, le National Open S4 de Chengdu
des 10 et 11 octobre** (1 835 joueurs, 1 695 listes, Top 8 complet, Azir vainqueur). C'est
le premier gros tournoi d'après le ban du 18 septembre. Dehors : 282 Nanjing,
283 Guangzhou, 284 Wuhan (83 chacun), 285 Shenzhen (73), 286 épreuve de boutique.
44 best-of pour le National Open (`--sauf` Rengar, Pridestalker, n°1 au 29e rang
écarté, et Master Yi, Wuju Master, n°1 au 257e contre 1 347e converti).

**hexgate écrit les Champions sans titre depuis le 281** (« Kennen » pour VEN-113
et VEN-135, deux cartes). `scripts/hexgate-sans-titre.mts` écrit
`data/hexgate-cartes-sans-titre.json` (114 lignes), lu par la conversion ET le
validateur. Une ligne n'entre que si l'image de l'API et le numéro désignent la
même carte (personnage et énergie compris). Cinq lignes à la main, chacune avec
sa preuve : Vi et Viktor du coffret `ARC`, Teemo `FND-196`, Ezreal `SFD-082` (image
promo absente de la base) et la coquille « Corinna » pour Corina Veraza
(`coquille: true`, seul cas où le validateur ne contrôle pas le personnage).
`parse-hexgate.mts` fusionne maintenant les lignes par carte résolue, plus par
numéro. 113 listes écartées pour « Champion ambigu » (deux Champions différents
du même personnage), dont 100 au National Open.

Validateur : 29 872 listes, 0 écart. Seed local : 2 035 créées, 31 312 decks.
`maj:stats` sortie 0 : Vendetta 15 642 places sur 50 tournois, aucune
contradiction de rang ni « À REGARDER ». Les 93 commentaires des tier lists
Vendetta et Globale sont réécrits sur le relevé : Lillia ne tient plus l'écart
en dessous, Jhin le tient de nouveau, aucun rang ne bouge. « Les cinq tier lists
collent aux chiffres ».

**Seedé en prod le 17** : 2 035 listes, 44 best-of, tier lists du jour ; prod à
31 358 decks publiés (`--etat`). **Deploy fait le 17** par Allan : fiches et guides d'après le ban vérifiés en ligne (Kennen).

**Cartes des fiches et cores sur l'après-ban** (choix d'Allan) :
`scripts/apres-ban.ts`, lu par `fiches-stats` et `cores-vendetta`. 13 tournois
retenus ; les City Challenge chinoises du 19 septembre jouaient encore Stacked
Deck (21 à 35 % des listes) et restent dehors. Plus aucune fiche visible ne
conseille une carte bannie. 8 Légendes ont moins de dix listes depuis le ban :
leur page tait leurs cartes. **Un seul des 13 tournois est occidental** (Los
Angeles, 86 listes) : ces cartes décrivent surtout le méta chinois.

META-KNOWLEDGE (v16) et DECKBUILDING (v15) refaits. Guides et prose des fiches
recalés par trois workers pi (133 propositions relues, 25 reprises) ; le
contrôle des restes est propre.

**Pas d'articles « meilleur deck » à refaire** : ils n'existent plus depuis le
28 juin (doublon de `/legendes`), et `next.config.ts` redirige leurs adresses en
301 vers `/legendes/<légende>`. Ce sont ces fiches qui captent les recherches
(958 clics, position 5,0) et elles portent maintenant l'après-ban. Leur texte a
changé le 17 : à compter dans la passe SEO à partir du Deploy.

**Article « Best of Chengdu »** (`scripts/seed-chengdu-bestof.mts`) : relu par
Allan, seedé en local et EN PROD le 17 octobre, en ligne sur
`/articles/best-of-national-open-chengdu` (vérifié, HTTP 200). C'est de la
donnée : il n'attend pas le Deploy. Sa couverture est l'affiche officielle du National Open (`public/img/articles/chengdu.webp`, compte 符文战场 sur bilibili) ; reseedé après le Deploy du 17, vérifié en ligne.

**riftdecks publie aussi ce National Open** (`s4-chengdu-national-open-tournament-decks-18203`) :
ne pas l'importer, il est déjà en base par hexgate.

## Session du 7 octobre 2026 — LA complété, hexgate 273, 276, 279, couleurs des points

**RQ Los Angeles, second passage.** riftdecks publie maintenant 108 listes (85 au
30 septembre) : 86 complètes, 22 encore sans réserve, écartées. Les 30 listes
sans réserve du premier passage ont été relues : la plupart ont reçu leur
réserve depuis, dont le vainqueur Rengar (DSG Prismaticism) et tout le Top 8.
L'article Riot est sorti sous `los-angeles-top-decks` (pas `los-angeless`) : ses
36 decks sont tous couverts par riftdecks et concordent, sauf ASC nalkpas
(Diana) : Riot écrit 3 Vex, Apathetic, le brut riftdecks 2 Apathetic et 1
Cheerless. On garde riftdecks. `parse-playriftbound.ts` lit maintenant le
format de LA (« # Top 8 », espace avant `<br>`) et connaît la coquille
« Trapping Ground ». 36 best-of ; recoupés avec les « Legend Rank #1 » de Riot,
32 sur 33 concordent, Rumble excepté (Riot publie le n°2, le n°1 n'a rien donné
à Riot mais a publié sur riftdecks).

**Hexgate** : 273 à 280 relevés. Entrent 273 Shanghai du 3 octobre (114
joueurs, 104 listes), 276 Chengdu du 2 octobre (120, 107), 279 Guangzhou du
1er octobre (111, 102). Dehors : 274 Harbin (85), 275 Taiyuan (64), 277
Hangzhou (71), 278 Pékin (88), 280 épreuve de boutique. `parse-hexgate.mts`
connaît 成都.

Validateur 27 837 listes, 0 écart ; `npm run verify` EXIT=0 ; Vitest 397 verts.
`maj:stats` sortie 0 : Vendetta 13 494 places sur 46 tournois. **Ezreal passe
de S en A** (13,4 % contre 9,9 %, p = 0,052), à la demande d'Allan. Les
commentaires des tier lists Vendetta et Globale reprennent le relevé ; Jhin
n'a plus d'écart établi en dessous (p = 0,056). L'étape 6 dit « les cinq tier
lists collent aux chiffres ».

**Seedé en prod le 7** : LA reseedé (86 listes, 36 best-of), hexgate 273, 276
et 279 (313 listes), tier lists du 7 octobre. Prod à 29 323 decks publiés
(`--etat`). **Reste le Deploy** : fiches, guides, drapeaux et overlay sont du code.

**Guides et fiches recalés.** `legend-guides.ts` et la prose des fiches dataient
du 24 août (« 6,9 % pour le champ », « N listes sur les 2 365 du set »). Leurs
chiffres reprennent ceux des fiches : joueurs classés, 10 % de tête, titres,
moyenne du format 9,9 %. Une faiblesse que les chiffres démentent est retirée,
pas remplacée. **Piège payé** : le commit du 24 août avait écrit la prose
directement dans `data/fiches/`, sans `fiches-prose.json`. Relancer
`fiches-prose.mts` sur l'ancien `fiches-prose.json` faisait revenir le texte du
17 août. `fiches-prose.json` a été resynchronisé sur les fiches avant les
corrections : les deux portent maintenant le même texte.

META-KNOWLEDGE (v15) et DECKBUILDING-RULES (v14) refaits sur le relevé.

**Overlay** : deux couleurs au choix dans le bloc « Décor » du tableau de bord
(fond du point marqué, chiffres). Vu dans le navigateur sur l'état local
(sauvé puis remis), **pas encore dans OBS**.

## Session du 30 septembre 2026 — RQ Los Angeles et hexgate 266 à 271, en local seulement

**RQ Los Angeles** (riftdecks 17978, 26 septembre, 2 165 joueurs, 1 966 classés) :
85 listes publiées, 55 seedées en local, 28 best-of. Les 30 autres n'ont pas de
réserve à la source (56 cartes, pas 66), dont le vainqueur Rengar et six du Top 8 :
écartées, pas complétées. Pas encore d'article Riot `los-angeless-top-decks` (404
le 30) : quand il sort, `parse-playriftbound.ts` rattrape le Top 8 complet.

Le classement de LA n'affiche qu'une tranche (« Top64 », « Other ») après le 3e.
`classements-tournois.mts` lit alors la position de la ligne : recoupée sur les
pages de deck, elle donne le rang exact jusqu'au 415e, puis un décalage d'une
place. La coupe des stats (10 %, ~197e) tombe avant. Le dossier des decks porte
aussi les pages de classement : un contexte déjà compté est maintenant sauté.

**Hexgate** : 264 à 272 relevés. Entrent 266 Chongqing (95 joueurs), 267 Nanjing
(101), 268 Guangzhou (105), 270 Fuzhou (98), 271 Shanghai (128) : 489 listes
seedées en local (28 878 decks). Dehors : 264 Pékin (74), 265 Shenyang (87),
269 Shenzhen (79), 272 Tianjin (75). **Premières listes d'après le ban du 18** :
Stacked Deck quitte les cartes flex de Vex.

`maj:stats` sortie 0 : Vendetta 13 168 places sur 43 tournois. **Irelia passe
en S** (12,3 % contre 9,9 %, p = 0,013), à la demande d'Allan. Tous les
commentaires des tier lists Vendetta et Globale sont réécrits sur le relevé ;
l'étape 6 dit « les cinq tier lists collent aux chiffres ». `META-KNOWLEDGE.md`
(section Vendetta, tier toutes ères) et `DECKBUILDING-RULES.md` (tableaux
globaux, cores de 34 Légendes, titres de section, v13) sont régénérés.
Validateur 27 493 listes, 0 écart ; `npm run verify` EXIT=0 ; Vitest 396 verts.

**Seedé en prod le 30** : 489 listes hexgate, 55 listes de LA et leurs 28 best-of ;
prod à 28 979 decks publiés (vérifié par `--etat`). **Reste** : le Deploy Coolify
(fiches, stats et drapeaux sont des fichiers). Tier lists seedées en prod le 30.

## Session du 22 septembre 2026 — hexgate 245, 247, 249 et 263, en local seulement

**Règle changée par Allan** : une City Challenge qui approche les 100 joueurs entre,
même sous la borne de 128. Relevé hexgate : 261 Nanning (77) et 262 Hefei (74)
restent dehors. Entrent 263 Hangzhou du 19 septembre (120 joueurs, 106 listes),
et trois tournois écartés le 8 septembre pour la seule borne : 249 Fuzhou (122,
114), 247 Foshan (99, 94), 245 Wuhan du 5 septembre (92, 81). **395 listes seedées
EN LOCAL** (28 389 decks), commitées (`498c5ee8`), **pas en prod ni poussées**. `parse-hexgate.mts` connaît
maintenant 杭州, 福州 et 佛山 ; drapeaux posés dans `tournament-flags.ts`.
Top 8 : #8 manque à Fuzhou et à Foshan (liste partielle).

Les tournois déjà importés n'ont publié aucune liste de plus depuis nos relevés.
Cinq listes du 13 et du 19 septembre, écartées comme « partielles », sont en fait
complètes : elles jouent `T1S-001/005`, un Champion Ambessa que hexgate ne nomme
pas en anglais (`en_name` à `null`) et que le figurier chinois officiel n'a pas. La
regex de `scrape-hexgate.mts` saute ces lignes, d'où le faux motif. Le rejet reste
juste (aucune source ne dit quelle carte c'est), seul le motif ment. Même cas pour
`T1S-002` à `004` (Xin Zhao, Galio, Miss Fortune) à Shenyang et pour deux Légendes
promo `SGN-00x/003-P-SC` à Wuhan 243.

Routines : `maj:overlay` sortie 0 (une seule image changée, `OGN-110` Ekko,
Recurrent, remplacée par l'éditeur le 21 septembre ; 48 Légendes habillées).
`maj:stats` sortie 0 : Vendetta 10 693 places sur 37 tournois. **83 points restent
à trancher dans `scripts/tier-tables.ts`** : LeBlanc classée S en Vendetta alors
que son écart ne tient plus (13,0 % contre 9,8 %, p = 0,057), et 82 chiffres de
commentaires périmés. Rien n'y est réécrit.
Porte partielle : validateur 26 949 listes, 0 écart ; `tsc` 0 ; Vitest 70 fichiers,
377 tests. `next build` pas relancé.

`docs/IDEES-FONCTIONNALITES-SANS-API-TOURNOI.md` (non suivi par git) est relu :
état de chaque idée, six idées nouvelles et un ordre proposé. La première : 35 %
des listes Vendetta (47 best-of sur 150) jouent une carte interdite le 18
septembre, et rien ne le dit sur `/decks`.

**Deux fonctions faites dans la foulée, commitées (`049945c6`), pas poussées :**
- **Listes injouables.** `cartesInterdites` (`banned-cards.ts`) et
  `interdictionsParDate` (`bans.ts`, la date vient de `BAN_ENTRIES`). Pastille
  `src/components/pastille-interdite.tsx` sur `/decks` (les deux rendus), les
  pages de tournoi, les best-of et « Autres listes » de la fiche Légende ; filtre
  `?legales=1` « Sans carte interdite » (3 923 listes Vendetta sur 5 996) ;
  encadré sur la page d'un deck. Un test tient `BAN_ENTRIES` et
  `BANNED_CARD_NAMES` d'accord.
- **Noyau et cartes flex** sur la fiche Légende. `fiches-stats` ne coupe plus à
  14 cartes ; `fiches-maj` écrit tout le noyau (`estNoyau`, 90 %, le seuil du rang
  « Cœur du deck ») puis 12 cartes flex, chacune avec `noyau`, et le set compté
  dans `setDesChiffres`. Sans ce champ, la page tait cartes, champions et
  terrains : Darius, Garen, Jinx, Lee Sin, Miss Fortune et Yasuo n'ont plus de
  cartes d'un ancien set affichées comme actuelles. `maj:stats` relancé.
**Outil « Créer une tier list »** (`/outils/tier-list`, choisi par Allan), pas
commité : chaque visiteur range les 48 Légendes de la tier list en cours en S, A,
B, C et D, au toucher ou en glissant, et partage le lien. Le classement vit tout
entier dans l'adresse (`?titre=…&s=slug.slug&a=…`), rien n'est stocké en base.
Logique pure et tests dans `src/lib/tier-list-perso.ts`. Il peut partir de la
tier list du site. Un lien partagé s'annonce avec son titre et le haut de son
classement dans l'aperçu Discord. Pas d'image de la tier list : le seul rendu
existant est un script. Lien depuis `/tier-list` et le menu « Outils ».

**Carte inclinable** sur la grande image de la fiche carte
(`src/components/carte-inclinable.tsx`) : 6° au plus, sans reflet, à la souris
seulement. Allan l'a choisie sur une page d'essai (6°, 12°, 12° avec reflet),
idée reprise du « Trading Card » d'obsidianui.dev sans sa dépendance `motion`.
Le classeur feuilleté essayé le même jour est écarté.

**Passe d'interface sur tout le site** (demandée par Allan, d'après quatre guides
de ui-skills.com : apple-design, beautiful-shadows, shadcn, interaction-design) :
- tous les boutons principaux passent par `src/components/bouton.tsx`
  (« Arrow Fill Button » d'obsidianui.dev, réglage B), 32 boutons dans 18
  fichiers ; admin et compagnon de stream laissés tels quels ;
- ombres « beautiful shadows » à la place de l'échelle Tailwind, opacité
  renforcée pour le fond sombre ; courbes du guide comme courbe par défaut ;
- enfoncement à l'appui sur tous les boutons, menus qui s'ouvrent depuis leur
  bouton, titres resserrés, agrandissements au survol ramenés de 500 à 300 ms,
  en-tête translucide saturé avec repli « réduire la transparence ».
Non appliqué : ressorts et gestes (le site n'a rien qu'on fasse glisser),
réécriture de chaque page en composants shadcn (refonte entière, sans gain
visible). La règle vit dans `AGENTS.md`, section Interface.

Allan ne veut aucune fonction autour du prix, sauf pour les cartes manquantes
d'un deck (ce qu'il reste à acheter), via CardNexus ; le titre de `/collection`
ne promet plus de « valeur » (`432bf02d`). Il n'aime pas non plus la méta par
période et par région, ni la main d'essai : cinq autres pistes sont au fichier
d'idées. « Tirer une main », qui existe déjà, tire 5 cartes au lieu de 4 : la
retirer ou la corriger reste à trancher avec lui. Porte : Vitest 70 fichiers, 384
tests ; `npm run verify` EXIT=0 ; lint 0 erreur sur les fichiers touchés.

## Session du 19 septembre 2026 — hexgate 253 à 257, en local ET en prod

507 listes seedées en local (27 994 decks) et en PROD (28 040, vérifié par
`--etat`). Commit `da090c81`, pas poussé : les fiches et les stats refaites
attendent un push puis un Deploy. Le tunnel de prod était fermé, Allan l'a rouvert.
- 253, 254, 255 : « 区域公开赛 城市赛特别场 A/B/C » du 13 septembre (94, 93, 94
  joueurs ; 91, 87, 86 listes). Épreuves annexes du Regional Open, hexgate ne donne
  AUCUNE ville : nommées « S4 Regional Open Side Event A/B/C », lieu « Chine ».
  Dans `tournament-flags.ts`, `city` vaut le nom court : une ville vide ferait
  répondre Side Event A à tout tournoi inconnu (`includes("")` dans
  `getTournamentInfo`). Passées sous la borne de 128 joueurs à la demande d'Allan.
- 256 Shanghai CC et 257 Guangzhou CC du 19 septembre (120 et 123 listes).
- Stacked Deck reste joué en Chine le 19 (38 listes à Shanghai, 26 à Guangzhou) :
  ce ne sont pas des tournois « d'après le ban ». `maj:stats` relancé quand même
  à la demande d'Allan : 85 chiffres périmés et Rengar « À REGARDER » (p = 0,029)
  restent à trancher dans `scripts/tier-tables.ts`.
- Écartés : 258, 259 (épreuves de boutique `rune_competition`, comme 251),
  260 Yantai (71 joueurs).
Validateur : 26 554 listes, 0 écart. `npm run verify` EXIT=0, 377 tests verts.

**Tier lists et docs refaits dans la foulée.** Les 84 chiffres périmés de
`scripts/tier-tables.ts` sont réécrits depuis le corpus, et trois verdicts ont
changé de sens avec eux : **Rengar passe en S** (13,4 % sur 373 joueurs,
p = 0,029, la règle du S du fichier), **Akali et Ornn sortent des « établies en
dessous »** (p = 0,051 et 0,068). Kennen compte 8 titres, il a gagné les deux
City Challenge du 19. `maj:stats` relancé derrière : « les cinq tier lists
collent aux chiffres ».
Les tableaux chiffrés de `docs/META-KNOWLEDGE.md` (champ complet, résultats par
tournoi, toutes ères) et de `docs/DECKBUILDING-RULES.md` sont regénérés, pas
retapés : le nouveau `scripts/tables-meta.mts` sort les deux premiers, les autres
viennent de `tier-stats.mts` et de `data/deckbuilding-stats.md`.
Piège payé : une réécriture automatique des chiffres avait aussi touché les trois
listes NON signalées et pris une part de champ pour une conversion (Viktor en
Origines, « 776 joueurs (11,6 %) »). Ne réécrire que ce que l'étape 6 signale, et
relire chaque ligne : un chiffre juste peut rendre la phrase fausse.

## Session du 15 septembre 2026 — Regional Open S4 de Shenyang (hexgate 252)

1 191 joueurs, 1 188 listes publiées, 1 148 relevées (40 partielles), **1 093
converties et seedées EN LOCAL ET EN PROD** (prod : 27 300 decks publiés, vérifié
par `--etat`). 55 écartées pour « Champion ambigu ». Top 8 : 7 places, la 8e a une
réserve à 9 cartes.

`parse-hexgate.mts` rattache maintenant les Légendes d'Origins que hexgate donne
sans le personnage (« Relentless Storm », FND-249 → « Volibear, Relentless Storm »,
ogn-249) : titre après la virgule ET numéro, sur une Légende, une seule candidate.
13 listes récupérées ici (Volibear, Viktor, Yasuo, Jinx). Wuhan 243 (+1 Volibear)
et Shanghai 246 (+2 Viktor) sont reconvertis : trois fichiers neufs, aucune liste
existante modifiée.

**Piège payé** : relancer `seed-scraped-decks.ts hexgate-243` a créé 309 doublons
en local. L'import d'origine de Wuhan écrit les rangs « 22th », « 303th », le seeder
« 22nd », « 303rd », et sa clé comparait le texte. Doublons supprimés (1 162 decks
Wuhan en local), clé passée au numéro du rang. La prod n'a rien reçu : le seed y
avait été bloqué. Les rangs « 22th » restent faux en base, local et prod.
`tournois-hexgate.mts` écrivait la ville « S4 » et `city_challenge` pour un Regional
Open : corrigé.

Validateur : 25 934 listes, 0 écart. `maj:stats` : Vendetta 9 643 places, Ezreal
« À REGARDER » (A, p = 0,030). 41 best-of en local (`--sauf` Master Yi Wuju Bladesman
et Ornn : leur n°1, #8 et #70, n'a pas été converti).

**Relevé hexgate suivant** : 250, S4 Guangzhou City Challenge du 5 septembre
(128 joueurs), 110 listes seedées en local et en prod ; Top 8 à 5 places (3e et 6e
en réserve incomplète, 5e à deux Champions Fiora). 251, « 区域赛预热赛 » du 11
septembre (259 joueurs), **écarté par Allan** : épreuve de boutique d'échauffement,
format `rune_competition`, sans ville vérifiable. Sa capture HTML traîne encore,
non suivie.

`fiches-roles.ts` coupe maintenant la queue chiffrée des anciens rôles sans virgule
(« Combat trick joué dans 71 % des builds… ») et écrit « 2,5 exemplaires ».

**En prod depuis** : 41 best-of Shenyang, Volibear de Wuhan (+1, 1 161 sautés :
la clé au numéro du rang tient aussi en prod) et son best-of (39), les 122 listes
de Shanghai 246, qui n'y étaient pas.

**Table `Abonnement` créée en prod le 15 septembre** par Allan, en SQL direct dans
le conteneur PostgreSQL (le même SQL que `scripts/maj-abonnements-schema.mts`) :
table, deux index, clé étrangère vers `User`, 0 ligne. Le Deploy peut partir.

Tier lists refaites et seedées en prod le même jour : Ezreal passe en S en
Vendetta (p = 0,022), commentaires Vendetta et Globale sur le relevé du 15
septembre. La lettre de sa fiche `/legendes` arrive avec le Deploy.

## Session du 11 septembre 2026 — RQ Singapour poussé et seedé en prod

Six commits poussés sur `main` : `9076bc37` (Singapour et stats), `c0adf447`
(lanceur de prod), `590869a2` (tier lists et docs de stats), et trois de docs
(`eed96630`, `7a8a3ad4`, `e3e34298`). En prod : 38 listes, 34 best-of, l'article ; 26 207 decks publiés
(26 169 avant). Les tier lists refaites (plus bas) sont en prod depuis 21 h 05 UTC :
`npx tsx scripts/prod-tunnel.mts --etat` date les cinq listes du 11 septembre.

**Le déploiement Coolify est manuel.** Les fiches d'Irelia et de LeBlanc sont des
fichiers (`590869a2`) : elles ne passent en ligne qu'avec un Deploy lancé par Allan.
C'est fait : depuis 21 h 08 UTC, `/legendes/irelia-blade-dancer` affiche « A » et
`/legendes/leblanc-deceiver` « S », comme `/tier-list`.

Le site a répondu 503 « no available server » de 20 h 37 à 20 h 42 UTC environ,
pendant les seeds en prod par le tunnel ; Allan a tout redémarré. **Cause non
trouvée.** Les pushs n'y sont pour rien, puisqu'ils ne déploient pas. Le seed des
tier lists à 21 h 05 n'a rien fait tomber.

Deux sources. Les listes viennent de l'article officiel de Riot,
`https://playriftbound.com/en-us/news/organizedplay/singapores-top-decks/`,
relevé dans `data/raw-scrapes/singapore-rq-officiel.md` et lu par le parseur
écrit pour Barcelone, `scripts/parse-playriftbound.ts`. Le classement complet
vient de riftdecks (tournoi 16407), relevé dans
`data/raw-scrapes/singapore-rq-classement/` : 1 893 classés annoncés et 114
listes publiées, qui ne sont PAS importées (voir « Ce qui reste »).

38 listes : le Top 8 entier et les 34 Best-Of, trois decks comptant pour les
deux. 34 Légendes, les deux Master Yi bien séparés. Vainqueur Gorica, Akali.

Date et effectif, tous deux sourcés :

- du 4 au 6 septembre 2026, dit par « All Eyes on Singapore » ; la fiche porte
  le dimanche, comme Barcelone ;
- 1 893 joueurs : riftdecks l'annonce, et la somme de la colonne « jour 1 » du
  tableau de l'article tombe sur le même chiffre (218 Kennen sur 1 893 = 11,5 %,
  juste sur toute la colonne). 303 le dimanche.

### Une correction au parseur

Riot a oublié la quantité d'un champ de bataille chez Big Willy Dfoe
(« Abandoned Hall » au lieu de « 1 Abandoned Hall ») et `lireArticle` refusait
tout le fichier. Il lit maintenant un nom seul comme un exemplaire, **sous
`Battlefields` et nulle part ailleurs** : un champ de bataille est toujours en un
exemplaire, c'est la seule lecture possible du nom seul. Partout ailleurs, le
refus tient.

### Ne pas croire la prose de Riot, lire ses tableaux

L'article écrit que le Top 8 tenait en « trois Légendes : cinq Kennen, deux
Master Yi et une Akali ». Ses propres fiches de deck disent quatre Légendes :
quatre Kennen, deux Master Yi Wuju Bladesman, une Fiora et une Akali. Les
dénominateurs du « Legend Rank » tranchent (Kennen #1/218, Fiora #1/54, Akali
#1/72) et concordent avec le tableau du jour 1. Les données ont raison, la phrase
a tort. Le site suit les données.

### Best-of et article

34 decks marqués `featured` par `mark-bestof-tournois.mts`, recoupés un à un
contre les 34 « Legend Rank #1 » de Riot : aucun en trop, aucun manquant. Aucune
Légende retirée, contrairement à Barcelone (Annie et Viktor).

Article `/articles/best-of-singapour-rq`, seedé par
`scripts/seed-singapour-bestof.mts`. Couverture
`public/img/articles/singapore.webp`, posée par Allan.

`buildDeckCode` était sur le point d'exister en trois exemplaires : il vit
maintenant dans `scripts/deck-code-article.ts`, importé par les scripts Barcelone
et Singapour. Ce n'est PAS celui de `seed-tournament-decks.ts`, qui laisse le
Champion dehors exprès, parce que le seed le lie à part.

### Singapour entre dans les stats

Le classement riftdecks donne la Légende de chaque joueur dans sa ligne, comme à
Barcelone : une entrée dans `CONTEXTES` de `classements-tournois.mts` suffit.
`npm run maj:stats` : sortie 0, **1 883 places, Légende connue à 100 %** (dix de
moins que les 1 893 annoncés). Le corpus Vendetta passe à 8 508 places sur 26
tournois ; conversion moyenne inchangée, 9,9 %.

Fiches, `meta-parts.json`, `classements.json` et `deckbuilding-stats.md` sont
refaits. Puis, à la demande d'Allan, les tier lists sont refaites sur ces chiffres
dans `scripts/tier-tables.ts` :

- **Vendetta** : Irelia passe de S à A, son écart ne tient plus le test
  (p = 0,055) ; LeBlanc passe de A à S (p = 0,022).
- **Globale** : Annie (p = 0,040) et LeBlanc (p = 0,030) entrent en S, comme les
  six autres écarts qui tiennent le test. De justesse : à revérifier au prochain
  relevé.
- Les 97 commentaires des deux listes sont réécrits sur les chiffres du jour.
  L'étape 6 de `maj:stats` rend maintenant « Les cinq tier lists collent aux
  chiffres ». Les fiches d'Irelia et de LeBlanc ont suivi leur rang.

`docs/META-KNOWLEDGE.md` (section Vendetta, cumul toutes ères) et
`docs/DECKBUILDING-RULES.md` (tableaux, cores Vendetta, 25 titres de section) sont
recalés sur le même relevé. Les cores se refont par
`npx tsx scripts/cores-vendetta.mts Vendetta 30`.

### `prod-tunnel.mts` ne lançait jamais son script

Il démarrait `npx.cmd` sans shell. Depuis Node 20, Windows refuse un `.cmd`
lancé ainsi (EINVAL) : le fils ne partait pas, et le lanceur sortait en 1 sans
un mot. La note du 31 août parlait d'une « sortie avalée » : c'était ça. Il lance
maintenant la CLI de tsx avec Node lui-même, et affiche l'erreur si le fils ne
démarre pas. Le seed de Singapour est passé par lui, sortie visible.

### Hexgate au 11 septembre : rien de neuf

Le dernier identifiant de `hexgate.cn/api/tournaments` est **249**, celui du
relevé du 8 septembre. Les six épreuves depuis Wuhan sont déjà tranchées dans
`data/raw-scrapes/hexgate/IMPORT-2026-09-08.md`. Rien à importer.

### Ce qui reste

- La pile du 3 septembre est toujours en local, hors des commits du jour.
- **La CI est rouge depuis le commit Shanghai du 8 septembre** (`2f839b14`), donc
  avant cette session. Le job « donnees » voit 70 listes de Changsha qui ne collent
  pas à leur source (`validate-decklists.py`, 24 771 vérifiées), alors qu'en local
  le même script n'en voit aucune (24 841 vérifiées). Les sources de Changsha sont
  bien suivies par git : la cause n'est pas trouvée. Voir
  `gh run view 34645085765 --log-failed`.
- Les 114 listes riftdecks de Singapour ne sont pas importées. Les 38 de Riot
  couvrent déjà le Top 8 et le n°1 de chaque Légende ; les autres donneraient la
  page du tournoi et `/decks`, pas les stats, qui passent par le classement. Le
  chemin : `scrape-tournoi.sh`, puis `parse-playriftbound.ts` compare les joueurs
  présents des deux côtés.
- Les 120 listes de Shanghai (hexgate 246) ne sont toujours pas en prod : avant
  le seed de Singapour, elle portait 26 169 decks, le chiffre du 2 septembre.
- L'intitulé du Tier S de l'article de Barcelone dit « les deux Légendes » ;
  elles sont trois depuis Wuhan. La page best-of supprime les titres de rang
  (`isTierHeading` dans `src/app/articles/[slug]/page.tsx`), donc rien ne se voit,
  mais la phrase reste fausse en base. Celui de Singapour ne compte rien, exprès.

Porte : `npx tsc --noEmit` EXIT=0, `npx next build` EXIT=0, `npx vitest run`
66 fichiers et 367 tests, `python -X utf8 scripts/validate-decklists.py` sortie 0
(24 841 listes, aucun écart, aucune réserve incomplète).

## Session du 8 septembre 2026 — import Hexgate sans délégation

Shanghai du 5 septembre (Hexgate 246) : 128 listes consultées, 120 converties
et ajoutées en base locale ; Top 8 conservé. Huit exclusions documentées.
Les quatre nouveaux City Challenge sous 128 joueurs restent dehors, ainsi que
l'Open par équipes 244, dont le format dépasse la routine actuelle.

Validation : 24 803 listes vérifiées, zéro écart, sortie 0. Seed ciblé
`prisma/seed-scraped-decks.ts hexgate-246` : 120 créations, zéro erreur.
`npm run maj:stats` exécuté ; 58 commentaires chiffrés et le rang S d'Irelia
(p = 0,051) restent à revoir. Aucun rang modifié. Page locale contrôlée :
`/tournois/s4-shanghai-city-challenge-2026-09-05`, 128 joueurs, 120 listes.

Rapport : `data/raw-scrapes/hexgate/IMPORT-2026-09-08.md`.
Livraison dans un commit consacré à cet import : sources, 120 listes, fiche de
tournoi, drapeau et statistiques recalculées. `npm run verify` : sortie 0.
Le push ne seede pas les decks : l'ajout des 120 listes en production reste à
faire. Les changements de code du 3 septembre restent hors de ce commit.

## Session du 3 septembre 2026 — six correctifs, trois fonctions, RIEN N'EST COMMITÉ

Tout est en local sur `main`. La porte est verte : `npx vitest run` (66 fichiers,
367 tests), `npm run verify` (EXIT=0), `npm run lint` (0 erreur, 98
avertissements, le niveau d'avant la session).

**Avant le prochain déploiement, Claude doit créer `Abonnement` en production.**
Le code l'exige désormais au démarrage : voir « Alertes choisies par le membre »
pour le script, l'essai à blanc et l'ordre exact. Ne pas lancer `prisma db push`.

### La cause des 12 100 listes CardNexus

Le bouton « Acheter ce deck » était un lien ordinaire vers
`/api/cardnexus/panier`, et **chaque GET crée une liste sur le compte CardNexus
d'Allan**. Les robots qui balaient les 26 000 pages de deck le suivaient : une
liste par deck, portant le nom du deck. `robots.txt` interdit `/api/` et le lien
portait `nofollow`, mais ce sont des consignes, pas des barrières.

La route est passée en `POST` — un explorateur ne poste pas — et les deux boutons
sont devenus des `<form method="POST" target="_blank">`. La redirection est en
303 et plus en 302 : après un POST, 303 dit explicitement au navigateur d'aller
CHERCHER la page. Vérifié : un GET répond maintenant **405**.

Allan a décidé de ne PAS purger les 12 100 listes déjà créées (c'est son compte).

### /deckbuilder au téléphone

Mesuré à 390 px avant de toucher quoi que ce soit : le bloc de filtres pesait
**253 px** des 775 px de la page, et il ne restait que **261 px** pour les cartes,
soit une rangée et demie. Le bouton « voir la carte » d'une tuile faisait
**31 x 28 px**, sous les 44 px minimum au doigt — c'était ça, « on peut pas
cliquer sur les cartes ».

Trois changements : les filtres se replient derrière un bouton au téléphone
(253 -> 151 px, grille 261 -> 363 px), la grille passe de 3 à 2 colonnes (tuile
113 -> 174 px), et les boutons de tuile prennent 44 px sous `@media(hover:none)`.
Le bureau ne bouge pas : bouton caché, filtres dépliés, 6 colonnes.

### /decks : choisir une Légende n'efface plus le set

Le set Vendetta est IMPLICITE tant que l'URL ne le porte pas (`setParDefaut`).
Choisir une Légende posait une « intention », et `setParDefaut` cessait alors de
l'appliquer : le menu affichait Vendetta et sautait tout seul sur « Tous les
sets ». `modifierParametresDecks` fige donc le set AFFICHÉ dans l'URL dès qu'un
autre filtre bouge. Les liens de catégorie posent `set` eux-mêmes et gardent leur
règle : « Best of » doit bien vider le set.

### /decks : le tri par accessibilité remplace la pastille

La pastille « Decks que je peux jouer » flottait seule entre deux blocs. Elle
devient un TRI, dans la rangée des tris, à cinq paliers : jouable sans achat,
1 à 3 cartes, moins de 10 EUR, moins de 25 EUR, le reste. Le prix est celui des
cartes MANQUANTES, chiffré par `chiffrerDeck`. Un prix inconnu n'est pas un prix
bas : le deck part au dernier palier. La pastille d'une carte de deck dit ce qui
reste (« 2 cartes · 4 € ») au lieu du décompte possédé, pour ne pas donner deux
fois le même chiffre.

`?owned=1` marche toujours en code mais n'a plus de bouton. **À trancher** : le
supprimer ou lui rendre une porte.

### Suppression de compte

`DELETE /api/auth/profile`, bouton en deux temps dans la section « Compte » du
profil. Trois tables portent un `userId` **sans relation Prisma** — `DeckLike`,
`CommunityDeckLike`, `CommentVote` — donc rien ne les efface en cascade : elles
sont vidées à la main dans la même transaction. Les decks publiés survivent
(`onDelete: SetNull` au schéma) et repassent à « Anonyme » ; l'écran de
confirmation le dit.

### Fiche carte : « En tournoi »

`src/lib/card-play.ts`, passage unique. La section existait mais comptait sur
`card.id`, donc sur UNE impression : une carte réimprimée avait autant de
compteurs que de numéros. Tout part maintenant du NOM.

Deux erreurs attrapées au navigateur, pas à la lecture :
- l'URL d'une carte est son `riftboundId`, pas son id de base — les liens « Par
  impression » pointaient dans le vide ;
- il y a **six** sections en base (`main`, `side`, `legend`, `rune`,
  `battlefield`, `champion`), pas deux. « Tout ce qui n'est pas principal =
  réserve » comptait les champs de bataille comme de la réserve.

La table par impression rend visible le doublon OPP/OGS connu (Lux, Crownguard :
181 + 138 lignes pour 301 decks).

### Comparaison de versions d'un deck communautaire

`resumerVersion` s'ajoute à `deck-diff.ts` : cartes entrées et sorties, écart de
coût, écart de courbe. Tout se déduit du diff déjà en mémoire, aucune requête de
plus. La courbe s'affiche en BARRES : en texte, elle donnait « +4 à 1 énergie,
+1 à 2 énergie, -6 à 3 énergie... », douze pastilles à déchiffrer pour une
information qui est une forme.

**Le retour arrière n'a demandé aucune route** : renvoyer un ancien code au PATCH
existant range la version courante dans l'historique et repart d'elle. Le serveur
revalide la liste, donc une version que les règles ne passent plus (réserve à 8,
carte bannie depuis) est refusée avec sa raison affichée en place. Les deux
chemins sont éprouvés en local.

Le panneau est dans une barre latérale de **300 px** : `sm:grid-cols-2` regarde
la FENÊTRE, pas le conteneur, et coupait « Master Yi, Wuju Bladesman » sur trois
lignes dans deux colonnes de 130 px. Une seule colonne.

### Alertes choisies par le membre

Même principe que la cloche : **on stocke l'abonnement, jamais la notification**.
Nouvelle table `Abonnement` (`userId`, `genre`, `cible`), API
`/api/abonnements`, composant `BoutonSuivre`. On suit une Légende sur sa fiche,
un deck sur sa page, et les deux sujets globaux (tournois français, règles) dans
une section « Alertes » du profil. La cloche gagne trois onglets : Tout, Mon
contenu, Ce que je suis.

Les abonnements globaux portent une cible vide, pas `null` : une colonne nulle
laisse passer les doublons dans une contrainte d'unicité PostgreSQL.

**Les alertes de Légende ne remontent que les BEST-OF.** Sans ce filtre, suivre
une Légende remontait dix listes classées 1262e et 1280e d'un import de masse,
ce qui n'est pas une nouvelle. C'est la règle de `/decks`.

Le pays d'un tournoi vient de `tournament-flags.ts`, pas de la base : vérifié,
Lille est bien reconnu. Les dates de bans sont désormais exportées
(`DATES_BANS` dans `banned-cards.ts`) — elles ne vivaient que dans un
commentaire, et la cloche ne sait pas lire un commentaire.

### Ce qui reste

1. **Créer la table `Abonnement` en prod.** `prisma db push` reste à proscrire
   (il veut supprimer les huit tables `Bulk*` d'un autre projet — reproduit
   pendant cette session, il a refusé tout seul). Script fait sur le modèle de
   `maj-notifications-schema.mts`, les deux chemins éprouvés en local (création
   à partir de rien, puis rejeu sans effet) :

   ```
   npx tsx --env-file=.env.prod.local scripts/maj-abonnements-schema.mts --hote 178.104.237.33:15432 --sec
   npx tsx --env-file=.env.prod.local scripts/maj-abonnements-schema.mts --hote 178.104.237.33:15432
   ```

  `Abonnement` est désormais dans `TABLES_ATTENDUES` (`migrate-schema.mjs`).
  Lancer le script avant ce déploiement : le conteneur doit refuser de démarrer
  tant que la table manque, au lieu de casser la cloche au premier membre connecté.

   **Passation Claude Code :** lancer d'abord la commande avec `--sec`, relire
   qu'elle ne prépare que `Abonnement`, puis lancer la commande sans `--sec`.
   Vérifier `npm run verify` avant de pousser. Le code, l'API et l'interface
   des abonnements sont déjà prêts ; cette création de table est la seule action
   restante pour les mettre en production.

2. **Errata de traduction française**, non fait. La page officielle
   (`playriftbound.com/fr-fr/news/announcements/errata-de-traduction-franaise/`)
   donne 55 cartes avec leurs noms **français seulement**, sans lien ni nom
   anglais. La base ne stocke que les noms anglais (`Card` n'a aucun champ
   français) et aucune table FR vers EN n'existe dans le dépôt. Deviner 55 noms
   est exclu. Allan vérifie la correspondance de son côté.

3. Le deck communautaire local `essaihist` a servi aux essais du retour arrière :
   son contenu est maintenant une vraie liste de tournoi, plus le jeu d'essai
   d'origine. Sans conséquence hors du local.

## Session du 2 septembre 2026 — l'audit Codex traité, cloche de notifications

L'audit est dans `docs/AUDIT-SITE-2026-09-02-CODEX.md` : 3 défauts critiques,
10 élevés, 22 moyens, 6 faibles. Tous traités sauf un, cadré plus bas.

### Les trois colonnes de la cloche sont EN PROD

Passées le 2 septembre 2026 par `scripts/maj-notifications-schema.mts`, sur la
base de production (26 169 decks publiés, 336 comptes) via le tunnel public :

```
npx tsx --env-file=.env.prod.local scripts/maj-notifications-schema.mts --hote 178.104.237.33:15432 --sec
npx tsx --env-file=.env.prod.local scripts/maj-notifications-schema.mts --hote 178.104.237.33:15432
```

`--sec` d'abord : il annonce la base visée, son nombre de decks et de comptes,
et ce qui manque. Le `--hote` existe parce que `.env.prod.local` porte
`127.0.0.1:5435`, une adresse où rien n'écoute — la prod se joint par le tunnel.
Le mot de passe reste dans le fichier, le script ne l'ouvre ni ne l'affiche.

Résultat : 3 colonnes créées, 3 index, et les 336 comptes partent avec la
cloche vide. Le script est rejouable : il ne recrée rien, et **il ne remet les
dates de lecture à zéro que si la colonne vient d'être créée** — la rejouer
marquerait sinon tout comme lu, pour tout le monde, à chaque passage.

`prisma db push` reste à proscrire ici : la base locale porte aussi les tables
d'un autre projet, et il veut aligner tout le schéma d'un coup, donc les
supprimer.

### Deux casses du 2 septembre, et leur cause

**Coolify a refusé le déploiement sur le HEALTHCHECK que j'avais ajouté.** La
commande était `node -e "fetch(...).then(r=>process.exit(...))"` : appeler
`process.exit()` depuis le gestionnaire du fetch tue Node avant la fermeture de
ses descripteurs. Résultat, sortie non nulle et AUCUNE sortie texte, à chaque
essai — reproduit en local, code 127 et une assertion libuv. Le site n'est jamais
tombé : Coolify n'a pas basculé, l'ancien conteneur servait toujours.

La sonde est maintenant `wget` de busybox, présent dans `node:26-alpine`, et
essayée dans l'image pour les trois cas : 0 sur 2xx, 1 sur une erreur HTTP, 1 sur
un refus de connexion, avec la raison en clair.

**Et elle a révélé une ligne qui manquait au `Dockerfile` depuis toujours :
`ENV HOSTNAME=0.0.0.0`.** Docker pose `HOSTNAME` à l'identifiant du conteneur, et
le serveur standalone de Next fait `process.env.HOSTNAME || "0.0.0.0"` : il
n'écoutait donc QUE sur l'adresse du conteneur. Traefik y arrive — d'où un site
qui a toujours marché — mais rien sur la boucle locale. La sonde était la
première chose à l'essayer, et elle se prenait « Connection refused » à chaque
tour pendant que le journal affichait « Ready ». La ligne est dans l'image
d'exemple officielle de Next ; elle manquait ici parce que rien n'avait jamais
eu besoin de la boucle locale.

Vérifié en construisant l'image et en la faisant tourner, les deux chemins :

- base injoignable → `Vérif schéma impossible — on démarre quand même`, serveur
  en route, `/api/health` rend 200 avec `base: "injoignable"`, conteneur
  **healthy**, zéro échec consécutif ;
- base réelle mais vide → `Schéma vide ou incomplet : le conteneur ne démarre
  pas`, sortie **1**.

La leçon, écrite ici parce qu'elle a coûté deux déploiements : **une commande
ajoutée à une image se lance DANS l'image avant d'être poussée.** Les deux échecs
viennent d'avoir supposé qu'une ligne de sonde ne pouvait pas mal tourner.

**Et elle ne juge plus la base.** `/api/health` rend 200 avec l'état de la base
dans son corps ; `?base=1` seulement rend 503. Lier la santé du CONTENEUR à la
base recréait la boucle de redémarrage du 16 août un étage plus haut : un accroc
d'une seconde aurait fait remplacer un conteneur qui, lui, sait servir en dégradé.

**La CI est passée rouge sur `validate:decks`** : 3 737 listes invérifiables
contre 1 159 en local. Cause : `.gitignore` rangeait
`data/raw-scrapes/**/*.jsonl` en « intermédiaires de scraping, local only ».
Ce sont en fait les seules sources brutes de Changsha, Vancouver, Utrecht,
Hartford et du National S3 — 2 578 decklists publiées. Le garde-fou
anti-fabrication n'était donc vert que sur la machine qui avait scrapé. Les cinq
fichiers (7,6 Mo) sont versionnés.

### La cloche de notifications

`src/lib/notifications.ts`, `/api/notifications`, `src/components/notifications.tsx`.
Elle ne stocke RIEN : tout se recalcule à la lecture depuis les commentaires,
les j'aime et les votes déjà en base. Quatre sources — réponses à mes
commentaires, commentaires sur mes decks, j'aime sur mes decks, votes positifs
sur mes commentaires. Le seul état est la date du dernier passage, sur le compte.

Deux pièges déjà payés, pendant la vérification au navigateur :

- **Elle ne peut pas vivre dans le panneau déroulant mobile.** Ce panneau porte
  `overflow-y-auto` : il rognait le menu des notifications et ajoutait une barre
  de défilement horizontale à toute la page. Elle vit dans la BARRE, aux deux
  tailles d'écran.
- **Le panneau est ancré à droite, jamais à gauche.** Aligné à gauche depuis une
  cloche déjà collée au bord droit, il sortait de l'écran. Ce n'est PAS le même
  cas que `UserMenu`, qui bascule gauche/droite parce qu'il vit, lui, dans le
  panneau mobile.

`CommentVote` n'a pas de relation Prisma vers `Comment`, exprès : la clé
étrangère échouerait sur les votes orphelins des commentaires déjà supprimés. On
passe par les identifiants de mes 300 derniers commentaires.

### Le validateur de decklists devient vraiment rouge

`npm run validate:decks` avalait toute erreur de lecture. Une source brute
cassée ou un deck illisible le laissait vert, ce qui vide le garde-fou
anti-fabrication de son sens. Elles sont maintenant visibles et bloquantes.

Les **1 159 listes sans source brute** sont figées dans
`data/decklists-inverifiables.json`. Une NOUVELLE liste invérifiable fait sortir
en 1. `--ecrire-releve` refige l'existant : à lancer en connaissance de cause,
JAMAIS pour faire taire un refus — une liste neuve sans source se source ou se
supprime.

Relevé du jour : `verified=24683 MISMATCH=0 réserve incomplète=0 unverifiable=1159`,
sortie 0. Le validateur et son test Python entrent en CI, dans un job à part
(25 min de limite : le parcours des 25 842 fichiers dépasse cinq minutes).

### Démarrage du conteneur : deux échecs, deux codes de sortie

`migrate.mjs` distingue enfin le schéma vide ou incomplet (sortie 1, bloquant :
aucun redémarrage ne le répare, il faut un `prisma db push`) de la vérification
impossible (sortie 2, toléré : c'est l'accroc DB qui avait mis le site à terre
en boucle de redémarrage le 16 août). `entrypoint.sh` s'arrête sur le premier,
passe sur le second. L'image porte un `HEALTHCHECK` qui appelle `/api/health`,
lequel interroge la base.

### Le tableau de bord de l'overlay poste des PATCHS

Il postait l'état ENTIER : un point marqué depuis le compagnon pendant qu'on
changeait un réglage repartait en arrière à l'écran, en direct. La fusion des
patchs existait en deux exemplaires (`overlay.ts` et `overlay-compagnon-client.ts`),
elle n'en a plus qu'un. La clé du compagnon, qui ouvrait TOUT l'habillage — titre,
logo, décor, liens de caméra — est bornée aux champs que son interface envoie
(`validerPatchCompagnon`).

**Les deux outils relisent maintenant l'état, toutes les 3 s, DANS LES DEUX
SENS.** Le patch empêchait le tableau de bord d'écraser le compagnon, mais aucun
des deux ne relisait rien après l'ouverture de sa page : chacun pilotait une
copie figée. Le streamer voyait 0-0 pendant que l'écran montrait 2-1, et le
téléphone ne voyait jamais une Légende ou un format changés depuis le tableau
de bord.

`adopterChampsPartages` ne reprend que les champs PARTAGÉS — la liste vit dans
`overlay.ts` et sert aussi de liste blanche à la route compagnon. Le titre, le
chrono, le décor et les caméras appartiennent au tableau de bord seul.

Trois refus d'adopter, tous nécessaires :

- tant que la file a du retard à pousser, on ne reprend rien : un point tapé
  reviendrait en arrière sous le doigt le temps d'un aller-retour ;
- l'état est revérifié APRÈS l'attente réseau, pas seulement avant ;
- côté compagnon, **rien n'est adopté pendant qu'un match SE PRÉPARE**. Ce qui
  est saisi reste sur le téléphone jusqu'à « Lancer la partie », et l'état porte
  encore le match précédent : adopter effacerait la préparation. Le drapeau se
  lit dans une ref écrite par un effet — l'écrire au rendu fait sortir
  `npm run lint` en erreur (« Cannot access refs during render »).

**Vérifié dans OBS et au navigateur, le 2 septembre**, sur la source
« Navigateur web » (`?compact=1`, 1600x900), Allan ni en direct ni en
enregistrement :

- le décor compact rend les deux cadres Légende, leurs champs de bataille et la
  rangée de points ; le relevé tourne à 1,5 s, 37 appels tous en 200, 19 à 26 ms ;
- l'ancien défaut reproduit à la main : l'état entier renvoyé depuis une copie
  périmée ramène le point de 1 à 0. Avec le patch, le point tient et le réglage
  passe quand même ;
- la clé du compagnon refuse le titre (400) et un lien de caméra (400), et marque
  toujours les points (200) ;
- un point marqué au téléphone apparaît sur le tableau de bord en moins de 4,5 s ;
- une saisie en cours dans le champ de ronde survit à trois tours de relecture ;
- dans l'autre sens : un format passé en BO5 et un pseudo écrits depuis le
  tableau de bord arrivent sur le téléphone en moins de 4,5 s ;
- match mené jusqu'à son terme sur le compagnon, puis écriture distante pendant
  la préparation du suivant : la saisie du téléphone tient sur deux tours de
  relecture. Revérifié après le passage de la ref au rendu vers un effet.

L'état d'Allan a été copié avant, remis après, et la capture OBS d'après est
identique à celle d'avant. **Le mode `cams` (avec webcams) n'a pas été vu** : sa
source OBS pointe le décor compact, et changer son URL aurait touché à son
installation.

### Le seul constat de l'audit NON corrigé — et pourquoi

**Constat 11 : toutes les pages sont en rendu dynamique.** C'est vrai, et mesuré :
au build, la table des routes ne porte que des `ƒ`, `/guides/glossaire` et
`/offline` compris. La cause est le `headers()` que `langueCourante()` lit dans
le layout racine.

Ce n'est pas réparable au niveau où l'audit le place. Le layout a BESOIN de la
langue : `<html lang>`, les liens hreflang, le fournisseur de langue. La sortir
de là voudrait dire dupliquer les 44 pages sous un segment `[locale]`, ce que
l'architecture refuse exprès. Et `use cache`, la réponse de Next 16, demande
`cacheComponents: true` — une migration du modèle de cache du site entier, pas
un correctif d'audit. `unstable_cache` marcherait, mais Next 16 le déclare
remplacé : l'introduire partout serait à refaire.

**Conséquence à connaître : les `export const revalidate` des pages ne mettent
aucun HTML en cache.** Ne pas en rajouter en croyant le contraire. Ce qui a été
fait à la place : les requêtes Prisma dupliquées entre `generateMetadata` et la
page passent par le `cache` de React, ce qui divise par deux les allers-retours
en base sur toutes les pages de détail.

### Best-of Barcelone : un bug muet, trouvé en relançant

`seed-barcelone-bestof.mts` lisait les lettres de tier au MOTIF dans le source de
`seed-tier-lists.ts`. Les tableaux ont déménagé dans `tier-tables.ts` le 31 août :
le motif ne trouvait plus rien, et **sans la moindre erreur**, les 36 decks
seraient tombés d'un bloc en Tier D au prochain passage. Il importe la table
maintenant, et refuse de publier si elle est vide. `fiches-maj.mts` avait déjà
payé exactement ça — c'est la deuxième fois.

**Annie et Viktor restent hors du best-of**, question reposée et retranchée
pareil le 2 septembre. Une liste existe pour les deux (683e et 107e), mais leurs
vrais premiers (148e et 69e) n'ont rien publié, et l'article promet « pour
chacune, la liste la mieux classée ». L'intro le dit maintenant au lecteur au
lieu de les passer sous silence. Ne pas y revenir sans que les n°1 aient publié.

L'article est réécrit par `upsert` sur son slug : il garde son identifiant, donc
ses commentaires. **Reste à refaire en PROD** : `mark-bestof-tournois.mts` puis
`seed-barcelone-bestof.mts`, sinon la prod garde l'article d'avant.

### Le menu d'incrustations existait déjà

Rien à ajouter côté commentaires : `EmotePicker` est branché sur le champ
principal ET sur le champ de réponse depuis la session du 11 août, et les
`:nom:` sont rendus par `TexteAvecEmotes`. Les cibles tactiles des commentaires
(voter, répondre, envoyer) sont passées à 44 px au passage.

## Session du 31 août 2026 — Wuhan poussé et seedé en prod

### Les tier lists entrent dans la routine

`npm run maj:stats` a une sixième étape, `scripts/tier-ecarts.mts`. Elle n'écrit
rien et dit trois choses : le rang qui contredit le test binomial, celui qui pose
une question, le commentaire dont le chiffre est périmé. Elle existe parce que la
routine conseillait de « relire les écarts » sans dire lesquels : la tier list
Vendetta est restée deux relevés de suite sur des effectifs morts.

Les tableaux vivent maintenant dans `scripts/tier-tables.ts`, plus dans
`seed-tier-lists.ts` — c'est là qu'on édite un rang. Le test binomial est dans
`scripts/stats-binomial.ts`. Un rang assumé contre le test porte un champ
`assume` qui fait taire le contrôle, sinon le rapport répète chaque fois ce qu'on
a déjà tranché.

Vendetta et Globale sont refaites sur le corpus avec Wuhan, EN LOCAL ET EN PROD.
Six rangs bougent : Irelia A→S (p = 0,041), Vex D→C (l'écart ne tient plus),
Mel, Zed, Shen et Renekton →D (l'écart est établi).

**Piège payé** : `fiches-maj.mts` lisait les lettres au motif dans le source de
`seed-tier-lists.ts`. Le déménagement les lui aurait retirées sans erreur, en
laissant /legendes et /tier-list se contredire. Il importe le tableau.

### Les pages Légende reçoivent enfin des liens

`/tier-list`, `/decks` et `/tournois/<slug>` ne pointaient jamais vers
`/legendes/<slug>`, la page qui vise « deck <légende> ». `/meta` le faisait déjà,
48 fois. C'est réparé : 48 liens sur la tier list, 18 sur /decks, 19 sur une page
de tournoi.

Sur les cartes, la nappe cliquable qui mène au deck est devenue une SOEUR du
contenu au lieu de l'envelopper — deux `<a>` imbriqués ne sont pas du HTML valide,
et le lien intérieur serait de toute façon mangé par la nappe. Le motif existait
déjà sur `/decks`, il est repris dans `tournament-deck-grid.tsx` et sur les cartes
« Méta du tournoi ». Vérifié au clic réel : le nom mène à la Légende, le reste de
la carte au deck.

Sur `/tier-list`, la vignette menait à `/decks?legend=&set=`. Une Légende sans un
seul deck publié n'a pas de page : la liste des slugs valides vient du serveur, et
ces Légendes-là gardent le filtre.

### Deux corrections d'interface

- **`/legendes/<slug>`** : une ligne de deck disait « konaha (1st) par konaha
  1st », et pour les listes dont le titre reprend le tournoi, celui-ci sortait
  deux fois. La ligne mène maintenant avec le tournoi, sauf si le deck porte un
  titre écrit à la main.
- **L'écran d'attente** de toutes les pages était une ligne de texte gris. C'est
  maintenant une barre indéterminée (`src/components/chargement.tsx`), sans
  `aria-valuenow` : à la navigation on ignore ce qu'il reste à charger.



Tout est poussé sur `origin/main` et la prod porte le tournoi : 1 161 listes,
38 best-of, 26 169 decks publiés (25 008 avant). Le seed est passé par le tunnel,
sur `178.104.237.33:15432` — l'URL en `127.0.0.1:5435` reste un leurre, rien
n'écoute dessus.

Les tier lists n'ont pas été touchées : la prod portait déjà, entrée par entrée,
ce que la locale porte. Les rangs restent à trancher (voir plus bas).

### La routine des stats s'effaçait elle-même

Relancée, `npm run maj:stats` a vidé onze descripteurs de la fiche de Leona
(« protection », « finisher », « combat trick »…). Le premier passage écrit
« Cœur du deck, protection, 100 % des listes, 3 exemplaires » ; le deuxième y
voyait sa propre sortie et jetait le mot. Réparé : le texte du rôle vit
maintenant dans `scripts/fiches-roles.ts`, avec son test, et le descripteur se
retrouve quelle que soit la forme du rôle. Deux passages de suite ne changent
plus que la date. Aucune autre fiche n'avait été touchée, l'historique le dit.

`/meta` lit `data/tournaments/meta-parts.json`, `/legendes` lit `data/fiches/` :
les deux sont dans le dépôt, poussés, et à jour.

## Session du 30 août 2026 — bulking retiré, Regional Open de Wuhan importé

Cinq commits, poussés depuis. `npm run verify` vert, 60 fichiers de test /
318 tests verts, `validate:decks` à 0 MISMATCH.

### Le module bulking est annulé

Les cinq commits du stock en lot (`f151bc41` à `03a255b1`) sont annulés d'un bloc :
pages d'admin, routes d'API, `src/lib/bulking-*`, six modèles et six énumérations
Prisma. La base locale porte encore ces tables, `prisma db push` les retirera.

Piège au passage : `tsc` échouait après coup sur `.next/dev/types/validator.ts`, qui
gardait la liste des routes du dernier `next dev` et cherchait encore les pages
bulking. Supprimer ce fichier suffit, il se régénère.

### hexgate 243 — S4 Wuhan Regional Open (2026-08-29)

**1 280 joueurs classés et 1 280 listes publiées.** C'est le premier gros tournoi
qui publie presque tout : Barcelone donne 106 listes pour 2 127 joueurs, et ce sont
ceux qui performent qui publient.

Le pipeline hexgate existait déjà (`scrape-hexgate.mts`, `parse-hexgate.mts`). Deux
retouches au parseur :

- il ne savait nommer que les City Challenge. Il reconnaît maintenant les
  区域公开赛, sur le gabarit déjà en base (« S4 Wuhan Regional Open (2026-08-29) ») ;
- il additionne les lignes qui portent le même numéro de collection. hexgate publie
  parfois deux fois la même carte (`SFD-057/221` en double) ; le deck ressortait
  « Champion ambigu (Irelia, Fervent, Irelia, Fervent) » et sautait pour un doublon
  d'affichage. 25 listes récupérées.

Compte final : 1 242 relevés (38 listes partielles écartées), 1 161 convertis et
seedés, 38 best-of levés.

**Trois Légendes sont écartées du best-of à la main** (`--sauf`) : Ornn, Lillia et
Ambessa. Leur vraie première liste EST dans le tournoi (#21, #41, #191) mais n'a pas
pu être convertie ; sans ce filtre le script aurait couronné le mieux classé des
listes gardées (#39, #61, #196), c'est-à-dire un faux best-of. La vérification se
refait en comparant, par Légende, le meilleur rang du classement complet au meilleur
rang gardé.

`npm run maj:stats` derrière. Vendetta passe de 5 260 à 6 501 joueurs classés, le
cumul toutes ères de 35 597 à 36 838. `META-KNOWLEDGE.md` (v13) et
`DECKBUILDING-RULES.md` (v12) sont refaits dessus, cores Vendetta compris.

### Ce qui reste à décider

- **80 decks écartés pour « Champion ambigu »**, dont trois premières places. Ce ne
  sont pas des données douteuses : ces decks jouent DEUX Champions différents du même
  personnage (Master Yi Tempered + Unstoppable, Rumble Hotheaded + Scrapper), et
  hexgate ne dit pas lequel est désigné — il n'y en a peut-être pas. Notre modèle
  veut un champion unique par deck, alors on jette les 40 cartes pour un champ
  d'affichage. `champion: null` est accepté par le type et par le seeder : c'est la
  piste, mais elle demande de décider ce qu'affiche une page de deck sans champion.
- **1 deck écarté pour Volibear** : hexgate le nomme « Relentless Storm », sans le
  personnage, et `FND-249/298` ne correspond à aucun set de la base. Un alias
  FND→OGN marcherait ici (OGN-249 est bien Volibear, Relentless Storm), mais le
  parseur note que les numéros ne se correspondent pas d'un set à l'autre : à
  vérifier avant de l'écrire, pas à supposer.
- **Les rangs de la tier list ne sont pas touchés.** Les chiffres ont bougé : Irelia
  passe « établie au-dessus » de la moyenne (12,8 %, p = 0,041) et rejoint Kennen et
  Master Yi ; Akali et Vex sortent des « établies en dessous » sans que leur
  conversion change, l'échantillon a simplement grandi. Les tableaux de
  `scripts/seed-tier-lists.ts` sont écrits à la main : c'est un jugement.

## Session du 28 août 2026 — overlay en chinois (poussé sur main)

Poussé sur `origin/main`. Tout est vert (`tsc` 0, 59 fichiers de test / 312 tests,
`lint` 0 erreur, `next build` 0). Rien ne touche à la base ni à la prod :
`data/cards-zh.json` est un fichier, pas un seed. **Le déploiement Coolify reste à
déclencher** pour que /zh existe en ligne.

### Ce qui existe maintenant

**`/zh` est une troisième langue du site, traduite pour le SEUL overlay** : sa page,
le tableau de bord `/profil/overlay`, le compagnon et la barre de navigation.
Dictionnaire `src/lib/i18n-zh.ts` (188 entrées), indexé par le texte français comme
l'anglais. Le reste du site sort en français sous `/zh`, d'où le `noindex` posé par
le middleware sur tout `/zh`.

Le choix de langue **n'est pas dans la barre du site** : il est dans les réglages du
tableau de bord, parce que c'est là qu'on copie les liens OBS et compagnon, qui
portent le préfixe de la page. Un streamer qui choisit le chinois donne à ses joueurs
un compagnon en chinois, sans autre réglage.

Police **Noto Sans TC**, chargée depuis Google Fonts uniquement sur `/zh`, placée
APRÈS Rubik, Jakarta et Arpona dans les piles : le latin garde les polices du site.

**Cartes chinoises** : images et noms, relevés par `npm run maj:cartes-zh` dans
`data/cards-zh.json` (**1 148 images, 1 127 noms**, tous sets). Résolution dans
`src/lib/cards-zh.ts`, branchée sur `/api/cards/preview?langue=zh`, le passage unique
des images de l'overlay, et sur `/api/cards/noms-zh` + `use-noms-zh` pour les noms.
Les listes déroulantes affichent le nom chinois mais gardent le nom d'origine en
VALEUR : c'est lui qui voyage dans l'état et retrouve la carte en base.

**La source est le figurier OFFICIEL de l'éditeur chinois**,
`lol-api.playloltcg.com/xcx/card/searchCardCraftWeb`. Son adresse n'est documentée
nulle part : elle est dans le `js/request/request.js` de playloltcg.com, et la page
du figurier est `card.html`, pas `cardgallery`. Elle rend les 1 261 cartes d'un coup,
avec le nom, le texte et l'adresse de l'image sur le CDN de l'éditeur.

Le premier jet passait par un miroir communautaire sur GitHub, dont le figurier
s'arrêtait à Spiritforged : Unleashed et Vendetta n'avaient donc aucun nom chinois, et
son README interdisait l'usage commercial. Le figurier officiel a réglé les deux d'un
coup : 543 noms de plus, et plus rien qui vienne d'un dépôt tiers.

### La routine de l'overlay

`npm run maj:overlay` (`-- --sec` pour un essai à blanc), à lancer après chaque
sortie de set, une fois `sync-cards` passé. Deux étapes : les cartes chinoises, puis
l'inventaire des Légendes sans bannière ni icône — la panne silencieuse de l'overlay,
qu'on ne voyait jusqu'ici qu'en direct. Au 28 août 2026 : 48 Légendes en base, 48 avec
bannière, 48 avec icône, rien à fournir.

### Les limites, à dire avant de promettre

1. **Les cartes chinoises sont en SIMPLIFIÉ**, pas en traditionnel (le code « SC » est
   imprimé en bas de chaque carte). Aucune source en traditionnel n'existe : Riftcodex
   n'a pas de locale, `tc.playloltcg.com` n'a pas de figurier, l'API Riot est limitée à
   l'anglais pendant la bêta. Allan a tranché : interface en traditionnel, images en
   simplifié.
2. **Les champs de bataille gardent leur image d'origine.** L'éditeur range ces cartes
   paysage dans un fichier portrait, tournées d'un quart de tour : leur texte chinois
   s'affichait à la verticale dans le cadre. Leur NOM, lui, est bien traduit.
3. **10 cartes sont refusées** par le contrôle énergie + puissance, et restent en
   anglais. C'est voulu : mieux vaut l'anglais qu'un nom pris à une autre carte.

### Deux pièges payés

- **La clé d'une carte chinoise est le `riftboundId`, jamais `set` + `collectorNumber`.**
  Dans Vendetta, les cartes des decks de départ (`ven-sp4-006`) portent aussi les numéros
  1 à 4 : « VEN numéro 1 » rendait Kai'Sa, Survivor au lieu de Baccai Sandspinner.
- **Un dataset communautaire peut être périmé sans le dire.** Le figurier recopié dans le
  miroir GitHub n'avait ni Unleashed ni Vendetta, alors que le figurier officiel, lui, les
  a. Deux heures de « ces noms n'existent pas » pour une copie vieille de quelques mois :
  chercher la source d'origine avant de conclure qu'une donnée n'existe pas.
- **Un numéro qui concorde ne prouve pas que c'est la même carte.** La routine n'accepte
  un nom que si l'énergie ET la puissance concordent aussi. Un nom a déjà été refusé par
  ce test au premier relevé.


## Session du 27 août 2026 (3) — poussé sur main ET en production

Trois commits sur `origin/main` : `573e4050` (tournois), `298845ec` (stats),
`e46bf078` (site), puis `026932f3` (article Best-Of).

**La production est à jour côté DONNÉES** : 25 008 decks publiés, Barcelone
(106 decks, 36 best-of) et Dongguan (98) seedés, les cinq tier lists refaites,
les deux articles publiés. **Le déploiement Coolify du CODE reste à déclencher**
pour que les changements de pages passent en ligne.

### La règle qui change tout

**On compte les joueurs CLASSÉS, plus les decklists publiées.** Une part de méta
calculée sur les listes suppose que ceux qui publient ressemblent aux autres.
C'est faux : Barcelone publie 106 listes pour 2 127 joueurs, Utrecht 55 pour
1 807. Ce sont ceux qui performent qui envoient leur liste.

Corpus : **35 597 joueurs classés sur 111 tournois**, dont 30 au classement
complet scrapé. Contrôlé contre le tableau officiel de Riot pour Barcelone :
9 places d'écart sur 2 131.

`scripts/corpus-tournois.ts` porte la définition unique. Avant lui, la tier list
donnait 802 joueurs à Ahri et sa fiche 283 : deux pages, deux chiffres.

**`npm run maj:stats` enchaîne les cinq étapes dans l'ordre.** Ne jamais relancer
ces scripts un par un, ils se lisent l'un l'autre.

### Ce que le corpus a corrigé

- **Miss Fortune** était en D sur « 0,4 %, la pire du set ». Elle est à 10,7 %
  sur 394 joueurs, soit la moyenne.
- **Vex** était en C pour « piège volume ». L'écart ne tient aucun test.
- **Akali** n'avait pas « zéro Top 8 » : 11 places en coupe sur 201 joueurs.
- **L'accueil** classait les Légendes toutes ères : il ouvrait sur le méta
  d'Origines, sans Kennen.

### Quatre pièges payés cette session

1. **riftdecks marque ses pages.** Dans le titre H1 d'un deck, des lettres
   latines sont remplacées par des cyrilliques identiques à l'oeil (U+0430).
   `sansHomoglyphes` les rend. **336 decks déjà en base en portent encore un**
   (Lille 78, Suzhou 61, Atlanta 56, Fuzhou 51…), à reparser et reseeder.
2. **`spawnSync` sous Windows.** Avec `shell: true` les guillemets sautent, sans
   shell rien ne se lance. Le premier seed prod a écrit « Barcelona » au lieu de
   « Barcelona Regional Qualifier », set « Regional », tag « Qualifier », tout
   décalé d'un argument, **sans le moindre message d'erreur**. Passer la variable
   d'environnement au shell directement. Et vérifier le résultat EN BASE, pas
   dans la sortie du script.
3. **Un tournoi à moitié scrapé** entrait en silence dans le corpus, et une page
   complète qui ne couvre qu'une fraction du champ aussi. Deux garde-fous dans
   `classements-tournois.mts`.
4. **`.next/dev/types/validator.ts`** garde la liste des routes du dernier build.
   Supprimer une page fait échouer le build tant qu'on ne l'a pas retiré.

### Limite des sources, vérifiée

**Riftdecks ne publie pas le classement complet de six tournois** : Bologna
(120 classés annoncés pour 1 719 joueurs), Las Vegas (130 pour 1 670), Houston
(66 pour 1 347), Fuzhou RQ, Beijing RO jour 1, Chengdu CC du 9 novembre. Environ
5 200 joueurs hors corpus. Vérifié en les scrapant : **la donnée n'existe pas**,
ce n'est pas un scrape à relancer. `couverture-tournois.mts` les marque
« indispo. ».

### Autres changements

- **`/guides/meta` supprimée**, redirigée en 301 vers `/tier-list`. Elle portait
  une seconde tier list écrite en dur et se disputait 16 requêtes avec
  `/tier-list` : 438 impressions pour 14 clics, dont 98 impressions et zéro clic
  sur « riftbound meta ». Vérifié dans Search Console avant de supprimer.
- **Fiche carte** : le prix CardNexus et le bouton d'achat sont affichés, et
  l'offre JSON-LD correspond. Search Console refusait le `Product` sans offre.
  Ajouter l'offre seule aurait été un balisage sans contrepartie visible, ce qui
  est pire. Les 48 cartes sans prix passent en `Thing`.
- **Fiche Légende** : la première decklist proposée vient du set le plus récent.
  Une 1re place de Déchaînement passait devant un best-of de Vendetta.
- **Deux articles Barcelone** : le récap du Top 8 et le Best-Of (36 listes).

### Reste à faire

- **Déclencher le déploiement Coolify** pour le code.
- Les 336 pseudos marqués, en local et en prod.
- Quatre tournois hexgate écartés par la règle des 128 joueurs (Jinan 78,
  Coupe du Tsar 93, Xi'an 67, 233 à 64). Leur brut est scrapé.

## Session du 27 août 2026 (2) — les quatre sets sur le même corpus

Suite de la précédente. Tout le site compte désormais les joueurs CLASSÉS, plus
les decklists publiées, sur les quatre sets et le cumul toutes ères.

### Le corpus

**35 597 joueurs classés sur 111 tournois**, dont 30 au classement complet
scrapé. Par set : Vendetta 5 260, Unleashed 13 979, Spiritforged 9 685,
Origines 6 673. Produit par `scripts/classements-tournois.mts`, calculé par
`scripts/tier-stats.mts [set|tous]`.

Les cinq tier lists en base sont réécrites dessus : Origines 16, Spiritforged 28,
Unleashed 40, Vendetta 48, Globale 49. Chacune vérifiée contre le corpus, aucune
Légende en trop ni manquante.

### La limite, et elle est nette

**Riftdecks ne publie pas le classement complet de six tournois** : Bologna
(120 listes annoncées pour 1 719 joueurs), Las Vegas (130 pour 1 670), Houston
(66 pour 1 347), Fuzhou RQ, Beijing Regional Open jour 1 et la City Challenge de
Chengdu du 9 novembre. Environ 5 200 joueurs restent invisibles.

**Vérifié en les scrapant : ce n'est pas un scrape à relancer, la donnée n'existe
pas.** `scripts/couverture-tournois.mts` les marque « indispo. » pour qu'on ne
les réclame plus, et sépare dans son total les joueurs récupérables de ceux qui
ne le sont pas.

### Deux garde-fous ajoutés au corpus

- **Un tournoi à moitié scrapé** est refusé : le script compare ses lignes au
  total que riftdecks annonce lui-même en pied de page. Lille à 74 % a été écarté
  en cours de scrape, puis accepté une fois complet.
- **Une page complète mais qui ne couvre qu'une fraction du vrai champ** est
  refusée aussi. Bologna annonce 120 classés pour 1 719 joueurs : sans ce second
  refus, un top 120 passait pour un tournoi entier, avec une coupe à 10 % de
  douze joueurs. C'est exactement le biais qu'on corrige, il ne fallait pas le
  réintroduire par la porte du corpus.

### Ce que le nouveau corpus a corrigé

- **Miss Fortune** : classée D en Unleashed sur « 0,4 %, la pire conversion du
  set ». Elle est à 10,7 % sur 394 joueurs, la moyenne exacte.
- **Vex** : classée C sur « le piège volume est démontré ». Il ne l'était pas,
  8,6 % sur 537 joueurs, écart non significatif.
- **Akali** : « zéro Top 8 » sur 74 listes publiées ; 11 places dans la coupe des
  10 % sur 201 joueurs classés.
- **Kai'Sa** n'est pas la deuxième Légende de Vendetta mais la quatrième, et elle
  est chinoise : 10,3 % du champ en Chine, 0,8 % à Barcelone.

### Pages et documents

- **`/meta`** compte les joueurs classés. Vérifié : le total Hartford y vaut
  1 647 et non 104. La clé du cache porte la taille de l'agrégat, sinon la page
  servait l'ancien jeu de données après chaque régénération.
- **`/legendes`** : rangs alignés sur les tier lists, date du relevé réelle (elle
  était **codée en dur au 17 août** dans `fiches-maj`), et une pastille nouvelle
  qui donne la présence en tournoi (« 568 joueurs en tournoi · 18,5 % en coupe »).
- **`docs/META-KNOWLEDGE.md` v12** : les quatre sets et le cumul toutes ères
  refaits. Les lectures éditoriales de mai 2026 sont gardées, marquées comme
  historiques.
- **`docs/DECKBUILDING-RULES.md` v11** : ratio, 30 cartes, 15 terrains, paires de
  domaines et 18 titres de section recalculés sur **24 962 listes** au lieu des
  7 987 annoncés depuis mai. Sections 7 et 9 marquées historiques.

### Outils

| Script | Ce qu'il fait |
|---|---|
| `scrape-classement.sh <slug> <url>` | les pages de classement seules, 26 appels au lieu de centaines |
| `classements-tournois.mts` | le corpus, avec ses deux garde-fous |
| `tier-stats.mts [set\|tous]` | Wilson + binomial, coupe proportionnelle, fusion des deux sources |
| `couverture-tournois.mts [set]` | l'état de la couverture par set |
| `stats-deckbuilding.mts [set]` | les sections chiffrées de DECKBUILDING-RULES |

`tier-stats-vendetta.mts` a été renommé `tier-stats.mts` : il ne pouvait plus
s'appeler « vendetta » en calculant les quatre sets.

### Contrôles

`npx tsc --noEmit` sortie 0 · `npx next build` sortie 0 · 56 fichiers et 300
tests verts · `npm run lint` 0 erreur, 97 avertissements connus.

### Reste à faire

- 336 pseudos marqués par les homoglyphes riftdecks, encore en base.
- Quatre tournois hexgate écartés par la règle des 128 joueurs.
- Rien n'est commité ni poussé.

## Session du 27 août 2026 — le méta Unleashed était faux, et on sait pourquoi

### Ce qui s'est passé

Suite directe de la veille : le corpus des tier lists compte désormais les joueurs
CLASSÉS, plus les decklists publiées. Allan a signalé que le méta Unleashed
paraissait faux. Il l'était, et la cause est mesurable.

Les Regional Qualifier occidentaux ne publient presque aucune liste :

| Tournoi | Listes | Classés | Couverture |
|---|---:|---:|---:|
| RQ Utrecht | 55 | 1 807 | 3 % |
| RQ Sydney | 36 | 1 234 | 3 % |
| RQ Hartford | 104 | 1 651 | 5 % |
| RQ Vancouver | 128 | 1 496 | 7 % |
| Suzhou Regional | 511 | 638 | 80 % |
| City Challenges chinoises | ~128 | 128 | > 90 % |

Le « méta Unleashed » n'était donc qu'un méta chinois. **6 826 joueurs
n'existaient pas dans l'ancien corpus.** Leur classement est maintenant relevé.

### Deux verdicts retournés

- **Miss Fortune** était en D : « 228 decks pour 1 seul Top 8, 0,4 %, la pire
  conversion du set, dix fois sous la moyenne ». Elle est à **10,7 % sur
  394 joueurs**, soit la moyenne exacte du format.
- **Vex** était en C : « le piège volume est démontré, pas supposé ». Il ne
  l'était pas. **8,6 % sur 537 joueurs**, écart à la moyenne non significatif.

Les deux décrivaient la publication, pas le jeu.

### Outils posés

- **`scripts/scrape-classement.sh <slug> <url>`** : scrape UNIQUEMENT les pages
  de classement. 26 appels pour Hartford là où le scrape des decks en coûte des
  centaines. La Légende figure dans la ligne **même sans decklist publiée**,
  vérifié avant de lancer.
- **`scripts/couverture-tournois.mts [set]`** : dit, par set, quels tournois sont
  sous-publiés et lesquels ont déjà leur classement relevé. C'est le tableau
  ci-dessus, en une commande.
- **`scripts/tier-stats.mts [set]`** (ex-`tier-stats-vendetta.mts`, renommé : il
  ne pouvait plus s'appeler « vendetta » en calculant Unleashed). Il **fusionne**
  les deux sources : classement complet là où il existe, listes publiées ailleurs
  mais seulement au-dessus de 90 % de couverture. Ne prendre que le classement
  serait aussi faux : les cinq tournois relevés d'Unleashed sont tous occidentaux.

### Trois pièges corrigés dans le corpus

- **Un tournoi à moitié scrapé entrait en silence.** `classements-tournois.mts`
  compare maintenant le nombre de lignes au total annoncé par riftdecks
  (« out of 1,659 total ») et refuse sous 90 %. Une part bâtie sur les premières
  pages n'est pas approximative, elle est à l'envers.
- **Deux nommages de fichiers de deck coexistent** sur le disque
  (`deck-1-0-153021.md` et `deck-153021.md`) selon le scrape qui a produit le
  dossier. Suzhou ressortait à 0 % de Légendes sans ça.
- **`/meta` servait un cache périmé.** La clé `unstable_cache` ne bougeait pas
  quand `meta-parts.json` changeait. Elle porte maintenant la taille de
  l'agrégat.

### Ce qui a été refait

- **Tier list Unleashed** : 40 Légendes, exactement celles du corpus, sur
  13 979 joueurs classés (34 tournois). Cinq écarts tiennent un test binomial
  au-dessus de la moyenne, quatorze en dessous.
- **`docs/META-KNOWLEDGE.md` v11** : section 2.2 réécrite, avec le tableau de
  couverture et les deux verdicts retournés.
- **Les fiches Légendes** : `competitiveResults` vient désormais du classement
  (Kennen : 568 joueurs classés, 18,5 %, au lieu de 264 listes et 12,9 %), et la
  date du relevé n'est plus **codée en dur au 17 août** dans `fiches-maj`.
  Toutes les fiches affichaient cette date-là quel que soit le jour du calcul.
- **`/meta`** : vérifié au navigateur, le total Hartford y vaut 1 647, le nombre
  de joueurs classés, et non 104, le nombre de listes.

### Pour demain : Spiritforged et Origines

Le diagnostic est fait, le remède est le même, les adresses sont déjà dans le
dépôt. `npx tsx scripts/couverture-tournois.mts` donne l'état à jour.

| Set | Joueurs invisibles | À relever |
|---|---:|---|
| Spiritforged | 6 967 | Atlanta 6 %, Bologna 7 %, Lille 7 %, Las Vegas 9 %, Fuzhou 64 % |
| Origines | 1 934 | Beijing RO J1 1 %, Houston 6 %, Chengdu CC 50 % |

Compter environ 90 pages pour Spiritforged et 30 pour Origines, soit une
vingtaine de minutes de scrape. Les URL « final standings » d'Atlanta, Bologna,
Lille, Las Vegas et Houston sont déjà dans `data/raw-scrapes/`.

**Vendetta est à zéro joueur invisible.**

### Reste à faire, inchangé

- 336 pseudos marqués par les homoglyphes riftdecks, encore en base.
- Quatre tournois hexgate écartés par la règle des 128 joueurs (Jinan 78,
  Coupe du Tsar 93, Xi'an 67, 233 à 64).
- Rien n'est commité ni poussé.

## Session du 26 août 2026 (3) — article Barcelone réécrit

L'article `recap-barcelone-rq-top8` a été réécrit pour retirer les formules et le
rythme typiques d'un texte produit par IA. La source reste
`scripts/seed-barcelone-article.mts`. Le skill commun
`.agents/skills/reecrire/SKILL.md` porte désormais les règles de ton naturel ; le
panneau `.claude/skills/reecrire/SKILL.md` y renvoie toujours.

Publication en production le 26 août via le tunnel PostgreSQL public
`178.104.237.33:15432`. `npm run validate:decks` : 23 522 listes vérifiées, aucun
écart, sortie 0. Seed : sortie 0. La page de production répond 200. Le port public
était encore ouvert après le seed : le fermer côté serveur.

## Session du 26 août 2026 (2) — le méta se compte sur les classements, plus sur les listes

### Le changement de fond

Tout se comptait jusqu'ici sur `data/decklists/`, donc sur les listes **publiées**.
Ce corpus est biaisé, et lourdement : Barcelone publie 106 listes pour 2 127
joueurs classés (5 %), Ottawa 40 pour 579 (7 %). Ce ne sont pas des joueurs tirés
au hasard, ce sont ceux qui ont assez bien fini pour envoyer leur liste.

Une liste incomplète reste écartée de la publication, et c'est la bonne règle.
Mais elle dit quand même **quelle Légende a joué et à quelle place**, et c'est
tout ce dont une part de champ et une conversion ont besoin.

`scripts/classements-tournois.mts` reconstruit donc le classement complet de
chaque tournoi : **5 260 joueurs classés sur 23 tournois Vendetta, 100 % avec une
Légende identifiée.** Il écrit `data/tournaments/classements.json` (corpus) et
`data/tournaments/meta-parts.json` (agrégat léger pour le site).

**Contrôlé contre le tableau officiel de Riot pour Barcelone : 9 places d'écart
sur 2 131, soit 0,42 %, aucune Légende en trop ni manquante.**

Deux pièges déjà payés, tous les deux dans le script :

- **hexgate se rattache par `card_no`, jamais par le nom.** Il appelle
  « Wuju Bladesman - Starter » la carte OGS-19, qui est Master Yi, Wuju Bladesman.
  Sur le nom, 134 joueurs partaient dans une Légende fantôme et Master Yi perdait
  autant.
- **La taille d'un tournoi, c'est le nombre de lignes relevées, pas le rang le
  plus élevé.** riftdecks laisse des trous dans sa numérotation : 2 216 comme
  dernier rang à Barcelone pour 2 127 lignes.

**La coupe est proportionnelle, 10 % du champ de chaque tournoi.** Un Top 8 sur
128 joueurs vaut 6,3 % du champ, sur 2 127 il vaut 0,4 %. Un Top 8 fixe notait
les Regional et les City Challenge sur deux barèmes.

### Ce qui a été refait dessus

- **Tier list Vendetta** (`scripts/seed-tier-lists.ts`, seedée) : 48 Légendes,
  exactement celles du corpus. Deux écarts seulement tiennent un test binomial,
  Kennen (18,5 %, p < 0,001) et Master Yi Wuju Bladesman (14,4 %, p = 0,002) ;
  onze sont établies en dessous. Le reste est un classement de lecture, et le dit.
- **`docs/META-KNOWLEDGE.md` v10** : section Vendetta réécrite sur le corpus.
- **`docs/DECKBUILDING-RULES.md` v10** : cores recalculés sur 2 569 decklists,
  21 Légendes au-dessus du seuil de 30 listes (17 avant).
- **`data/fiches/`** : 30 fiches recalées par `fiches-maj`, et **18 tiers alignés
  sur la tier list**. Le script signalait l'écart depuis toujours sans pouvoir le
  corriger ; il l'écrit maintenant avec `--ecrire`. Sans ça `/legendes` et
  `/tier-list` classaient 18 Légendes différemment.
- **`/meta`** lit `meta-parts.json` pour les tournois dont le classement est
  relevé, et retombe sur le comptage par decklist pour les autres (les sets
  antérieurs à Vendetta). Vérifié au navigateur : Kennen à Barcelone y vaut 270,
  le nombre de joueurs classés, et non 10, le nombre de listes publiées.

### Deux corrections que le changement de corpus a révélées

- **Akali n'était pas « à zéro Top 8 ».** L'ancien relevé lisait 0 sur 74 listes
  publiées ; sur 201 joueurs classés elle place 11 fois dans la coupe des 10 %.
  Elle reste établie sous la moyenne, mais à 5,5 %, pas à zéro.
- **Kai'Sa n'est pas la deuxième Légende du format.** Elle est quatrième, et
  surtout elle est chinoise : 10,3 % du champ en Chine, 0,8 % à Barcelone.

### La rotation des Best-Of, à ne pas confondre avec une faiblesse

Huit Légendes n'ont eu aucun pilote à Barcelone : Ahri, Darius, Garen, Jinx,
Lee Sin, Leona, Volibear, Yasuo. Toutes d'Origines. Elles n'ont plus de Best-Of
à gagner, donc plus personne pour les jouer. **Leur part de champ ne mesure plus
rien**, et une tier list qui les descend pour ça se trompe de cause. C'est écrit
dans le commentaire de chacune.

### Reste à faire

- **`/meta` pour Unleashed paraît faux**, signalé par Allan, pas encore regardé.
  Les sets antérieurs à Vendetta n'ont pas de classement relevé et retombent sur
  le comptage par decklist : c'est la première piste.
- **336 pseudos marqués par les homoglyphes riftdecks** sont encore en base
  (Lille 78, Suzhou 61, Atlanta 56, Fuzhou 51…). Reparse + reseed, local ET prod.
- **Quatre tournois hexgate écartés** par la règle des 128 joueurs : 233 (64),
  Jinan (78), Coupe du Tsar (93), Xi'an (67). Le brut est scrapé, la conversion
  est à un mot près. Jinan et Xi'an sont de vraies City Challenges.
- Rien n'est commité ni poussé. Tout est en base locale.

### Contrôles

`npx tsc --noEmit` sortie 0 · `npx next build` sortie 0 · 56 fichiers et 300 tests
verts · `validate-decklists.py` 0 MISMATCH.

Un test a bougé : `banned-cards.test.ts` listait quatre fiches citant une carte
bannie, il en liste trois. `fiches-maj` a recalculé les cartes clés d'Annie sur
les decklists réelles et la carte bannie a disparu d'elle-même. Les trois qui
restent sont des Légendes d'Origines désertées, sous le seuil de dix listes, donc
le script ne les touche pas et leurs cartes datent.

## Session du 26 août 2026 — RQ Barcelone, hexgate, pastille de tier

### Ce qui est en base locale, pas en prod

**Regional Qualifier de Barcelone (23 août 2026, 2 224 joueurs, Vendetta).**
106 decklists seedées sous le contexte `Barcelona Regional Qualifier`, 36 best-of
levés, drapeau posé dans `tournament-flags.ts`, page `/tournois/barcelona-regional-qualifier`
vérifiée au navigateur. Article `recap-barcelone-rq-top8` publié en local.

Deux sources couplées, et c'est le point qui compte :

- riftdecks ne publie que 118 listes sur 2 131 classés, dont 88 complètes
  (30 sans réserve ou sans runes, écartées par le garde-fou Vendetta).
- L'article officiel de Riot (`data/raw-scrapes/barcelona-rq-officiel.md`) donne
  37 listes complètes : 34 Best-Of et le Top 8. `scripts/parse-playriftbound.ts`
  le convertit et n'écrit que les 18 joueurs absents de riftdecks.
- **Les 19 joueurs présents des deux côtés concordent carte pour carte.** Zéro
  divergence. C'est ce qui valide le lot.
- Sans l'apport de Riot, Renata Glasc n'aurait eu aucune liste, et plusieurs
  best-of seraient tombés sur le mauvais deck.

**Dongguan Manbo Cup (8 août 2026, 109 joueurs)**, relevée sur hexgate : 98 listes
seedées. Sur les 25 tournois d'hexgate, 20 étaient déjà en base. Des 5 absents,
seul Dongguan passe la règle « proche de 128 joueurs » (les City Challenge publiées
vont de 101 à 128). Restent dehors, scrapés en brut mais non convertis :
233 (64 joueurs), 236 Jinan (78), 237 Coupe du Tsar (93), 241 Xi'an (67).
Le nom « Dongguan Manbo Cup » est une translittération de 漫博杯, à renommer si
Allan préfère autre chose : il vit dans `NOMS_PARTICULIERS` de
`scripts/parse-hexgate.mts` et dans la clé de `tournament-flags.ts`.

### Le piège riftdecks : des homoglyphes cyrilliques dans les pseudos

riftdecks marque ses pages contre le scraping. Dans le **titre H1** d'une page de
deck, des lettres latines sont remplacées par des cyrilliques identiques à l'oeil :
`ASC HаruKаze` porte deux U+0430 au lieu de deux `a`. La phrase du corps et l'URL
restent propres. `parse-riftdecks.ts` préférait le H1, donc recopiait la marque.

Un pseudo marqué ne se rapproche plus de rien : ni la recherche, ni le même joueur
d'un tournoi à l'autre, ni la comparaison avec la source officielle. Ça se voit
jusque dans les noms de fichiers (`icebre-ker` pour `icebreaker`).

Corrigé par `sansHomoglyphes` dans `scripts/parse-riftdecks-integrity.ts`, avec ses
tests. Elle ne latinise que si le pseudo ne contient AUCUNE autre lettre
cyrillique : un vrai pseudo russe reste intact, les noms chinois aussi. Relevé sur
les données : un seul homoglyphe employé, U+0430, 402 fois.

**Reste à faire : 336 decks déjà en base portent encore un pseudo marqué.**
Lille 78, Suzhou 61, Atlanta 56, Fuzhou 51, Tianjin CC 24, Shanghai CC 20,
Sydney 18, Ottawa 16, Qingdao 6, Shenyang 5, Tianjin RO 1. Le brut est sur le
disque : reparser puis reseeder chaque tournoi suffit. À faire en local ET en prod.

### `/decks` : pastille de tier du tournoi et tri

La pastille de tier existait déjà mais lisait `deck.tournamentTier`, jamais
remplie par le seeder. **Ne pas confondre les deux :** cette colonne dit la qualité
du RÉSULTAT du deck (S = top 3), elle n'est posée que sur 193 decks, et
`/legendes` s'en sert pour classer. La pastille de `/decks` lit désormais
`getTournamentTier(deck.tournamentContext)`, une fonction pure (S = Regional,
A = le reste). Les deux rendus, première page et scroll, montrent la même chose.

Le tri par défaut place les tournois tier S devant, puis le placement. Il se fait
dans `deck-listing.ts` sur TOUS les candidats avant la découpe en lots : trier
après la découpe ne trierait qu'à l'intérieur d'une page.

`mark-bestof-tournois.mts` accepte `--sauf "<Légende>"`. Barcelone en a besoin
pour Annie et Viktor : leurs vrais n°1 (#148 et #69) n'ont pas publié de liste,
le mieux classé publié est #683 et #107. Sans ce filtre, deux best-of faux
partaient en ligne. La commande exacte est dans le corps de l'article de session.

### Contrôles

`npx tsc --noEmit` sortie 0 · `npx next build` sortie 0 · 56 fichiers et 300 tests
verts · `npm run lint` 0 erreur, 97 avertissements connus ·
`validate-decklists.py` 0 MISMATCH sur 23 522 vérifiés.

### Ce qui manque

Rien n'est poussé ni déployé. Tout est en base locale. Couverture de l'article
posée : `public/img/articles/barcelone.webp`, la salle entière sous la bannière.

## Session du 26 août 2026 — filtre de mécaniques dans `/cartes`

Le menu « Mécaniques » du deckbuilder est maintenant partagé avec `/cartes`.
La page filtre côté serveur, garde le choix dans l'adresse et recalcule les choix
et leurs nombres après la recherche, le set, le type, la rareté et le domaine.
Une mécanique connue qui n'existe plus dans le contexte reste visible avec zéro
résultat ; une valeur d'adresse inconnue est ignorée. Le menu reste borné à
l'écran sur mobile et les libellés anglais passent par le dictionnaire existant.

Le composant commun vit dans `src/components/keyword-filter.tsx` et la logique
dans `src/lib/card-keywords.ts`. Ne pas recréer un parseur ou un menu propre à une
page. Commit poussé sur `origin/main` : `0f6cc001`.

Contrôle : lint sans erreur et 97 avertissements connus, 56 fichiers et 294 tests
verts, puis `npm run verify` avec un code de sortie 0.

## Session du 25 août 2026 — audit global du parcours utilisateur

Correctif ajouté après la passe : le deckbuilder ne tronque plus sa grille à
120 cartes. Son menu « Mécaniques » lit le texte des cartes pour reconnaître les
mots-clés officiels, l'XP et les déclencheurs. Il ne propose que les choix encore
présents après les filtres de domaine, Légende, coût, type et recherche, avec le
nombre de cartes pour chaque choix.
Contrôle : 55 fichiers et 292 tests verts, lint sans erreur, puis
`npm run verify` avec un code de sortie 0.

Les 29 commits de la passe sont poussés sur `origin/main`, de `cc2486c9` à
`71e10e90`. Aucun seed ni changement de base n'a été fait.

La passe a rendu les parcours plus simples et les échecs visibles :

- `/decks` ouvre sur Vendetta ; `?set=all` garde l'accès à tous les sets ;
- la comparaison est liée depuis chaque deck et signale un code illisible ;
- les filtres de decks peuvent être effacés et l'adresse filtrée des cartes peut
  être copiée ;
- la fiche d'une carte règle sa quantité dans la collection et lie les classeurs
  partagés ;
- le brouillon repris, les sauvegardes et les erreurs de publication, collection,
  import, j'aime et overlay donnent maintenant un retour visible ;
- les menus, aperçus, infobulles et actions principales restent utilisables au
  clavier et au toucher, avec des cibles plus grandes sur mobile ;
- les pages anglaises gardent leurs titres, chapôs, dates, recherches et styles
  communautaires traduits.

## Relecture du 25 août 2026 — ce que la passe avait cassé

Sept défauts relevés en relisant les 29 commits, tous corrigés depuis.

**Le set par défaut vidait des pages entières.** Vendetta s'appliquait aussi au
best-of, alors qu'aucun des 431 decks best-of n'est en Vendetta : « Best of »
rendait « Aucun deck ». Même piège pour les liens `?legend=` venus de
`/legendes` et de la tier list, et pour `?tournament=`. Le défaut vit maintenant
dans `setParDefaut` (`src/lib/deck-listing-params.ts`), employé par la page et
par la liste : il ne s'applique que sur la vue de départ, jamais sur un lien qui
porte déjà une intention. Le menu de set affiche le filtre réellement appliqué au
lieu d'un « Vendetta » figé.

**La tier list envoyait vers le mauvais set.** Cliquer une Légende dans l'onglet
Origins ouvrait les listes du set par défaut. Le lien porte maintenant le set de
l'onglet (`Global` devient `set=all`).

**`/guides/meta` avait été à moitié déplacé vers `/meta`.** L'index des guides et
l'accueil pointaient sur la page de chiffres, alors que le guide rédigé existe
toujours, garde son canonical, reste au sitemap et reste lié depuis quatre pages.
Les deux listes de guides repointent sur le guide ; le guide renvoie vers `/meta`
pour les chiffres à jour, et `/meta` est déjà dans la barre du site.

**Le comparateur appelait « code invalide » un deck lisible.** Une seule carte
absente de la base faisait rejeter toute la liste. Le deck s'affiche, et les
cartes manquantes sont nommées, comme partout ailleurs.

**30 des 32 nouveaux fichiers de test lisaient leur propre source** et y
cherchaient une chaîne (`expect(source).toContain('href="/decks"')`). Ils passent
que le composant marche ou non et cassent au moindre renommage. Supprimés. La
suite passe de 344 à 288 tests, tous verts, et le vrai test des filtres de decks
a été étoffé. **Quinze fichiers de la même forme restent, antérieurs à cette
passe** : à traiter séparément.

**La navbar mettait un fond teinté sous un texte de la même couleur**
(`bg-arcane/5 text-arcane`), ce que la charte interdit. Fond neutre désormais.

**Le skill `delegate-wave` avait divergé des deux côtés** : description en
franglais dans `.agents/skills/`, ancienne description dans le panneau
`.claude/skills/`. Les deux sont de nouveau identiques.

Plus petit : la couverture de Changsha passe de 2,7 Mo à 473 Ko (elle sortait en
7008x4672, les autres couvertures font 2048 de large) ; les alertes emploient le
jeton `text-error-light` au lieu de `text-red-400`. Le `Promise.resolve().then()` du fournisseur de collection n'était pas du bruit : il évite le `setState` synchrone dans un effet que le lint refuse. Gardé, avec le pourquoi écrit à côté. Le message du commit
`dd114499` porte un « aper?us » abîmé, laissé tel quel : l'historique est poussé.

Les idées plus lourdes n'ont pas été commencées : recherche globale, accueil
guidé pour les débutants, historique des pages vues et refonte commune des
jetons visuels. Elles demandent un choix de produit avant du code.

## Liste de travail au 24 août 2026

Dans l'ordre où Allan l'a posée. Cette liste garde l'état relevé ce jour-là ; la
section du 25 août ci-dessus donne l'état courant du dépôt distant.

| # | Chantier | Où ça en est |
|---|---|---|
| 1 | **Audit responsive** de tout le site | 14 défauts corrigés (6 par Claude, 8 par Codex). Contrôle final sur build de production : 172 passages, 0 constat, pages connectées comprises |
| 2 | **Refonte de la découverte de deck** (`/decks`) | faite : filtres réparés, choix visuel des Légendes, drapeaux des tournois et trois tris |
| 3 | **Re-audit de `/profil`** | fait, 5 défauts corrigés |
| 4 | **Re-audit des pages Légende et des guides** | fait, 3 défauts corrigés. Fiches et guides recalés le 24 août : 28 fiches, 52 chiffres réécrits, 0 écart au contrôle |
| 5 | **Source chinoise hexgate.cn** | 692 listes seedées en local (6 tournois), 6 pages de tournoi en ligne, garde-fou capable de les relire. Pas de best-of : ce ne sont pas des Regional Qualifiers |
| 6 | **130 decklists en double** | supprimées, plus 128 decks doublonnés en base locale |

## `/decks` repris le 24 août

La page ouvre maintenant sur tous les decks publiés. L'ancien filtre implicite
ne gardait que les listes sans tournoi ou marquées `featured` : il cachait les
2 003 decks Vendetta et vidait les liens « Voir tous les decks » de
`/legendes/[slug]`. Seul l'onglet « Best of » force encore `featured: true`.

Les filtres gardent les autres paramètres de l'adresse et repartent du premier
lot. Le doublon « Toutes les listes » a disparu. Le choix de Légende montre les
icônes carrées de `public/img/legend_icon/`. Le choix de tournoi reprend les
drapeaux SVG locaux de `CountryBadge`. Les deux menus passent par le `Popover` de
Base UI : un clic hors du menu ou sur l'autre filtre ferme le premier, Échap rend
le focus au bouton, et les listes partagent la classe `thin-scrollbar`.

**Les deux menus n'avaient jamais été ouverts à l'écran d'un téléphone.** Bornés à
une part de la fenêtre (65vh, 60vh), ils passaient sous la page dès qu'on les
ouvrait sous un bouton déjà bas : 136 px pour les tournois en 375x812, 62 px pour
les Légendes en 768x1024. Ils se bornent maintenant à `--available-height`, la
place que Base UI mesure entre le bouton et le bord de l'écran. Contrôlés ouverts
aux quatre tailles : plus rien hors écran, la page ne déborde pas, Échap ferme.

Les tris sont « Récents », « Placement » et « Populaire ». `placement` est une
chaîne en base (`1st`, `2nd`, `10th`) : le tri charge les seuls identifiants et
rangs, les compare comme des nombres, puis lit les 18 decks du lot. Un tri Prisma
direct mettrait `10th` avant `2nd`.

Contrôles faits après la dernière retouche : 13 tests ciblés verts,
`npm run verify` avec `VERIFY_EXIT=0`, et `git diff --check` vert. Les adresses
`?set=Vendetta`, `?legend=Zed%2C%20Master%20of%20Shadows`, `?sort=placement` et
`?sort=popular` ont répondu en HTTP 200 ; Vendetta n'affiche plus l'état vide et
le premier lot trié par place ne contient que des `1st`. Aucun navigateur piloté
n'était relié lors de la dernière passe : les deux nouveaux `Popover` n'ont pas
encore de capture ni de clic automatisé après leur pose. Aucun seed, push ou
déploiement n'a été fait.

### Ce qui reste, et pourquoi ce n'est pas fait

**Les fiches Légendes et les guides sont recalés** (24 août). Le corpus avait pris
692 listes depuis le relevé du 17 : `fiches-stats.mts` puis `fiches-maj.mts` ont
changé **28 fiches**, et les 52 chiffres que la prose de `src/lib/legend-guides.ts`
cite ont été réécrits avec. Les deux allaient ensemble : rafraîchir les fiches
seules aurait fait mentir les guides.

Ce qui change le plus : Akali passe de « aucun Top 8 » à une place en Top 8 sur
107 listes — la phrase sur la malchance et son p = 0,010 ne tenaient plus. Jayce
passe de 3 Top 8 pour 72 listes à 6 pour 101, Nasus de 86 à 125 listes, Kennen de
un à trois titres. La moyenne du champ passe de 7,1 à 6,9 %.

**Les sections écrites à la main des fiches citent aussi des chiffres.**
`fiches-maj.mts` ne les touche pas, par choix : `strengths` et `weaknesses` sont de
la prose. Sauf qu'elles restatent des statistiques, et la page Rek'Sai annonçait
« 10,4 % de conversion sur 77 listes » juste sous un texte qui en disait 110.
95 phrases réécrites. Le corpus du format passe de 1 671 à 2 365 listes, de quinze
à vingt et un tournois, la moyenne du champ de 7,1 à 6,9 %. **À refaire à chaque
recalage des fiches** : le script ne le fera pas à ta place.

**Treize guides ne parlent pas du format mais de toute l'histoire du jeu**
(« 336 listes pour 2 top 8 »). `fiches-stats.mts` filtre par set : il ne sait pas
les vérifier. Ils ont été recomptés à part, tous sets confondus. Ne pas leur
appliquer les chiffres du format.

**Deux Légendes vivaient en base sous deux orthographes** : « Rek'Sai » contre
« Rek'sai », « Grandmaster at Arms » contre « At Arms ». La carte n'existe que
sous une forme, alors les compteurs se coupaient en deux et une page annonçait
347 listes là où il y en a 387. 41 decks recalés sur l'orthographe de la carte
(base locale). Les imports hexgate ne peuvent pas le refaire : ils écrivent le nom
de la carte trouvée en base, jamais celui de la source.

**Déployé le 24 août.** Le code est poussé sur `main` (Coolify reconstruit tout
seul) et la base de production a reçu :

- les **692 listes chinoises** (692 créées, 0 erreur, 24 170 -> 24 862 decks) ;
- les **deux orthographes de Légende** recalées, 40 decks ;
- **`RQ Atlanta 2026` et `RQ Lille 2026`** renommés en `Atlanta Regional Qualifier`
  et `Lille Regional Qualifier`, 245 decks ;
- **Beijing et Chengdu redatées du 9 au 8 août**, 242 decks : la production les
  datait autrement que `tournament-flags.ts`, donc ces deux pages n'avaient ni
  pays, ni date, ni nombre de joueurs ;
- **128 decks abîmés effacés**, sous « Shanghai City Challenge » sans date. Leur
  deck principal comptait de 21 à 38 cartes au lieu de 40, aucune source, noms de
  joueurs tronqués. 89 des 128 recoupaient le Shanghai du 23 novembre, déjà en base
  sous sa vraie date.

Tout passe par `scripts/prod-mise-a-jour-24aout.mts` (essai à blanc par défaut) et
par `prisma/seed-scraped-decks.ts hexgate`. **Le seed ne se lance jamais sans son
préfixe.**

### Hartford et Bologna : deux bugs de seed derrière l'écart

L'écart prod/local venait de deux défauts de `prisma/seed-scraped-decks.ts`, tous
deux corrigés :

- **Sa table de traduction allait dans le mauvais sens** pour cinq Regional
  Qualifiers : elle transformait « Bologna Regional Qualifier », qui est la clé de
  `tournament-flags.ts`, en « RQ Bologna 2026 », qui n'existe pas. Ces cinq pages
  s'affichaient sans pays, sans date et sans nombre de joueurs. Le nom corrigé
  change l'adresse de la page (elle est calculée depuis ce nom) : cinq
  redirections permanentes sont posées dans `next.config.ts`.
- **Le suffixe anglais des places ne regardait que 1, 2 et 3** : « 71th »,
  « 1792th ». 6 107 places en local, 6 089 en production. La place entre dans la
  clé de dédoublonnage du seed : chaque passage recréait ces decks en double.
  Même histoire pour le nom de la Légende, qui venait du fichier et non de la
  carte (« Rek'Sai » contre « Rek'sai »).

`scripts/reparer-decks-24aout.mts` rattrape les lignes déjà écrites, dans les deux
bases. Il ne supprime jamais un deck qui porte un « j'aime » ou un best-of.

**Les données du disque, elles, étaient bonnes** : les 105 fichiers Hartford et les
120 de Bologna se vérifient un par un contre le relevé brut, zéro écart. Rien à
rescraper. Un seul deck reste hors base : ElderKane a deux listes au même rang 41
sur riftdecks, et la clé de dédoublonnage du seed ne sait pas en tenir deux.

**Reste à trancher, question pour Allan** : les deux bases ne rangent pas les
best-of pareil. La production en fait des lignes à part (`best-of-hartford-…`,
`featured`), qui doublent la ligne du classement — 13 sur Hartford, 28 sur
Bologna. La base locale, elle, pose le drapeau sur la ligne du classement, sans
doublon. Le modèle local est plus propre ; unifier changerait ce qu'affiche
`/decks?cat=bestof`, donc je n'ai rien touché en production.

**`.next-vieux/` traîne à la racine.** C'est un ancien dossier de build mis de
côté ; le garde-fou refuse que je l'efface, à faire à la main.

### Les pages des trois tournois chinois

Elles répondent au slug tiré du nom du contexte, pas au nom du fichier de fiche :
`/tournois/s4-beijing-city-challenge-2026-08-23` (et Shenzhen, et Suzhou). Les
fiches de `data/tournaments/` gardent, elles, l'identifiant de la source
(`s4-beijing-cc-238`), comme les cent fiches déjà présentes. Aucun fichier de
`src/` ne lit ce dossier : ce sont des relevés, pas une source de routage.

### Les doublons du 24 août, et pourquoi ce n'était pas un autre Shanghai

130 fichiers portaient le même identifiant riftdecks qu'un autre, cartes
comprises : un vieil import du Shanghai City Challenge du 23 novembre 2025,
doublé par un import propre. Vérifié avant d'effacer, parce que deux City
Challenge de la même ville à des dates différentes se ressemblent :

- le fichier sans date portait `date: 2025-11-23` et la même URL source que son
  jumeau ;
- 128 decks sur 128 se correspondaient par classement ET par joueur, les deux
  seuls écarts étant `ShiYu\_39` contre `ShiYu_39` (un antislash d'échappement) ;
- le sans-date était l'ancien : importé le 27 mai contre le 15 juin, aucune URL
  de source, pseudos tronqués.

`scripts/supprimer-doublons-decklists.mts` et
`scripts/supprimer-doublons-sans-source.mts` refont ce travail et refusent
d'effacer si les cartes diffèrent, si un deck porte une source, ou s'il n'a pas
de jumeau. Rien n'a été touché en production.

Attention : beaucoup de contextes anciens n'ont pas d'URL de source du tout
(Shenzhen National Open S2, Shanghai National Open…). Ce ne sont pas des
doublons, c'est la seule copie : le garde-fou du second script les protège.

Les points 3 et 4 viennent d'une remarque d'Allan : ces pages ont été écrites par
un agent qui n'avait pas le contexte du projet. On ne suppose pas qu'elles sont
bonnes parce qu'elles compilent — **on relit chaque chiffre contre sa source**
(`data/fiches/`, `docs/DECKBUILDING-RULES.md`, `docs/META-KNOWLEDGE.md`) et chaque
règle d'interface contre `AGENTS.md`.

Méthode : déléguer par vagues (`delegate-wave`) tout ce qui est balayage,
vérification chiffrée ou édition mécanique ; garder le jugement, l'intégrité des
decklists et la porte `npm run verify` de ce côté-ci.

## Audit responsive — passage 1 fait, deux défauts corrigés

Rapport complet : **`docs/AUDIT-RESPONSIVE-2026-08-24.md`**. 43 adresses x 4
tailles = 172 passages, contre un build de production.

Deux vrais défauts, tous deux corrigés :

1. **La barre de navigation sortait de l'écran à 768 px**, sur TOUTES les pages.
   Le bloc `md:flex` de `navbar.tsx` mesure 926 px et s'affichait dès 768 px : la
   page entière était poussée de 182 px vers la droite (199 px en anglais). Passé
   à `lg:` (1024 px).
2. **Le fil d'Ariane de `/outils/regles` pointait vers `/outils`**, qui n'existe
   pas : « Outils » est un menu déroulant. 404 en console sur les quatre tailles,
   et l'adresse partait dans le JSON-LD lu par Google.

Quatre familles de constats ont été écartées après vérification (liens `sr-only`,
liens au fil du texte que WCAG exclut, préchargements annulés, colonne collée
voulue). Le détecteur a été resserré en conséquence : `scripts/audit-responsive.mjs`.

**Passage de contrôle fait le 24 août**, sur un build de production : 43 URL x
4 écrans, **172 passages, 0 débordement, 0 texte coupé, 0 média trop large**.

Le balayage anonyme ne voyait pas trois pages : `/collection`, `/profil` et
`/d/<code>` changent une fois connecté. Repassées avec un cookie de session
(`scripts/cookie-session-local.ts`), elles ont rendu **deux vrais défauts**,
corrigés : le menu utilisateur ouvert depuis le menu mobile partait 120 px hors de
l'écran à gauche, et le bouton « Il vous manque N cartes » ne faisait que 20 px de
haut. Contrôle après correction : 0 constat.

Le balayage lui-même comptait 34 fois la barre du haut comme un bandeau qui mange
l'écran, alors qu'il venait d'ouvrir son menu. Il saute maintenant un bandeau qui
contient un `aria-expanded="true"`.

Restent deux constats mineurs non corrigés : des cases à cocher de 16 px sur
téléphone, et un bloc du deckbuilder qui touche le bord à 430 px sans déborder.

## Source chinoise hexgate.cn — six tournois en base locale

Rapport de reconnaissance : `data/raw-scrapes/hexgate/RAPPORT.md`.

Le site rend ses decklists dans la charge React, avec pour chaque carte son
numéro de collection ET son nom anglais. On rattache par le **nom anglais**
d'abord, par le couple set + numéro ensuite : les deux catalogues ne numérotent
pas pareil (hexgate écrit « FND-196/298 » ce que la base appelle `ogn-197-298`),
mais les noms anglais se recoupent.

| Tournoi | id | Inscrits | Listes publiées | Top 8 relevé |
|---|---:|---:|---:|---:|
| S4 Beijing City Challenge (2026-08-23) | 238 | 123 | 114 | 8 |
| S4 Shenzhen City Challenge (2026-08-23) | 239 | 128 | 115 | 6 |
| S4 Suzhou City Challenge (2026-08-23) | 240 | 110 | 101 | 7 |
| S4 Guangzhou City Challenge (2026-08-16) | 230 | 128 | 123 | 8 |
| S4 Shanghai City Challenge (2026-08-22) | 234 | 128 | 120 | 7 |
| S4 Guangzhou City Challenge (2026-08-22) | 235 | 128 | 119 | 8 |

**21 listes écartées** : plusieurs Champions du personnage de la Légende y
figurent et hexgate ne dit pas lequel a été désigné. On ne choisit pas à la place
du joueur, d'où trois Top 8 troués — c'est voulu.

Les trois derniers ont été retenus parce qu'ils affichaient 128 inscrits, la
borne posée par Allan. Aucun ne recoupait un tournoi déjà en base : contrôlé
avant l'import, pas après.

Trois outils, à relancer tels quels pour un tournoi de plus :

1. `scripts/scrape-hexgate.mts <id>` — relève la page et chaque decklist, écarte
   les listes dont les comptes ne tombent pas juste ;
   1 bis. `scripts/hexgate-sans-titre.mts <id>` — depuis le tournoi 281, rend leur titre
   aux Champions (voir `AGENTS.md`, « Tournois hexgate ») ;
2. `scripts/parse-hexgate.mts <id>` — convertit au format du site (demande la base) ;
3. `scripts/tournois-hexgate.mts <id>` — écrit la fiche de tournoi et affiche la
   ligne à poser dans `src/lib/tournament-flags.ts`.

**Seedées en base locale le 24 août** : 330 puis 362 decks créés, 24 802 decks au
total. **Pas de best-of** : la règle du projet les réserve aux Regional
Qualifiers, et ce sont des City Challenge. Rien n'est en production.

**Le seed se lance TOUJOURS avec un préfixe de fichier en argument** :
`npx tsx --env-file=.env prisma/seed-scraped-decks.ts hexgate`. Sans argument il
parcourt tout `data/decklists/`, et les listes que la base porte sous un libellé
daté (« S4 Shanghai City Challenge (2026-08-08) ») repassent sous le libellé sans
date que portent les fichiers : 1 992 decks recréés en double d'un coup. Erreur
faite le 24 août, réparée en effaçant ce que la passe avait créé hors des trois
tournois voulus. La clé de dédoublonnage du script est
`tournoi|joueur|légende|placement` : elle ne voit pas deux libellés du même
tournoi.

### Le validateur relit les listes chinoises

`python -X utf8 scripts/validate-decklists.py` donne **23 318 vérifiées, 0
MISMATCH**, 1 159 invérifiables. Il reconnaît la forme hexgate (`source` et
`cartes`, `slot_type` au lieu de `type`) en plus de la forme riftdecks, et compare
les noms en minuscules : la casse seule (« Ride The Wind ») faisait remonter 106
faux écarts.

Les captures HTML brutes (29 Mo, 361 pages) ne sont pas versionnées : les JSON
`tournoi-*-decks.json` portent tout, et l'URL pour retélécharger.

## Session du 23 août 2026 — six commits sur main, rien de poussé

Tout ce qui traînait dans l'arbre de travail est relu et commité, par sujet :

| Commit | Ce qu'il porte |
|---|---|
| `decklists: relève l'audit du 21 août` | données de l'audit + index remis d'aplomb |
| `legendes: sept guides de plus` | Mel, Zed, Ambessa, Nasus, Akali, Jayce, Kennen + dates de fiche + étiquette « bannie » |
| `decks: un onglet pour toutes les listes` | onglet `cat=all`, menu Légendes cohérent, `construireWhere` sortie et testée |
| `profil: filtrer ses decks…` | filtres, actions par deck, route DELETE, passe d'accessibilité |
| `tournois: Atlanta reprend son nom complet` | drapeau aligné sur `tournamentContext` |
| `prix: relève CardNexus` | prix + note de travail des decks préfaits |

Porte vérifiée après coup : `npx tsc --noEmit` EXIT=0, `npx vitest run`
**49 fichiers, 255 tests verts**, `npx next build` EXIT=0. **Rien n'est poussé
sur le dépôt distant, rien n'est déployé, rien n'est seedé en production.**

### L'index des decklists avait deux défauts

`data/decklists-index.json` gardait 102 chemins vers des fichiers que l'audit
du 21 avait renommés (c'était le test rouge de `scripts/decklists-index.test.ts`),
et ignorait 5 427 listes présentes sur le disque, dont 131 des 144 listes de
Lille. Les deux scripts qui le lisent (`check-bestof-coverage`,
`fix-bestof-coverage`) comptaient donc mal la couverture des best-of.

`scripts/fix-decklists-index.ts` refait le travail : l'index n'a aucun
générateur, chaque parseur de tournoi y ajoute ses lignes sans jamais retirer
les mortes. À relancer après tout audit qui renomme ou supprime des fichiers.

### Ce qui reste à décider : 130 listes en double sur le disque

130 decks existent en deux fichiers, sous l'ancien et le nouveau nom
(`ahri/shanghai-cc-437-12-de.json` et `ahri/shanghai-cc-12--de.json`, même
`id`). L'index n'en garde qu'un. Supprimer un fichier de decklist est une
décision d'Allan, pas d'un agent : rien n'a été effacé. La liste se retrouve
par l'`id` en double.

`public/video/overlay-compagnon-twitter.mp4` reste non suivi : le fichier n'est
appelé nulle part dans le code ni dans les articles.

## Decklists du 21 août 2026

L'audit des sources a ajouté 2 listes Ottawa, 45 listes Atlanta et 81 listes
Lille. Le corpus local compte 101 listes pour `Atlanta Regional Qualifier`, 144
pour `Lille Regional Qualifier` et 40 pour
`Riftbound Showdown Ottawa (2026-08-08)`. Chaque RQ porte 28 best-of ; Ottawa
n'en porte aucun. Le validateur donne 22 853 listes vérifiées, aucun écart et
aucune réserve Vendetta incomplète.

La production contient les mêmes listes et aucun ancien deck sans source. Ses
deux contextes portent encore les noms `RQ Atlanta 2026` et `RQ Lille 2026` : le
tunnel public a été fermé avant leur renommage. À sa réouverture, renommer ces
deux valeurs dans `Deck.tournamentContext`, puis recalculer les best-of avec les
noms complets. Le mot de passe PostgreSQL exposé dans la conversation doit être
changé.

## Article overlay compact + compagnon — publié

Écrit le 21 août 2026, puis repris avec Allan phrase par phrase. Le texte reste
centré sur le montage mobile : deux appareils, Moblin, le compagnon et les deux
supports proposés. Les détails de code, le dépannage et le ton commercial ont
été retirés. L'article est publié sur le site.

### Ce qui est bon et n'est pas à refaire

- `scripts/seed-article-overlay-compagnon.mts` — 23 blocs, upsert sur le slug
  `streamer-riftbound-avec-un-telephone`, avec `published: true`.
- `scripts/gen-i18n-article-overlay.mts` — écrit `src/lib/i18n-articles-en.ts`.
  **À relancer après toute retouche du texte français**, sinon le passage
  modifié repasse en français sur `/en` (le dictionnaire est indexé par le
  français exact). Le script s'arrête si une traduction manque.
- Médias, tous construits et vérifiés servis en 200 :
  `public/video/overlay-compagnon-demo.mp4` (les deux captures Multicorder côte à
  côte, toutes deux lancées à 18 s, 61,3 s, 3,3 Mo),
  `public/video/moblin-widget.mp4` (sa capture d'écran Moblin, 56 s, 865 Ko),
  et 6 images dans `public/img/articles/` dont `overlay-compact-plateau.webp`
  refaite depuis `IMG_7920_2.JPG`, la version où Allan a flouté le fond.
- Deux liens Amazon, `isSponsored: false`, vérifiés en stock : Manfrotto PIXI
  (`B09GKLCP95`) et bras magnétique UGREEN (`B0D2RC162S`).

### Ce qui a été repris dans le texte

Allan a rejeté la prose deux fois de suite, et il a raison les deux fois.

1. **Première version, trop commerciale.** Elle contenait en plus un paragraphe
   de remerciements **entièrement inventé** (« merci à ceux qui ont testé les
   premières versions, plusieurs choix viennent de leurs remarques »). Aucune
   source. Supprimé. Ne pas le réintroduire sous une autre forme : personne ne
   sait qui a testé quoi.
2. **Deuxième version, journal de bord d'un dev.** En corrigeant, Claude a versé
   dans le détail d'implémentation raconté au lecteur : « deux détails m'ont
   coûté plus de temps que le reste », la file d'envoi, les patchs. Allan :
   « le mec qui va lire l'article est dev, il s'en fout ».
3. **Troisième version, toujours pas naturelle.** Le passage encore en place le
   montre bien :

   > Les noms longs tiennent. « Ravenbloom Conservatory » ne rentre pas dans un
   > cadre de champ de bataille, alors il rapetisse jusqu'à tenir au lieu de se
   > faire couper.

   C'est une ligne de spécification habillée en phrase. Le passage a été retiré,
   comme les autres détails de code et de dépannage qui n'aidaient pas au
   montage.

Le fond factuel, lui, a été vérifié dans le code et peut être réutilisé tel
quel : ce que l'overlay compact affiche et n'affiche pas, les trois liens du
tableau de bord, les six étapes Moblin, le découpage en deux de l'écran du
compagnon, « Nouveau lien » qui casse la source déjà collée.

### Contraintes posées par Allan pendant la passe

- **« overlay », jamais « habillage »** dans le contenu rendu. C'est le libellé
  de la navbar. Le texte de l'article est propre ; l'interface du tableau de
  bord et ce fichier disent encore « habillage », passe non faite.
- **Pas de marche à suivre OBS** : l'article vise le montage mobile.
- **Deux appareils, pas un** : un téléphone sur trépied qui filme, plus une
  tablette ou un vieux téléphone entre les joueurs.
- Les liens Amazon rendus en carte carrée avec une grande image, pas en bandeau.
- Les vidéos prennent toute la colonne, pas la largeur du texte.

Après la reprise : les 10 tests d'`admin-validation.test.ts` passent et
`npm run verify` sort 0. Le seed local publie 23 blocs et le générateur écrit
28 traductions dans `src/lib/i18n-articles-en.ts`.

Ajout du 22 août : l'article porte aussi deux tutos Android, IRL Pro et PRISM
Live Studio, avec leurs liens Play Store et les vidéos fournies par Allan. Les
médias vivent dans `public/video/*-overlay-android.mp4`, avec leurs affiches dans
`public/img/articles/`. Le seed local publie maintenant 28 blocs et le générateur
écrit 32 traductions.

Le tableau de bord accepte aussi un décor propre à l'overlay compact. Il passe
par le même stockage `OverlayMedia` que les deux autres décors, sous le genre
`backgroundCompact`, et revient à `public/stream/compact.webp` quand on le retire.

### Code de production touché, hors article

Ces changements sont indépendants de l'article et tiennent debout seuls.

- **Nouveau type de bloc `video`.** Un type de bloc demande QUATRE retouches,
  comme `event` pour l'overlay : le type dans `src/types/index.ts`, le rendu
  dans `src/components/article-block-renderer.tsx`, la liste blanche de
  `src/lib/admin-validation.ts`, et `src/components/admin/block-editor.tsx`.
  Oublier la liste blanche fait répondre « type inconnu » à tout enregistrement
  depuis l'admin. Un test existant se servait de `"video"` comme exemple de type
  inconnu : passé sur `"podcast"`, et un test du nouveau bloc ajouté.
- **Traduction des articles.** Le contenu d'article ne passait par aucun
  dictionnaire : `/en` rendait un article français. Le corps, les légendes, les
  titres et les métadonnées passent maintenant par `traduire`, avec un second
  dictionnaire `src/lib/i18n-articles-en.ts` à côté de celui de l'interface.
  L'accueil, la liste `/articles` et les articles liés traduisent aussi le titre ;
  la liste traduit le chapô. Les autres articles ne bougent pas, une phrase
  absente reste en français.
- **`SponsorCard`** passe en carte carrée, image plein cadre en haut. Seul
  l'article de cette passe s'en sert.
- **« Actualités »** manquait à `i18n-en.ts` : le fil d'Ariane de tous les
  articles restait en français sur `/en`.

### Ce qui a été lancé

`npx tsc --noEmit` sort 0. `npx next build` sort 0. `npm test` donne 206 tests
verts sur 207 : `scripts/decklists-index.test.ts` échoue, et il échouait **avant
cette passe** (l'index pointe vers les decklists supprimées dans l'arbre de
travail). Ne pas chercher de ce côté.

`npm run lint` sort 8 erreurs, toutes dans `.firecrawl/*.js` (`require()`),
toutes antérieures.

## Audit du 21 août 2026 — relu et poussé

L'audit de Codex a été relu par Claude, corrigé sur trois points, puis poussé sur
`main`. **Rien n'a été seedé ni déployé** : le déploiement Coolify reste à lancer.

Ce que la passe change :

- écritures concurrentes de l'habillage, de la collection, des commentaires et
  des votes sérialisées — verrou de ligne, transactions, erreurs visibles ;
- slugs de partage tirés au sort par `crypto`, limites de débit sur le panier
  CardNexus, le compagnon et le jeton d'habillage, cache CardNexus borné ;
- contrôles principaux atteignables au clavier, états ARIA posés ;
- `data/decklists-index.json` ramené de 20 064 à 18 460 entrées : 1 doublon et
  1 603 chemins sans fichier. **Aucune decklist perdue** — vérifié entrée par
  entrée, les 18 460 chemins restants existent sur le disque ;
- `prisma/seed-scraped-decks.ts` refuse une carte ou une Légende absente et
  écrit en transaction. **Le seed n'a pas été lancé** ;
- canonical anglais, sitemap FR/EN avec alternates, sans date inventée ;
- 14 composants d'interface, deux relais deckbuilder et deux dépendances sans
  appel retirés. `button` et `dialog` restent ;
- guides et docs alignés sur Vendetta, quatrième set.

### Ce que la relecture a corrigé

1. **Les chiffres du site étaient faux à deux endroits sur trois.** Codex avait
   mis à jour `llms.txt` et la description du guide méta, mais trois textes
   rendus disaient encore « 88 tournois » et « 21 000 decklists », et `llms.txt`
   annonçait 1 048 cartes. Relevé sur la production (`/api/v1/cards`,
   `/api/v1/decks`, `/tournois`) : **1 175 cartes, 24 127 decklists,
   109 tournois**. Corrigé partout, clés anglaises comprises — sans elles la
   phrase repassait en français sur `/en`.
2. **`fusionnerEtatOverlay` n'était qu'un second nom pour `applyStateUpdate`**,
   que tout le reste du site appelle déjà. Supprimé ; son test rejoint ceux
   d'`applyStateUpdate`. Le verrou de ligne de `saveState` ne bouge pas.
3. Deux clés de traduction devenues orphelines portaient de faux chiffres
   (88 tournois, 9 555 decks) : retirées avant qu'elles ne ressortent.

### Vérifié par Claude après corrections

| Vérification | Résultat |
|---|---|
| `npx next build` | **EXIT=0** |
| `npx tsc --noEmit` | **EXIT=0**, 0 erreur |
| `npx vitest run` | **39 fichiers, 206 tests verts** |
| `npm run lint` | **0 erreur, 99 avertissements** |

`npm run validate:decks` avait été lancé par Codex après le nettoyage de
l'index : 22 626 vérifiées, 0 mismatch. Rien n'a touché aux données de deck
depuis.

### Ce qui reste à décider

1. **`Deck.legendId` mélange deux formes, et ça ne casse rien.** 4 030 decks sur
   24 182 portent un `riftboundId`, les autres un `id` de base. Vérifié avant de
   pousser : **aucune page ne regroupe ni ne filtre les decks par `legendId`**. Le
   regroupement par Légende passe partout par `legendName` (`groupBy: ["legendName"]`
   dans `src/lib/legend-fiche.ts`, `where: { legendName }` dans `deck-listing.ts` et
   sur `/legendes/[slug]`). `legendId` n'est lu qu'à un seul endroit, en repli, dans
   un `OR` avec deux recherches par nom, et seulement si le deck n'a pas de carte
   Légende dans sa section `legend`. **Mesuré : 0 deck publié sur 24 182 est dans ce
   cas**, donc ce repli ne s'exécute jamais. Les pages de tournoi, `export-image.ts`,
   `resolveDeckCards`, `deck-code` et le deckbuilder ne lisent pas du tout le champ.
   Seul `/api/v1/decks` le rend tel quel : un consommateur externe verrait deux
   formes. Uniformiser reste souhaitable, mais rien n'attend après.
2. **Le déploiement Coolify n'est pas lancé.** Le sitemap double le nombre
   d'adresses (FR + EN) : le vérifier en production après déploiement.
3. **Le seed strict n'a jamais tourné.** Le premier tournoi importé après ce
   changement dira si des noms de cartes du scrape ne passent plus.

## Décor compact réexporté le 22 août 2026

Allan a redessiné `public/stream/compact.webp` : les deux côtés sont maintenant
identiques au pixel, le cadre de droite est celui de gauche décalé de 1635 px. Avant,
il était plus large de 8 px et descendait de 7. `CADRE_COMPACT`, dans
`src/app/overlay/[token]/overlay-full.tsx`, a été remesuré sur le canal alpha du
nouveau fichier : `right.x` 1661 → 1668, `largeur` 224 → 216, `hero` et `bf` alignés
sur ceux de gauche.

Le cadre de cartes de droite passe de `x: 288` à `x: 306,45`. Il était calé sur le
milieu de la toile ; il se cale maintenant sur le panneau du dessus, comme à gauche.
Les deux images de cadre sont la même à 1563 px d'écart, les deux panneaux à 1635 px,
d'où 1635 - 1563 x 0,85.

Vérifié dans OBS (scène INGAME, source « Navigateur web » sur `localhost:3000`) : les
deux panneaux tiennent dans leurs traits dorés. Les cadres de cartes, eux, ne sont pas
vus à l'écran — l'état d'Allan est en mode `none`, et le basculer aurait changé son
direct. Leur calage est mesuré, pas vu.

Le fichier source est `public/stream/layout_compact.psd`, versionné comme `layout.psd`.

## Habillage de stream — état au 21 août 2026

Le chantier est **fermé des deux côtés**, plus aucun fichier réservé. Tout est
poussé sur `main`. Porte vérifiée en fin de session : `npm run verify` EXIT=0,
**29 fichiers et 186 tests verts**, lint à **0 erreur**.

### Ce qui existe

- **`/overlay/[token]`** — l'habillage complet, deux décors au choix (avec ou
  sans cadres caméra), plus `?compact=1` pour la version réduite d'un stream
  mobile. Le décor compact est `public/stream/compact.webp`, dessiné par Allan.
- **`/profil/overlay`** — le tableau de bord du streamer. Liens OBS, décor,
  joueurs, score, match, chrono, cartes à l'écran, tournoi et logo.
- **`/compagnon/[token]/[cle]`** — le compteur de match sur téléphone, ouvert par
  lien, sans compte Discord. Deux joueurs face à face, chacun sa moitié d'écran.
  À la fin du BO, « Préparer le match suivant » rouvre le formulaire avec les
  anciennes données. Le résultat reste sur le direct jusqu'à « Lancer la partie »,
  qui remplace les joueurs et remet les scores à zéro d'un coup. Il remplace
  l'ancien `/outils/compteur`, supprimé.

### Les règles qui ne se devinent pas

Elles sont dans `AGENTS.md`, à lire avant de toucher à cette partie :

- **un seul envoi en vol** vers l'habillage, par `src/lib/overlay-envoi.ts` ;
- **toujours un PATCH**, jamais l'état entier : tableau de bord et compagnon
  écrivent en même temps ;
- **les listes passent par `src/hooks/use-listes-overlay.ts`** — `r.ok`, forme
  vérifiée, échec visible ; un `.catch(() => {})` a déjà fait tomber le tableau
  de bord en plein direct ;
- **un champ ajouté à `event` demande trois retouches** (type, `normaliserEvent`,
  liste blanche de `overlay-validation.ts`), sinon toute écriture répond 400 ;
- **les découpes d'un décor se mesurent sur le canal alpha**, jamais à l'œil ;
- **la vérification passe par OBS**, pas par le navigateur seul.

### Comment essayer sans casser le direct d'Allan

Il n'y a qu'un seul `OverlayState` en base locale, et c'est celui qu'Allan a
ouvert dans OBS. Lancer une partie depuis le compagnon **remet les points et les
manches à zéro**. Avant tout essai qui écrit : sauver `overlayState.state` dans un
fichier, faire l'essai, restaurer. Sa source OBS pointe sur
`http://localhost:3000/overlay/…?compact=1`, donc sur le serveur de dev.

### Ce qui reste ouvert

1. **`compact.webp` n'est pas symétrique** — cadre gauche 231x305, cadre droit
   240x316, et le droit descend de 11 px. Les deux colonnes ne peuvent donc pas
   être jumelles. Allan reprend le fichier ; il faudra remesurer les découpes et
   recaler `CADRE_COMPACT` dans `overlay-full.tsx`.
2. **Le chinois** — un spectateur l'a demandé pour l'habillage. Portée non
   tranchée : l'habillage seul (~85 phrases), tout le site (807 entrées, machine
   à faire relire par un natif), ou seulement la plomberie. `Langue` et
   `PREFIXE_EN` sont écrits pour exactement deux langues.
3. **Rek'Sai s'écrit de deux façons en base** — « Rek'sai » la Légende, « Rek'Sai »
   ses champions. La recherche est devenue insensible à la casse, la donnée n'a
   pas été corrigée : renommer une carte se paie dans les decklists qui la citent.
4. **`overlay-dashboard.tsx` fait 1082 lignes.** Rien ne presse, mais c'est le
   fichier où deux exécutants se marchent dessus.

**Relevé mis à jour le 21 août 2026.** Branche `main`.
La session des 20 et 21 août est décrite ci-dessus ; le reste date du relevé du 14 août.
Tout ce qui suit a été mesuré en lançant les commandes, pas déduit d'une lecture.
L'architecture et les commandes sont dans `AGENTS.md`, l'archive des audits dans
`docs/AUDITS.md`.

**Passation détaillée de la session Vendetta/S4 :**
`docs/RAPPORT-SESSION-2026-08-14.md`. Elle contient les 982 decks seedés, les
549 rejets, tous les fichiers touchés, les erreurs rencontrées, l'audit Codex et
les commandes exactes de reprise. La lire avant de reprendre ce chantier.

## Ce qui marche

| Vérification | Résultat |
|---|---|
| `npx tsc --noEmit` | sortie **0**, aucune erreur |
| `npm test` | **28 fichiers, 175 tests, tous verts** |
| `npx next build` | sortie **0**, toutes les routes construites |
| `npm run verify` | vert (c'est `tsc` + `build`) |

Le site est en production sur https://riftboundfrance.fr : ~1050 cartes,
plus de 8000 decks, une quinzaine d'articles. Les briques suivantes tournent et
n'ont pas de défaut connu : base de cartes et filtres, pages de tournoi et
best-of, tier lists, deckbuilder, collection et classeurs, decks de la
communauté, commentaires, connexion Discord, version anglaise sous `/en`,
génération d'images de deck, habillage de stream.

## Ce qui est cassé

### `npm run lint` passe — 0 erreur, 99 avertissements au dernier relevé

La commande fait désormais partie de la porte CI. Les avertissements restent à
réduire, mais ils ne bloquent pas la vérification.

### `npm run validate:decks` est de nouveau exploitable

Exécuté jusqu'au bout après les derniers imports : **21 937 vérifiées, 0 mismatch, 0 composition
Vendetta incomplète, 1 201 anciennes listes sans source brute**. Ces 1 201 listes
restent invérifiables et ne doivent pas être présentées comme validées.

## Ce qui est en chantier, non terminé

### Champions comptés deux fois : corrigé en local, pas en prod

`scripts/fix-doublons-ogs-opp.mts` retire la ligne OPP en double quand un deck
porte la même carte sous ses deux impressions (OGS et OPP). **8 lignes sur 7
decks corrigées en base locale ; la production porte encore le défaut.**

Le script tourne à blanc par défaut, `--apply` pour écrire. En production, il
faut le lancer depuis un poste avec le `DATABASE_URL` de prod — **pas depuis le
conteneur** : l'image `standalone` n'embarque ni `tsx`, ni les scripts, ni de
fichier `.env` (Coolify injecte les variables dans l'environnement, d'où le
`node: .env: not found` si on tente `--env-file=.env` là-bas).

### Branche `feat/stream-overlay`, non fusionnée

Seule branche non fusionnée dans `main`. Elle isole l'habillage de stream, jugé
pas prêt pour la production. Les correctifs de code partent directement sur
`main` ; **ne pas fusionner cette branche** sans décision explicite.
(`feat/collection` est fusionnée et peut être supprimée.)

### Tournois S4 et Ottawa : état de reprise du 14 août

Les cinq premiers City Challenges du 8-9 août sont parsés, validés et seedés
localement : Fuzhou 122, Hangzhou 118, Guangzhou 121, Chengdu 119 et Beijing 123,
soit **603 decklists complètes**. Les 33 sources rejetées restent archivées dans
`data/raw-scrapes/` et tracées par `s4-incomplete-side-decks.json` ; aucune carte
manquante n'a été inventée.

Le parseur prend maintenant le tournoi en argument (il portait Xi'an en dur) :

```bash
npx tsx scripts/parse-riftdecks.ts <slug> "<nom>" <AAAA-MM-JJ> <joueurs> Vendetta
```

**Terminés de bout en bout** (scrapés, convertis, validés, seedés en local,
best-of levés) : Fuzhou 128 decks / 32 Légendes, Hangzhou 124 / 32,
Guangzhou 128 / 29 et Chengdu 128. Chengdu est dans le commit `8321eaf3`.
Les cinq tournois sont déclarés en set Vendetta dans
`src/lib/tournament-flags.ts` et `/decks` a son filtre.

**Beijing** : 128 sources, 123 JSON complets et 5 rejets (réserves de 0, 8 ou 9
cartes). Un reparse depuis les Markdown produit strictement les mêmes 123 JSON.
Le seed ciblé est idempotent et laisse `featured=false`.

**Ottawa** : scrape repris le 14 août avec `scripts/scrape-tournoi.sh` et
`scripts/fc.sh` (rotation des clés), terminé à **525/525 sans erreur réseau**.
Le parseur a retenu 38 listes complètes et rejeté 487 sources partielles ; les
raisons sont conservées dans le fragment `riftbound-showdown-ottawa-rejected.json`.
Les 38 listes, dont le Top 8 complet, sont validées et seedées localement avec
`featured=false`. La page canonique indique Vendetta, construit, le 8 août 2026,
**594 inscrits**, 581 lignes classées et 525 decklists publiées.

**Ottawa : 525 listes publiées pour 581 joueurs classés et 594 inscrits.** Les 56
listes absentes du classement sont marquées « Decklist Missing » par Riftdecks :
on ne les fabrique pas.

**Ottawa et Beijing sont parsés, validés et seedés localement.**

**Trois autres S4 chinois tournent en parallèle** via `scripts/scrape-tournoi.sh` :
Shanghai (128 URL), Shenzhen (128) et Wuhan (114). Leurs pages canoniques ont été
vérifiées S4/Vendetta avant le lancement. Ne pas démarrer de processus concurrent.

Trois pièges déjà payés, à ne pas repayer :

- **Le format du parseur ne collait pas au seeder.** Runes en tableau au lieu
  d'un objet `{Fury:6}`, réserve sous `sideboard` au lieu de `sideDeck`, nom de
  Légende au fil d'Ariane (`Khazix`) au lieu du canonique (`Kha'Zix`). Chacun
  perdait des données en silence. Corrigé, mais c'est le genre d'écart à
  revérifier sur un deck avant de seeder les autres.
- **Il existe déjà deux routines de conversion Markdown** :
  `scripts/parse-riftdecks.ts`, utilisé pour les S4 récents, et l'historique
  `scripts/parse_riftbound_cached.py`. Avant de modifier l'un des deux, lire
  `data/raw-scrapes/AGENT-INSTRUCTIONS.md`, le skill `scraper-tournoi` et la
  mémoire Claude `feedback_scraping_gotchas.md`. Le Python porte encore un
  fallback Master Yi par champion explicitement déclaré faux dans
  `feedback_master_yi_disambiguation.md`, et il fusionne l'index global : ne pas
  le lancer tel quel sur tout le corpus. Ne jamais distinguer les deux Master Yi
  par leur champion.
- **Le parseur et le seeder ont depuis été corrigés et testés.**
  `scripts/parse-riftdecks.ts` conserve les formats `runes` objet, `sideDeck` et
  `sourceUrl`, rejette toute composition Vendetta incomplète et reproduit Beijing
  sans diff. `scripts/seed-tournament-decks.ts` supprime les slugs exacts du lot,
  préserve `sourceUrl`, effectue le lot dans une transaction et renvoie désormais
  un code non nul en cas d'échec.
- **Les clés firecrawl s'épuisent.** `scripts/fc.sh` passe à la suivante ; elles
  vivent dans `.firecrawl/keys`, hors git, à recréer sur un clone neuf.
- **Une réserve à 10 ne suffit pas à rendre une source complète.** Le parseur et
  le validateur exigent désormais 39 cartes main, 1 champion, 12 runes, 3 champs
  de bataille et 10 cartes de réserve pour Vendetta. Ottawa contient notamment
  des pages déclarant `champion (0)` ou `battlefields (0)` malgré un side complet.

### Codex : audit indépendant exécuté

`.codex/` et `.agents/skills/` sont en place et vérifiés : Codex charge
`AGENTS.md`, les six skills, les deux serveurs MCP et les deux sous-agents.
Un audit complet Codex CLI en lecture seule a été exécuté le 14 août. Ses deux
blocages de démarrage ont été corrigés : `entrypoint.sh` est fail-closed et
`migrate.mjs` n'utilise plus `--accept-data-loss`. La transaction du seed, les
tests, TypeScript et le validateur global ont aussi été vérifiés après son audit.

La passe de correction qui a suivi ajoute la validation des entrées sur les
routes admin, ferme les écritures partielles de decks et de tier lists par des
transactions, et réutilise la résolution canonique des noms de cartes. Elle
corrige aussi les 61 contrôles sans nom accessible dans l'éditeur d'article,
les courses du bouton Favoris, les erreurs React qui bloquaient ESLint et les
commandes de contrôle Windows dans les docs. Le workflow CI lance maintenant
lint, TypeScript, Vitest et le build. Vérifications finales : **140 tests**, lint
avec **0 erreur et 97 avertissements**, TypeScript, build et `git diff --check`
verts. Aucun commit, push, seed ou déploiement n'a été fait.

## Analyse Vendetta effectuée le 14 août 2026

La commande `npx tsx --env-file=.env scripts/analyze-vendetta-meta.ts` a été exécutée avec succès sur la DB locale : **982 decks, 9 contextes**. Une requête indépendante a confirmé les neuf volumes, les 72 places de Top 8 et les vainqueurs, notamment Guangzhou dans le contexte exact `S4 Guangzhou City Challenge (2026-08-09)`. Les résultats complets et les limites de l'échantillon sont dans `docs/META-KNOWLEDGE.md`.

Aucune règle de `docs/DECKBUILDING-RULES.md`, fiche de légende ou image n'a été modifiée : les statistiques de placement ne suffisent pas à établir des cores vérifiables et la proposition éditoriale Vendetta reste à faire valider par Allan. Le seed des tier lists historiques a été restauré séparément après correction du filtre OGS/OPP.

## Tier list Origins restaurée le 14 août 2026

La DB locale ne contenait plus la tier list Origins après un seed interrompu sur des doublons de cartes Légende OGS/OPP. `scripts/seed-tier-lists.ts` filtre désormais les impressions canoniques (`alternateArt=false`, `overnumbered=false`, `signature=false`, set différent de `OPP`) avant résolution. Le seed local a recréé Origins avec 16 entrées et restauré les quatre listes historiques : Origins, Spiritforged, Unleashed et Globale. L'audit `scripts/audit-tier-lists.mts` passe ; les nouvelles légendes Vendetta restent absentes des listes historiques et ne sont pas inventées.

## Tier list Vendetta seedée le 14 août 2026

Après validation éditoriale d'Allan, `scripts/seed-tier-lists.ts` contient désormais la proposition Vendetta fondée sur les 982 decks vérifiés. Le seed local a créé `Tier List Vendetta` avec **45 entrées**, publiée et marquée comme liste courante. L'audit Vendetta confirme 982 decks et 45 légendes classées. Le visuel a été généré sous `content/tweets/images/tier-list-vendetta.html`. Aucun seed de decklist, commit ou déploiement n'a été effectué.

## Session du 19 août 2026 : anglais, règles, prix, habillage

Cinq commits poussés sur `main` (`826bb6b4` à `320e27ad`). Ce qui compte pour la
suite :

**Version anglaise.** `scripts/audit-version-anglaise.mjs` (nouveau) va chercher les
pages `/en` rendues et compte les phrases restées en français. Il est passé de 2 966
à 328 phrases sur 33 pages. `src/components/breadcrumbs.tsx` est devenu un composant
client pour traduire le fil d'Ariane des 17 pages d'un coup. Reste : environ 120
phrases écrites en dur dans 4 guides (mécanique) et tout l'éditorial (fiches de
Légende, articles, glossaire), qui demande une décision d'architecture d'Allan.
Sous Git Bash, le script veut `MSYS_NO_PATHCONV=1`, sinon les chemins sont réécrits.

**Règlement anglais.** `scripts/parse-core-rules.py` prend maintenant la langue en
argument (`fr` par défaut, `en`) et produit `data/rules/core-rules-<langue>.json`.
Deux défauts corrigés au passage : les ligatures du PDF (ﬀ, ﬁ, ﬂ) passaient telles
quelles, et un filtre sur la longueur du texte jetait les règles courtes. Le français
passe de 2 094 à 2 317 règles sans perte, l'anglais en donne 2 316.
`loadCoreRules(langue)` garde un cache par langue.

**Prix CardNexus.** `regrouper()` retient l'impression la moins chère du même nom
de catalogue. Une decklist qui cite une surnumérotée ne facture plus la surnumérotée :
410 decks étaient surévalués, la médiane tombait de 225 €. Le regroupement se fait par
le **nom du catalogue CardNexus**, jamais par `cleanName` (confond Légende et Champion)
ni par identité stricte (les noms en base portent « (overnumbered) »).

**Habillage de stream.** Nouveau décor sans caméra (`layout_sanscam.webp`), la Légende
prenant la place de la caméra en cube. Envoi de logo et de fond par le streameur, avec
recherche de carte sans decklist. Nouvelle table `OverlayMedia` (voir `AGENTS.md`).
Les types d'image sont vérifiés **par les octets de tête**, pas par le `Content-Type`
déclaré ; le SVG est refusé exprès.

**Piège trouvé, et cher.** Une opacité posée sur une enveloppe sans hauteur autour d'un
élément en position absolue **ne s'anime pas**. Le fondu des points ne jouait pas et ça
ne se voyait pas en relecture de code : il a fallu mesurer image par image dans OBS.
L'opacité doit être posée sur l'élément positionné lui-même.

**Le piège de l'ordre de déploiement.** Le code part en production quand Allan lance le
déploiement dans Coolify, à la main : un push seul ne déploie rien (corrigé le 11
septembre 2026, cette note disait l'inverse). Sans migrations, le code peut donc
arriver **avant** le schéma. `OverlayMedia`
a rendu 500 en prod jusqu'à sa création à la main. Pour toute nouvelle table : sortir le
DDL exact avec `npx prisma migrate diff --from-empty --to-schema-datamodel
prisma/schema.prisma --script`, puis le faire jouer dans le conteneur `/app`, où
`DATABASE_URL` est déjà posé. Ne pas lancer `prisma db push` sur la prod : il toucherait
au reste du schéma, sans retour arrière.

**Ce qui attend Allan :** réexporter `public/stream/test.webp` (décor avec caméras) et
peut-être `cartes_gauche.webp` / `cartes_droite.webp` depuis son PSD redessiné — les
fichiers du dépôt sont ceux du 16 août et ne correspondent plus. Les repères de position
sont mesurés sur ces images ; s'ils bougent, il faut les remesurer.

## Session du 19 août 2026 : cartes, tournois, collection et deckbuilder

Passe d'interface de Codex, relue et poussée :

- `/cartes` utilise un conteneur de 1400 px sur ordinateur. Les filtres restent
  repliés sur mobile et leur bouton atteint 44 px de haut.
- `/tournois` regroupe les événements par set, puis par niveau S/A et par date.
  Le titre mobile est raccourci. Une page tournoi affiche les événements voisins
  du même set, dans un ordre stable, et limite les voisins aux tournois visibles
  dans la liste.
- La page d'un classeur n'imbrique plus deux balises `main`. Ses filtres sont
  repliés sur mobile, ses actions et compteurs ont de plus grandes zones tactiles.
- L'aperçu flottant du deckbuilder ne s'ouvre que si l'appareil gère le survol
  avec un pointeur fin. Un toucher ne peut donc plus placer l'aperçu devant les
  boutons du tiroir.
- Les nouveaux textes ont leur traduction anglaise.

Playwright MCP a contrôlé `/cartes`, le classeur test
`/collection/cmq4e09rr0001vs1stsbqpyau`, `/tournois`, le tournoi de Tianjin
et le parcours mobile du deckbuilder avec ajout puis retrait d'une carte.
`npm test` passe avec **26 fichiers et 164 tests**. `npm run verify` passe
avec **EXIT=0** et 52 pages générées.

Relu et revérifié avant de pousser : `tsc` à 0, 164 tests verts, `lint` à 0 erreur
(99 avertissements, tous `no-img-element`), build à 0. Deux points contrôlés à la
mesure plutôt qu'à l'œil : la nouvelle requête des contextes de tournoi
(`placement IS NOT NULL` et plus de 5 decks) ne perd **aucune** des 110 pages
existantes, et un contenu forcé visible dans un `<details>` fermé s'affiche bien
sous Chrome 151. Aucun seed ni déploiement.

## Session du 20 août 2026 : compagnon de match (COMMITS LOCAUX, NON POUSSÉS)

Les commits `77c970de`, `deaf8d05` et `e391395c` sont sur `main`, **en local
seulement**. Le dernier commit remplace la première version du companion par une
interface mobile face-à-face.

La page guide la création du match en trois étapes : format, pseudos, Légendes,
champions et champs de bataille. Pendant la partie, le téléphone peut rester
entre les joueurs : le panneau du haut tourne à 180 degrés, les deux scores se
mettent à jour sans changer de page et l'image de chaque Légende sert de fond.
Le bouton de fin de manche demande le gagnant, met à jour le BO et relance les
points jusqu'à la victoire du match. La dernière manche peut être annulée.

| Fichier | Rôle |
|---|---|
| `src/app/compagnon/[token]/[cle]/compagnon.tsx` | Parcours en trois étapes, compteur face-à-face, fin et annulation de manche. |
| `src/app/compagnon/[token]/[cle]/compagnon.module.css` | Plein écran mobile, zones sûres, portrait vertical et paysage côte à côte. |
| `src/app/compagnon/[token]/[cle]/page.tsx` | Vérifie la clé, charge l'état, `noindex`. |
| `src/app/api/overlay/[token]/compagnon/route.ts` | Écriture par la clé, en-tête `x-cle-compagnon`. |
| `src/lib/overlay-compagnon.ts` (+ test) | Clé = HMAC du jeton avec `SESSION_SECRET`. |
| `src/lib/overlay-compagnon-client.ts` (+ test) | Fusion, ordre, reprise des envois et annulation de manche. |

Trois choses à ne pas défaire en retouchant l'interface :

1. **Le compagnon envoie un PATCH, jamais l'état entier.** Le streamer peut
   changer son décor depuis son tableau de bord au même moment ; un état entier
   écraserait son travail. Les patchs s'empilent dans `fusionner()` avant
   l'envoi — sans ça, taper un pseudo puis marquer un point 200 ms plus tard
   jetait le pseudo. Les requêtes partent maintenant dans l'ordre et un échec
   garde le changement jusqu'au nouvel essai.
2. **Le module CSS.** Sans lui, l'écran de match passe sous la ligne de
   flottaison du téléphone et il faut faire défiler pour marquer un point.
3. **La question « qui a gagné » ne se pose qu'au clic.** Un joueur peut
   concéder ou finir la manche au temps : l'habillage ne tranche pas à sa place.

Playwright a contrôlé les trois étapes, le match en 390×844 et 844×390, la mise
à jour d'un point et la fenêtre de fin de manche. Le test a restauré l'état de
l'habillage après les captures ; ses fichiers temporaires ont été retirés.
Vérifications finales : **28 fichiers et 175 tests verts**, lint avec **0 erreur
et 99 avertissements**, `npm run verify` avec `VERIFY_EXIT=0`, 52 pages générées
et `git diff --check` vert. Aucun push, seed ou déploiement n'a été fait.

**En attente d'une réponse d'Allan** : le chinois (simplifié/traditionnel)
demandé sous le tweet du 20 août. Périmètre à trancher — overlay seul
(~85 textes), tout le site (775 entrées de `i18n-en.ts`, traduction machine à
faire relire par un natif), ou la plomberie multilingue seule. Rien n'a été
écrit : la vague de relevé était en lecture seule. Ce qu'elle a mesuré :
l'habillage lui-même ne porte que cinq textes (« Légende », « Champion »,
« Champ de bataille », « caméra en attente », « Caméra »), tout le reste de ce
qu'on lit à l'écran est tapé par le streamer ou vient de la base ; les
79 textes du tableau de bord passent déjà par `t()`. La plomberie, elle, est
codée en dur pour deux langues (`type Langue`, `PREFIXE_EN`, le middleware, le
sélecteur de la navbar, les `hreflang`).

## Les 5 prochaines tâches, par priorité

1. **Refermer PostgreSQL après chaque seed.** Le 19 août 2026, le port
   `178.104.237.33:15432` acceptait les connexions depuis Internet en début de
   journée, puis plus du tout quelques heures après (contrôlé deux fois, avec le
   port 443 en témoin pour prouver que l'hôte répondait toujours). Rien n'est donc
   cassé aujourd'hui, mais le trou **se rouvre à chaque seed** : c'est un `socat`
   lancé à la main, pas une règle permanente, et personne ne voit qu'il traîne.
   Le refermer dans la foulée du seed, ou passer par un tunnel SSH ponctuel.
2. **Passer le correctif des champions en double sur la production** :
   `npx tsx scripts/fix-doublons-ogs-opp.mts` avec le `DATABASE_URL` de prod pour
   voir les 8 lignes, puis `--apply`.
3. **Réduire les 99 avertissements de lint.** Commencer par les imports et
   variables inutilisés, puis les images non optimisées.
4. **Réduire les 1 201 listes invérifiables** en retrouvant leurs sources brutes,
   sans les considérer valides par défaut.
5. **Trancher le sort de `feat/stream-overlay`** : la finir et la fusionner, ou
   la supprimer. Une branche qui traîne finit par diverger au point d'être
   infusionnable.

# Pièges

Les endroits où une modification qui a l'air juste casse autre chose.

## Lire le code de sortie à part

Une ancienne version de `rtk` renvoyait 0 même quand la commande qu'il enveloppe
échouait : `rtk tsc && git commit` a committé du code cassé. La 0.35 transmet le
code (vérifié le 27 septembre 2026), mais un `| grep` le perd encore. Pour juger
une porte :

```bash
npx tsc --noEmit ; echo "EXIT=$?"
```

## Ne jamais recalculer les cartes d'un deck à la main

`resolveDeckCards` (`src/lib/deck-cards.ts`) est le passage unique entre un code
de deck et la base. Le bloc a déjà été copié dans quatre fichiers, chacun avec le
même défaut : un `continue` muet qui supprimait sans rien dire une carte
introuvable, et un filtre `alternateArt: false` qui escamotait les cartes
n'existant qu'en illustration alternative. Corriger une copie en laissait trois
cassées. Un nom de carte a plusieurs formes (apostrophe, virgule, suffixe de
variante) : `queryKeys` et `findCard` s'en occupent, pas toi.

## Deux systèmes de « j'aime », qui ne se ressemblent pas

`DeckLike` porte sur les decks officiels, `CommunityDeckLike` sur ceux de la
communauté. La page Favoris fusionne les deux. Toucher à l'un sans l'autre
produit une page Favoris incohérente.

## Ne jamais fusionner `i18n.ts` et `i18n-server.ts`

`next/headers` n'existe pas côté client. Les composants client importent
`traduire` depuis `i18n.ts` ; si ce module tire `next/headers`, **tout le site
casse au chargement**. Le découpage est la seule chose qui tient. Même règle pour
`collection.ts` / `collection-server.ts`.

Le dictionnaire anglais est indexé **par le texte français lui-même**. Changer
une phrase française dans une page casse sa traduction en silence : la phrase
retombe en français au lieu de lever une erreur. Après toute retouche de texte,
répercuter la clé dans `src/lib/i18n-en.ts`.

## La CSP du proxy, et son exception unique

Next.js 16 appelle ce point d'entrée `proxy.ts`. Le renommage est fait :
`src/proxy.ts` et son test remplacent les anciens fichiers `middleware`.

`src/proxy.ts` pose la CSP pour tout le site. `/overlay/` est **la seule
route** autorisée à encadrer un site tiers (la caméra VDO.Ninja) et à afficher
une image venue de n'importe quel hôte (le logo du tournoi). Élargir la CSP
ailleurs ouvre le site entier. À l'inverse, une image distante ajoutée dans une
page sans mettre son hôte dans `img-src` ne s'affichera jamais — et il faut aussi
l'ajouter dans `images.remotePatterns` de `next.config.ts`. Deux endroits, pas un.

## Le service worker sert du JavaScript périmé

`public/sw.js` met en cache. En développement, une modification peut rester
invisible tant que le service worker n'est pas désinscrit dans les outils du
navigateur. Avant de conclure « mon changement ne marche pas », désinscrire.

## Tailwind v4 ne génère pas les classes construites

`bg-${couleur}-500` ne produit rien : Tailwind lit le code source en texte et ne
voit pas la classe. Utiliser une valeur arbitraire ou un style en ligne. Autre
effet de la v4 : le curseur main a disparu des boutons, il faut le remettre.

## Pas de migrations Prisma

Il n'y a pas de dossier `prisma/migrations/` : le schéma est poussé par
`prisma db push`. `migrate.mjs` ne fait plus d'écriture : il vérifie les 18 tables
et refuse une base vide ou incomplète. Initialiser ou mettre à niveau la base hors
du conteneur, après vérification. Donc **aucun historique de schéma et aucun
retour arrière**.
Une colonne supprimée est perdue. Vérifier deux fois avant de toucher au schéma,
et penser que `prisma db push` sur la base de production efface les données de
toute colonne retirée.

## Un déploiement Coolify ne seede pas les decks

Coolify construit et démarre l'application, rien de plus. Le contenu (cartes,
decks, articles) se pousse séparément. Un déploiement « réussi » sur une base
vide donne un site vide.

## Les scripts de `scripts/` sont des outils à usage unique

Les 77 scripts sont datés et liés à un tournoi ou à une correction précise. Ils
ne sont pas maintenus et beaucoup ne re-tourneraient pas. Les lire comme des
exemples, pas comme une bibliothèque. Une exception :
`scripts/validate-card-names.mts` et `scripts/validate-decklists.py` sont des
garde-fous vivants, à lancer.

## Dette de sécurité connue, non traitée

Au-delà de la base exposée (tâche 1) :

- La CSP garde `unsafe-inline` et `unsafe-eval` sur `script-src`. Le passage à
  une politique par nonce est identifié mais pas fait.
- Le rate-limit (`src/lib/rate-limit.ts`) est une table en mémoire : l'état est
  perdu à chaque redéploiement, et plusieurs routes qui écrivent (commentaires,
  votes, j'aime, `collection/bulk`) n'en ont pas du tout.

## Chargement progressif de `/decks` et audit Playwright du 14 août 2026

Cet audit avait validé des lots de 51 decks. La passe du 24 août a ramené
`TAILLE_LOT_DECKS` à 18 ; ses chiffres de 51 et 102 restent donc un relevé daté,
pas l'état actuel. `IntersectionObserver` charge toujours les lots suivants via
`GET /api/decks` quand la sentinelle approche du viewport. Le bouton
`Charger plus de decks` reste disponible comme secours clavier. Le contrôle du
14 août avait atteint 448 URL uniques. Le bouton disparaissait et le message
`Tous les decks sont affichés.` apparaît : aucun doublon et aucune boucle.

`src/lib/deck-listing.ts` porte la requête commune, le tri, la recherche, les
filtres `cat`, `legend`, `set`, `tournament`, `q`, `sort` et `owned`, ainsi que la
couverture de collection. Le composant garde les états chargement, erreur et fin,
et une zone `aria-live`.

L'audit a été repris avec gpt-5.6-sol et Playwright MCP sur les routes publiques,
dynamiques, connectées, administratives, anglaises et API. Le rapport vérifié est
`docs/AUDIT-SITE-2026-08-14.md` et sept captures vivent dans
`docs/audit-2026-08-14/`. Deux corrections sûres ont été revalidées : débordement
du filtre tournoi de `/admin/decks` à 320 px et sémantique ARIA du menu Outils.
Le tiroir mobile du deckbuilder conserve aussi désormais le focus après une action,
et ses contrôles de quantité restent utilisables sans survol sur écran tactile.
Les 16 champs texte et 45 boutons sans nom accessible, soit 61 contrôles, sont
corrigés localement dans `/admin/articles/[id]`, mais pas encore en production.
Les routes de partage sans donnée locale réelle restent explicitement non vérifiées.

Fichiers ajoutés ou modifiés pour ce point :

- `src/app/decks/page.tsx` ;
- `src/app/decks/decks-progressifs.tsx` ;
- `src/app/api/decks/route.ts` ;
- `src/lib/deck-listing.ts` ;
- `src/lib/deck-listing-params.ts` ;
- `src/lib/deck-listing.test.ts`.

Le serveur local répond en HTTP 200 et les contrôles visuels ont été réalisés avec
Playwright. Aucun commit, push, reset, seed ou changement de donnée brute n'a été
fait par cette reprise d'audit. Après le dernier changement : ESLint ciblé sans
erreur et avec 3 avertissements `no-img-element` préexistants, TypeScript vert,
22 fichiers et 140 tests verts, `npm run verify`
vert avec 52 pages générées, et `git diff --check` vert.

## Session du 22 août 2026 : audit de la collection

L'audit de la collection a trouvé puis corrigé les points suivants :

- la recherche et les filtres d'un classeur restent visibles sur mobile ;
- le filtre « Manquantes » conseille l'impression CardNexus la moins chère ;
- un import Piltover ou un lot invalide est refusé avant toute écriture ;
- un verrou PostgreSQL empêche deux créations en même temps de dépasser la
  limite de classeurs ou de créer deux classeurs par défaut ;
- les actions sur les classeurs montrent leur échec et le rapport d'import reste
  affiché jusqu'à l'actualisation demandée par le joueur ;
- l'achat refuse un deck si une carte manque en base ou dans le catalogue
  CardNexus, au lieu de créer un panier incomplet ;
- les appels CardNexus ont une limite de dix secondes et leurs réponses sont
  vérifiées ;
- la couverture d'un deck refuse les lots hors bornes et affiche un bouton
  « Réessayer » si son calcul échoue.

Le cache des listes CardNexus peut encore créer deux listes lors de deux premiers
clics simultanés sur le même deck. L'effet se limite à un doublon sur le compte
CardNexus ; aucune carte ni commande n'est perdue. Garder ce point tant que le
quota de listes ne pose pas de problème.

Correctif ajouté après contrôle du deck Zhao Jia 231937 : CardNexus suffixe les
noms des impressions cosmétiques. Le choix du prix passe par la liste blanche
partagée de `card-printing.ts` (`Alt`, `Alt Art`, `Alternate Art`, `Metal`,
`Overnumbered`, `Signature`, `Starter`, `Ultimate`). Kayle conseille
donc l'impression normale à 0,18 € au lieu de celle à 150 €. Les suffixes de
jeu, comme `Recruit (DE)`, restent distincts.
Test : `npx vitest run src/lib/cardnexus.test.ts` (23 tests verts).

Les listes CardNexus demandent maintenant les cartes en anglais. Vendetta n'existe
pas encore en français, donc le choix précédent pouvait produire un panier
incomplet. Repasser la constante `LANGUE` de `src/lib/cardnexus.ts` à `fr` quand
toutes les extensions jouées seront disponibles en français.
