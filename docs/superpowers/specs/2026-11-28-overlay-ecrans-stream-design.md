# Overlay : écrans de stream (decklist, metagame, casters)

28 novembre 2026. Demandé par Allan.

## Pourquoi

Un streamer de tournoi (locale, showdown) a aujourd'hui l'overlay du match : points,
Légendes, caméras, une carte à la fois. Il lui manque les écrans qui font une vraie
retransmission. Allan veut les trois du stream officiel du Regional Championship Europe :

1. la **decklist** d'un joueur, en plein écran ;
2. la **répartition des Légendes** du tournoi (« Metagame ») ;
3. les **plaques des casters**, posées sur l'image de la table des commentateurs.

« Grandement inspirés du stream officiel », animés, chacun avec **son gabarit Photoshop**
pour qu'un streamer pose son propre décor, et pilotés depuis le tableau de bord de l'overlay.

## Références

Relevées dans les VOD de la chaîne YouTube officielle « Riftbound » (planches de vignettes,
320x180). Planche montrée à Allan : `references-stream-officiel.png` du 28 novembre.

| Écran | VOD | Moment |
|---|---|---|
| Decklist | Top 8, `EcDd1nsTvSY` | 1980 à 2120 s |
| Metagame - Day 2 | Jour 2, `zBmcMGjS910` | 2340 à 2420 s |
| Plaques des casters | Jour 1, `UkhAC0WVdm4` | vers 1270 s |

Ce qu'on y voit :

- **Decklist** : fond clair (blanc bleuté, traînées claires), en haut une étiquette dorée
  « DECKLIST » et le nom de la Légende en petit, puis le nom du joueur en grand titre
  bleu nuit. À gauche, la carte Légende en grand, le champion dessous. À droite, une
  grille de 9 colonnes sur 3 rangées, la quantité dans une pastille sous chaque carte, les
  runes en dernier. Pas de champs de bataille ni de sideboard.
- **Metagame** : titre « METAGAME - DAY 2 » en grand. Six colonnes, une par Légende :
  nom sur une étiquette dorée, grand portrait en hauteur, puis part du jour 1 et du jour 2,
  nombre de joueurs dans une pastille violette, conversion. À droite, une carte « 96
  PLAYERS ». Le titre entre en glissant, avec un grand pourcentage fantôme à gauche.
