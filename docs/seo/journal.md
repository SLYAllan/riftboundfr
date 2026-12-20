# Journal SEO

Une entrée par passe, la plus récente en haut. On ajoute, on ne réécrit jamais une
entrée passée : c'est elle qui dira dans trois semaines pourquoi un titre a changé.

---

## 2026-12-20 · semaine 6, pas de changement de page

**Fait**
- Relevés du 20 décembre dans `etat.json` : Search Console sur deux semaines (5 au 11, 12
  au 18 décembre), jour par jour pour les deux guides, inspection d'URL de
  `/guides/decks-de-depart` ; GA4 sur le 6 au 12 et le 13 au 19.
- DataForSEO : **manque**. Deux appels SERP sur « deck preconstruit riftbound » ont
  échoué (« fetch failed »).
- Vérifié en production, en Googlebot : `/`, `/en`, `/cartes`, `/boutique`, `/tier-list`,
  les deux ban lists, la fiche Vex et les deux guides. Tous en 200, `index, follow`,
  canonical sur eux-mêmes, un seul `h1`.

**`/guides/decks-de-depart` a disparu des résultats le 12 décembre.** 202 impressions et 15
clics du 5 au 11, puis aucune ligne du 12 au 18, version anglaise comprise. Le pic tombe
le 7 (77 impressions), les dernières le 11 (4). L'inspection du 20 la dit « Submitted and
indexed », explorée le 11 à 20 h UTC, canonical retenu par Google = elle-même. La page rend
2 267 mots sans JavaScript, 8 liens CardNexus, et son code n'a pas changé depuis le
7 décembre. Sur « deck preconstruit riftbound », plus aucune page du site ne sort. **Cause
non établie** ; la SERP du jour manque (DataForSEO en panne). Lecture possible, non
prouvée : Google l'a montrée quelques jours après l'indexation, puis l'a reclassée plus bas
que la 10e page de résultats lue par la console.

**`/guides/decks-pas-chers` monte** : 7 puis 15 clics, 67 puis 90 impressions, position 5,6
puis 5,7. Requêtes en anglais (« riftbound budget deck », 3 clics sur 3). Un seul
`clic_cardnexus` venu d'un guide en deux semaines (GA4). Trop peu pour la juger sur l'achat.

**Le reste**
- Site : 2 076 puis 1 952 clics, 36 712 puis 32 098 impressions.
- Fiches Légende : 790 puis 757 clics, position 5,7 puis 4,1. Vex : 101 puis 93 clics,
  position 4,8 puis 3,6 (contre 5,0 le 14). « vex deck » apparaît : 12 clics sur 26.
- `/en/guides/ban-list` reprend des clics sur les requêtes courtes : « banlist riftbound »
  31 clics, « ban list riftbound » 26. « riftbound ban list » reste vers la 7e place
  (504 impressions, 6 clics).
- La boutique sort : 0 puis 9 clics, 27 puis 326 impressions (`/boutique` 80, fiches
  produit vers la 7e place).
- `clic_cardnexus` : 67 puis 47 (37 puis 29 personnes). La seconde semaine suit le Deploy
  du bandeau `cookie-consent-2` (13 décembre) : GA4 voit 393 visiteurs contre 514. Rien à
  conclure avant le 27. Même prudence pour la boutique dans GA4 (49 puis 3 vues de
  `/boutique`, aucun ajout au panier), quand Search Console lui donne plus de clics.
