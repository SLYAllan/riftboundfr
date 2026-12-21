# Mission « Référence » : synthèse

20 et 21 décembre 2026. Le détail de chaque chantier est dans `01-…` à `07-…`, les recherches
sourcées dans `recherche/`, le fil du travail dans `JOURNAL.md`.

## Les dix actions qui rapportent le plus, dans l'ordre

| # | Action | Qui | Effort |
|---|---|---|---|
| 1 | ~~Deploy et SQL du 20 décembre~~ : **faits le 21 décembre**, vérifiés en production (flux, noindex de `/en/boutique`, plan du site, « Jouée en tournoi par ») | Allan | fait |
| 2 | **Renvoyer le plan du site** dans Search Console : le fichier envoyé date du 14 juin, la boutique n'y est pas | Allan | 2 min |
| 3 | **Brancher le flux dans Merchant Center** : le compte existait déjà ; ses 285 produits, trouvés seuls sur le site, étaient refusés (poids et disponibilité manquants). Le flux porte les deux depuis le 21 décembre : l'ajouter comme source, puis couper l'ancienne | Allan | 15 min |
| 4 | **Régler l'adresse** : domiciliation, puis mentions légales visibles. La loi l'impose, Merchant Center et le règlement sur la sécurité des produits aussi | Allan | quelques jours |
| 5 | **Écrire « hors frais de port » sur `/guides/decks-pas-chers`** : la page annonce un deck Jayce complet à 3 €. Le prix est juste (vérifié sur CardNexus le 21 décembre : la Légende et les cartes courantes partent à 0,02 €), mais l'acheteur paie en plus le port de chaque vendeur. Changement de texte sur une page suivie : à caler avec la passe SEO | Allan | 5 min |
| 6 | **Afficher un seuil de livraison offerte** (concurrents : 35 € pour les cartes, 50 à 60 € pour le scellé) | Allan, réglage de l'admin | 5 min |
| 7 | **Titres des fiches de scellé** avec les mots tapés : « Héritage (Legacy) », « Origines », « FR », « 24 boosters » | Allan, dans l'admin | 30 min |
| 8 | **Poster sur X** au rythme du plan (`04-plan-com.md`), révélations d'Héritage du 5 au 16 janvier | Allan | 20 min par jour |
| 9 | **Carton des colis** : choisir l'offre, créer le code, commander le sous-bock 9,3 cm ou demander un devis 15 x 15 | Allan | 1 h |
| 10 | ~~Secret GA4 `GA_API_SECRET`~~ : **posé et déployé le 21 décembre** ; à vérifier au premier achat (GA4 > Temps réel) | Allan | fait |

## Ce qui est codé

Tout est sur des branches empilées l'une sur l'autre, tirées d'`origin/main` (5b7ed4c48) :
`croissance/docs` → `croissance/stats` → `croissance/seo` → `croissance/carton` →
`croissance/kits`. Tests : **103 fichiers, 840 tests, verts** ; `tsc` vert ; `npm run verify`
vert (voir `JOURNAL.md` pour le dernier relevé). **Déployé le 21 décembre** et vérifié en production (voir `JOURNAL.md`).

| Chantier | Ce qui change | Testé | Attend |
|---|---|---|---|
| 0 | chiffres d'`AGENTS.md`, renvoi en tête de `docs/PROJET.md` | | |
| 1 | `/admin/boutique/stats`, `npm run stats:boutique`, événements e-commerce GA4, achat envoyé par le serveur, source des commandes, recherches sans résultat, `/confidentialite` | 17 + 8 + 3 tests ; parcours en local : source « carton » écrite sur la commande, recherche vide notée, événements GA4 vus | Deploy, SQL (deux tables), `GA_API_SECRET` |
| 3 | flux Merchant Center, boutique sans double `/en`, une règle d'état pour le schéma et le flux, « Jouée en tournoi par », plan du site | 7 + 3 + 2 tests ; flux relu en local | Deploy, compte Merchant Center |
| 5 | `npm run kits:preconstruits`, brouillons de kits | 3 tests ; lancé sur la base locale | relance sur la production |
| 6 | `npm run gen:carton` (PDF CMJN, aperçus), page `/boutique/colis` | 4 tests ; aperçus relus | choix de l'offre, du format, BAT |

**Le SQL** : deux `CREATE TABLE IF NOT EXISTS` (`OrderSource`, `ShopSearchMiss`), rejouables,
**passés en production le 21 décembre** par le tunnel, dans une transaction, colonnes vérifiées. Le code tourne sans eux : la boutique marche, seules la source des
commandes et les recherches vides ne s'écrivent pas, et le tableau de bord le dit.

## À trancher