- **Casters** : une rangée de plaques blanches, texte bleu nuit en capitales, une par
  caster ; la première porte un emblème (le logo de l'événement) dans un losange sombre.
- Entre deux écrans, l'officiel passe par un éclair de lumière en tourbillon.

## Objectifs

1. **Un lien par écran** (choix d'Allan, 28 novembre), chacun sa source navigateur dans OBS :
   - `/overlay/<jeton>/decklist?joueur=1` et `?joueur=2` : plein écran ;
   - `/overlay/<jeton>/metagame` : plein écran ;
   - `/overlay/<jeton>/casters` : calque transparent, plaques en bas.
   Les trois vivent aussi sous `/en` et `/zh`, comme l'overlay du match.
2. **Animés** : entrée de chaque écran, sortie des plaques. L'entrée se rejoue quand OBS
   montre la source, et quand le contenu change (nouveau deck).
3. **Un décor et un gabarit PSD par écran**, tirés du code par `npm run gen:decor`, et une
   case de décor envoyé par écran dans le tableau de bord.
4. **Le metagame se remplit seul** depuis le lien d'un tournoi du logiciel officiel (UVS),
   comme zero.gg, avec une saisie à la main en secours.
5. **Le tableau de bord** pilote les trois et donne leurs liens à copier.

## Hors périmètre

- Les autres écrans de l'officiel (Showdown d'avant-match, bande sideboard, tableau du
  Top 8, classement) : plus tard, s'il les demande.
- **TopDeck.gg** : il donne aussi la Légende de chaque joueur, mais demande une clé d'API à
  créer par Allan et une mention visible à l'écran. Second temps.
- Le partage jour 1 / jour 2 du metagame : une seule part par Légende.
- La transition en vidéo entre deux scènes : c'est une « transition stinger » d'OBS, réglée
  dans OBS par le streamer, pas dans nos pages.
- Le compagnon n'écrit rien de ces écrans.
- L'ancienne version de l'overlay (v1, retirée le 1er décembre) : non touchée.

## À ne jamais faire

- **Un écran faux.** Une Légende devinée, un deck complété, une carte remplacée. Une carte
  introuvable passe dans `missing` (`resolveDeckCards`) et s'affiche comme telle ; un
  joueur sans Légende connue compte dans « Légende inconnue », jamais dans une autre.
- **Se faire passer pour Riot.** Ni le logo du Regional Championship ni les illustrations
  du stream officiel sur nos écrans. On reprend la mise en page, la hiérarchie et les
  animations ; le logo est celui que le streamer envoie (`event.logoUrl`), les images sont
  celles des cartes.
- **Une source qui lâche en silence.** Si la relève du tournoi échoue, le tableau de bord
  dit pourquoi et depuis quand, et l'écran garde les derniers chiffres reçus.
- **Toucher à l'état d'Allan pour un essai** : état simulé, comme le 8 novembre.

## Contraintes du dépôt

- Toile 1920x1080, mise à l'échelle par `useEchelle`, comme `overlay-full.tsx`.
- La CSP élargie de `src/proxy.ts` vaut pour tout chemin qui commence par `/overlay/` :
  les nouveaux sous-chemins en profitent sans retouche.
- Un champ d'état demande trois retouches : le type dans `overlay.ts`, sa normalisation
  juste en dessous, la liste blanche de `overlay-validation.ts`. Le tableau de bord écrit
  par patch (`saveState`), par la file `overlay-envoi.ts`.
- Langues : les textes des trois écrans et du tableau de bord passent dans `i18n-en.ts` et
  `i18n-zh.ts` ; `i18n-zh.test.ts` échoue si une phrase de l'overlay perd sa traduction.
- Décors : la géométrie vit dans le code, `npm run gen:decor` en sort les images et les
  PSD (calques nommés en anglais), l'empreinte testée couvre les nouveaux décors.
- Les cartes d'un deck passent par `parseDeckCode` puis `resolveDeckCards`, rien d'autre.
- **Règle « un seul visuel de deck »** (`AGENTS.md`) : l'écran decklist est une page HTML
  animée, donc un second visuel de deck. **Exception acceptée par Allan le 28 novembre**,
  avec le design. `AGENTS.md` la note dans le commit de l'écran decklist.

## Approches

- **A. Un seul lien, le tableau de bord choisit la scène.** Rien à régler dans OBS, marche
  dans Moblin. Écartée par Allan.
- **B. Un lien par écran (retenue par Allan).** Chaque écran est sa propre source : le
  streamer monte ses scènes et ses transitions dans OBS. Plus de réglages pour lui, et
  Moblin ne suit pas (un seul widget).
- **C. La decklist par l'image existante** (`/api/decklist-image` avec un format
  1920x1080). Respecte la règle du visuel unique, mais l'image est fixe (pas de cartes qui
  arrivent une à une) et garde le style du site, pas celui de l'officiel. Écartée par le
  rédacteur ; Allan tranche avec l'exception ci-dessus.

## Le design

### État

Ajouts à `OverlayStateData` :

- `players[i].deck: string` : la decklist collée dans le tableau de bord, texte brut lu par
  `parseDeckCode` (borne : 4 000 caractères). Le bouton « Charger » de « Cartes à
  l'écran » l'enregistre en plus de remplir `cards.lists`, comme aujourd'hui. Le compagnon
  n'y touche pas (hors de `CHAMPS_JOUEUR_COMPAGNON`).
- `ecrans.casters: { visible: boolean; liste: { nom: string; detail: string }[] }` :
  jusqu'à 4 casters ; `detail` est facultatif (pseudo Twitch, rôle).
- `ecrans.metagame: { titre: string; lienTournoi: string; manuel: { legende: string; joueurs: number }[]; coupe: number }` :
  `titre` par défaut « METAGAME » ; `lienTournoi` = l'adresse du locator UVS
  (`https://locator.riftbound.uvsgames.com/events/<id>`) ; `manuel` sert quand il n'y a pas
  de lien ou que la relève échoue ; `coupe` = taille du Top (0 = celle que donne le tournoi
  UVS, `top_cut_size` ; sans tournoi ni coupe, pas de conversion).
- Trois genres de média : `fondDecklist`, `fondMetagame`, `plaqueCaster` (décor envoyé),
  avec leurs clés dans `CLE_URL_MEDIA`, `COTE_MAX_MEDIA`, `TAILLE_MAX_MEDIA`.

### Écran decklist (`/overlay/<jeton>/decklist?joueur=1|2`)

- Données : une route `GET /api/overlay/<jeton>/decklist?joueur=1` lit `players[i].deck`,
  le passe à `parseDeckCode` puis `resolveDeckCards`, et rend le pseudo, la Légende, le
  champion, les cartes du deck principal avec leur quantité et leur image, les runes, et
  `manquantes`. Sous `/zh`, les images chinoises (`imageChinoise`).
