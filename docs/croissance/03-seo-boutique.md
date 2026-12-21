# Chantier 3 : la boutique dans Google

Écrit les 20 et 21 décembre 2026, branche `croissance/seo`. Recherches détaillées :
`recherche/merchant-center-et-schema.md` (Google Merchant Center, données structurées,
Search Console, Bing, avis) et `recherche/concurrents.md`.

## État de départ

Source : relevé Search Console du dépôt (`docs/seo/journal.md`, passe du 20 décembre).

| Mesure | Semaine du 6 au 12 décembre | Semaine du 13 au 19 décembre |
|---|---:|---:|
| Clics vers `/boutique*` | 0 | 9 |
| Impressions de `/boutique*` | 27 | 326 |
| Position moyenne | 8,6 | 10,7 |
| Vues de `/boutique` dans GA4 (visiteurs consentants) | 49 | 3 |
| Ajouts au panier dans GA4 | 5 | 0 |

- Le plan du site envoyé à Google date du 14 juin (20 356 adresses) ; le fichier en compte
  8 196, boutique comprise. Il faut le renvoyer (geste d'Allan, demandé le 14 décembre).
- Les positions par mot-clé n'ont pas pu être relevées : l'outil DataForSEO a répondu
  « fetch failed » le 21 décembre, trois fois pour un sous-agent et deux fois pour moi.
  **Volumes de recherche : non relevés.** Ils viendront de Keyword Planner (gratuit avec un
  compte Google Ads) ou de Search Console, voir plus bas.

## Corrigé sur la branche

| Problème | Preuve | Correction |
|---|---|---|
| **La boutique en double sous `/en`** : texte français, `lang="en"`, canonique sur elle-même, `hreflang` en anglais, et chaque produit deux fois dans le plan du site (282 adresses `/en/boutique` relevées le 14 décembre) | `/en/boutique/cartes` en local, 21 décembre : `lang=en`, `index, follow`, canonique `/en/boutique/cartes` | une règle, `sansVersionAnglaise` (`src/lib/sitemap.ts`) : plus de version anglaise dans le plan du site ni de `hreflang` pour la boutique, les CGV, la livraison, les mentions légales et le service client ; `noindex` sur leur double `/en` (`proxy.ts`) |
| `/boutique/accessoires` et `/boutique/uwutcg` absents du plan du site | `src/app/sitemap.ts` | ajoutés |
| **L'état d'une carte** : le schéma Product disait « neuf » pour Mint et Near Mint, rien pour le scellé | `[slug]/page.tsx` | une règle, `etatGoogle` (`flux-google.ts`), pour le schéma et le flux : scellé neuf, carte MT ou NM neuve, en dessous d'occasion, deck monté d'occasion. Google demande la même valeur aux deux endroits |
| Pas de flux pour Merchant Center | | `/boutique/flux-google.xml` (voir plus bas) |
| La fiche d'une carte ne dit pas qui la joue | | bloc « Jouée en tournoi par » : les Légendes dont la fiche compte la carte, avec la part des listes (`cartes-jouees.ts`) |

Déjà en place, vérifié : `noindex` sur le panier, le suivi de commande, la page merci,
l'annulation, la rétractation et « Acheter un deck » ; canonique propre sur les rayons et
les fiches ; schéma Product avec prix, disponibilité, livraison (`OfferShippingDetails`) et
politique de retour (`MerchantReturnPolicy`, 14 jours) ; BreadcrumbList ; FAQ ; produits
épuisés gardés dans le plan du site (leur fiche propose l'alerte de retour).

## Le flux Merchant Center

`https://riftboundfrance.fr/boutique/flux-google.xml` (après le Deploy). Un article du flux
par exemplaire qui s'achète sur le site : en stock ou en précommande, avec un prix et une
image. Boutique fermée : 404.

| Attribut | Carte à l'unité | Scellé | Accessoire |
|---|---|---|---|
| `condition` | `new` en MT et NM, `used` en dessous | `new` | `new` |
| `gtin` | aucun, `identifier_exists` = `no` | l'EAN de l'article s'il est valide, sinon `no` | idem |
| `brand` | Riftbound | Riftbound | aucune (pas en base, pas devinée) |
| `google_product_category` | 6997 (cartes à collectionner) | 1247 (jeux de cartes) | 6853 (accessoires pour jeux de cartes) |
| `shipping` | port de l'article seul, France (`portArticleSeul`) | idem | idem |
| `availability` | `in_stock` | `in_stock` ou `preorder` + `availability_date` | `in_stock` |

Titre : nom, puis finition, état et langue pour une carte (« Jinx, Loose Cannon (Foil,
Near Mint, Français) »). Description : celle de l'article, sinon une phrase faite des
données de la base, rien d'autre.

### Ce qui peut bloquer l'approbation

1. **L'adresse.** Merchant Center demande une adresse et un téléphone vérifié dans le
   compte ; la loi française impose une adresse dans les mentions légales. Une adresse
   différente sur le site, dans Merchant Center et dans les données structurées est le
   premier motif de suspension (« Présentation trompeuse »). Allan ne veut pas publier son
   adresse : la domiciliation de l'entreprise règle les deux. Voir « À trancher ».
2. **L'état « neuf » d'une carte NM.** À la lettre, Google veut `used` dès que l'emballage
   d'origine est ouvert. Le site garde le choix d'avant (MT et NM = neuf) ; passer à `used`
   tient en une ligne d'`etatGoogle`. Voir « À trancher ».
3. **Les images.** 500 x 500 px au moins à partir du 31 janvier 2027, sans texte promotionnel
   ni logo ajouté. Les images des cartes viennent du CDN de Riot (744 x 1039) : elles
   passent ; une photo de scellé plus petite ne passera pas.
4. **La marque « Riftbound »** n'est pas relevée sur un emballage : à vérifier par Allan sur
   une boîte (UVS Games ? Riot Games ?).

### Pas à pas pour Allan

1. Créer le compte sur `merchants.google.com` avec le compte Google du site, pays France,
   devise euro.
2. Revendiquer le site : passer par Search Console (le plus simple si le même compte en est
   propriétaire).
3. Livraison : « Livraison et retours » > « Politiques de livraison » > ajouter la France.
   Le flux porte déjà le port de chaque article ; recopier le seuil de livraison offerte et
   le délai d'expédition des CGV.
4. Retours : « Politiques de retour » : 14 jours, retour par courrier, frais à la charge du
   client, adresse `https://riftboundfrance.fr/cgv` (la même règle que les CGV).
5. Produits > Sources de données > ajouter un fichier, « Récupération planifiée », adresse
   du flux ci-dessus, chaque jour.
6. Vérifier le téléphone de l'entreprise dans le compte.
7. Attendre l'examen (quelques jours), lire « Diagnostic », corriger.
8. Search Console > Sitemaps : renvoyer `https://riftboundfrance.fr/sitemap.xml`.
9. Bing Webmaster Tools : importer le site depuis Search Console (gratuit, deux clics).

## Mots-clés d'achat

Saisie semi-automatique de Google, `hl=fr`, `gl=fr`, relevée le 21 décembre 2026
(`suggestqueries.google.com`). Ce sont des recherches qui existent, pas des volumes.

| Famille | Recherches proposées par Google | Page qui doit sortir |
|---|---|---|
| Acheter | acheter riftbound, acheter riftbound france, acheter riftbound display, acheter riftbound fr, riftbound acheter carte, achat riftbound display, riftbound boutique en ligne, riftbound boutique france | `/boutique` |
| Display | display riftbound origins fr, display riftbound radiance, display riftbound fr, display riftbound vendetta, display riftbound français, display riftbound dechainement, display riftbound armes spirituelles, display riftbound pas cher | fiche du display |
| Booster | booster riftbound fr, booster riftbound origins fr, booster riftbound radiance, booster riftbound prix | fiche du booster ou `/boutique/scelle` |
| Cartes | riftbound carte à l'unité, riftbound carte prix, riftbound carte français, riftbound cartes fr | `/boutique/cartes`, fiches carte |
| Decks | riftbound deck preconstruit, riftbound deck de démarrage, deck riftbound pas cher, riftbound deck box | `/guides/decks-de-depart`, `/guides/decks-pas-chers`, rayon Accessoires |
| Coffrets | coffret riftbound, coffret riftbound kda, coffret riftbound world 2026 | fiche produit, si Allan en a |
| Prochain set | riftbound legacy, riftbound precommande | `/boutique/precommandes` (Héritage sort le 29 janvier 2027) |

« riftbound héritage » ne donne encore aucune suggestion : le nom français est récent.
Pour les volumes, Keyword Planner (gratuit) suffit : coller les recherches ci-dessus,
France, français, et noter le volume mensuel moyen dans `docs/seo/etat.json`.

## Ce qui reste à faire (propositions, rien de codé)

1. **Titres des fiches de scellé** : y mettre ce que les gens tapent, dans l'ordre :
   « Display Riftbound Origines (Origins) FR, 24 boosters ». Le titre est saisi par Allan dans
   l'admin. Changement de texte : une page à la fois, deux semaines avant de juger
   (règle de `docs/seo/brief.md`).
2. **Une page par extension** (`/boutique/extension/origins`…) avec un vrai texte : ce que
   contient l'extension, ses Légendes, ses cartes jouées en tournoi, son scellé en stock.
   Aujourd'hui `?set=` est un filtre dont la canonique renvoie au rayon : rien ne peut
   sortir sur « display riftbound origins fr ». À faire quand le stock de chaque extension
   le justifie (deux ou trois articles au moins), sinon ce serait une page vide.
3. **Lien depuis le contenu** : les fiches Légende et les pages de deck renvoient déjà vers
   la boutique (`/boutique/deck`, « Disponible en boutique » sur la fiche carte). Ajouter un
   lien « En boutique » dans `/guides/decks-de-depart` vers le préconstruit en stock, et dans
   les articles de tournoi vers les cartes du deck gagnant : à faire avec le chantier 5.
4. **Liens entrants**, sans en acheter : les boutiques qui organisent des tournois en France
   (le locator `playriftbound.com/fr-FR/events`), les Discord francophones, les lots offerts
   en tournoi (un bon d'achat contre une mention du site), la presse jeu de société et jeu
   vidéo au moment d'Héritage (29 janvier 2027).
5. **Référencement local** : seulement si Allan reçoit du public. Sans lieu, pas de fiche
   Google Business Profile (règle de Google). Voir « À trancher ».

## Routine mensuelle

Le premier lundi du mois, dans la passe `seo-semaine` :

1. Search Console, filtre de page `/boutique` : clics, impressions, position, les 20
   premières requêtes. Les noter dans `docs/seo/etat.json`.
2. Merchant Center > Diagnostic : articles refusés et pourquoi.
3. `npm run stats:boutique -- --jours=30` par le tunnel : commandes par source (`google`,
   `carton`…), recherches sans résultat.
4. Recherches sans résultat → liste d'achats ; recherches qui sortent sans clic → titre à
   revoir, une page à la fois.