| Question | Options | Ma recommandation |
|---|---|---|
| **Adresse publique** (mentions légales, Merchant Center, sécurité des produits) | domiciliation ; adresse personnelle ; rester sans | domiciliation : elle débloque les trois |
| **État « neuf » d'une carte Near Mint** dans Google | garder MT et NM = neuf (choix d'avant) ; tout passer en « d'occasion » (lecture stricte de Google) | garder, et basculer si Merchant Center refuse des articles (une ligne d'`etatGoogle`) |
| **Taille du tapis** | 60 x 35 (taille officielle, tient en tournoi) ; 60 x 60 (tapis commun à deux) | 60 x 35 ; un 60 x 60 seulement pour le jeu à la maison |
| **Fournisseur du tapis** | Chine (5 à 7 € rendu, délais et risques) ; Pologne, Netfire (12 € rendu, EN 71 annoncé) | échantillons chez B-Enjoy (gratuit) et Huayin (4,71 €), et un chez Netfire pour comparer |
| **Franchise en base de TVA, numéro EORI** | | à confirmer : la TVA à l'import n'est pas récupérable en franchise |
| **Format du carton et emballages** | devis 15 x 15 ; sous-bock 9,3 cm (61 à 121 € HT les 250 à 1 000) ; carré papier 14,8 cm | le sous-bock pour commencer : rigide, en catalogue, passe dans toute enveloppe. Dites-moi vos emballages |
| **« Riftbound France » imprimé sur le carton ou un tapis** | garder ; retirer | faire valider (juriste, ou question écrite à Riot ou UVS) avant d'imprimer |
| **Offres** (livraison offerte, bienvenue, fidélité) | | décider avec les marges, hors du dépôt public |
| **Prix d'achat des préconstruits** | | à me donner hors du dépôt : le calcul des kits prend le prix public |
| **Lieu qui reçoit du public** | oui ; non | sans lieu, pas de fiche Google Business Profile ni de référencement local |
| **Plateforme d'avis** | Google Avis clients (gratuit, avec Merchant Center) ; Trustpilot (gratuit jusqu'à 50 invitations par mois) | Google Avis clients ; le lien ira sur `/boutique/colis` |
| **Relance de panier abandonné** | case d'accord dans le panier avant Stripe ; rien | rien tant que le trafic est faible |
| **Budget outils** | voir plus bas | Keyword Planner et Clarity gratuits d'abord |
| **Grift** | la licence de l'éditeur (149 $) ; Envato si c'est là qu'elle a été prise | me dire où elle a été achetée |

## Outils

| Outil | Prix relevé | Ce qu'il apporte | Avis |
|---|---|---|---|
| Google Keyword Planner | gratuit avec un compte Google Ads | les volumes de recherche que DataForSEO n'a pas pu rendre | à prendre |
| Google Merchant Center, Avis clients | gratuit | fiches Shopping, étoiles du marchand | à prendre |
| Bing Webmaster Tools | gratuit | Bing, import depuis Search Console | à prendre |
| Microsoft Clarity | gratuit (non vérifié ce jour) | enregistrements de sessions, cartes de clics | utile quand le trafic monte ; derrière le bandeau |
| DataForSEO (déjà payé) | | positions et volumes estimés ; a répondu « fetch failed » le 21 décembre | vérifier la clé et le serveur MCP |
| Semrush, Ahrefs | non relevés | suivi de positions | pas avant d'avoir épuisé les gratuits |

Skills et plugins utilisés : `claude-seo` (via les sous-agents de recherche), le navigateur
intégré, les sous-agents de recherche. Rien à installer pour reproduire ce travail ;
`@pdf-lib/fontkit` est ajouté en outil de développement pour le carton.

## Ce que je n'ai pas pu vérifier

- **Volumes de mots-clés et positions** : DataForSEO hors service ; PageSpeed Insights au quota.
- **Paiement de bout en bout en mode test** : pas de clés Stripe d'essai dans cette copie.
- **Le rendu du bloc « Jouée en tournoi par »** : aucune carte du stock d'essai n'est dans une fiche
  Légende ; la règle est testée, l'affichage non.
- **Les données de production** : tunnel fermé, je n'y ai pas touché. Les kits sont calculés sur
  la base locale, dont le dernier tournoi date du 29 novembre ; le stock local est un stock
  d'essai.
- **Pages bloquées par un anti-robot** (non contournées) : Fnac, Cultura, Amazon, Cardmarket,
  Trustpilot, recherches Alibaba et Made-in-China, Global Sources, Légifrance (articles de loi lus
  dans les fiches officielles à la place).
- **La sortie française d'Héritage le 29 janvier** : lue chez Play-in et Gamosaurus, pas chez Riot.