- Mise en page, comme l'officiel : étiquette « DECKLIST » + nom de la Légende, pseudo en
  titre, Légende et champion à gauche, grille de 9 colonnes x 3 rangées avec la quantité
  sous chaque carte, runes en dernier. Plus de 27 cartes différentes : la grille réduit les
  cartes pour tout faire tenir, sans jamais en couper. Champs de bataille et sideboard non
  montrés. Une carte manquante garde sa case avec son nom écrit.
- Animation : le fond apparaît en fondu (300 ms), le titre glisse depuis la gauche
  (400 ms), la Légende grandit en place, puis les cartes arrivent une à une, de gauche à
  droite et de haut en bas (fondu et montée de 12 px, 250 ms, 40 ms d'écart). Tout est fini
  en moins de 2 s. Rejouée quand le deck change et quand OBS montre la source.
- Le titre de la page est le pseudo du joueur `i` dans l'état : il suit les changements de
  joueur. Si la Légende du deck n'est pas celle du joueur dans l'état, le tableau de bord
  le signale (le deck du match précédent est resté).

### Écran metagame (`/overlay/<jeton>/metagame`)

- Données : une route `GET /api/overlay/<jeton>/metagame` rend la liste des Légendes avec
  leur nombre de joueurs, leur part et, s'il y a une coupe, leur conversion, plus le total,
  le nombre de « Légende inconnue », la source (`uvs` ou `manuel`) et l'heure du relevé.
- **Relève UVS** (API publique, sans clé, non documentée, vérifiée le 28 novembre) :
  base `https://api.cloudflare.riftbound.uvsgames.com/hydraproxy/api/v2/`.
  `events/<id>/` donne `tournament_phases[].rounds[]` (`id`, `round_number`, `status`),
  `top_cut_size` et `settings.event_lifecycle_status`. Les appariements d'une ronde
  (`tournament-rounds/<id>/matches/paginated/`) et son classement
  (`tournament-rounds/<id>/standings/paginated/`) portent pour chaque joueur
  `deck_defining_card.name`, le nom complet de la Légende (« Kennen, Heart of the
  Tempest »), quand les decks ont été déposés. Le serveur garde la réponse 60 s en mémoire
  par tournoi, pour ménager l'API.
- **Ce qu'on compte** (choix du rédacteur, à corriger par Allan s'il le veut) :
  - le champ = les joueurs des appariements de la **première ronde suisse** : tous ceux qui
    ont commencé, abandons compris. Les rondes du Top (`round_type`
    `RANKED_SINGLE_ELIMINATION`) ne changent jamais le champ ;
  - la part d'une Légende se calcule sur les joueurs **dont la Légende est connue** ; les
    « Légendes inconnues » s'affichent à part, en nombre, sur la carte du total. Sinon, en
    début de tournoi, les parts additionnées tomberaient bien sous 100 % ;
  - la conversion d'une Légende = ses joueurs classés dans la coupe (rang ≤ `coupe`, lu sur
    le classement de la **dernière ronde suisse terminée**) divisés par ses joueurs du
    champ. Elle ne s'affiche qu'une fois la dernière ronde suisse terminée, et jamais si
    `coupe` vaut 0.
- **Risque : l'API passe par Cloudflare.** Vérifié le 28 novembre depuis le PC d'Allan :
  réponses sans défi, même avec un client qui n'est pas un navigateur. Pas vérifié depuis le
  serveur (Hetzner), qu'un pare-feu Cloudflare peut traiter autrement. L'appel ne peut pas
  passer par le navigateur : l'API ne renvoie pas `Access-Control-Allow-Origin` pour notre
  domaine. **Avant le palier 3**, une requête lancée depuis le conteneur de production (avec
  l'accord d'Allan pour `ssh`) dit si la relève automatique est possible ; sinon le
  metagame reste en saisie à la main.
- Si l'API ne répond pas ou change de forme : l'écran garde les derniers chiffres, le
  tableau de bord affiche l'erreur et l'heure du dernier relevé réussi. Sans aucun relevé
  réussi, l'écran prend la saisie à la main.
- Mise en page : le titre, six colonnes pour les six Légendes les plus jouées (nom sur
  étiquette dorée, portrait tiré de l'illustration de la carte Légende, part du champ en
  grand, nombre de joueurs en pastille, conversion si connue), et à droite une carte
  « N JOUEURS ». Moins de six Légendes : les colonnes se resserrent au centre.
