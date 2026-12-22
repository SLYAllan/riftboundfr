<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Ce fichier est la source unique

**Tout le fond est ici** : règles de travail, architecture, commandes, conventions,
et les outils propres au dépôt (dernière section). `CLAUDE.md` ne fait que l'importer
(`@AGENTS.md`). Le découpage date du travail à deux avec Codex, arrêté le 7 octobre
2026 ; il reste parce qu'une seule source suffit. **Toute nouvelle consigne va ici**,
jamais dans `CLAUDE.md`.

Autres portes d'entrée : `HANDOFF.md` (état du chantier, ce qui est cassé, pièges) ·
`docs/PROJET.md` (le projet en entier) · `docs/README.md` (index des docs et carte
des données) · `.hermes/PROJECT.md` (brief court pour l'orchestrateur).

# Vérifier, jamais deviner

**L'outil existe déjà. Cherche-le avant d'en écrire un.** Avant de produire quoi que
ce soit (visuel, export, script), lister ce que le site fait déjà et s'en servir. Ne
jamais créer un nouveau rendu quand une route, un composant ou un script couvre le
besoin : le résultat ne ressemblera pas au reste du site et sera à jeter.

- **Prix et achat d'un deck** → `src/lib/cardnexus.ts`, et lui seul. Il porte les
  liens affiliés (identifiant de partenaire Impact) : un lien CardNexus écrit à la
  main ailleurs est un lien non tracké, donc une vente perdue en silence.
  Prix affichés = `data/prices/card-prices.json`, relevé par `npm run sync-prices`,
  puis relevé à nouveau par le serveur lui-même une fois par jour, en mémoire
  (`releverEnFond`, qui demande `CARDNEXUS_API_KEY` dans Coolify).
  Le prix retenu est **l'impression la moins chère du même nom** : une decklist qui
  cite une surnumérotée ne fait pas payer la surnumérotée.
  Le fichier reste le point de départ d'un conteneur neuf : le refaire à chaque sortie
  de set, sinon une clé morte fait disparaître le bouton d'achat de tout le set en
  silence. `/api/health?achat=1` rend 503 si les dernières listes du set en cours n'ont
  plus de lien, à pointer depuis la supervision. La clé est dans `.env.prod.local`, pas
  dans `.env` : `CARDNEXUS_API_KEY="$(sed -n 's/^CARDNEXUS_API_KEY=//p' .env.prod.local | tr -d '\r\"')" npm run sync-prices`.
  Panier prêt à payer = `lienAchatDeck(cartes)`, un vrai lien écrit par la page
  (et `lienManquantes` de `/api/collection/coverage` pour les cartes qui manquent).
  Pas de formulaire ni de `window.open` : sur iPhone, Safari met en pause la page
  d'origine et l'onglet restait vide. `/api/cardnexus/panier` ne sert plus
  qu'aux anciens liens.
  **Pas de nouvelle fonction bâtie sur le prix** (choix d'Allan, 22 septembre
  2026 : ni valeur de collection, ni historique, ni comparateur d'échange), sauf
  le prix des cartes manquantes d'un deck, via CardNexus, et `/guides/decks-pas-chers`
  (demandée par Allan le 19 novembre 2026 : la liste la moins chère de chaque Légende
  parmi les 16 premiers d'un tournoi du set en cours, sans carte interdite).
- **Images de deck** → `GET /api/decklist-image?slug=<slug>` (aussi `?code=`,
  `?share=`), publique, serveur dev lancé. C'est **le** visuel de deck.
  Carré **2000x2000** par défaut, `&format=story` pour le 9:16 **1620x2880**
  (dimensions dans `FORMATS`, `src/app/api/decklist-image/route.tsx`).
  `&format=apercu` rend l'image large **1200x630** des aperçus de lien (Discord, X) :
  l'illustration de la Légende, la place et quatre cartes clés. C'est elle que les
  pages de deck posent en `og:image`, pas le carré, qui pèse 4,4 Mo et coûte 5 à 7 s.
  Rendu à plat paysage 2258x1518 = `generateDeckImage` de
  `src/lib/export-image.ts`, déclenché par le bouton « Exporter » d'une page deck.
  **Une seule exception, acceptée par Allan le 28 novembre 2026 : l'écran decklist de
  l'overlay** (`/overlay/<jeton>/decklist`), parce qu'OBS demande une page animée,
  calquée sur le stream officiel. Ses règles sont dans `src/lib/overlay-decklist.ts`,
  ses cartes passent par `resolveDeckCards`. Tout autre visuel de deck reste
  `/api/decklist-image`.
- **Visuels de la boutique** (gabarits Photoshop des photos produit et des bannières, bannières
  fournies dans l'admin, tuiles des rayons) → `python -X utf8 scripts/gen-visuels-boutique.py`,
  jamais retouchés à la main. À relancer à chaque set : l'éventail du rayon Cartes montre le
  set en cours (choix d'Allan, 7 décembre 2026 : plus de vieilles Légendes). Aucun texte dans ces images : la tuile écrit langue, extension et précommande, et
  le titre d'une bannière est du HTML (`src/app/boutique/banniere.tsx`). Un visuel fourni de
  plus s'ajoute au script ET à `VISUELS_BANNIERE` (`boutique.ts`), qui valide aussi l'adresse
  d'une image de bannière (`lireBanniere`).
- **Visuels de tier list** → `scripts/gen-tierlist-image.mts`, voir
  `content/tweets/README.md`.
- **Décors de l'overlay** (`public/stream/decor*.webp`, `gabarit*.psd`) →
  **ne jamais les retoucher à la main : `src/lib/overlay-decor.ts` porte le dessin et
  les cases que le code remplit**, et `npm run gen:decor` en tire les images et les deux
  gabarits Photoshop (demande `pip install psd-tools`). Le script relit les PSD et sort
  en 1 s'ils s'écartent du décor. La routine écrit l'empreinte du dessin
  (`overlay-decor.empreinte.json`) en dernier, une fois les PSD refaits :
  `overlay-decor.test.ts` échoue tant qu'une case ou un trait a changé sans que les
  images et les gabarits aient été refaits. Sans `psd-tools`, elle s'arrête donc en
  erreur et le test reste rouge : c'est voulu. Ne pas corriger l'empreinte
  à la main. `cartes_gauche.webp` et `cartes_droite.webp` restent
  les dessins d'Allan, à taille réelle : `placementCartes` (même fichier) dit où
  l'overlay les pose, et les gabarits les montrent en repère à cette place. Changer
  la taille des cartes fait donc échouer le test de l'empreinte jusqu'au prochain
  `gen:decor`. Toute échelle autre que 1 étale le trait doré du cadre : le complet
  affiche donc `cadre_cartes_*.webp`, que `gen:decor` reconstruit net à la bonne taille.
  Les gabarits ont des calques nommés en anglais, un par pièce dorée (`calquesGabarit`). Un décor envoyé par un streamer se pose à la place du nôtre : il
  doit partir du gabarit, et changer une découpe décale ceux déjà en ligne.
- **Deux versions de l'overlay jusqu'au 1er décembre 2026** → `src/lib/overlay-version.ts`
  (demande d'Allan, 15 novembre 2026). Le lien collé dans OBS garde l'ancienne version ;
  `?version=2` montre la nouvelle, pour préparer sa scène ; à la date, le même lien
  bascule tout seul. L'ancienne est `overlay-v1.tsx`, copie de `main` qu'on ne corrige
  pas, avec son `fit-text-v1.tsx`, sa feuille de style et ses images (pastilles,
  `points/`, `test.webp`, `layout_sanscam.webp`, `compact.webp`, `Chrono.webp`,
  `layout*.psd`). **Toute retouche de l'overlay se fait dans la nouvelle**
  (`overlay-full.tsx`). La nouvelle a ses propres cases de décor (genres en `2` de
  `overlay.ts`), remplies depuis le bandeau du tableau de bord : un décor envoyé pour
  l'ancienne part de l'ancien gabarit et n'y passe pas. Après la bascule, le tableau de
  bord écrit dans ces cases ; supprimer alors l'ancienne version, ce module, le bandeau
  et les cases d'origine.
- **Habillage de stream** → **toute vérification passe par OBS, pas par le
  navigateur, et sans qu'Allan ait à le demander.** C'est le seul endroit où l'on
  voit la transparence composée et le vrai rendu. OBS expose un WebSocket sur
  `ws://127.0.0.1:4455` ; le mot de passe est dans `server_password` de
  `%APPDATA%/obs-studio/plugin_config/obs-websocket/config.json` (relevé sur OBS 32),
  Node 24 a `WebSocket` en natif, et `GetSourceScreenshot` sur la source navigateur
  rend l'image. `PressInputPropertiesButton` avec `refreshnocache` recharge la source
  avant la capture. Une source hors antenne rend une capture vide, sans erreur. Se fier
  au port, pas aux fichiers de réglages : OBS peut ne les écrire qu'en quittant.
  Une mesure dans le navigateur ne prouve rien toute seule : elle sert à trouver,
  la capture OBS sert à conclure. Ne jamais changer l'état de l'habillage
  d'Allan pour prendre une capture : le lui demander.

**Ne pas deviner un format, un nom ou un chemin : vérifier dans le code ou demander.**
Une supposition non vérifiée coûte plus cher que la question. Si la vérification est
impossible, le dire et s'arrêter — ne pas livrer une approximation.

# Intégrité des données decklists

**N'invente jamais une decklist, un deck, un résultat ou des cartes.** Si la donnée
réelle (riftdecks / scrape brut dans `data/raw-scrapes/`) n'existe pas ou n'est pas
vérifiable, **écarte ou supprime** le deck — on ne publie jamais de données fausses ou
incertaines. Mieux vaut un deck manquant qu'un deck faux.

- Toujours sourcer les cartes depuis le scrape brut réel ; jamais "de mémoire" ni par
  inférence d'archétype.
- Ne pas "compléter" un deck partiel : si riftdecks affiche "Missing / Not available",
  le deck n'a pas de liste → on ne la fabrique pas.
- **Avant tout seed/publication**, lancer le validateur :
  `python -X utf8 scripts/validate-decklists.py`. Il sort en 1 sur quatre cas : une
  decklist qui ne correspond pas à sa source brute (= fabrication), une liste
  Vendetta ou Radiance incomplète (66 cartes, réserve de 10 comprise), un fichier
  illisible, et une liste sans source brute qui n'est pas au relevé
  `data/decklists-inverifiables.json`. Ce relevé fige les
  1 159 listes importées avant les scrapes ; `--ecrire-releve` le refige, jamais
  pour faire taire un refus — une liste neuve sans source se source ou se supprime.
- Les articles Top 8 avec decklists codées en dur (`prisma/seed-top8-articles.ts`)
  doivent refléter le scrape fidèle, pas une couche approximée.

# Automatismes & sources de vérité (lire avant d'agir)

**Commandes one-shot** (codes de sortie réels, à lire à part : voir « Commandes ») :
- `npm run verify` → `tsc --noEmit && next build` (à lancer avant tout push ; vérifier l'EXIT).
- **`npm run maj:stats` → la routine de mise à jour des stats.** Corpus des classements,
  tier lists, fiches Légendes et chiffres pour `DECKBUILDING-RULES` (dans
  `data/deckbuilding-stats.md`, pas dans le doc), dans l'ordre.
  **Ne jamais relancer ces scripts un par un** : ils se lisent l'un l'autre, et les lancer
  dans le désordre laissait la tier list refaite mais pas les fiches, l'accueil sur un méta
  mort, et deux chiffres différents pour la même Légende sur deux pages.
- **`docs/META-KNOWLEDGE.md` et `docs/DECKBUILDING-RULES.md` se repassent à chaque tournoi
  importé, dans le commit du relevé** (demande d'Allan, 9 novembre 2026). C'est la référence
  pour construire et juger un deck. Aucun script ne s'en charge, et aucun ne doit le faire :
  les chiffres sortent de `maj:stats`, `tier-stats.mts <set|tous>`, `tables-meta.mts <set|tous>`,
  `stats-deckbuilding.mts <set>` et `cores-vendetta.mts <set> 30`, puis on relit et on écrit
  ce qui change. Sautée du 17 octobre au 9 novembre, cette passe a laissé les deux docs sans
  un mot de Radiance sur onze tournois, pendant que ce fichier disait la routine responsable.
- **`npm run maj:overlay` → la routine de mise à jour de l'overlay.** À lancer après
  chaque sortie de set, une fois `npm run sync-cards` passé. Elle relève les cartes
  chinoises (étape 1, c'est `maj:cartes-zh`), puis inventorie les Légendes de la base
  sans bannière ni icône. C'est la panne silencieuse de l'overlay : une Légende neuve
  entre dans les listes du tableau de bord, un streamer la choisit, et son cadre reste
  vide sans que rien ne le dise. Elle ne fabrique aucune image — elle dit lesquelles
  manquent — et elle sort en erreur si une entrée de `banners.ts` désigne un fichier
  absent du disque, qui est une faute de frappe et pas un visuel à dessiner.
  `-- --sec` pour un essai à blanc.
- **`npm run maj:cartes-zh` → la routine des cartes chinoises.** Relève les noms et les
  adresses d'images du figurier chinois officiel, écrit `data/cards-zh.json`, et dit ce
  qui a bougé depuis le dernier relevé. `-- --sec` pour un essai à blanc. À lancer à
  chaque sortie de set. Deux refus plutôt qu'une relève amputée, qui retirerait leurs
  images à des cartes en plein direct : une page incomplète (reçues ≠ total annoncé), et
  une relève qui a maigri de plus de 10 %. `-- --force` passe outre le second, en
  connaissance de cause.
- `npm run fix:names <doc.md>` → auto-corrige les noms Whisper (distance ≤ 2 vs DB cartes) ; `npm run validate:names` = gate (exit 1 si suspects).
- **Règles de base (`data/rules/core-rules-*.json`) → contrôlées par `bash scripts/check.sh`**, donc par
  la CI, via `src/lib/core-rules.test.ts` : aucune sous-règle collée dans sa parente, mêmes
  numéros en français et en anglais. Le 22 décembre 2026, 56 sous-règles (`135.2.b.5.a`)
  étaient collées depuis la révision du 9 octobre sans que rien ne le dise. À chaque révision de Riot,
  suivre le commentaire en tête de `src/lib/core-rules.ts`, puis lancer ce contrôle avant de committer.
- `npm run validate:decks` → garde-fou anti-fabrication decklists (voir plus haut les quatre cas de refus) ; `npm run validate:regles` = ses tests Python. Les deux tournent en CI, dans un job à part.
- Job `image` de `ci.yml` → sur `main`, construit l'image de prod et la pousse dans GHCR (`ghcr.io/slyallan/riftboundfr:<sha>` et `:main`) pour le serveur maison. Sur une PR, il la construit avec une adresse témoin pour prouver que `NEXT_PUBLIC_SITE_URL` entre dans le build. Coolify ne s'en sert pas : il construit lui-même jusqu'à la migration.

**Sources de vérité (où vit quoi) :**
- Cartes / noms canoniques → **DB cartes** + `src/lib/banned-cards.ts` (22 bans : 7 du 31 mars 2026 + 3 du 24 juillet 2026 + 2 du 18 septembre 2026 + 10 annoncés le 13 novembre 2026, en vigueur le 23) + `data/raw-scrapes/` (riftdecks). **Les liens web fournis par Allan + la DB priment sur les transcriptions Whisper pour les noms.**
- Connaissance VOD (méta, matchups, cores) → `data/video-insights/README.md` (index + hiérarchie + pipeline). Matchups = `matchups-reference.md` (source unique).
- Méta/tier/rulings → `docs/META-KNOWLEDGE.md` · règles deckbuilding/cores → `docs/DECKBUILDING-RULES.md` · par Légende → `data/fiches/*.json`.
  **Les fiches se refont par `npm run maj:stats`, jamais à la main ; les deux docs se repassent
  à chaque tournoi (voir plus haut).** Le corpus qu'ils partagent est
  `scripts/corpus-tournois.ts` : les joueurs classés d'un tournoi, pas ses decklists publiées.
  L'écart n'est pas un détail, sur Barcelone c'est 106 listes pour 2 127 joueurs, et ce sont
  ceux qui performent qui publient. `scripts/couverture-tournois.mts` dit quel tournoi est
  trop peu publié pour être mesuré.
  Une fiche ne montre ses cartes (noyau et cartes flex), ses champions et ses terrains
  que s'ils sont comptés sur le set en cours, ou à défaut sur le set précédent :
  `fiches-maj` pose alors `setDesChiffres`, que la page affiche. Sans lui, la page les
  tait : une Kai'Sa d'Origins ne joue pas les cartes de sa version Vendetta, et des
  chiffres d'un ancien set passaient pour actuels. Le repli sur le set précédent (choix
  d'Allan, 26 octobre 2026) sert au début d'un set : sur les deux premiers tournois
  Radiance, 28 fiches sur 43 perdaient leurs cartes, Viktor compris.
  **Les cartes ne se comptent que sur les tournois d'après le dernier ban** (choix
  d'Allan, 17 octobre 2026) : daté après la dernière entrée de `DATES_BANS`, et sans
  aucune liste qui joue une carte bannie (la Chine jouait encore Stacked Deck le
  19 septembre). La règle vaut pour tout set joué après le ban, en cours ou non :
  Vendetta, devenu le set de repli, la garde. **Les résultats du set en cours se
  comptent aussi depuis le dernier ban**, dès qu'il a joué un tournoi d'après (demande
  d'Allan, 30 novembre 2026), comme la tier list, `/meta` et les parts de l'accueil et
  des fiches (`partsDuSet`) : la fiche de Riven annonçait 983 joueurs quand la tier
  list d'après le ban la mettait en C. Une Légende que personne n'a jouée depuis garde
  ceux du set entier. Les lettres des fiches suivent `radianceApresBanTier` ; une
  Légende absente de celle-ci perd la sienne.
  Sous dix listes depuis le ban, la fiche garde ses résultats et tait ses cartes.
  Au lendemain d'un nouveau ban, avant tout tournoi importé, toutes les fiches du set
  en cours (celui du tournoi le plus récent de `tournament-flags.ts`) taisent leurs
  cartes : c'est voulu, l'ancien repli recomptait tout le set, carte bannie comprise.
  Le set précédent ne sert de repli que s'il est compté depuis ce même ban
  (`fiches-maj.mts`) : sans tournoi d'après, il recomptait tout et ramenait les
  cartes bannies dans les fiches.
  **Un ban annoncé ne compte dans les stats qu'une fois en vigueur.** Celui du
  23 novembre 2026 a été annoncé le 13 : `DATES_BANS` porte les deux dates (`date`
  pour la cloche, `effet` pour `scripts/apres-ban.ts`), et `BAN_ENTRIES` porte
  `effet` pour que la page d'un deck écrive « sera interdite le » jusque-là, et pour
  que le deckbuilder prévienne sans refuser (`deck-rules.ts` : une erreur bloquait la
  publication d'un deck encore légal). Les pastilles et l'étiquette « Banni »
  s'appliquent dès l'annonce, comme en septembre. Le premier `maj:stats` lancé à partir du 23 taira les cartes
  des fiches Radiance, jusqu'aux premières listes jouées sans les dix cartes.
  **Une Légende comptée sans fiche reçoit la sienne à l'étape 4 de `maj:stats`**
  (`fiches-maj.mts`, depuis le 7 novembre 2026 : Riven, la plus jouée de Radiance,
  n'en avait pas). Chiffres seulement ; la routine liste ensuite les fiches sans prose.
  **La prose d'une fiche (archétype, plan, forces, faiblesses) s'écrit dans
  `data/fiches-prose.json`, jamais dans `data/fiches/`**, puis `fiches-prose.mts
  --ecrire` la pose. Le 24 août, elle avait été écrite dans les fiches : relancer le
  script le 7 octobre ramenait le texte du 17 août. Les chiffres cités dans cette
  prose et dans les guides (`src/lib/legend-guides.ts`) se relisent dans la fiche à
  chaque `maj:stats` : moyenne du format, joueurs classés, 10 % de tête, titres.
  **L'étape 7 (`prose-ecarts.mts`) dit lesquelles relire** : un nombre de joueurs qui
  n'est plus celui de la fiche, une carte qui n'est plus jouée, une part de carte qui
  a bougé, une Légende sans guide. Le 30 novembre 2026, 32 fiches citaient les chiffres d'avant le ban sans que
  rien ne le signale. La réécriture reste à la main, par lots de cinq.
- **Tournois hexgate** → `scrape-hexgate.mts`, `parse-hexgate.mts`, `tournois-hexgate.mts`
  (détail dans `HANDOFF.md`). Une City Challenge entre à partir d'une centaine de joueurs
  (règle d'Allan du 22 septembre 2026, qui remplace la borne de 128) ; les épreuves de
  boutique `rune_competition` restent dehors. Une carte que hexgate ne nomme pas en anglais
  (`T1S-00x`, Légendes promo `SGN-…-P-SC`) fait écarter la liste : aucune source ne dit
  laquelle c'est. La liste `/api/tournaments` répond vide sans paramètre : elle demande
  `?season=all` (ou `S1` à `S5`), qui rend id, date, type et nombre de joueurs de chaque
  tournoi (vérifié le 20 octobre 2026, 169 tournois).
  **Depuis le 7 octobre 2026 (tournoi 281), hexgate écrit les Champions sans titre** :
  « Kennen » pour deux cartes différentes. Entre le scrape et `parse-hexgate.mts`, lancer
  `npx tsx --env-file=.env scripts/hexgate-sans-titre.mts <id>` : il écrit
  `data/hexgate-cartes-sans-titre.json`, que lisent la conversion et le validateur. Une
  ligne n'y entre que si l'image hexgate et le numéro désignent la même carte de la base
  (personnage et énergie compris) ; le reste sort en 1, à trancher à la main sur l'image
  de l'API, jamais sur l'énergie seule.
- **Un set que Riftcodex n'a pas encore → `npx tsx --env-file=.env scripts/sync-set-riot.mts <SET> [--sec]`**,
  depuis la galerie officielle de Riot (Radiance, `RAD`, en octobre 2026). Upsert par
  `riftboundId`, la clé de Riftcodex aussi. Il recoupe d'abord sa conversion sur les cartes
  déjà en base et en affiche les écarts. La galerie montre le texte imprimé : le relancer
  défait un errata posé en base, que `scripts/apply-errata.ts` repose (il rejoue
  tous ceux de `src/lib/errata.ts`). Puis `npm run maj:overlay` et `npm run sync-prices`.
  `--neuves` n'écrit que les cartes absentes, pour compléter un set déjà en ligne.
  Pendant des révélations, le relancer chaque jour : il nomme les cartes neuves, retouchées
  ou disparues. La lecture et la conversion sont dans `scripts/galerie-riot.ts`, testées.
  Quatre pièges de la galerie, vus le 21 décembre 2026 : sa pagination saute une carte
  quand deux homonymes tombent à cheval sur deux pages (d'où les deux passages) ; une
  signée s'y écrit `-star-` et chez nous `*` ; un jeton (`-t03`) n'entre pas en base ;
  l'effet d'un équipement est dans `effect`, que Riftcodex ne recopie pas.
- **Après `npm run sync-cards` ou la synchronisation de l'admin, rejouer deux scripts** :
  `scripts/apply-errata.ts` et `scripts/effets-equipement.mts` (`--sec` pour un essai à
  blanc). Riftcodex remet le texte imprimé, et celui d'un équipement sans son effet.
- **Cartes chinoises (images et noms) → `data/cards-zh.json`, écrit par `npm run maj:cartes-zh`.**
  Riftcodex n'a aucune notion de langue : ni locale, ni traduction dans son OpenAPI. La
  source est le **figurier officiel de l'éditeur chinois**,
  `lol-api.playloltcg.com/xcx/card/searchCardCraftWeb` (adresse trouvée dans le
  `js/request/request.js` de playloltcg.com, elle n'est documentée nulle part). Il rend
  le nom et l'adresse officielle de l'image de chaque carte, tous sets confondus, et les
  images sont servies depuis son CDN : rien n'est réhébergé. **Rien n'est composé à la
  main** : un nom n'est retenu que si l'énergie et la puissance concordent avec notre
  carte, sinon il est jeté ; ce qui manque reste en anglais, jamais en approximation.
  La limite qui reste : ces cartes sont en chinois **simplifié** (aucune source en
  traditionnel n'existe), alors que l'interface de l'overlay est en traditionnel.
- Architecture, commandes vérifiées et conventions → **plus bas dans ce fichier** · état du chantier et pièges → `HANDOFF.md` · index des docs → `docs/README.md` · le projet en entier → `docs/PROJET.md`.

**Réflexes :**
- **Coupler le nouveau à l'ancien** : recouper toute donnée importée contre les sources ci-dessus avant de la figer ; ne jamais traiter une info isolément.
- **Agents/Workflow par vagues de 3-4 max** (jamais plus → rate-limit API). Pas 2 gros workflows en même temps.
- **Déléguer par défaut** : le gros du travail (lecture, recherche, scrape, parse, édition mécanique) part à une vague de workers `pi` sur DeepSeek — voir le skill `delegate-wave`. Tu ne fais plus que découper, relire chaque diff et trancher. Ce qui reste chez toi : le jugement, l'intégrité des decklists, la base de prod, la sécurité. La porte reste `npm run verify`, lancée par toi. Plusieurs workers sur un même fichier : chacun écrit des propositions (`ancien`, `nouveau`, `source`) dans un JSON à part, et toi tu les appliques par script, en refusant un passage introuvable. Relire chacune : sur les guides, le 7 octobre, un worker gardait l'ancienne moyenne du champ et rangeait un bon chiffre parmi les faiblesses.
- Contenu **site** rendu : **pas de tiret cadratin (—)**, terminologie FR officielle. Docs internes (META/DECKBUILDING/video-insights) : em-dash toléré.

---


# Riftbound France — repère technique

Site francophone du jeu de cartes Riftbound : base de cartes, decks de tournoi,
tier lists, articles, deckbuilder, collection, habillage de stream.
En production sur https://riftboundfrance.fr.

Les règles de travail (ne jamais deviner, ne jamais fabriquer une decklist,
sources de vérité) sont plus haut. Ce qui suit décrit la machine.

## Deux règles de rangement et un piège

- La logique métier vit dans `src/lib/`, jamais dans une page : une page assemble.
- `public/` ne reçoit que des fichiers servis tels quels.
- Le paquet `shadcn` n'est plus installé depuis le 10 novembre 2026 : il ne servait
  qu'à deux variantes CSS (`data-open`, `data-closed`), recopiées dans `globals.css`.
  `npx shadcn add` marche toujours ; un composant ajouté qui emploie une autre variante
  de `shadcn/tailwind.css` doit l'apporter avec lui.

## Où vit la logique métier

Tout est dans `src/lib/`. Les points d'entrée qui comptent :

- **`deck-cards.ts` — passage unique entre un code de deck et les cartes en base.**
  `resolveDeckCards` est le seul chemin autorisé. Le bloc était copié dans quatre
  fichiers, chacun avec le même défaut (une carte introuvable disparaissait en
  silence). Ne jamais refaire la requête carte à la main : la fonction rend les
  cartes trouvées **et** la liste `missing`.
- **`deck-listing.ts` et `deck-listing-params.ts` — passage unique de `/decks`.**
  Ils portent la recherche, les filtres, les tris et les lots de 18. La page sans
  catégorie montre tous les decks publiés ; seul `cat=bestof` force
  `featured: true`. Ne pas remettre le filtre implicite
  `tournamentContext: null OR featured: true` : il cachait tous les decks
  Vendetta et vidait les liens venus de `/legendes`. `placement` est du texte en
  base ; le tri passe par `comparerPlacements`, sinon `10th` précède `2nd`.
- **`sets-cartes.ts` — les sets que le visiteur filtre** sur `/cartes` et dans le
  deckbuilder, et les codes des promos. Un set s'y ajoute avant son import : le filtre de
  `/cartes` ne montre que les sets qui ont des cartes en base. Rien à voir avec les sets
  de tournoi, juste en dessous.
- **`tournament-order.ts` — le set en cours.** `ORDRE_SETS` range les sets de
  tournoi du plus récent au plus ancien ; son premier, `SET_EN_COURS`, ouvre
  l'accueil, `/decks`, `/meta` et la routine `maj:stats`. Un nouveau set s'ajoute
  en tête, et rien d'autre : il était écrit en dur à huit endroits.
- `deck-code.ts` / `deck-codec.ts` — lecture d'une decklist en texte, et
  encodage/décodage du code court partagé dans les URL `/d/<code>`.
- **`card-keywords.ts` — passage commun des filtres de mécaniques.** Le
  deckbuilder et `/cartes` lisent tous les deux les mots-clés officiels, l'XP et
  les déclencheurs depuis ce fichier, puis affichent le même menu
  `src/components/keyword-filter.tsx`. Ne pas recopier le parseur ou le menu dans
  une page.
- `card-printing.ts` — un nom de carte a plusieurs formes (apostrophe, virgule,
  suffixe de variante). `findCard` et `normalizeCardName` réconcilient tout ça.
- `auth.ts` / `session.ts` — deux sessions distinctes, deux cookies :
  `riftbound_admin` pour le back-office (7 jours), `riftbound_session` pour le
  compte Discord (30 jours). **Un seul module les signe et les vérifie :
  `jeton-signe.ts`.** Elles partagent `SESSION_SECRET` et le même format : le type
  d'un jeton se lit dans son contenu (préfixe `admin:`), jamais dans le nom du
  cookie. Jusqu'au 31 octobre 2026, la session d'un membre recopiée dans le cookie
  admin ouvrait le back-office. Aucun repli si le secret manque : le code lève.
- `prisma.ts` — client unique (`globalThis` en dev pour survivre au rechargement).
  `safeQuery(fn, fallback)` sert aux pages qui doivent s'afficher même si la base
  répond mal.
- `i18n.ts` (client) et `i18n-server.ts` (serveur) — **ne pas fusionner** :
  `next/headers` n'existe pas côté client, et les mélanger casse tout le site au
  chargement. Le dictionnaire `i18n-en.ts` est indexé **par le texte français
  lui-même**, donc une phrase non traduite retombe sur le français.
  **La prose des articles vit dans un second dictionnaire**, `i18n-articles-en.ts` :
  un seul paragraphe d'article pèse plus que dix phrases de menu, et les mélanger
  rend `i18n-en.ts` illisible. Ce fichier est engendré, jamais écrit à la main —
  les clés sont relues depuis les blocs en base par un script `gen-i18n-article-*`,
  parce qu'une clé retapée avec une apostrophe droite au lieu d'une courbe ne
  trouve rien et laisse le paragraphe en français, sans erreur.
  Les cartes d'article de l'accueil, de `/articles` et les articles liés doivent
  aussi passer leur titre et leur chapô dans `traduire` : traduire la page seule
  laisse encore le titre français dans ces listes.
  **Le chinois traditionnel est un troisième dictionnaire**, `i18n-zh.ts`, servi sous
  `/zh`. Il ne couvre que l'overlay : sa page, le tableau de bord, le compagnon et la
  barre de navigation. Le reste du site sort en français sous `/zh`, d'où le `noindex`
  posé par le middleware sur tout `/zh` — la même page à deux adresses, dans la mauvaise
  langue, n'a rien à faire dans un index. Le choix de langue n'est pas dans la barre du
  site : il vit dans les réglages du tableau de bord de l'overlay, parce que c'est là
  qu'on copie les liens OBS et compagnon, qui portent le préfixe de la page.
  `src/lib/i18n-zh.test.ts` échoue si une phrase de l'overlay perd sa traduction.
- **`cards-zh.ts` — passage unique des cartes chinoises.** `imageChinoise(riftboundId)`
  et `nomChinois(nom)`. La clé est le `riftboundId`, jamais `set` + `collectorNumber` :
  dans Vendetta les cartes des decks de départ (`ven-sp4-006`) portent aussi les numéros
  1 à 4, et « VEN numéro 1 » rendait Kai'Sa, Survivor au lieu de Baccai Sandspinner. Le
  suffixe fait partie de la clé (`116a` art alternatif, `229*` surnuméroté) : le figurier
  chinois numérote pareil. Les champs de bataille sont exclus des images : l'éditeur
  range ces cartes paysage dans un fichier portrait, tournées d'un quart de tour, et leur
  texte chinois s'affichait à la verticale dans le cadre. Leur nom, lui, est bien traduit.
  Les noms passent par `/api/cards/noms-zh` et le hook `use-noms-zh`, lus par l'overlay,
  le tableau de bord et le compagnon : les listes déroulantes affichent le nom chinois et
  gardent le nom d'origine en valeur, qui seul retrouve la carte en base.
- `collection.ts` / `collection-server.ts` — même découpage client/serveur.
- **`banners.ts` — bannière et icône d'une Légende, par nom de champion.** `cleLegende`
  porte la règle de clé (le nom avant la virgule) et se partage avec la routine
  `maj:overlay` : recopiée là-bas, elle aurait fini par diverger et l'inventaire aurait
  déclaré complet un cadre resté vide. Une Légende absente des deux tables n'affiche
  rien, en silence.
- `banned-cards.ts`, `bans.ts`, `core-rules.ts`, `domains.ts`,
  `tournament-flags.ts`, `errata.ts` — règles du jeu et métadonnées de
  tournoi codées en dur, relues par plusieurs pages.
- **Ajouter un type de bloc d'article demande quatre retouches**, comme `event`
  pour l'overlay : le type dans `src/types/index.ts`, le rendu dans
  `article-block-renderer.tsx`, la liste blanche de `admin-validation.ts`, et
  `admin/block-editor.tsx`. La liste blanche refuse les types inconnus : en
  oublier une fait répondre « type inconnu » à tout enregistrement depuis
  l'admin, alors que la page publique, elle, s'affiche très bien.
- **`deck-publication.ts` — passage unique pour publier un deck communautaire.**
  `verifierCodeDeck` décode le code, résout les cartes par `resolveDeckCards` et
  rejoue `erreursDeck`. Trois règles décidaient qu'un deck était valide : celle du
  deckbuilder, celle du bouton « Publier » (plus courte), et celle de l'API, qui
  lisait trois compteurs déclarés par le navigateur et les ignorait s'ils
  manquaient. Ne jamais recompter côté serveur autrement qu'ici.
- **`json-ld.ts` — le seul échappement d'un bloc JSON-LD.** Le motif vivait dans
  six pages et l'une écrivait `"<"` avec un seul antislash, qui ne remplace
  rien. `urlLangue` et `langueSchema` posent l'adresse et la langue du schéma
  depuis la langue rendue : ils étaient figés en français, y compris sous `/en`.
- **`apercu.ts` et `apercu-image.tsx` — les aperçus de lien** (ce que Discord et X
  affichent quand on colle une adresse). `completerApercu`, appelée par `metaTraduite`,
  complète ce qu'une page n'a pas dit : sans elle, une page qui ne pose que son titre
  s'affichait avec le titre de l'accueil, et X lisait « Riftbound France » partout.
  Les images, en 1200x630 et au même gabarit (texte sombre à gauche, visuel à droite),
  sortent de `apercu-image.tsx` par les fichiers `opengraph-image.tsx` des fiches
  Légende, des tournois, des fiches carte et de la tier list. Trois pièges déjà payés :
  une page qui a son fichier `opengraph-image` ne pose pas `images` dans son
  `openGraph`, sinon la balise sort en double ; un `twitter-image.tsx` ne réexporte ni
  `runtime` ni `dynamic`, le build le refuse ; une image sans paramètre dans son adresse
  (la tier list) est dessinée au build si elle n'est pas `force-dynamic`, quand la base
  n'est pas joignable dans Docker. `robots.ts` n'ouvre `/api/decklist-image` qu'aux
  robots d'aperçu, jamais aux moteurs de recherche. Les polices des images sont dans
  `public/fonts/` (Rubik et Plus Jakarta Sans, en TTF : next/og ne lit pas le WOFF2).
- **`notifications.ts` — la cloche de la barre.** Elle ne stocke rien : tout se
  recalcule à la lecture depuis les commentaires, les j'aime et les votes. Le seul
  état est `User.notificationsVuesLe`. Elle ne peut pas vivre dans le panneau
  déroulant mobile, qui porte `overflow-y-auto` et rogne son menu.
- `export-image.ts` — rendu paysage 2258x1518 dans un canvas côté navigateur,
  déclenché par le bouton « Exporter » d'une page de deck.
- **`banned-cards.ts` et `bans.ts` — les listes injouables.** `cartesInterdites`
  nourrit la pastille (`src/components/pastille-interdite.tsx`) sur `/decks`, les
  pages de tournoi, les best-of et la fiche Légende ; `interdictionsParDate` date
  l'encadré de la page deck ; `/decks?legales=1` les écarte. Une liste injouable
  reste telle qu'elle a été jouée : on la signale, on ne la retouche pas. Un test
  tient `BAN_ENTRIES` et `BANNED_CARD_NAMES` d'accord : une carte bannie s'ajoute
  aux deux.
- **`listes-classees.ts` — les pages `/guides/apres-ban` et `/guides/decks-pas-chers`.**
  Règles pures et testées (bilan du ban par Légende, listes d'après le ban, deck le
  moins cher par Légende) ; le chargement est dans `listes-classees-serveur.ts`.
  Les deux pages se remplissent seules à chaque tournoi importé et lisent le dernier
  ban de `DATES_BANS` : rien à réécrire au prochain ban. La règle « tournoi d'après
  le ban » est celle de `apres-ban.ts` (déplacé de `scripts/` le 19 novembre 2026,
  `scripts/apres-ban.ts` ne fait plus que le réexporter). La ligne d'une liste
  (place, prix, « Acheter ») est `src/components/ligne-deck.tsx`, partagée avec la
  fiche Légende.
- **`decks-de-depart.ts` — la page `/guides/decks-de-depart`.** Les decks préconstruits
  vivent dans `data/decks-de-depart.json`, écrit par
  `env -u DATABASE_URL npx tsx --env-file=.env scripts/decks-de-depart.mts` depuis les
  pages officielles de Riot gardées dans `data/raw-scrapes/decks-de-depart/`. À relancer
  quand un set apporte ses decks : ajouter la page à `PAGES`. Le script sort en 1 sur une
  carte introuvable ; une faute de frappe de Riot va dans `CORRECTIONS`, une carte que
  rien ne permet d'identifier dans `INCONNUES` (« Shadowcloaked Assassin », deck Zed) et
  s'affiche telle quelle. Les listes d'Origins (Jinx, Viktor, Lee Sin) manquent : aucune
  page de Riot ne les donne. Le prix affiché est celui des cartes qui manquent pour
  jouer une liste de tournoi de la même Légende, l'exception de la règle sur le prix.
- `tier-list-perso.ts` — la tier list d'un visiteur (`/outils/tier-list`). Le
  classement vit tout entier dans l'adresse, rien en base : partager, c'est
  partager le lien.
- **`overlay-cam.ts` — passage unique pour le lien de caméra.** La règle (https
  chez VDO.Ninja, et rien d'autre) a vécu en trois exemplaires : la page
  d'habillage, le tableau de bord, et une copie à la main dans un test. La copie du
  test avait cessé de couper le son : elle validait une règle que le site
  n'appliquait plus. Ne pas la recopier, l'importer.
- `overlay-compagnon.ts` — clé du lien compagnon, `HMAC-SHA256(SESSION_SECRET,
  "compagnon:" + jeton)`. Le jeton seul ne doit pas suffire à écrire : il est collé
  dans OBS et finit lu par un viewer. Rien à stocker, et « Nouveau lien » tue
  l'ancien partage en même temps que le jeton.
- **Le match suivant se prépare sans toucher au direct.** Après la dernière
  manche, le compagnon garde le résultat dans l'overlay et ouvre le formulaire
  avec les anciennes données. Les changements restent sur le téléphone jusqu'à
  « Lancer la partie », qui envoie les nouveaux joueurs, decks et scores d'un
  coup. Ne pas vider l'overlay au clic sur « Préparer le match suivant ».
- `overlay-server.ts` — `saveState(userId, patch)` pour le tableau de bord,
  `saveStateByToken(token, patch)` pour le compagnon. **Toujours un PATCH, jamais
  l'état entier** : les deux écrivent en même temps, le dernier arrivé écraserait
  ce que l'autre vient de changer.
- **`overlay-envoi.ts` — la file d'envoi vers l'habillage**, tableau de bord et
  compagnon compris. Un seul envoi en vol : deux POST peuvent arriver dans le
  désordre et l'ancien écrase le neuf en base. Le paramètre `combiner` dit quoi
  faire de deux envois en attente — remplacer (état entier) ou fusionner (patchs).
  Elle a existé en deux exemplaires pendant un jour et avait déjà divergé : ne pas
  en réécrire une troisième.
- **`src/hooks/use-listes-overlay.ts` — le chargement des Légendes, des champs de
  bataille et des champions.** Porte les trois règles ci-dessus (`r.ok`, forme,
  échec visible) plus l'annulation de la requête en cours quand la Légende change,
  sinon la réponse lente arrive en dernier et affiche le mauvais deck.
- **Les écrans du stream** (`/overlay/<jeton>/casters`, `/decklist?joueur=1|2`), une
  source OBS chacun, pilotés par `src/app/profil/overlay/ecrans-stream.tsx`. Leur
  géométrie et leur décor vivent dans `overlay-ecrans-decor.ts` (mesurés sur la VOD
  du RC Europe, comme `overlay-decor.ts`) ; `gen:decor` en sort les images et les
  gabarits. L'entrée se rejoue sur `obsSourceActiveChanged` (`use-entree-obs.ts`),
  pas sur la visibilité : l'aperçu du mode studio la jouerait hors antenne.
- **`lireEtatStocke` — l'état lu en base, remis à la forme du jour.** Tout lecteur
  passe par lui (`getStateByToken`, la page du tableau de bord) : l'état brut d'un
  streamer qui n'a rien sauvé depuis un champ neuf n'a pas ce champ, et l'écran qui
  le lit tombait au chargement.
- **`overlay-metagame.ts` — l'écran metagame.** Les Légendes d'un tournoi se lisent sur
  l'API publique d'UVS (celle du locator, non documentée) : `deck_defining_card` dans les
  appariements de la première ronde suisse (le champ) et le classement de la dernière
  (la conversion, coupe lue sur `rank_required_to_enter_phase` quand `top_cut_size` est
  vide). Le navigateur ne peut pas l'appeler (pas de CORS) : `overlay-metagame-serveur.ts`
  relève côté serveur et garde le tournoi une minute en mémoire. En panne, l'écran garde
  ses chiffres et le tableau de bord dit pourquoi ; sans relevé, la saisie à la main.
  **Pas vérifié depuis le serveur de production** : Cloudflare peut y bloquer l'appel.
- `overlay.ts` — `secondesChrono` rend les secondes affichées, négatives quand le
  chrono passe zéro. `echelleTexte` dit de combien réduire un texte de l'overlay :
  `FitText` compte les caractères, et sur deux lignes il faut compter les mots, sinon le
  dernier part en « … ». `montrerCarteDuCote` pose une carte à gauche ou à droite et la
  retire de l'autre liste : boutons, glisser-déposer et flèche du tableau de bord y passent. **Ajouter un champ à `event` demande trois retouches** : le
  type dans `overlay.ts`, `normaliserEvent` juste en dessous, et la liste blanche
  de `overlay-validation.ts`. Cette liste refuse les champs inconnus : un champ
  oublié là fait répondre 400 à toute écriture du tableau de bord.
  **Couleurs des points** (`couleurPoint`, `couleurChiffres`) : sans couleur, l'or et le
  blanc de la retransmission officielle (`COULEURS_POINTS`). La rangée est dessinée dans
  le composant `Points`, plus aucune image. `encreSur` choisit le chiffre posé sur un
  point marqué, tant que le streamer n'a pas fixé le sien.
  **Le classement** (`classement`, texte libre, la pastille s'élargit avec lui) suit le joueur : tableau de bord et
  compagnon l'écrivent. Sans le champ côté compagnon, celui du match d'avant restait à
  l'écran sous le pseudo du nouveau joueur.

## Points d'entrée

- **`src/proxy.ts`** tourne avant toute page. Il fait quatre choses :
  1. refuse les écritures API cross-origin (403), sauf `/api/ext/*` : l'extension
     Cardmarket de la boutique écrit depuis `chrome-extension://` avec un jeton en
     Bearer, jamais un cookie, et un site tiers ne peut donc rien y forger ;
  2. réécrit `/en/...` vers la page française et pose les en-têtes `x-langue` et
     `x-chemin` que lit `i18n-server.ts` — aucune page n'est dupliquée. Un lien
     construit à la main (`${origin}/overlay/…`) rate ce préfixe : passer par
     `useLien`, sinon un streamer anglophone copie un lien français et ses joueurs
     se retrouvent avec un compagnon en français. Les tests de chemin du
     middleware travaillent sur `cheminNu`, sans le préfixe ;
  3. pose les en-têtes de sécurité et la CSP ;
  4. élargit la CSP pour `/overlay/` seulement (iframe VDO.Ninja + images de
     n'importe quel hôte). Ne pas élargir ailleurs. Une exception, pour l'aperçu en
     direct du tableau de bord : les pages `/overlay/` acceptent d'être encadrées par le
     site seul (`frame-ancestors 'self'`, `X-Frame-Options: SAMEORIGIN`), et seul
     `/profil/overlay` peut encadrer le site (`frame-src 'self'`). `proxy.test.ts` le tient.
     La page de scan de la boutique (`/scan`) a la sienne : la caméra
     (`camera=(self)`) et jsDelivr, d'où tesseract.js tire son moteur.
- **`src/app/layout.tsx`** — coquille du site, `metadataBase`, polices, analytics.
- **`entrypoint.sh`** — démarrage du conteneur : `node migrate.mjs` puis
  `node server.js`. **Deux échecs, deux codes de sortie** : sortie 1 = schéma vide
  ou incomplet, bloquant (aucun redémarrage ne le répare, il faut un
  `prisma db push`) ; sortie 2 = vérification impossible, toléré (c'est l'accroc
  DB passager qui avait mis le site à terre en boucle de redémarrage le 16 août).
  L'image porte un `HEALTHCHECK` qui appelle `/api/health`, lequel interroge la base.

## API

- `/api/v1/*` — API publique en lecture seule (cartes, decks, tier list).
- `/api/admin/*` — écriture, protégée par le cookie `riftbound_admin`.
- `/api/auth/*` — OAuth Discord, session, profil.
- `/api/collection/*`, `/api/community-decks/*`, `/api/comments/*` — espace
  connecté.
- **`/api/decklist-image`** — le visuel de deck, généré par `next/og`.
  Paramètres : `?slug=`, `?code=` ou `?share=`, plus `?format=story`.
  Carré **2000x2000** par défaut, `story` = **1620x2880** (9:16),
  `apercu` = **1200x630** pour les aperçus de lien.
  Ne jamais écrire un autre rendu d'image de deck.
- `/api/overlay/*` — état de l'habillage de stream, adressé par jeton.
  `/api/overlay/<jeton>/decklist?joueur=1|2` et `/api/overlay/<jeton>/metagame` servent
  les écrans du stream (cartes résolues en base, relève du tournoi UVS).
  `/api/overlay/[token]/compagnon` écrit sans session Discord : la clé du lien de
  partage voyage en en-tête `x-cle-compagnon`, pas dans l'adresse, pour ne pas
  s'écrire dans les journaux du serveur à chaque point marqué.
- `/api/image-proxy` — sert les images distantes en respectant la CSP.

## Boutique

Vente du stock d'Allan (micro-entreprise UwUTCG), fusionnée dans `main` le 6 décembre 2026
et ouverte au public en production à la mi-décembre. État, décisions et ce qui reste :
`PROGRESS-BOUTIQUE.md`. Ce qui sert à travailler dessus :

- **Règles pures et testées : `src/lib/boutique.ts`.** Canal d'un article et bouton
  affiché (`actionArticle`), stock (`stockDisponible`), panier relu côté serveur
  (`verifierPanier`), tuiles et filtres de la vitrine, code collector du scan,
  CSV CardNexus, lignes de l'extension. Le navigateur l'importe aussi : rien qui lise
  le disque ou la base n'y entre.
- **Commandes : `src/lib/boutique-serveur.ts`.** Réservation dans une transaction,
  Stripe Checkout, webhook idempotent (`StripeEvent`), facture au paiement
  (compteur sans trou dans `ShopSettings`), remboursement, précommandes, mails.
  `scripts/boutique-essai-webhook.mts` rejoue un paiement en local sans compte Stripe.
- **Suivi d'une commande sans compte : `/boutique/commande`.** Ouverte par le lien des
  mails (clé HMAC de `cleCommande`), ou retrouvée par numéro de facture ET mail, avec une
  limite d'essais : les numéros se suivent. Les étapes affichées sur cette page et sur la
  page de remerciement sortent de `etapesCommande` (`boutique.ts`), une seule fois.
- **Stock hors paiement : `src/lib/boutique-stock.ts`** (jetons, lot de scan, import
  CSV et Cardmarket). Vitrine chargée une fois par requête : `boutique-vitrine.ts`.
- **Liens CardNexus de la boutique : `lienArticleBoutique` dans `cardnexus.ts`**, comme
  tous les liens affiliés. L'identifiant de partenaire y reste en dur ; il n'y a pas
  de variable `CARDNEXUS_MP_ID`, qui en aurait fait une seconde source.
- **Prix des cartes calculé chaque matin** (demande d'Allan, 3 décembre 2026, une
  exception de plus à la règle sur le prix) : 20 % sous CardNexus, arrondi aux
  50 centimes (aux 5 centimes sous 5 €), 0,05 € minimum, la finition de l'exemplaire
  (Standard ou Foil). Les articles du canal CardNexus n'y passent pas. Règles dans
  `boutique.ts` (`prixDepuisCardnexus`, `decisionPrix`), passage en base dans
  `recalculerPrix` (`boutique-stock.ts`), tâche `POST /api/boutique/cron/prix`. Un
  écart d'au moins 50 % et 1 € gèle le prix (`pricePending`) jusqu'à la validation
  d'Allan dans l'admin ; un prix tapé à la main coupe le calcul (`autoPrice`).
- **Prix seulement dans la boutique.** Une fiche carte dit « Disponible en boutique »,
  sans prix ; une page de deck renvoie vers `/boutique/deck`.
- **Extension Chrome : `extension/`**, son propre `package.json` et son build. Tous les
  sélecteurs Cardmarket vivent dans `extension/src/selectors.ts`, à vérifier sur les
  vraies pages (aucun ne l'a été).
- **Textes légaux : `/cgv`, `/livraison`, `/mentions-legales`.** L'identité vient de
  `src/lib/vendeur.ts` : `vendeurObligatoire` lève en nommant les variables absentes,
  seul le médiateur peut manquer. Le délai d'expédition affiché partout sort de
  `delaiExpedition` (`boutique.ts`). L'encadré des garanties est imposé par la loi
  (annexe à l'art. D. 211-2) : ne pas le réécrire.
- **Rétractation en ligne : `/boutique/retractation`** (art. L. 221-21 et D. 221-5).
  Les mots « Renoncer au contrat ici » (pied de page, suivi, mails) et « Confirmer la
  rétractation » sont imposés. `declarerRetractation` (`boutique-serveur.ts`) écrit la
  déclaration (table `Withdrawal`) avant d'envoyer l'accusé ; elle ne rembourse rien.
  Essai en base locale : `scripts/boutique-essai-retractation.mts`.
- Les tables de la boutique sont hors de `TABLES_ATTENDUES`, comme `Abonnement`.
  `prisma/boutique.sql` ne contient que leurs `CREATE`.

## Base de données

32 modèles dans `prisma/schema.prisma` (dont les 12 de la boutique, voir plus haut ; relevé du
20 décembre 2026). Les axes :

- **Cartes** : `Card`, `CardSet`.
- **Decks officiels** : `Deck` + `DeckCard`, rattachés à un `Event`.
- **Decks de la communauté** : `CommunityDeck` + `CommunityDeckVersion`.
- **Deux systèmes de « j'aime » distincts** : `DeckLike` (decks officiels) et
  `CommunityDeckLike`. La page Favoris fusionne les deux. Ne pas les confondre.
- **Collection** : `CollectionItem`, `Binder`.
- **Éditorial** : `Article`, `TierList` + `TierListEntry`.
- **Comptes** : `User`, `Comment`, `CommentVote`.
- **Stream** : `OverlayState`, et `OverlayMedia` (logo et fond envoyés par le
  streameur, stockés en `Bytes`). `OverlayMedia` est **volontairement absente** de
  `TABLES_ATTENDUES` (`migrate-schema.mjs`) : sinon le conteneur refuse de démarrer
  entre le déploiement du code et le `prisma db push`.

Pas de dossier `migrations/` : le schéma est poussé avec `prisma db push`.

# Commandes

Toutes vérifiées le 20 août 2026 sur `main`. Un agent doit s'y fier pour valider
son travail.

| Commande | État | Ce qu'elle fait |
|---|---|---|
| `npm run dev` | ✅ | Serveur de développement sur http://localhost:3000. |
| `npm run build` | ✅ | Build de production. Quelques minutes. |
| `npx tsc --noEmit` | ✅ | Vérification des types. Sortie 0, aucune erreur. |
| `npm test` | ✅ | Vitest. **96 fichiers, 798 tests, tous verts** (relevé du 20 décembre 2026). |
| `npm run verify` | ✅ | `tsc --noEmit && next build`. **La porte avant tout push.** |
| `npm run maj:stats` | ✅ | **La routine des stats**, sept étapes dans l'ordre. `-- --sec` pour un essai à blanc. |
| `npm run lint` | ✅ | **0 erreur, 121 avertissements** (20 décembre 2026). Les avertissements restent à réduire. |
| `npm run sync-prices` | ✅ | Relève les prix CardNexus (~30 s). Demande la base et `CARDNEXUS_API_KEY`. |
| `npm run maj:overlay` | ✅ | **La routine de l'overlay**, deux étapes. Demande la base. `-- --sec` pour un essai à blanc. |
| `npm run maj:cartes-zh` | ✅ | **La routine des cartes chinoises** (~20 s), étape 1 de la précédente. Demande la base. |
| `npm run validate:names` | ⚠️ | Demande la base. Corrige avec `npm run fix:names`. |
| `npm run validate:decks` | ⚠️ | **Dépasse 5 minutes.** Lancer avec une longue limite. Sort en 1 sur un MISMATCH, une réserve incomplète, un fichier illisible, ou une liste sans source brute hors relevé. |
| `npm run validate:regles` | ✅ | Les 4 tests Python du validateur de decklists. |
| `docker compose up -d db` | ✅ | PostgreSQL 16 local sur le port **5433**. |

Lancer un seul test : `npx vitest run src/lib/deck-code.test.ts`
Un seul cas : `npx vitest run -t "nom du test"`

**`npm run lint` passe au dernier relevé du 20 décembre 2026** — 0 erreur et
121 avertissements. La commande fait désormais partie de la porte CI ; les
avertissements restent à réduire sans les confondre avec des erreurs.

**Quatre pièges de plateforme déjà payés :**
- **`export const revalidate` ne met aucun HTML en cache sur ce site.** Le layout
  racine lit la langue dans les en-têtes (`headers()`), ce qui met toutes les
  routes en rendu dynamique — mesuré au build, `/guides/glossaire` et `/offline`
  compris. C'est le prix de « une seule page pour trois langues » et ça ne se
  répare pas sans dupliquer les 44 pages sous un segment `[locale]`. Ne pas
  ajouter de `revalidate` en croyant qu'il cache quelque chose ; pour épargner la
  base, mémoriser la requête avec le `cache` de React, comme les pages de détail.
- **`startsWith` de Prisma compare la casse sur PostgreSQL.** La base n'écrit pas
  toujours un nom pareil des deux côtés (« Rek'sai » la Légende, « Rek'Sai » ses
  champions) : passer `mode: "insensitive"` sur toute recherche de nom.
- **Ne pas exporter `metadata` quand la page a un `generateMetadata`.** Next garde
  la version statique et ignore la fonction : le titre reste en français sur `/en`.
  Le gabarit est `const metadata` (sans `export`) puis
  `export const generateMetadata = () => metaTraduite(metadata);`.
- **Supprimer une page casse `tsc` tant que le build n'a pas tourné.**
  `.next/types/validator.ts` garde la liste des routes du dernier build. Lancer
  `npx next build` avant `npm run verify`, dont `tsc` est la première étape.

**Lire le code de sortie à part.** `rtk` 0.35 le transmet (vérifié le 27 septembre
2026 : `rtk tsc` rend 2 sur une erreur de type, et le `&&` s'arrête). Une version
plus ancienne rendait 0, et `rtk tsc && git commit` a laissé committer du code
cassé. Pour juger une porte : en PowerShell
`npx tsc --noEmit; Write-Output "EXIT=$LASTEXITCODE"`, en bash
`npx tsc --noEmit; echo "EXIT=$?"`. Un `| grep` perd le code (en bash :
`echo "EXIT=${PIPESTATUS[0]}"`).

## Base de données locale

```bash
docker compose up -d db                    # PostgreSQL 16 sur 127.0.0.1:5433
npx prisma db push                         # crée les tables (pas de migrations)
npx prisma generate                        # après toute modif du schéma
npx tsx scripts/seed-cards.ts              # cartes
npx tsx prisma/seed-scraped-decks.ts       # decks de tournoi
```

## Déploiement

Coolify construit l'image depuis le `Dockerfile` et gère le reverse proxy ; le
`docker-compose.yml` du dépôt sert **uniquement au développement local**. Les
variables d'environnement sont posées dans Coolify, pas dans un fichier.
Le détail est dans `docs/DEPLOIEMENT.md`.

**Le déploiement est manuel.** Un push sur `main` ne déploie rien : Allan lance
le Deploy dans Coolify. Ne jamais attendre un déploiement après un push, et ne
jamais supposer que le code poussé est en ligne. Des notes ont affirmé l'inverse
pendant des semaines ; elles étaient fausses.

Pour écrire en base de production : `npx tsx scripts/prod-tunnel.mts --etat`,
puis `npx tsx scripts/prod-tunnel.mts <script> <arguments>`. Détail dans
`docs/DEPLOIEMENT.md`.

Un déploiement Coolify ne seede pas les decks. Pour pousser du contenu en
production, voir `docs/DEPLOIEMENT.md` — et lire d'abord la mise en garde sur la
base de production exposée, dans `HANDOFF.md`.

# Conventions

Déduites du code existant. À suivre, pas à discuter.

## Langue

- **Écris le code en français** : noms de fonctions, de variables et commentaires.
  `traduire`, `langueCourante`, `cheminNu`, `estOverlay`. Les termes du domaine
  restent en anglais quand la base les stocke ainsi (`Card`, `deck`, `slug`).
- **Les commentaires expliquent pourquoi, jamais quoi.** Le style du dépôt est
  d'écrire ce qui cassait avant : « Sans ça, `default-src 'self'` interdit
  l'iframe et la caméra n'apparaît jamais : c'était la cause du cadre vide. »
  Un commentaire qui paraphrase la ligne suivante n'a rien à faire là.
- **Le mot rendu est « overlay », pas « habillage ».** C'est le libellé de la
  navbar et celui qu'emploient les streamers. Le tableau de bord dit encore
  « habillage » par endroits : à corriger quand on y passe.
- **Un article n'est pas une fiche produit, et pas un journal de bord.** Deux
  versions de l'article overlay ont été rejetées pour ça : la première sonnait
  commerciale, la seconde racontait au lecteur ce que le code avait coûté à
  écrire. Le lecteur ne s'est jamais demandé si un nom de carte trop long tenait
  dans son cadre. Écrire ce qu'il veut savoir avant de se lancer, rien d'autre.
  Détail : `HANDOFF.md`, section « Article overlay compact + compagnon ».
- **Aucun tiret cadratin (—) dans le contenu rendu du site.** Toléré dans les
  docs internes et les commentaires.
- Terminologie française officielle du jeu : voir `docs/META-KNOWLEDGE.md`.
- Le libellé court d'un set sur l’accueil est son code (`VEN`, `RAD`) ; `/tier-list` affiche son nom (`Vendetta`, `Radiance`).

## Nommage

- Fichiers en `kebab-case.ts` / `kebab-case.tsx`, toujours.
- Test à côté du code qu'il teste : `deck-code.ts` → `deck-code.test.ts`.
- Imports internes par l'alias `@/` (`@/lib/prisma`), jamais en relatif long.
- Un composant client porte `"use client"` en première ligne. Par défaut une
  page est un composant serveur : ne pose `"use client"` que si tu as besoin
  d'un état ou d'un événement.

## Messages de commit

Format observé sur toute l'histoire : `portée: ce qui change`, en français, en
minuscules, à l'indicatif.

```
fix(decks): la quantité redevient obligatoire dans un code de deck
legendes: classement en S/A/B/C comme le reste du site
docs: rapport des corrections du 11 août
```

Dire ce qui change et pourquoi, en mots simples. Pas de ton triomphal, pas de
« complet », « exhaustif », « robuste », « optimal ». Un relecteur doit
comprendre à la première lecture.

## Tests

- Vitest sans fichier de config, donc environnement Node par défaut, sans DOM.
  On teste **la logique**, jamais le rendu des composants. Les tests de fonctions
  pures peuvent rester rangés à côté de leur page (`deckbuilder/lib/champion.test.ts`).
  Un test qui recopie la règle au lieu de l'importer ne teste rien : `cam-src.test.ts`
  faisait ça et a fini par valider une règle que le site n'appliquait plus. Si
  l'import tire React, sortir la règle dans `src/lib/`.
- Pas de fixtures ni de mocks de base : les tests portent sur des fonctions
  pures (analyse de code de deck, normalisation de nom, calcul de couverture).
- Toute nouvelle fonction de `src/lib/` qui contient une branche ou une boucle
  repart avec son test.

## Erreurs

- Une variable d'environnement manquante **lève tout de suite**, sans repli.
  `SESSION_SECRET` en est le modèle : un repli sur `ADMIN_PASSWORD` aurait
  signé les cookies avec une entropie faible.
- Une page qui peut s'afficher dégradée passe par `safeQuery(fn, fallback)`
  plutôt que de renvoyer une erreur 500.
- Une route API renvoie `{ error: "message en français" }` avec le bon code
  HTTP, jamais une trace d'exécution.
- **Ne jamais avaler une donnée manquante en silence.** Une carte introuvable
  se remonte dans `missing` et s'affiche ; un `continue` muet est un bug.
- **Un `fetch` côté navigateur se vérifie deux fois : `r.ok`, puis la forme.**
  `fetch(...).then(r => r.json()).then(setListe)` a déjà fait tomber le tableau de
  bord de l'habillage en plein direct : la route rendait `{ error: … }` avec un
  500, l'objet atterrissait dans l'état, et le `.map` du rendu levait. Contrôler
  `r.ok`, refuser ce qui n'est pas un tableau, montrer l'échec avec un
  « Réessayer ». Un `.catch(() => {})` est un bug, pas une précaution.

## Interface

<!-- Règle d'avant la refonte « Nuit » (5 décembre 2026), gardée pour mémoire :
- Pastille de couleur unie + texte neutre, **ou** texte coloré sur fond neutre.
  Jamais de fond teinté sous un texte de la même couleur, jamais de dégradé.
-->
- **Direction « Nuit »**, choisie par Allan le 5 décembre 2026, maquettes de toutes les
  pages validées le 6 : fond sombre et une couleur, l'aqua `#85CED1`
  (`--color-arcane`). Le **corail** `#f99f90` (`--color-corail`) sert aux joueurs, aux
  nouveautés et à l'achat, rien d'autre. Les maquettes sont hors dépôt, dans
  `Documents/Claude/essais-design-decembre/` (`index.html`, servi par la config
  `essais-design-decembre` de `.claude/launch.json`, port 3007) : une page passe en Nuit
  en partant de sa maquette, sur le oui d'Allan. Valeurs, composants et veille des
  boutiques : `docs/DESIGN.MD`.
- Pastille de couleur unie + texte neutre, **ou** texte coloré sur fond neutre.
  Jamais de fond teinté sous un texte de la même couleur. Un seul dégradé permis : le
  voile sombre sous un texte posé sur une illustration, sans lequel le texte ne se lit pas.
- **Police : Grift partout**, tableau de bord de l'overlay et compagnon compris
  (`data-police` sur le `<body>`, posé par `layout.tsx`). Seuls les écrans diffusés dans
  OBS (`/overlay/<jeton>` et ses écrans) gardent Rubik, Jakarta et Arpona : ils passent
  à l'antenne. Grift vient d'Envato : le projet doit y être enregistré avant la mise en
  ligne. Les images `next/og` gardent Rubik et Jakarta en TTF (`public/fonts/`).
- **Survol d'une image : le voile, jamais le zoom** (choix d'Allan du 6 décembre 2026,
  sur une page d'essai de six effets). Le dégradé recule à 0,55
  (`group-hover:opacity-55`), l'image s'éclaire (`group-hover:brightness-110`), le texte
  monte de 4 px (`motion-safe:group-hover:-translate-y-1`). Le zoom rognait
  l'illustration. Les cartes de jeu gardent leur agrandissement de 3 %
  (`.game-card-hover`).
- **Une tuile large montre la bannière de la Légende** (`public/bannieres`, `banners.ts`,
  cadrée à `50% 22%` comme `carte-banniere.tsx`), jamais la carte recadrée : au-delà d'un
  rapport d'environ 1,6, la carte coupait le visage.
- **Achat : bouton corail** (`variante="achat"`), **logo CardNexus à gauche du libellé,
  sur la même ligne**, dessiné dans la couleur du texte (`.logo-cardnexus`, un masque
  CSS). En image blanche, il jurait sur le corail au texte sombre.
- Les images d'articles restent en couleurs. La bichromie aqua est réservée aux grandes
  illustrations de Légende de l'accueil.
- **Une refonte garde toutes les règles de l'ancienne page.** Avant de livrer, relever la
  page actuelle (textes, filtres, boutons, liens, compteurs) et vérifier chaque élément
  retiré (`git show <commit>^:fichier`). L'accueil Nuit du 5 décembre avait perdu les
  boutons Trouver un deck, Voir les cartes et Débuter, la date de la tier list et le
  nombre de cartes ; les maquettes de `/decks` et du deck, ses filtres et le compteur des
  cartes manquantes.
- **Boutique** (maquettes du 6 décembre, d'après la visite de play-in, playze, parkage
  et opecards, détaillée dans `docs/DESIGN.MD`) : toutes les tuiles ont la même légende, ligne par ligne (titre
  sur deux lignes réservées, une ligne de détail, prix et disponibilité sur la dernière) ;
  les exemplaires d'une carte forment un vrai tableau, prix aligné à droite contre le
  bouton ; un bandeau livraison et garanties en haut de chaque page ; les garanties de la
  fiche en quatre encadrés. Dans une maquette, une donnée absente de la base reste
  étiquetée « exemple », jamais inventée.
<!-- Règle d'avant la refonte « Nuit », gardée pour mémoire :
- **Un bouton principal passe par `src/components/bouton.tsx`** : `BoutonLien`
  pour aller quelque part, `Bouton` pour une action (avec son icône dans la
  pastille : une flèche sur « Copier » ferait croire qu'on change de page).
  Variantes `primaire`, `contour`, `neutre`. Ne jamais réécrire un bouton plein
  classe par classe. Les bascules (onglets, filtres, vues) n'y passent pas.
-->
- **Un bouton principal passe par `src/components/bouton.tsx`** : `BoutonLien`
  pour aller quelque part, `Bouton` pour une action. Depuis le 6 décembre 2026, il
  est à plat et à angles droits, sans pastille ni calque de survol (la version Nuit
  des maquettes, demandée par Allan) ; une action peut passer son icône, posée avant
  le libellé. Variantes `primaire` (aqua), `contour`, `neutre`, `achat` (corail). Ne
  jamais réécrire un bouton plein classe par classe. Les bascules (onglets, filtres,
  vues) n'y passent pas.
- **Les courbes d'animation sont des jetons de `globals.css`**, posés à la place
  de ceux de Tailwind. Les ombres restent celles de Tailwind : des jetons plus
  marqués pour le fond sombre ont été essayés le 23 septembre 2026, puis retirés
  à la demande d'Allan. Une animation de survol dure 150 ms, un menu 200 à
  300 ms (guides « interaction design » et « apple design »).
- Élargir les pages de contenu : viser `max-w-5xl` et plus, pas `max-w-3xl`.
- Un aperçu de carte au survol ne doit jamais sortir de l'écran.
- La grande image d'une fiche carte s'incline sous la souris
  (`src/components/carte-inclinable.tsx`, 6° choisis par Allan sur une page
  d'essai). Un effet d'interface se montre sur une page d'essai locale avant
  d'entrer dans le site.
- Les classes Tailwind construites par concaténation ne sont pas générées :
  utiliser une valeur arbitraire ou un style en ligne.

---

# SEO : une page, un changement, une semaine

La stratégie (piliers, paysage, ce qu'on refuse) est dans `docs/SEO-STRATEGY.md`. La
boucle de chaque semaine suit le skill `seo-semaine` et tient dans trois fichiers :
`docs/seo/brief.md` (ce que le site doit produire), `docs/seo/etat.json` (les relevés
datés, on en ajoute, on n'en écrase aucun) et `docs/seo/journal.md` (une entrée par
passe, jamais réécrite).

- **Une conversion non mesurée ne se juge pas.** Les conversions sont des événements
  GA4 lancés par un écouteur, dans `src/components/analytics.tsx`, selon la règle de
  `src/lib/suivi-clics.ts`. Les liens CardNexus et la connexion Discord se reconnaissent
  seuls. Pour mesurer une autre action, poser `data-suivi="nom_en_minuscules"` sur
  l'élément, jamais un second écouteur ni un `gtag` dans un composant. Un nom
  d'événement nouveau s'ajoute à la liste du brief.
- **Une page, un changement, puis on attend.** Changer le titre, le chapô et les liens
  la même semaine empêche de savoir ce qui a joué. Rien n'est rédigé ni publié avant
  le oui d'Allan.
- **Deux semaines au moins avant de juger**, à compter du déploiement, pas du commit.
  Les positions bougent seules. Ne pas toucher une page qui marche sans raison forte.
- **Juger sur les deux côtés.** Monter dans Google sans un `clic_cardnexus` de plus est
  un échec ; rester au même rang et convertir mieux est un succès.
- **Chaque constat porte sa source** : URL, requête, relevé daté. Une donnée qui
  manque s'écrit « manque », jamais une estimation à la place. Les chiffres DataForSEO
  sont des estimations : ils ne remplacent pas Search Console.
- **Pas de recette pour les IA.** Ni `llms.txt` ni schéma ne font citer une page. Le
  schéma se pose quand la page a droit à un résultat enrichi, pas pour les IA.
- **DataForSEO coûte.** SERP et Labs seulement, jamais de crawl on-page. Une réponse
  trop longue part dans un fichier : la trier par script.
- **Search Console arrive avec deux ou trois jours de retard**, et perd des lignes quand
  on croise page et requête. Le fichier client OAuth vit dans
  `~/.config/claude-seo/client_secret.json`, jamais dans Téléchargements.

---

# Outils propres au dépôt

Codex a travaillé sur ce dépôt avec Claude Code jusqu'au 7 octobre 2026. Il n'y
travaille plus : `.codex/` et `.agents/` ont été retirés le même jour.

## Skills du dépôt

Huit skills : `reecrire`, `accroche`, `verifier`, `decklists`, `scraper-tournoi`,
`outils-existants`, `delegate-wave`, `seo-semaine`, chacun dans
`.claude/skills/<nom>/SKILL.md`. Un skill **renvoie** à ce fichier au lieu de le
recopier : deux copies de la même règle finissent toujours par diverger.

Les passes d'interface (`better-*`) et le scraping par `firecrawl` vivent dans
`~/.claude/`. `.hermes/SKILLS.md` dit lequel sert à quoi ici ; `.hermes/skills/` en
garde une copie de secours (ils ne viennent d'aucun marketplace et se sont déjà
perdus une fois dans System32). Le serveur MCP `dataforseo` demande des
identifiants : il reste dans la config personnelle, jamais dans le dépôt.

Un skill propose une méthode, il ne connaît pas le projet. Ce fichier prime.

## Garde-fous

`.claude/settings.json` refuse `rm -rf`, `push --force`, les remises à zéro de
base, la lecture des `.env`. Ça compte ici plus qu'ailleurs : `prisma db push` n'a
aucun retour arrière, et la base de production est encore joignable depuis Internet
(cf. `HANDOFF.md`). Il refuse aussi ce qui jette du travail non commité
(`restore`, `clean`, `stash drop`, `--hard`) et la fusion d'une PR. Demander avant
`push` se règle dans `~/.claude/settings.json` : dans le dépôt, une session cloud
attendrait une réponse que personne ne donne.

`scripts/check.sh` porte les vérifications rapides (lint, types, tests). La CI le
lance, puis le build et le validateur de decklists, trop lents pour lui. En session
cloud, le hook Stop (`.claude/hooks/on-stop.sh`) renvoie Claude au travail tant qu'il
échoue, trois fois au plus ; en local il ne fait rien. `REVIEW.md` dit à la relecture
de Claude ce qu'un échec veut dire ici : il reste à la racine, où la relecture le cherche.

## Passer le travail d'une session à l'autre

Qui s'arrête en cours de route écrit dans `HANDOFF.md` : ce qui est fait, ce qui ne
l'est pas, et la commande qui le prouve. Un diff ne dit pas pourquoi une piste a été
abandonnée.

## Mémoire

Claude Code tient un dossier de mémoire par projet, pour des faits qui ne sont pas
dans le dépôt (préférences d'Allan, pièges d'API, historique de décisions). Un fait
qui vit déjà dans ce fichier, dans `HANDOFF.md` ou dans `docs/` n'y a pas sa place :
il y serait dupliqué, puis désynchronisé.