- La dimension `type_achat`, demandée le 19 novembre, n'existe toujours pas dans GA4
  (erreur 400 de l'API).

**Recommandation : aucun changement de page.** GA4 n'est lisible qu'à partir du 27 ; un
changement posé cette semaine ne se jugerait que sur un côté. Deux gestes, sans texte
changé, à faire par Allan :
1. Search Console, inspection d'URL de `https://riftboundfrance.fr/guides/decks-de-depart`,
   « Tester l'URL en ligne » pour voir ce que Googlebot rend aujourd'hui. Ne pas redemander
   l'indexation : elle est faite.
2. GA4, Admin, Définitions personnalisées : déclarer `type_achat` (portée événement).

**À la passe suivante** (à partir du 28 décembre) : `/guides/decks-de-depart` revenue ou
non, et la SERP de « deck preconstruit riftbound » ; les `clic_cardnexus` du 20 au 26
comparés à ceux d'avant le bandeau ; la boutique dans Search Console.

**Attend :** tes deux gestes.

---

## 2026-12-14 · hors passe, les deux dates qui manquaient

Données par Allan le 14 décembre :
- **Boutique ouverte au public la semaine du 7 décembre** (jour exact inconnu).
- **Deploy du bandeau `cookie-consent-2` le 13 décembre 2026.** GA4 ne compte plus un
  visiteur tant qu'il n'a pas recliqué « Accepter » : ses chiffres, `clic_cardnexus`
  compris, sont à lire avec prudence jusqu'au 27 décembre. La fenêtre GA4 du 7 au 13
  décembre (relevé du 14) n'en porte qu'un jour.

Le renvoi du plan du site dans Search Console, recommandé plus bas, est fait par Allan le
14 décembre.

---

## 2026-12-14 · semaine 5, avancée, pas de changement de page

**Fait**
- Relevés du 14 décembre dans `etat.json` : Search Console sur deux fenêtres de 5 jours
  (2 au 6, 7 au 11 décembre ; rien après le 11), GA4 sur le 2 au 6 et le 7 au 13.
  DataForSEO sauté : il coûte, et ses volumes datent toujours du 12 novembre.
- Vérifié en production, en Googlebot : `/`, `/en`, `/legendes/vex-gloomist` et sa version
  anglaise, un deck, une carte, `/cartes`, `/tier-list`, les deux ban lists, les trois
  guides neufs, `/articles`, `/boutique`. Tous en 200, `index, follow` (la fiche carte n'a
  pas de balise robots : indexée par défaut), canonical sur eux-mêmes, `hreflang` fr, en
  et x-default, un seul `h1`, texte présent sans JavaScript.

**La boutique est ouverte en production** : `/boutique` rend 34 boutons « Ajouter au
panier », et le plan du site porte ses pages (282 adresses en `/en/boutique`, autant en
français). Date d'ouverture : **manque**. Ses pages sont en `index, follow`, sans lien vers
Cardmarket ; panier, merci, suivi et rétractation en `noindex`. La refonte de la vitrine
et l'import de l'extension en vente directe (commits f9d909a34 et 0caa9ef2f) ne sont pas
déployés.

**Les deux guides indexés le 5 décembre sortent** : `/guides/decks-de-depart` passe de 1 à
14 clics (30 puis 172 impressions, position 7,2), `/guides/decks-pas-chers` de 0 à 7 (5
puis 62, position 5,6). Aucun clic d'achat depuis les guides (GA4). Neuf jours d'index :
rien à conclure.

**Le reste bouge peu.** 1 627 puis 1 406 clics, impressions stables (26 228 puis 25 068).
Fiches Légende 621 puis 517 clics, position 5,6 les deux fois. Vex 86 puis 53 clics,
position 5,0 inchangée : la recherche sur Vex retombe après son passage en S. `/en/guides/ban-list`
prend des impressions (1 730 puis 2 306) et perd des clics (129 puis 72) : « riftbound ban
list », 431 impressions, 3 clics, 7,5e. Pas candidate : un guide n'a jamais converti.
`clic_cardnexus` : 60 en 5 jours puis 67 en 7 ; `/cartes` en fait 15 sur la seconde
fenêtre, contre 0 avant, à surveiller.

**Plan du site** : Search Console affiche 20 356 adresses envoyées, chiffre de l'envoi du
14 juin. Le fichier en compte 8 196 aujourd'hui (decks réduits au Top 8 depuis le 9 août),
boutique comprise. Google relit le plan seul, mais rien ne dit quand.

**Recommandation : aucun changement de page.** Les guides se jugent à partir du 19
décembre, comme prévu le 8. Un seul geste, sans texte changé : dans Search Console,
Sitemaps, renvoyer `https://riftboundfrance.fr/sitemap.xml`, pour que Google prenne les
pages de la boutique. Source : rapport Sitemaps du 14 décembre (dernier envoi le 14 juin).

**Attend :** ton geste dans Search Console ; la date d'ouverture de la boutique et celle du
Deploy du bandeau `cookie-consent-2`, à écrire ici.

---

## 2026-12-09 · hors passe, le bandeau des cookies redemande l'accord à tous

Le suivi des paniers de la boutique (commit 2d9f89939) passe par l'accord du bandeau. Son
texte parle désormais du panier, et la clé du choix a changé (`cookie-consent-2`) : un accord
donné avant ne couvrait pas cet usage. **Au Deploy, chaque visiteur revoit le bandeau**, et
Google Analytics ne compte rien de lui tant qu'il n'a pas recliqué « Accepter », clics
CardNexus compris.

**À lire avec ça** : les visites et les `clic_cardnexus` de GA4 vont tomber d'un coup au
Deploy, puis remonter peu à peu. Ce ne sera pas une baisse de trafic. Search Console et les
ventes Impact ne sont pas touchés. Date du Deploy : **manque**, à écrire ici quand Allan le
lance. Ne juger aucune page sur GA4 pendant les deux semaines qui suivent.

---

## 2026-12-08 · semaine 4, pas de changement

**Fait**
- Relevés du 8 décembre ajoutés dans `etat.json` : Search Console sur deux fenêtres de
  14 jours (9 au 22 novembre, 23 novembre au 6 décembre, de part et d'autre du ban),
  inspection d'URL des trois pages guides neuves, clics d'achat et vues GA4 par page,
  DataForSEO (inchangé, 66 requêtes, volumes du 12 novembre), SERP mobile de « deck vex
  riftbound ».

**La demande d'indexation du 5 décembre a pris.** `/guides/decks-pas-chers` et
`/guides/decks-de-depart` sont « Submitted and indexed » (inspection du 8 décembre ;
la première explorée le 5). Trop tôt pour leurs impressions : à lire à la passe suivante.

**Le site perd des clics, pas des ventes.** 5 660 puis 4 450 clics. La baisse tient à
`/en` (2 482 puis 1 534), et dans `/en` à la ban list : après le pic de l'annonce du
13 novembre, « riftbound banlist » passe de 3 037 à 444 impressions, « riftbound ban
list » de 3 783 à 436, et les deux tombent de la 6e et 8e place vers la 30e. Les fiches
Légende montent (1 639 puis 1 743 clics). **`clic_cardnexus` : 129 puis 148**, porté par
les pages de deck (64 puis 92) ; les fiches Légende remontent (43 puis 51).

**`/guides/apres-ban`, trois semaines après sa mise en ligne** : 6 clics et 116
impressions sur la seconde fenêtre, 26 vues, aucun clic d'achat. La demande sur « tier
list post ban » reste faible (11 impressions pour la meilleure requête, en anglais). La
page ne nuit à rien ; elle ne rapporte pas. Pas de travail dessus.

**Candidate examinée : `/legendes/vex-gloomist`.** La page qui fait le plus de clics
d'achat du site (8), 226 clics Search Console, 4,5e en moyenne ; 3,8e sur « deck vex
riftbound » (19 clics sur 104 impressions). Vex est la Légende la plus jouée depuis le
ban et passe en S le 7 décembre. Vérifiée en Googlebot : 200, `index, follow`,
canonical sur elle-même. Les six listes avec prix et « Acheter ce deck » arrivent en tête
de page (en fin de HTML, rendues en flux). La SERP mobile de « deck vex riftbound »
(DataForSEO, 8 décembre) est faite de boutiques qui vendent le deck de champion Vex
préconstruit ; la fiche y répond déjà par une phrase sous son titre, qui mène à la liste
du deck préconstruit et aux cartes à ajouter (`/guides/decks-de-depart#vex`).

**Recommandation : aucun changement cette semaine.** La fiche Vex passe les quatre
contrôles et marche ; rien dans les relevés ne donne une raison forte d'y toucher.
Les deux pages guides viennent d'être indexées : les juger d'abord.

**À la passe suivante** (à partir du 19 décembre) : impressions et clics de
`/guides/decks-pas-chers` et `/guides/decks-de-depart` ; la fiche Vex comparée à son
relevé du 8 décembre ; la place de « riftbound banlist » sur `/en/guides/ban-list`.

**Attend :** rien.

---

## 2026-12-05 · demande d'indexation faite

Allan a demandé l'indexation de `/guides/decks-pas-chers` et `/guides/decks-de-depart`
dans Search Console (inspection d'URL), le 5 décembre, comme recommandé dans l'entrée
précédente. Aucun texte changé. **À vérifier à la passe suivante** : les deux URL connues de
Google, leurs premières impressions.

---

## 2026-12-05 · semaine 3, deux pages inconnues de Google

**Fait**
- Relevés du 5 décembre ajoutés dans `etat.json` : Search Console sur deux fenêtres de
  14 jours (5 au 18 novembre, 19 novembre au 2 décembre) et jour par jour du 1er novembre
  au 3 décembre ; inspection d'URL des trois pages guides neuves ; clics d'achat et vues
  GA4 ; DataForSEO (66 requêtes classées, contre 55 le 19 novembre).
- Vérifié en ligne le 5 décembre, en Googlebot : `/guides/apres-ban` et
  `/guides/decks-pas-chers` rendent 200, `index, follow`, canonical sur elles-mêmes,
  94 et 58 liens `af.cardnexus.link`. Les deux sont dans `sitemap.xml` et liées depuis
  `/guides`.

**Le site ne chute pas.** 5 867 puis 4 296 clics, mais la première fenêtre porte le pic
de l'annonce du ban (13 novembre : 1 255 clics). Sans la ban list, 4 035 puis 3 691, et
de 200 à 390 clics par jour sur les deux fenêtres. Du 28 novembre au 2 décembre, la
position moyenne monte jusqu'à 15,7 avec plus d'impressions : ce sont des pages de deck
et d'articles vues vers la 27e place, pas des clics perdus. Les fiches Légende gagnent
(1 813 puis 2 014 clics, 15 435 puis 22 440 impressions, position 4,4 puis 4,7).

**Conversions** (GA4, `clic_cardnexus`) : 165 puis 131. Les pages de deck montent (62
puis 76), les fiches Légende baissent (78 puis 49) : le ban du 23 a rendu injouables les
listes qu'elles mettaient en tête, comme noté le 19 novembre.

**Les deux pages du 19 novembre, à mi-chemin**
- `/guides/apres-ban` : connue de Google (première impression le 20 novembre), 33 clics,
  348 impressions, position 5,3 en fenêtre 2. 31 vues GA4, 0 clic d'achat. Deux semaines
  pile : rien à conclure avant la passe suivante.
- `/guides/decks-pas-chers` : **inconnue de Google** (« URL is unknown to Google », aucun
  lien référent vu), 0 impression en deux semaines, 21 vues GA4. Même verdict pour
  `/guides/decks-de-depart`. Le plan du site a été soumis le 14 juin ; il compte 20 356
  adresses.

**Recommandation : un seul geste, aucun texte changé.** Dans Search Console, inspection
d'URL, « Demander une indexation » pour `https://riftboundfrance.fr/guides/decks-pas-chers`
puis `https://riftboundfrance.fr/guides/decks-de-depart`. Source : l'inspection du
5 décembre ci-dessus. Pas de changement de page cette semaine : `/guides/apres-ban` est
en mesure, et la boutique n'est pas en ligne. La passe suivante dira si les deux pages
sortent.

**Boutique (contrôle `/seo`, branche `feature/boutique`, pas en ligne)** : fiches produit
en `Product` avec offres (prix, devise, disponibilité, état, vendeur), et maintenant la
politique de retour des CGV (`MerchantReturnPolicy`, 14 jours, retour par courrier, frais
à la charge de l'acheteur). Panier, merci, suivi, annulation et rétractation sont en
`noindex`. Boutique fermée, ses pages sortent du plan du site et répondent comme une page
introuvable. Les frais de port ne sont pas décrits en données structurées : ils suivent le
poids, un prix unique serait faux.

**Attend :** ton geste dans Search Console.

---

## 2026-11-19 · hors passe, deux pages neuves : `/guides/apres-ban` et `/guides/decks-pas-chers`

Demandées par Allan le 19 novembre, après la passe du jour (pistes 1 et 3). Ce sont des
pages neuves : elles ne touchent la mesure d'aucune page en cours.
- **`/guides/apres-ban`** : « Après le ban du 23 novembre 2026 : quels decks jouer ».
  La part des listes classées Radiance de chaque Légende qui joue une des dix cartes
  (Riven, Kai'Sa, Akali, Irelia et Rengar à 100 %, Rek'Sai à 5 %, Azir à 0 %, base
  locale), puis les huit premières listes de chaque tournoi joué sans elles, avec prix
  et lien d'achat. Vide jusqu'au premier tournoi relevé après le 23. Vise les
  recherches « tier list après le ban », où le résumé IA de Google ne cite que des
  vidéos anglaises (SERP DataForSEO du 19 novembre).
- **`/guides/decks-pas-chers`** : la liste la moins chère de chaque Légende parmi les 16
  premiers d'un tournoi Radiance, sans carte interdite. 14 Légendes en base locale, de
  19 à 131 €.

**Changé sur une page en mesure** : `/guides/ban-list` gagne une phrase et un lien vers
`/guides/apres-ban`, sous le ban du 23 novembre. Titre, chapô et description inchangés.

**À juger** deux semaines après le Deploy : impressions et clics des deux pages, et leurs
`clic_cardnexus`.

**Attend :** le Deploy dans Coolify.

---

## 2026-11-19 · semaine 2, le lien d'achat du 2 novembre jugé

**Fait**
- Relevés du 19 novembre ajoutés dans `etat.json` : Search Console sur deux fenêtres de
  14 jours (19 octobre au 1er novembre, 2 au 15 novembre), clics d'achat GA4 par famille
  et par personne, DataForSEO (55 requêtes classées, contre 35 le 23 septembre).
- Vérifié en ligne le 19 novembre, en Googlebot : les fiches Kai'Sa, Master Yi, Wuju
  Bladesman et Vex, `/cartes` et les deux ban lists rendent 200, `index, follow`,
  canonical sur elles-mêmes, texte dans le HTML. Les fiches portent de 46 à 63 liens
  `af.cardnexus.link`, `/cartes` 36. `/api/health?achat=1` : `"achat":"ok"`.

**Le lien d'achat sur `/legendes/[slug]` (Deploy du 2 novembre) : on le garde.** Fenêtre
propre, le Deploy suivant date du 16.
- GA4 : 0 `clic_cardnexus` du 19 octobre au 1er novembre, 87 clics par 28 personnes du 2
  au 12 novembre. 28,7 clics pour 1 000 vues du 2 au 15, le double de l'hypothèse (14).
- Search Console : la famille passe de 1 137 à 1 565 clics, de 8 519 à 12 006
  impressions, position de 4,7 à 4,5. Aucune perte de position.
- Sur `/decks/[x]`, le taux tombe de 49,7 à 23,6 clics pour 1 000 vues (46 puis 44 clics,
  vues doublées). Les fiches ont pu prendre des achats aux pages de deck : on ne sait pas
  le séparer. Le site entier passe de 17 à 46 personnes qui cliquent.
- **Depuis le 13 novembre, `/legendes/*` ne vend presque plus** : 5 clics par 5 personnes
  du 13 au 18. La chute commence le 13, jour de l'annonce du ban, avant le Deploy du 16,
  et les liens sont en place. Lecture probable, non prouvée : un joueur n'achète pas une
  liste interdite le 23. Le site, lui, garde 32 personnes en 6 jours.

**`/cartes`, lien sous chaque carte : rien à conclure.** 0 puis 64 clics sur la liste,
mais 8 personnes en tout sur la famille, et aucun clic sur la liste après le 8 novembre.
Les fiches `/cartes/[x]` passent de 5 à 13 clics : la liste ne leur a rien pris.

**Le lot du 11 au 13 novembre (Deploy du 16) : 3 jours, rien à conclure.** À juger à
partir du 30 novembre.

**Constat neuf : la ban list anglaise prend les Français.** Du 2 au 17 novembre,
`/en/guides/ban-list` fait 1 479 clics, dont 1 349 de France en position 1,5 ;
`/guides/ban-list` en fait 89 de France, en position 6,2. Les requêtes sont en mots
anglais (« banlist riftbound » 389 clics, « riftbound banlist » 298, « ban list riftbound »
241). `hreflang` justes des deux côtés. C'est le schéma de l'accueil (`/` contre `/en`),
cause toujours non établie. La page n'a pas de lien d'achat : elle ne passe pas le premier
contrôle du brief.

**Pas encore au journal** : le commit du 18 novembre qui retire « Acheter ce deck » de
l'en-tête de `/decks/[slug]` (`915af98bf`). Il partira avec le prochain Deploy, au milieu
de la mesure du lot du 16 sur cette famille.

**Recommandation : aucun changement de page cette semaine.** Le volet esthétique touche
toutes les pages depuis le 16, et le ban du 23 va remuer les achats. Une seule action, hors
du site, à faire par Allan dans GA4 : déclarer `type_achat` comme dimension personnalisée
(Admin, Définitions personnalisées, portée événement). Sans elle, GA4 ne sépare pas panier,
manquantes, produit et boutique, et on ne saura pas lequel des liens d'une fiche sert. Elle
ne compte qu'à partir de sa création.

**Attend :** le oui d'Allan sur la dimension GA4 ; la prochaine passe, le 30 novembre au
plus tôt.

---

## 2026-11-13 · hors passe, les liens d'achat restent sur les listes à carte interdite de `/legendes/[slug]`

Corrige l'entrée du même jour, juste en dessous, avant tout Deploy. Allan, le 13 novembre :
« on devrait pas faire sauter les boutons d'achat, les cartes existent même bannies ».
La règle du 2 novembre (la fiche ne vend pas une liste injouable) est levée : les six
lignes de « Meilleurs decks », l'encart de la colonne et les trois panneaux du bloc
replié gardent leur prix et leur lien d'achat, que la liste joue une carte interdite ou
non. La pastille « Interdite » reste à côté. C'est déjà ce que faisait la page d'un deck.

Riven, Akali, Rengar et Irelia retrouvent donc leurs liens d'achat. Le ban du 23 novembre
ne retire plus aucun lien du site : une baisse des `clic_cardnexus` après le Deploy ne
viendra pas de là.

**Attend :** le Deploy dans Coolify.

---

## 2026-11-13 · hors passe, ban du 23 novembre sur `/decks/[slug]` et `/legendes/[slug]`

Riot a annoncé dix interdictions le 13 novembre, en vigueur le 23
(`data/raw-scrapes/annonces/ban-2026-11-13-en.md`). Le site les applique dès l'annonce,
comme en septembre. Ce n'est pas un essai SEO, mais les deux familles changent à l'œil :
- `/decks/[slug]` : l'encadré rouge qui existait pour les bans d'avant apparaît sur toute
  liste qui joue une des dix cartes. Mesuré en base locale : environ 20 400 decks sur
  33 594 (61 %), dont 1 646 des 2 282 listes Radiance (72 %). Jusqu'au 22 il écrit « Liste
  bientôt injouable. … seront interdites le 23 novembre 2026 », puis la phrase d'avant.
  Titre, `title`, description et bouton d'achat inchangés ;
- `/legendes/[slug]` : un avis « Écrit avant la ban list. » au-dessus du guide quand le
  texte écrit à la main nomme une carte interdite (douze guides, seize passages de
  prose) ; la pastille « Interdite » sur les lignes de « Meilleurs decks ». **Les liens
  d'achat de ces lignes et de la colonne disparaissent** : la page ne vend pas une liste
  injouable, règle posée le 2 novembre. Sur Radiance, Riven (417 listes), Akali (68),
  Rengar (68) et Irelia (62) n'ont plus une seule liste sans carte visée ; Kai'Sa, Kennen
  et Master Yi, Wuju Bladesman en gardent une ou deux sur plus de cent.

Noyau, cartes flex, champions et champs de bataille restent comptés jusqu'au 23. Le
premier `maj:stats` lancé à partir de ce jour les taira pour tout Radiance, jusqu'aux
premières listes jouées sans les dix cartes (règle du 17 octobre).

**À lire avec ça** : une baisse des `clic_cardnexus` de `/legendes/*` après le Deploy
viendra d'abord de ces liens retirés, pas de la mise en page du 12 novembre. Les deux
partent dans le même Deploy : le journal ne pourra pas les séparer.

**Attend :** le Deploy dans Coolify.

---

## 2026-11-13 · hors passe, un seul texte dans le titre de `/tournois`

Proposition 7 de l'audit des autres pages, prise par Allan le 13 novembre. Le `h1` portait
deux libellés, un par largeur d'écran, tous deux dans le HTML : un moteur lisait « Tournois
RiftboundTournois Riftbound - Résultats et calendrier ». Il ne porte plus qu'un texte,
« Tournois Riftbound - Résultats et calendrier », dont la fin est masquée à l'œil sur
téléphone (`sr-only`). Rien ne change à l'affichage. `title` et description inchangés.

**À juger** avec le lot du 12 novembre, deux semaines après le Deploy.

**Attend :** le Deploy dans Coolify.

---

## 2026-11-13 · hors passe, vignettes de la liste `/legendes`

Proposition 1 de l'audit des autres pages (`docs/AUDIT-AUTRES-PAGES-2026-11-12.md`),
prise par Allan le 13 novembre. **Changé** sur la liste, pas sur les fiches :
- sur téléphone, deux vignettes par ligne au lieu d'une ; l'archétype et les domaines
  n'y sont plus affichés (ils restent sur ordinateur) ;
- sous le nom de chaque Légende, ses joueurs classés et sa part du champ sur le set en
  cours (`parts-classement.ts`, la source de l'accueil et de `/meta`).

Titre (`h1`), `title`, description et liens vers les fiches inchangés : les 54 liens
restent là, aux mêmes adresses.

**Mesuré** en local (build de production, base locale) : 12,9 écrans à 6,3 sur téléphone.

**À juger** avec le lot du 12 novembre, deux semaines après le Deploy.

**Attend :** le Deploy dans Coolify.

---

## 2026-11-12 · hors passe, fiche resserrée sur `/legendes/[slug]`

La version « actuel en mieux » de l'essai carte blanche, choisie par Allan le 12 novembre.
C'est la famille qui reçoit le plus de clics Google : le changement est plus gros que
ceux d'avant, à surveiller de près. **Changé** :
- le bandeau passe de 7:3 à 16:5 sur ordinateur (528 px de haut, plus de la moitié du
  premier écran) ; la lettre du tier s'affiche en grand à droite ;
- les chiffres sortent du bandeau, en tuiles : rang parmi les Légendes du set, joueurs
  classés et part du champ, part dans les 10 % de tête avec l'écart au format, titres,
  listes publiées. Rang, part et écart viennent de `parts-classement.ts`, la source de
  l'accueil et de `/meta` ;
- « Meilleurs decks » montre six listes en lignes (place, joueur, tournoi, prix, « Voir la
  liste », « Acheter ») au lieu de trois listes dépliables dont la première ouverte. Les
  trois meilleures restent dans la page, carte par carte, dans un bloc replié juste
  dessous, avec leur panneau d'achat. « Autres listes » commence donc à la septième ;
- noyau et cartes flex : le taux devient une barre sous la carte, les exemplaires dessous ;
- capacité, champions et champs de bataille passent dans une colonne qui suit la lecture
  sur ordinateur, avec l'achat de la liste de tête ; champions et champs de bataille
  deviennent des lignes à barre de taux, sans image ;
- nouvelle partie « Palmarès » : les meilleures places que la fiche relève sur son set.

Titre (`h1`), `title`, description, JSON-LD, texte du guide et ancres inchangés. Les liens
vers les pages de deck restent tous là. Liens d'achat : six lignes et la colonne, plus les
trois panneaux du bloc replié ; rien sur une liste injouable.

**Mesuré** en local (build de production, base locale), sur Riven : page de 7 468 à
4 458 px de haut à 1 440 px, de 10 449 à 7 781 px à 390 px.

**Risque** : les trois decklists ne sont plus visibles sans un clic. Si la famille perd
des positions sur « deck <légende> », rouvrir la première liste par défaut (`open` sur le
bloc) est le premier retour à essayer.

**À juger** deux semaines après le Deploy : la position et les clics de `/legendes/*`
dans Search Console, et ses `clic_cardnexus` (point de départ : entrée du 2 novembre).

**Attend :** le Deploy dans Coolify.

---

## 2026-11-12 · hors passe, colonne d'achat et chiffres sur `/decks/[slug]`

La version « actuel en mieux » de l'essai carte blanche, choisie par Allan le 12 novembre
(« j'aime bien la version améliorée de l'actuel […] applique »). **Changé** :
- l'en-tête devient un encadré : l'illustration de la Légende en fond, puis quatre
  chiffres (place, joueurs du tournoi, cartes au deck principal, énergie moyenne). Ils
  n'existaient que dans la vue « statistiques » de la liste ;
- sur ordinateur, une colonne suit la lecture : prix, « Acheter ce deck » et les trois
  graphiques du site (`DeckStatsPanel`). Sur téléphone, une barre d'achat reste en bas ;
- la liste (`DecklistInteractive`), le panneau du bas et « Autres decks » ne bougent pas.

Titre (`h1`), `title`, description, JSON-LD et liens internes inchangés. Trois liens
d'achat à l'écran au lieu de deux sur ordinateur ; un clic donne toujours un seul
`clic_cardnexus`.

**Mesuré** en local (build de production, base locale), sur la liste Akali de Slickk :
page de 3 099 à 2 843 px de haut à 1 440 px ; le bouton d'achat du haut, posé à 252 px
(mesure du 11 novembre), quittait l'écran dès qu'on descendait dans la liste : la colonne
le garde visible.

**À juger** deux semaines après le Deploy, avec l'entrée du 11 novembre : les clics pour
1 000 vues de `/decks/*` (point de départ 27,9).

**Attend :** le Deploy dans Coolify.

---

## 2026-11-12 · hors passe, volet esthétique sur tout le site

Choix d'Allan du 12 novembre sur la page de réglages de l'audit (volet esthétique). Un
commit par point ; chaque ligne ci-dessous arrive avec le sien. Titres, chapôs, texte et
liens inchangés : seule l'allure bouge.

- **E2, une seule largeur** : toutes les pages à 1 280 px, alignées sur le logo, les
  paragraphes limités à 75 caractères. `/legendes/[slug]` passe de 1 024 à 1 280 px ;
  `/decks/[slug]` gardait déjà 1 280 px.
- **E5, une échelle de titres** : titres de section à 24 px gras, sous-titres à 18 px
  demi-gras, tous blancs. Sur `/legendes/[slug]`, les titres bleus passent au blanc ; le
  texte des titres ne change pas.
- **E6, couleurs de tier** : les lettres de tier prennent la teinte des bandeaux (S rouge,
  A orange, B jaune, C turquoise). Sur `/decks/[slug]`, la pastille de niveau de tournoi
  (P, S, A) devient cerclée et sans couleur.
- **E7, l'or pour l'achat** : « Acheter ce deck » passe du bleu à l'or, comme « Acheter
  cette carte », en haut de `/decks/[slug]` et dans l'encart d'achat (aussi sur
  `/legendes/[slug]`). « Ouvrir dans le Deckbuilder » passe du violet au bouton neutre.
  Libellés et liens inchangés : à surveiller sur `clic_cardnexus`.
- **E9, texte courant** : la prose passe de 14 à 16 px, plus aucun texte sous 12 px. Les
  fiches `/legendes/[slug]` s'allongent un peu ; le texte ne change pas.

**À lire avec** les entrées du 11 novembre : la mesure du lien d'achat (2 novembre) et
celle des actions de la page deck courent encore. Compter les deux semaines à partir du
Deploy qui portera ces changements.

**Attend :** le Deploy dans Coolify.

---

## 2026-11-11 · hors passe, sommaire sur `/legendes/[slug]`

Constat 10 de l'audit du 11 novembre, validé par Allan le 11 novembre. **Changé** : une
rangée de liens d'ancre sous le bandeau (Meilleurs decks, Comment jouer, Noyau et cartes
flex, Forces et faiblesses, Champions joués, Champs de bataille, Autres listes ; seules
les parties présentes), un `id` sur chaque `h2`, et une marge de 5 rem pour passer sous
la barre collée. Titre, chapô, texte des titres et liens vers les decks inchangés.

**À lire avec** l'entrée du 2 novembre (lien d'achat) : sa mesure court encore. Ce
changement-ci date du 11 novembre ; compter les deux semaines à partir de son Deploy.

**Attend :** le Deploy dans Coolify.

---

## 2026-11-11 · hors passe, actions et achat en haut de `/decks/[slug]`

Constats 3, 12 et 13 de l'audit du 11 novembre, validés par Allan le 11 novembre.
**Changé** :
- « Copier le deck code », « Exporter » et « Ouvrir dans le Deckbuilder » passent dans
  la barre du haut de la liste (44 px de haut sur téléphone). Ils étaient à 3 écrans du
  haut sur téléphone, à 3,8 sur ordinateur ;
- le prix plancher et « Acheter ce deck » s'ajoutent à la rangée de « J'aime », avec le
  même lien que le panneau du bas, qui reste. Deux liens d'achat sur la page : un clic
  donne toujours un seul `clic_cardnexus` ;
- « Copier le deck code » envoie maintenant `copie_code_deck`, comme dans le deckbuilder ;
- Légende et Champion côte à côte au-dessus de 640 px ;
- l'en-tête tient sur une ligne (Légende, set, joueur, place, tournoi) et la description
  écrite par les scripts d'import, qui répétait cette ligne, ne s'affiche plus. Une
  description écrite à la main reste. Titre (`h1`) et `title` inchangés.

**Point de départ** : `/decks/*` 1 974 vues et 55 `clic_cardnexus` du 4 octobre au
1er novembre, soit 27,9 clics pour 1 000 vues (GA4, visiteurs qui acceptent les cookies).

**À juger** deux semaines après le Deploy : les clics pour 1 000 vues de `/decks/*`, et
la position de la famille dans Search Console.

**Attend :** le Deploy dans Coolify.

---

## 2026-11-11 · hors passe, places et mots anglais sur `/decks/[slug]`, `/legendes/[slug]` et `/cartes`

Constat 11 de l'audit du 11 novembre. **Changé**, à l'affichage seulement :
- les places s'écrivent à la française (« 9e », « 1er » au lieu de « 9th », « 1st ») sur
  la page de deck, la fiche Légende, `/decks` et la fiche carte ; inchangées sous `/en`.
  Les titres de deck en base (« … (9th) ») ne bougent pas ;
- page de deck : la pastille « constructed », portée par tous les decks, disparaît ; les
  cartes bannies se lisent « A, B et C » au lieu de « A et B et C » ;
- `/cartes` : la fin du chapô disait le texte des cartes « en français », il est en
  anglais. Avant : « … puis lisez leur texte et leurs statistiques en français. »
  Après : « … puis lisez leurs statistiques et leur texte officiel, en anglais. »
  Titre inchangé.

**Attend :** le Deploy dans Coolify.

---

## 2026-11-11 · hors passe, bandeau de `/legendes/[slug]` sur téléphone

Constat 1 de l'audit du 11 novembre. **Changé** : sous 600 px de large, le titre de la
page sortait par le haut du bandeau, invisible. Le bandeau prend désormais la hauteur
de son texte quand l'image est trop basse. Texte du `h1`, ordre des éléments, titre et
chapô inchangés ; rien ne bouge au-dessus de 640 px.

**À lire avec** l'entrée du 2 novembre : ce changement tombe pendant sa mesure. Il ne
touche que l'affichage sur téléphone, pas les liens ni le texte.

**Attend :** le Deploy dans Coolify.

---

## 2026-11-02 · hors passe, lien d'achat sur `/legendes/[slug]`

Demandé par Allan. **Changé** : l'encart de la page de deck (prix, « Acheter ce deck »,
collection) passe sous chacune des trois premières listes, sauf une liste qui joue une
carte bannie. Titre, chapô et liens internes inchangés.

**Point de départ** (GA4, 4 octobre au 1er novembre, visiteurs qui acceptent les cookies) :
`/legendes/*` 2 913 vues et `/en/legendes/*` 494 vues, 0 `clic_cardnexus`. `/decks/*`
1 974 vues, 55 clics (27,9 pour 1 000). Tout le site : 90 clics, 27 personnes. Search
Console (30 septembre au 28 octobre) : famille `/legendes` 1 644 clics, 13 635 impressions.

**À juger** deux semaines après le Deploy : les clics de `/legendes/*`, sans perte de
position sur la famille. Hypothèse à tenir : 14 clics pour 1 000 vues, la moitié du taux
des pages de deck. Une sortie de set fausse la mesure : les clics montent seuls (10 en
semaine 42, 50 en semaine 43).

**Changé aussi, famille à part** : `/cartes` a un lien « Acheter » sous chaque carte qui a un
prix, et la mention de commission sous la grille. Titre et chapô inchangés. **Point de
départ** : 5 266 vues GA4 et 0 clic sur 28 jours ; Search Console 612 clics, 6 557
impressions, position 5,6. Les fiches `/cartes/*` restent à 1 795 vues et 11 clics : à
surveiller, le lien de la liste peut leur prendre des clics plutôt qu'en ajouter.

**Attend :** le Deploy dans Coolify.

---

## 2026-10-26 · hors passe, description de `/guides/ban-list`

Changée à la demande d'Allan, pour coller au contenu : la page porte maintenant les
errata Radiance du 9 octobre en plus de ceux de juillet. Avant : « … et les erratas
de cartes de juillet 2026. » Après : « … et les erratas de cartes de Vendetta et de
Radiance. » Titre, chapô et liens inchangés. Le compte à rebours de deux semaines
part du Deploy, pas de ce commit.

## 2026-09-23 · semaine 1, Search Console rebranché

**Fait**
- Relevé Search Console du 26 août au 20 septembre : 5 908 clics, 90 413 impressions,
  90 % des clics depuis la France. Détail dans `etat.json`, second relevé du 23.
- **Panne corrigée (pas encore en ligne)** : l'accueil `/en` sortait sans `<title>`,
  sans description et sans aperçu social, pour tous les visiteurs. Cause :
  `metaTraduite` posait `title: undefined` quand la page ne donnait pas de titre, et
  Next efface alors celui du layout. Corrigé à la racine (`traduireMeta`, dans
  `src/lib/i18n-server.ts`), avec son test. Vérifié sur le build de production :
  `/en` a son titre anglais, les pages françaises n'ont pas bougé. Le changement
  touche `/en` : sa date de mise en ligne sera la date de départ de la mesure.

**Constats (avec leur source)**
- Les pages de Légende captent déjà : 958 clics, position 5,0. L'entrée d'avant, qui
  les disait absentes du top 10, reposait sur DataForSEO : elle est fausse.
- En France, l'accueil anglais prend 6 440 impressions contre 2 893 pour le français,
  sur les requêtes de tête du site (tableau `france_vers_en_top20`). Hors marque et à
  position égale : 5,8 % de clics pour `/`, 4,0 % pour `/en`.
- Restent en français sous `/en` : le titre et la description des pages de Légende
  (`/en/legendes/viktor-herald-of-the-arcane`). `/zh` reprend le titre anglais du
  layout. Deux trous de traduction, pas des pannes : à traiter plus tard, un à la fois.

**Recommandation pour la semaine 2** : la page à suivre est l'accueil, `/` contre
`/en` en France. Le seul changement de la semaine est la correction du titre de
`/en`, une fois en ligne. On regarde deux semaines plus tard si les impressions
françaises de `/en` baissent au profit de `/`, et si les clics suivent. Aucun autre
changement sur ces deux pages d'ici là.

**Attend :** le Deploy dans Coolify (événements GA4 + correction du titre).

---

## 2026-09-23 · semaine 1, mise en place

**Fait**
- Événements GA4 posés sur les conversions (liste dans `brief.md`). Pas encore en
  ligne : le déploiement est manuel. Les compter à partir de sa date.
  Essayés dans un navigateur sur le build de production : « Acheter ce deck »,
  le lien d'achat d'une carte et « Copier » envoient chacun leur événement, une
  fois. Piège trouvé en route : « Acheter ce deck » est un formulaire POST, pas un
  lien ; l'écouteur écoute donc aussi `submit`.
- Premier relevé DataForSEO, Google France en français : 35 requêtes classées, et la
  longue traîne « deck » (87 requêtes). Chiffres dans `etat.json`, relevé du 23.
- Search Console **bloqué** : le fichier client OAuth a disparu de Téléchargements. La
  config pointe désormais vers `~/.config/claude-seo/client_secret.json`.

**Constats (avec leur source)**
- Sur « deck riftbound », Google France montre notre accueil au 5e rang, derrière
  riftdecks.com, puis trois boutiques de decks préconstruits. SERP DataForSEO du 23.
- Sur « deck viktor riftbound », les deux premières places sont des pages de Légende
  (riftbound.gg/viktor-herald-of-the-arcane-guide/, riftdecks.com/legends/constructed/…),
  puis des vidéos, un carrousel de produits et des boutiques. Nous : absents du top 10.
- `/legendes/viktor-herald-of-the-arcane` en ligne : 200, `index, follow`, canonical
  juste, 1 381 mots rendus sans JavaScript, 21 liens vers des decks, **aucun lien
  d'achat**. L'indexation réelle reste à vérifier dans Search Console (inspection d'URL).
- Les `hreflang` fr/en/x-default sont justes sur `/` et `/en`. Quand Google sert `/en`
  pour « riftbound deck » en France, c'est son choix, pas une panne.

**Recommandation : aucune page cette semaine.** Sans conversions mesurées, le premier
contrôle ne se juge pas. Semaine 2, une fois le déploiement fait et Search Console
rebranché : choisir entre `/cartes` et la famille `/legendes/[slug]` selon ce que
disent `clic_cardnexus` et la position réelle. Idée à garder pour la passe
« conversion » d'une Légende : un bouton « Acheter ce deck »
(`/api/cardnexus/panier?slug=`) sur le meilleur deck de la page.

**Attend :** le Deploy dans Coolify, puis le fichier `client_secret.json`.