- Animation : le titre descend, les colonnes montent l'une après l'autre (80 ms d'écart),
  les pourcentages comptent de 0 à leur valeur (600 ms). Quand les chiffres changent en
  direct, ils glissent vers la nouvelle valeur sans rejouer l'entrée.

### Écran casters (`/overlay/<jeton>/casters`)

- Fond transparent. Une plaque par caster, en rangée centrée en bas de l'image ; la
  première porte le logo envoyé par le streamer s'il y en a un. Le nom en capitales,
  réduit par `FitText` s'il est long ; le détail en dessous, plus petit, s'il est rempli.
- Le décor d'une plaque est une image (celle du site, ou celle envoyée) répétée pour
  chaque caster : avec 2 ou 3 casters on n'affiche que 2 ou 3 plaques.
- Animation : à « Afficher », les plaques montent et apparaissent l'une après l'autre
  (80 ms d'écart, 300 ms chacune) ; à « Masquer », l'inverse.

### Décors et gabarits

- La géométrie des trois écrans vit dans un module frère de `overlay-decor.ts` (le
  fichier fait déjà 342 lignes) et suit ses règles : les cases que le code remplit et le
  dessin sortent du même endroit.
- `npm run gen:decor` sort en plus `decor_decklist.webp`, `decor_metagame.webp`,
  `plaque_caster.webp`, et `gabarit_decklist.psd`, `gabarit_metagame.psd`,
  `gabarit_caster.psd`. Les gabarits montrent les cases (cartes, portraits, textes) en
  repère sur un calque à part, comme ceux du match. L'empreinte couvre les nouveaux décors.
- Le décor du site pour les écrans plein écran : le fond clair de l'officiel (blanc
  bleuté, traînées claires), dessiné par nous, sans illustration de Riot.

### Rejouer l'animation dans OBS

OBS expose `window.obsstudio` dans une source navigateur. La page rejoue son entrée sur
`obsSourceActiveChanged`, quand la source passe **à l'antenne** : `obsSourceVisibleChanged`
se déclenche aussi dans l'aperçu du mode studio, et l'animation s'y jouerait hors antenne.
Hors d'OBS (navigateur), elle la joue au chargement. Pas de délai réglable pour l'instant
(choix du rédacteur) : derrière une transition stinger, le début de l'entrée peut se jouer
caché ; on ajoute un délai si un streamer le demande.

### Tableau de bord

`overlay-dashboard.tsx` fait 1 419 lignes : les nouvelles sections vivent dans un fichier
à part qu'il importe. Une section « Écrans du stream » avec, pour chaque écran : son lien
OBS à copier (par `useLien`, pour garder `/en` et `/zh`), le téléchargement du gabarit,
l'envoi d'un décor, puis :

- **Decklist** : pour chaque joueur, la Légende lue dans son deck, le nombre de cartes
  trouvées et la liste des manquantes ; l'avertissement si la Légende ne colle pas.
- **Metagame** : titre, lien du tournoi, état de la relève (« relevé à 14:32, 128 joueurs,
  3 Légendes inconnues » ou l'erreur), taille de la coupe, saisie à la main (Légende tirée
  de `use-listes-overlay`, nombre de joueurs), bouton « Actualiser ».
- **Casters** : jusqu'à 4 lignes nom + détail, bouton « Afficher » / « Masquer ».

### Tests

Fonctions pures dans `src/lib/`, chacune avec son test : lecture de l'identifiant d'un
lien du locator, comptage d'un tournoi UVS (inconnues, conversion, coupe à 0), choix des
six colonnes, taille de la grille selon le nombre de cartes, normalisation et validation
des nouveaux champs. Pas de test de rendu. La vérification visuelle se fait **dans OBS**
(`GetSourceScreenshot`, règle de `AGENTS.md`), sur un état simulé.

## Livraison

Un écran à la fois, chacun vérifié (`npm run verify`, tests, capture OBS) et poussé avant
le suivant :

1. les casters (le plus court, il pose l'état `ecrans` et le chemin des décors) ;
2. la decklist ;
3. le metagame (UVS et saisie à la main).

Un push ne déploie rien : Allan lance le Deploy dans Coolify.

## Laissé au constructeur

- Les mesures au pixel de chaque écran : relevées sur des images des VOD. Les planches de
  vignettes (320x180) suffisent pour la mise en page ; pour le détail, des captures en
  1920x1080 tirées de la vidéo.
- L'ordre des cartes dans la grille de la decklist (celui de l'officiel est à relire sur
  les captures).
- La taille de page des appels UVS et la façon de parcourir les pages.
- La police : celle de l'overlay du match (Arpona), sauf si les captures montrent qu'il
  faut autre chose.
