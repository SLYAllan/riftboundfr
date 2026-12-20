# Boutique : où on en est

Fusionnée dans `main` le 6 décembre 2026, **ouverte en production** (relevé le 14 décembre :
`/boutique` rend ses boutons « Ajouter au panier » et le plan du site porte ses pages). Base locale à part : `riftbound_boutique` (copie de
`riftbound` sur le conteneur `riftbound-db`, port 5433), pour ne pas toucher la tienne.

Demandes suivies : `PROMPT-BOUTIQUE.md`, puis `BOUTIQUE-DESIGN.md` (qui a remplacé ma
première mise en page), puis « drapeaux et logos Riftbound ».

## Demande du 19 décembre 2026

| # | Demande | État |
|---|---|---|
| 1 | Les précommandes de l'accueil boutique ne se voient pas | **Fait**, version C choisie sur une page d'essai (`essais-design-decembre/essai-precommandes.html`) : la sortie la plus proche en grand sur la bannière `precommandes.webp`, date, compte à rebours, prix et « Précommander » ; les trois suivantes dessous, puis « Toutes les précommandes (N) ». Les vignettes de 300 px coupaient le titre. Si la bannière de vitrine passe sur `precommandes.webp`, la même image paraîtra deux fois de suite |

## Demandes du 14 décembre 2026

| # | Demande | État |
|---|---|---|
| 1 | Vitrine « brouillon », images du scellé ratées | **Fait** (f9d909a34) : la photo d'un scellé remplit sa tuile (elle faisait un second cadre, display sur 44 % de la largeur) et passe par `next/image` (PNG de 1,27 Mo pour 190 px) ; tuile Scellé des rayons recadrée sur le produit |
| 2 | Nouveautés trop chargée | **Fait** : une rangée par section, un produit une seule fois ; le scellé et les accessoires se servent d'abord |
| 3 | Onglets par extension sous les tuiles | **Fait** : un onglet par set en stock, vers `/boutique/cartes?set=…&stock=1` (le filtre du rayon) |
| 4 | Prébuild : foil, alt-art, surnumérotée prises si seules dispo | **Fait** (4ebee8a97) : `repartirDeck` compte une carte à son nom partout, page de deck et `/boutique/deck` comprises |
| 5 | Extension : import en vente directe, plus aucun renvoi vers Cardmarket | **Fait** (0caa9ef2f), voir « Décisions » |

Poussé sur `main`, **pas déployé**, aucun SQL à passer. Après le Deploy, refaire le build de
l'extension (`npm run build`, puis recharger dans `chrome://extensions`) : sa popup lit le
nouveau champ `raison`.

## Demandes du 8 décembre 2026

| # | Demande | État |
|---|---|---|
| 31 | Le lien de scan renvoie vers 0.0.0.0 | **Fait** : la redirection de `/api/scan/session` prend `urlSite()`, pas l'origine de la requête (Next la bâtit sur `HOSTNAME=0.0.0.0` du conteneur) |
| 32 | Les champs de bataille au scan | **Fait** : deux lectures de plus, carte tournée d'un quart dans les deux sens (24 sur 24 sur les images officielles) ; consigne en haut du cadre ; cadre mesuré sur la zone de la caméra (il dépassait sur un petit écran avec un message) |
| 33 | Un onglet des decks montables avec le stock, pour les prébuilds | **Fait** : onglet « Prébuilds » (`prebuildsDuStock`). Listes du set en cours d'après le ban, stock en vente directe avec un prix, carte comptée à son nom (toute impression, la moins chère d'abord). Pas de lien d'achat des manquantes : les liens CardNexus sont affiliés, et racheter son stock par son propre lien irait contre Impact ; leur prix CardNexus s'affiche. Deux « complets » pouvaient demander les mêmes cartes : réglé par la ligne 35 |
| 34 | Vérifier les prix foil (communes, etc.) | **Fait** : la règle tient (normale = prix Standard, foil = prix Foil, jamais la foil au prix de la normale). **Bug corrigé** : rares et épiques n'existent qu'en Foil sur CardNexus, rangées « normales » au scan elles restaient sans prix (voir ligne 36). Le prix reste sur le plancher CardNexus (une commune foil sort à 0,05 €) : sans importance pour toi |
| 35 | « Je monte celui-là » sur les prébuilds, avec l'image du deck | **Fait** (`monterDeck`, `boutique-stock.ts`) : retire du stock à l'unité les cartes trouvées, crée le deck monté en brouillon sans prix (image de `/api/decklist-image` faute de photo, affichée dans le formulaire). La note privée liste les exemplaires pris, pour les remettre à la main si le deck se défait, et les cartes à acheter. Essayé en local le 8 décembre : 16 cartes retirées, brouillon créé, deck recompté à 12/65, base d'essai remise en état |
| 36 | La foil corrigée toute seule « quand besoin » | **Fait** (`varianteReelle`) : le relevé CardNexus note les cartes imprimées seulement en foil (champ `finishes` du catalogue, 742 sur 1 443). Elles passent en foil au scan, à l'import CSV et au recalcul des prix de chaque matin, sauf les articles venus de Cardmarket par l'extension. Recoupé avec la base : aucune commune ni peu commune, toutes les rares, épiques et showcases sauf Proving Grounds. Fichier de prix refait le 8 décembre. **Demande la clé `CARDNEXUS_API_KEY` dans Coolify** : sans elle, le serveur garde le fichier du dépôt |
| 37 | Voir les paniers du site, aussi ceux en attente | **Fait**, ton choix : aussi les paniers jamais passés au paiement. Onglet « Paniers » : paniers en cours chiffrés au prix du jour, articles les plus mis au panier, paiements commencés pas finis (30 jours). Le navigateur envoie son panier (`envoyerPanierSuivi`, `/api/boutique/panier/suivi`) sous un numéro tiré au hasard, seulement après « Accepter » dans le bandeau ; effacé au vidage, au paiement, au refus, ou 30 jours après (`JOURS_GARDE_PANIER`). Le bandeau parle du panier et sa clé a changé (`cookie-consent-2`) : tout le monde reverra le bandeau une fois. Page Confidentialité mise à jour. Table `ShopCart` **passée en production le 9 décembre** par le tunnel, avec ton accord (table, index et colonnes vérifiés, vide). Essayé en local le 8 décembre : accepter, ajouter, vider, refuser |
| 38 | Scanner une carte et en ajouter X, plutôt que scanner toute la pile | **Fait** : la quantité de l'écran de confirmation se tape au clavier (1 à 999), les boutons − et + restent. Essayé en local le 8 décembre : un scan de Blind Fury, 40 tapé, « Ajouté : 40 × Blind Fury », rangée en FOIL toute seule (ligne 36) |
| 39 | À la photo, l'iPhone change d'objectif et la photo n'est plus la bonne | **Fait** (`figer`, `scanner.tsx`) : l'image est figée à l'instant du clic, et les cinq lectures comme la photo pour l'IA partent d'elle. Avant, chaque lecture relisait la vidéo en direct, jusqu'à plusieurs secondes après le clic (chargement de l'OCR), quand l'iPhone avait pu passer en macro ou refaire sa mise au point. Essayé avec une fausse caméra qui passe au noir juste après le clic : l'ancienne version ne lit rien, la nouvelle lit la carte (deux fois sur deux) |
| 40 | Arrondir à 0,10 € plutôt qu'à 0,05 € | **Fait**, ton choix : l'arrondi seul. Sous 5 €, le prix automatique s'arrondit aux 10 centimes (`prixDepuisCardnexus`), le minimum reste 0,05 €. Sur le relevé du 8 décembre, 243 prix sur 1 896 bougent de 5 centimes (158 en hausse, 85 en baisse). Les communes foil que CardNexus met à 0,05 € restent au prix de leur normale : décidé en connaissance de cause |

## Demandes du 7 décembre 2026

| # | Demande | État |
|---|---|---|
| 18 | Réglages de la boutique « pas opti » | **Fait** : panneaux (Ouverture, Vente, Fiches et expédition, Bannière, Accès), interrupteurs avec une aide d'une ligne, barre d'enregistrement collée en bas qui signale les changements pas enregistrés, nom des pays sous leurs codes. Mêmes champs, même API |
| 19 | Un template pour les produits (« les images juste ») | **Fait** : `public/img/boutique/gabarits/gabarit-produit.psd`, 1488 × 2078 (le format des tuiles), proposé au téléchargement dans la fiche d'un scellé. Aucun texte dans l'image |
| 25 | Rayon Accessoires, et Précommandes seulement quand il y en a | **Fait** : case « Accessoire » sur la fiche d'un scellé (`accessory`, `rayonArticle`). Un accessoire reste du scellé pour le poids, la livraison et le paiement. Onglet, tuile et section n'apparaissent que s'il y a un article. Colonne `accessory` passée en prod par le tunnel le 7 décembre, avant le push (fin de `prisma/boutique.sql`) |
| 26 | Voile des tuiles des rayons moins marqué | **Fait** |
| 27 | Le point et la virgule dans les poids de livraison | **Fait** (`lireGrammes`), message qui dit quel champ |
| 28 | Les prix pro de La Poste | **Fait** : grille « Lettre suivie, tarif pro » (2026, 2027), proposée d'office. **À vérifier par toi** : le canal d'achat qui donne ce prix (compte pro, achat en ligne), que la page ne précise pas ; acheté au guichet, l'envoi coûte 0,23 € de plus jusqu'à 20 g. Colissimo, domicile et point de retrait : mêmes prix au tarif pro, relevé le 7 décembre sur laposte.fr/professionnel/tarifs-postaux-colis |
| 30 | Le point relais sur la facture | **Fait** : sous la ligne de livraison, coupé s'il est long (`facture.ts`). Vérifié sur une facture d'essai lue par pypdf et rendue en image |
| 29 | Refaire le tutoriel Boxtal | **Fait** : « Points relais avec Boxtal : le brancher, pas à pas », plus bas |
| 24 | Tuiles des rayons sans vieilles Légendes | **Fait** (piste A de la page d'essai `essais-design-decembre/page-rayons.html`) : éventail de surnumérotées du set en cours pour les cartes ; photo du scellé et de la précommande les plus récents, fondue sur le fond Nuit |
| 22 | Les runes hors de « Nouveautés » et « Cartes à l'unité » sur l'accueil de la boutique | **Fait** : elles restent dans le rayon Cartes et la recherche |
| 23 | Pas de pastille « Plus que N » / « Dernier exemplaire » sur les cartes à l'unité | **Fait** : l'urgence ne reste que sur le scellé et les accessoires ; une carte montre « 2 en stock » (`texteStock`, `boutique.ts`) |
| 21 | 999 runes par couleur, runes universelles dans les decks | **Fait** : voir « Runes universelles » plus bas. Articles créés en prod par le tunnel |
| 20 | Les bannières de la vitrine | **Fait** : bannière réglable dans les Réglages (visuel fourni ou envoyé, titre, texte, lien interne, aperçu), en tête de `/boutique`. Trois visuels fournis (cartes à l'unité, précommandes, decks montés) et `gabarit-banniere.psd`. **Demande une colonne en prod** (plus bas) |

Visuels et gabarits : `python -X utf8 scripts/gen-visuels-boutique.py`. Les textes de départ
des trois bannières (`VISUELS_BANNIERE`, `boutique.ts`) sont des propositions : à relire.
La bannière « Decks montés » mène à `/boutique/scelle`, où vivent les decks montés ;
`/boutique/deck` sans deck répond « introuvable ».

**Passé en prod par le tunnel le 7 décembre**, après un Deploy qui l'avait devancé (tu as
vu un 500 entre les deux) :

```sql
ALTER TABLE "ShopSettings" ADD COLUMN IF NOT EXISTS "banner" JSONB;
```

Sans elle, les pages de la boutique, son admin, le panier et le passage en caisse tombent en
erreur : ils lisent tous les réglages (`reglages()`). Le reste du site tient, la boutique étant
fermée : son ouverture se lit seule (`boutiqueOuverte`, colonne `shopOpen`), et le webhook
Stripe ne lit plus que le compteur de factures. Elle est à la fin de `prisma/boutique.sql`.
Sous `/en`, le titre de la bannière reste en français.

## Demandes du 5 décembre 2026

| # | Demande | État |
|---|---|---|
| 1 | Retours et médiateur | Tu t'en occupes plus tard |
| 2 | « Mode offline » : monter la boutique avant de l'ouvrir | **Fait** (boutique fermée au public, voir plus bas) |
| 3 | Livraison : calculer tes frais, options selon le poids de la commande | **Fait** (onglet Livraison de l'admin) |
| 4 | Service client : page de contact, infos légales dans le pied de page | **Fait** (`/service-client`, `/confidentialite`, pied de page) |
| 5 | Service client : les cartes anglaises peuvent sortir d'impression avec du blanc sur les bords, considérées NM | **Fait** (`BLANC_IMPRESSION` : service client, guide des états, fiches des cartes anglaises) |
| 6 | Fiche article : audit et améliorations | **Fait** (voir « Étude des sites » plus bas) |
| 7 | Fiche article : choix normal ou foil | **Fait** (`?finition=normale|foil`, prix de départ de chacune) |
| 8 | Boutique « très pro » | **Fait** pour ce palier : barre du haut réparée à 1 024 px (logo écrasé à 0 px, 50 px de débordement), livraison offerte sur la fiche, barre d'achat mobile au bon prix |
| 9 | Pastilles de confiance Stripe (comme Shopify) | **Cherché** : voir « Étude des sites » |
| 10 | Sites à étudier : play-in.com, playze.jp, parkage.com, opecards.fr | **Fait** : voir « Étude des sites » |
| 11 | Passe `/seo` et `/seo-semaine` | **Fait** (entrées du 5 décembre dans `docs/seo/journal.md`), indexation demandée par toi le jour même |
| 12 | Plan de financement : scellé à l'unité, sleeves, deckbox, tapis, decks | **Fait**, fichier local hors du dépôt public (`Documents\Claude\plan-financement-boutique.html`) |
| 13 | Option « deck monté » (prébuild) | **Fait** : article lié à un deck du site, bouton sur la page du deck, demande sur mesure au service client |
| 14 | Précommandes : audit, l'étoffer, la sécuriser | **Fait** (voir « Audit des précommandes ») |
| 16 | Fidélité et codes de réduction au panier (6 décembre) | **Fait** : codes promo Stripe créés et coupés dans l'admin (onglet Codes et fidélité), saisis dans le panier ; code de fidélité envoyé à l'expédition, coupé tant que le pourcentage vaut 0 |
| 17 | Fidélité en paliers, offre de précommande, produits complémentaires (6 décembre) | **Fait** : paliers « X € commandés = Y € offerts » (onglet Codes et fidélité), offre de précommande avec barre, réduction ou cadeau (onglet Précommandes), produits complémentaires cochés sur chaque fiche article. Rendu final : à la refonte graphique |
| 15 | Mondial Relay (il faut un choix du point relais au paiement) | **Construit par Boxtal**, coupé tant que `BOXTAL_ACCESS_KEY` et `BOXTAL_SECRET_KEY` manquent ; pas essayé avec une vraie carte |

## En ligne, fermée (6 décembre 2026)

Ta demande : la boutique en production mais invisible au public, pour créer le jeton de
l'extension et la remplir. Fusionnée dans `main` le 6 décembre ; `shopOpen` vaut `false`
par défaut, rien à régler pour qu'elle reste fermée.

Vérifié en local sur le build de production, sans cookie puis en admin :
- les pages de la boutique, `/cgv`, `/livraison`, `/mentions-legales`, `/service-client`
  et leurs versions `/en` répondent « introuvable » (`noindex`) au public et s'ouvrent pour
  l'admin, avec le bandeau « Boutique fermée » ;
- aucun lien vers elles dans la barre, le pied de page ou le plan du site, pas de bouton
  boutique sur les pages de deck ni de carte, `/api/boutique/panier` répond 404 ;
- le suivi de commande, l'annulation et la rétractation restent ouverts (un lien reçu par
  mail doit marcher), sans le bandeau : il ne s'adresse qu'à l'admin.

Sans les tables, le site démarre et la boutique reste fermée : `boutiqueOuverte` retombe
sur `false`, et `TABLES_ATTENDUES` (`migrate-schema.mjs`) ne les exige pas. L'ordre SQL
puis Deploy ne met donc pas le site en danger, mais l'admin de la boutique a besoin des
tables. `prisma/boutique.sql` ne fait qu'ajouter (types, tables, index, clés) : aucune
table existante ne change, `Card` ne gagne qu'une relation, sans colonne.

**SQL passé en production le 6 décembre**, par le tunnel (`prisma db execute`, le fichier
entre `BEGIN` et `COMMIT`) : 11 tables et 10 types créés, base vide de toute table de la
boutique avant. Ensuite, `prisma migrate diff` entre la base et le schéma ne montre plus
rien de la boutique. Il reste un ancien décalage de la production, sans lien avec elle et
laissé tel quel : la table `WishlistItem` (absente du schéma), `CollectionItem.binderId`
qui accepte encore le vide, et le défaut de `updatedAt` sur `Binder`, `CollectionItem` et
`OverlayState`. Ne pas lancer `prisma db push` sur la production : il supprimerait
`WishlistItem`.

**SQL passé en production le 9 décembre** : le dernier bloc de `prisma/boutique.sql`,
« Paniers des visiteurs » (table `ShopCart` et son index), seul, dans une transaction, par le
tunnel. Avant : ni table ni index ; après : les deux, colonnes conformes au schéma, aucune ligne.

Pour avoir le jeton de l'extension :
1. ~~passer `prisma/boutique.sql` en production~~ : fait le 6 décembre ;
2. Deploy dans Coolify ;
3. `/admin/boutique/reglages`, bloc des jetons : créer le jeton « extension » ;
4. charger l'extension (`extension/README.md`), relever son identifiant dans
   `chrome://extensions`, poser `EXTENSION_ORIGIN=chrome-extension://<id>` dans Coolify,
   redéployer.

Aucune autre variable n'est nécessaire pour ça. Stripe, le mail et les `BOUTIQUE_*`
attendent l'ouverture ; d'ici là, les pages légales lèvent une erreur pour l'admin seul.

## Étude des sites (5 décembre 2026)

Pages produit lues dans le navigateur, bandeaux de cookies refusés.

- **play-in.com** (fiche « Darius - Exécuteur ») : chaque exemplaire en ligne, avec état en
  pastille, drapeau, « FOIL », photos recto et verso, prix, quantité et stock ; « Livraison
  offerte dès 35 € » en haut de chaque page ; une phrase dit que les cartes sont surtout
  d'occasion. La boutique avait déjà la ligne par exemplaire et les photos réelles.
- **parkage.com** (display Héritage en précommande) : date d'expédition prévue, réserve sur
  le stock fournisseur, fiche technique (série, éditeur, type, poids), produits liés. Ils
  écrivent la date « non contractuelle » : en vente à un consommateur, la date annoncée
  engage (art. L. 216-1 du code de la consommation). La boutique prévient et propose
  l'annulation quand la date bouge, ce qui est la bonne voie.
- **playze.jp** : fiche sobre (série, rareté, numéro, état, stock), puis quatre encadrés :
  livraison, retours, paiement, société. La boutique a la même chose en liste de garanties.
- **opecards.fr** (et **lolcards.fr** pour Riftbound) : site de référence plus que
  boutique, branché sur CardNexus comme Riftbound France ; ses fiches de scellé montrent
  la composition et les cartes à tirer. Concurrent du site, à surveiller.
- **Pastilles Stripe** : Stripe fournit un badge officiel (stripe.com/newsroom/brand-assets),
  à poser seulement près du paiement, lié à stripe.com, jamais plus en vue que ta marque
  (stripe.com/legal/marks). Le récupérer demande de télécharger leurs fichiers : pas fait.
  Le panier dit « Paiement sécurisé par Stripe », lien vers stripe.com, ce que leurs règles
  permettent sans badge. Les logos Visa, Mastercard, CB ne sont à poser qu'une fois les
  moyens activés dans ton tableau de bord Stripe.

Pris pour la fiche : le choix normal ou foil avec le prix de départ de chacun, la livraison
offerte dans les garanties. Pas pris : les points de fidélité, « les clients ont aussi
acheté », la valeur des cartes d'un scellé (règle du 22 septembre sur le prix).

## Points relais avec Boxtal : le brancher, pas à pas (7 décembre 2026)

**L'offre qui te correspond : Start.** Sans engagement, sans frais d'abonnement, jusqu'à
5 000 colis par an, payée par un compte prépayé, livraison en 3 jours ouvrés en point relais
ou locker (mondialrelay.fr, page « Offre Start », onglet tarifs). Prix public HT, que tu
paies TTC en franchise de TVA :

| Poids | HT | Ton coût TTC | Colissimo 2027 au guichet |
|---|---|---|---|
| 500 g | 3,42 € | 4,10 € | 7,99 € (domicile), 7,29 € (point de retrait) |
| 1 kg | 3,76 € | 4,51 € | 10,09 €, 9,39 € |
| 2 kg | 5,27 € | 6,32 € | 11,79 €, 11,09 € |

Un display (720 g, plus le carton) passerait de 10,09 € à 4,51 €. Pour une carte seule, la
Lettre suivie reste moins chère (1,94 € jusqu'à 20 g au tarif pro 2027). La grille est dans l'onglet
Livraison de l'admin (« Mondial Relay, Offre Start ») : le calcul des frais peut déjà
comparer, sans rien proposer aux acheteurs.

**Ce qui est déjà construit** : la carte des points relais dans le panier (le composant
carte de Boxtal), le point choisi gardé avec la commande (fiche commande de l'admin, mail de
confirmation et facture), la politique de sécurité qui n'ouvre la carte que sur le panier, et les CGV et la page
Livraison qui citent le réseau choisi. Il ne manque que tes deux clés. Sans elles, aucun mode
en point relais n'est proposé, et l'admin le dit (« Clés Boxtal absentes »).

1. **Un compte Boxtal** : à créer sur boxtal.com, à ton nom de pro.
2. **Les deux clés** : dans ton compte, application **Développeur**, page **Applications**,
   bouton **Nouvelle application**, de type **Composant carte**. Note la **clé d'accès** et la
   **clé secrète** (developer.boxtal.com, « Créer une application rattachée à votre compte »).
   Ne les colle pas dans une conversation : elles vont dans des fichiers et dans Coolify.
3. **Essai en local, d'abord** : dans `.claude/worktrees/boutique/.env.local` (ignoré par Git),
   ajoute deux lignes, `BOXTAL_ACCESS_KEY=…` et `BOXTAL_SECRET_KEY=…`, puis lance le site
   d'essai (config « boutique », port 3100).
   - Admin, onglet **Livraison** : sur un mode, champ **Point relais (Boxtal)**, choisis
     « Mondial Relay, points relais sans lockers (30 kg) ». Le champ doit dire « L'acheteur
     choisit son point dans le panier ». Mets **Pour** sur « Tous les paniers », remplis les
     tranches avec la grille « Mondial Relay, Offre Start », enregistre.
   - Ajoute un article au panier, choisis ce mode : la carte s'ouvre. Choisis un point, paie
     avec la carte de test Stripe 4242 4242 4242 4242. La commande, dans l'admin, montre un
     bloc « Point relais » avec l'adresse et le réseau.
4. **En prod** : dans Coolify, pose `BOXTAL_ACCESS_KEY` et `BOXTAL_SECRET_KEY`, puis Deploy.
   Refais le réglage du mode dans l'onglet Livraison de la prod. **Pas de paiement d'essai en
   prod** : il prendrait un vrai numéro de facture.
5. **À chaque commande** : la fiche commande donne le point relais (adresse et réseau). Crée
   l'étiquette chez le transporteur avec ce point (ton compte Mondial Relay Start, ou Boxtal,
   qui vend aussi des étiquettes : prix à comparer sur ton compte), puis colle le numéro de
   suivi et marque la commande expédiée.
6. **Si la carte ne s'ouvre pas** : l'acheteur lit « La carte des points relais ne répond
   pas », et le journal du serveur dit `[boutique] jeton Boxtal : Boxtal refuse le jeton (401)`
   quand une clé est fausse. Vérifie les deux variables dans Coolify.

Pourquoi « sans lockers » : le réseau Mondial Relay complet affiche aussi les consignes
automatiques ; celui-ci les écarte (`RESEAUX_RELAIS`, `boutique.ts`).

## Audit avant ouverture (7 et 8 décembre 2026)

Ta demande : vérifier que tout marche avant la mise en ligne. Fait : les quatre portes, les
30 pages de la boutique chargées en visiteur et en admin, un achat complet contre le Stripe de
test, trois relectures du code, la base de production lue sans rien écrire. Tout ce qui suit
est corrigé, poussé et vérifié en local contre le Stripe de test (commits 33d9e088d,
7213aab80 et suivant).

- **Argent et stock** : remboursement partiel (la commande reste expédiable, remise en stock
  réservée au remboursement qui solde la commande) ; code de fidélité coupé dès un
  remboursement, même partiel (ton choix, CGV section 4) ; prélèvement ou virement en cours
  jamais annulé par le filet d'une heure ; encaissement pris sous condition de statut ;
  point relais gardé si Stripe ne répond pas ; précommande fermée par un arrivage partiel
  (plus en vente, second arrivage ajouté au stock gardé, annulation sans exemplaire
  fantôme) ; fiche admin qui refuse une quantité devenue fausse depuis son ouverture.
- **Vie privée** : Google Analytics ne reçoit plus rien des pages de commande (elles portent
  la clé de la commande dans l'adresse) ; boutique fermée, chaque page de la vitrine refait le
  contrôle ; export compta protégé des formules Excel.
- **Affichage** : bouton « Précommander » sur une ligne (la date est dans la phrase en
  dessous) ; récapitulatifs merci et suivi avec réduction et cadeau, sans total faux avant la
  confirmation de Stripe ; point relais sur la page de suivi ; volet du panier qui déduit le
  code promo avant d'annoncer la livraison offerte ; délai d'une précommande « après réception
  du stock ».
- **Légal** : CGV jointes en PDF au mail de confirmation (art. L. 221-13), même texte que la
  page (`src/lib/cgv.ts`, une seule source) ; RCS sur la facture ; après une première vente,
  /cgv reste en ligne même boutique refermée.

**À faire de ton côté avant d'ouvrir :**
1. Poser dans Coolify `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`, puis
   t'envoyer un vrai mail avec le formulaire du service client. Un mail raté ne bloque pas la
   commande : seul le journal du serveur le dit. Le mail de confirmation, facture et CGV
   jointes, a été vérifié le 8 décembre avec un faux serveur d'envoi local.
2. Adhérer à un médiateur et poser `BOUTIQUE_MEDIATEUR` : sans elle, les CGV affichent
   « [À COMPLÉTER] ».
3. **Rembourser toujours depuis la fiche commande de l'admin**, jamais depuis le tableau de
   bord Stripe : le site n'en saurait rien (commande toujours « payée », stock et code de
   fidélité intacts). Même chose pour une contestation bancaire : corriger la commande à la
   main.
4. **« Stock reçu » d'une précommande : taper les exemplaires du nouveau colis seulement.**
   Le site ajoute lui-même ceux gardés par l'arrivage précédent.
5. Les runes baissent sous 999 à chaque vente : relancer `scripts/boutique-runes.mts` de
   temps en temps.

**Laissé de côté (mineur)** : limite de débit sur le scan par l'IA (un jeton qui fuite coûte
jusqu'à sa révocation), jeton de l'extension sans expiration, alerte de retour en stock sans
confirmation par mail, une précommande payée pendant « Stock reçu » (fenêtre de 30 minutes),
deux paniers qui réservent les mêmes articles dans l'ordre inverse.

## Audit des précommandes (5 décembre 2026)

Lu de bout en bout : paiement, places, annulation par le client, nouvelle date, stock
reçu, remboursement.

- **Corrigé : double remboursement en base.** Deux clics en même temps sur « Annuler »
  (client) ou « Rembourser » (admin) : Stripe ne remboursait qu'une fois, grâce à la clé
  d'idempotence, mais la base comptait la somme deux fois et remettait les places en
  stock deux fois. Le second enregistrement est maintenant refusé (`rembourser`).
- **Ajouté : stock reçu en partie.** « Stock reçu » demande combien d'exemplaires sont
  arrivés et sert les commandes dans l'ordre des paiements, sans couper une commande
  (`repartirStockPrecommandes`). Celles qui n'ont pas de stock attendent, et leur acheteur
  reçoit un mail avec un lien pour annuler. Toutes servies, le reste passe en vente
  normale ; sinon il est gardé pour elles et la précommande ferme. Avant, « Stock reçu »
  passait toutes les commandes en « prête à partir », même avec trois boîtes pour dix
  acheteurs. Les CGV (section 6) le disent maintenant.
- **Ajouté : alertes dans l'admin.** Date de sortie passée avec des commandes en attente ;
  commande payée il y a plus de 150 jours (PayPal, SEPA, iDEAL et Zip ne se remboursent
  plus après 180 jours chez Stripe).
- **Vérifié, déjà bon** : places décomptées dans la même requête que la réservation (deux
  paniers sur la dernière place, un seul passe) ; panier mêlant précommande et stock
  refusé ; lien d'annulation signé, refusé une fois la commande partie ; nouvelle date
  prévenue par mail avec ce lien ; précommande toujours en vente directe.
- **Pas fait, à décider** : une limite par acheteur sur plusieurs commandes (le mail n'est
  connu qu'après le paiement Stripe, il faudrait rembourser après coup) ; essayer le
  remboursement en double clic contre Stripe en mode test.

## Fait

| Partie | Où | Vérifié par |
|---|---|---|
| Données (10 tables) | `prisma/schema.prisma`, `prisma/boutique.sql` | SQL appliqué à la base d'essai, aucun `DROP` |
| Règles (canal, stock, panier, filtres, recherche, scan, CSV, extension) | `src/lib/boutique.ts` | `boutique.test.ts`, `boutique-vitrine.test.ts` |
| Admin : articles, canal par lot, consignes à faire à la main, import CSV, export CardNexus | `src/app/admin/boutique/` | captures, appels d'API |
| Admin : commandes (expédition, remboursement, export compta), précommandes, réglages, jetons | idem | appels d'API |
| Vitrine : hub, rayons, fiche produit, tiroir panier, panier, merci, guide des états | `src/app/boutique/` | captures 1440 et 375 px |
| Paiement Stripe Checkout, webhook idempotent, cron de libération | `src/lib/boutique-serveur.ts`, `src/app/api/stripe/webhook` | `scripts/boutique-essai-webhook.mts` : 7 contrôles verts |
| Factures PDF (mention 293 B) | `src/lib/facture.ts` | PDF généré et relu |
| Précommandes, alertes de retour en stock, « Acheter un deck » | `boutique-serveur.ts`, `/boutique/deck` | tests de `repartirDeck`, captures |
| Pages légales (brouillons) | `/cgv`, `/livraison`, `/mentions-legales` | à relire par toi |
| Scan mobile | `/scan`, `src/app/api/scan/` | OCR essayé sur 5 images officielles |
| Extension Chrome | `extension/` | types et build verts, routes essayées avec un vrai jeton |
| Drapeaux et gemmes de rareté | `src/app/boutique/vitrine.tsx` | captures |
| Deck monté : un scellé lié à un deck publié (champ « Deck monté » de la fiche article), sa liste lue en base section par section, l'image de `/api/decklist-image` faute de photo ; « Recevoir ce deck monté » sur la page du deck ; « Demande-le » sur « Acheter un deck » ouvre le service client prérempli | `deckSlug` (`schema.prisma`, `boutique.sql`), `erreurDeckMonte` (`boutique-serveur.ts`), `ListeDeckMonte` (`boutique/[slug]/page.tsx`), `decks/[slug]/page.tsx` | `boutique.test.ts` ; le 5 décembre en local : slug inconnu refusé, fiche et bouton vus, champion rangé à part |
| Précommandes : stock reçu en partie (premiers payés servis, les autres prévenus), alertes date passée et 150 jours, double remboursement refusé | `repartirStockPrecommandes`, `alertesPrecommande` (`boutique.ts`), `stockRecu`, `rembourser` (`boutique-serveur.ts`), `/admin/boutique/precommandes` | `boutique.test.ts` ; types et build. Pas essayé contre Stripe |
| Fiche article : choix normal ou foil (liens, rendu serveur), effet holo sur la foil, livraison offerte dans les garanties, barre d'achat mobile sur l'exemplaire le moins cher | `finitionsProduit`, `exemplairesDeFinition` (`boutique.ts`), `src/app/boutique/[slug]/page.tsx` | `boutique-vitrine.test.ts` ; captures 1440, 1024 et 375 px |
| Barre du haut à 1 024 px : logo protégé, liens resserrés, « Connexion » en logo seul jusqu'à 1 280 px | `navbar.tsx`, `user-menu.tsx` | mesuré : 0 px de débordement à 1 024 et 1 280 px, logo à 85 px |
| Service client : formulaire (mail au vendeur, « Répondre » vise le client, rien n'est stocké), questions courantes | `/service-client`, `lireMessageContact` (`boutique.ts`), `/api/boutique/contact` | `boutique.test.ts` ; le 5 décembre en local : champ manquant refusé, robot écarté, sans SMTP un message qui donne l'adresse |
| Confidentialité et cookies, visible boutique fermée ou non, avec « Changer mon choix » (aucun moyen de retirer son accord à Google Analytics avant) | `/confidentialite` | relue contre `analytics.tsx`, `api/auth/discord`, `api/auth/profile` |
| Pied de page : une ligne pour le site, une pour l'aide et le légal. L'identité du vendeur et la phrase « Vendu par UwUTCG… » sont retirées le 7 décembre (ta demande : pas propre, déjà dans les CGV et les mentions légales) | `src/components/footer.tsx` | captures, admin et public |
| Fidélité en paliers (le plus haut palier atteint, code déduit), affichée dans le panier ; offre de précommande (barre « plus que X € », réduction en euros ou en pourcentage, ou cadeau en ligne à 0 € chez Stripe et sur la commande), une seule réduction par paiement, la plus forte ; produits complémentaires (six au plus, choisis parmi le scellé) | `lirePaliers`, `recompenseFidelite`, `lireOffrePrecommande`, `etatOffrePrecommande`, `reductionRetenue` (`boutique.ts`), `couponOffre` (`boutique-serveur.ts`), `/admin/boutique/precommandes`, fiche article | `boutique.test.ts` ; le 6 décembre contre le Stripe de test : offre « −15,00 € » et cadeau « 0,00 € » vus sur la page Stripe, panier et fidélité justes, bloc des complémentaires sur la fiche |
| Codes de réduction et fidélité : codes promo Stripe (pourcentage ou montant, minimum, plafond, date de fin), saisis et vérifiés dans le panier, appliqués au paiement, ligne « Réduction » sur la facture ; code de fidélité personnel (pourcentage des articles, une fois, N jours) envoyé quand la commande part, coupé dès qu'elle est remboursée, même en partie (choix du 7 décembre) ; livraison offerte jugée code déduit ; clause dans les CGV (section 4) | `lireCodePromo`, `reductionCode`, `montantFidelite` (`boutique.ts`), `src/lib/boutique-codes.ts`, `/admin/boutique/codes` | `boutique.test.ts` ; le 6 décembre contre le Stripe de test : code créé, panier à 5,11 €, même total sur la page Stripe (« ESSAI-DIX, −0,29 € »), code de fidélité de 0,40 € créé à l'expédition et accepté au panier. Mail de fidélité pas envoyé (pas de SMTP en local) |
| Livraison selon le poids : tranches par mode, poids des articles, emballage, calcul des frais (port, envoi, commission Stripe) | `trancheDuPoids`, `poidsPanier`, `tarifsPourPanier`, `simulerLivraison` (`boutique.ts`), `/admin/boutique/livraison`, grilles dans `data/tarifs-la-poste.json` | `boutique.test.ts` ; le 5 décembre en local : grille Lettre suivie 2027 remplie, panier d'une carte à 2,17 €, de quatre à 3,84 €, page `/livraison` |
| Boutique fermée au public (réglage « Boutique ouverte au public », coupé au départ) | `boutiqueVisible` (`boutique.ts`), `src/lib/boutique-acces.ts` | `boutique.test.ts` ; le 5 décembre en local : 404 pour le public, bandeau pour l'admin, lien et plan du site rendus à l'ouverture |

Porte : `npm run verify` sort en 0. `npx vitest run` : 644 tests verts (avec `--testTimeout=60000` :
`scripts/decklists-index.test.ts` dépasse 5 s quand le disque est chargé, sans rapport avec
la boutique). Lint : 0 erreur.

## Reste à faire

1. **Les sélecteurs de l'extension** (`extension/src/selectors.ts`) : aucun n'a été vu sur
   une vraie page Cardmarket. Une lecture automatique d'une page publique a été essayée le
   3 décembre : Cardmarket répond 403 et un contrôle anti-robot Cloudflare, qu'il ne faut
   pas contourner. À corriger page par page, connecté à ton compte, avant le premier usage.
2. **Les pages légales** (`/cgv`, `/livraison`, `/mentions-legales`) sont rédigées le
   3 décembre. Elles lèvent une erreur tant qu'une variable `BOUTIQUE_*` manque, sauf le
   médiateur, qui s'affiche `[À COMPLÉTER]`. Restent, avant d'ouvrir la vente :
   - adhérer à un médiateur de la consommation et poser `BOUTIQUE_MEDIATEUR` ;
   - régler la livraison dans l'onglet **Livraison** : peser une carte protégée et chaque
     emballage, remplir « Lettre suivie » et « Colissimo » depuis la grille La Poste 2027,
     donner son poids à chaque scellé (obligatoire pour le mettre en vente). Les textes
     n'annoncent que ces deux modes, l'admin n'en interdit pas d'autres. **Livrer la
     France seule** : Stripe fait payer le même port partout, et les grilles sont celles
     de la France (l'écran prévient sinon). `data/tarifs-la-poste.json` se relève chaque
     fin d'année sur laposte.fr : La Poste change ses prix au 1er janvier ;
   - glisser dans chaque colis un mot qui rappelle le droit d'émettre des réserves
     (art. L. 216-5) ;
   - ~~ajouter le numéro RCS à la facture~~ : fait le 8 décembre (ligne « Immatriculation », lue dans `BOUTIQUE_RCS`) ;
   - vérifier l'identifiant unique REP des emballages (art. L. 541-10-13 du code de
     l'environnement), à afficher dans les CGV une fois obtenu ;
   - faire relire les trois pages par un juriste, et `/confidentialite`.
   - **Les mentions légales du site** : la page `/mentions-legales` se cache avec la
     boutique, parce qu'elle lit les variables `BOUTIQUE_*`. Or le site en doit déjà, boutique
     ou pas (affiliation Impact, donc activité professionnelle). Décision à prendre : la
     rendre visible tout le temps une fois les variables posées dans Coolify.
   La **rétractation en ligne** (`/boutique/retractation`, obligatoire depuis le 19 juin
   2026) est construite le 3 décembre, essayée sans navigateur et sans SMTP
   (`scripts/boutique-essai-retractation.mts`). Restent à voir à l'écran la page et un
   vrai mail d'accusé. Elle demande la table `Withdrawal` (`prisma/boutique.sql`,
   rejouable sur ce bloc).
3. **Paiement de test Stripe : fait le 3 décembre**, bac à sable « Riftbound France »
   (`acct_1Uhuhl…`), `stripe listen` branché sur le webhook local. Un panier de 3 cartes,
   payé par carte 4242 : commande payée, 10,50 € dont 2,50 € de lettre suivie, facture
   F000002 (PDF relu, mention 293 B), stock décompté et réserve vidée. Le même événement
   renvoyé par `stripe events resend` ne change rien. Une seconde session expirée par
   l'API annule la commande et rend les cartes au stock. Seul le mail de confirmation
   n'est pas parti : pas de SMTP en local, et l'échec est écrit dans le journal.
   Les clés de l'essai sont dans `.env.local` (ignoré par Git).
   Le plan de Stripe (`stripe tools plan`) recommande Checkout hébergé et le webhook
   `checkout.session.completed`, ce que fait déjà la branche. Il conseille aussi Link, les
   moyens de paiement dynamiques et Adaptive Pricing, qui se règlent dans le tableau de bord.
   **Stripe Tax n'est pas activé** : en franchise de TVA, voir avec le comptable avant
   d'ajouter `automatic_tax`.
4. **Le scan sur téléphone** : la caméra, l'OCR sur une photo réelle et le code-barres
   n'ont pas tourné sur un iPhone ni un Android. Sur les 5 images officielles, la zone
   serrée lit 3 codes sur 5 ; le reste passe par le choix des impressions, l'IA ou le nom.
5. **Les noms français des cartes** : la base n'a que les noms anglais. Titres, recherche
   et autocomplétion sont donc en anglais.
6. **Les symboles d'extension** (OGN, VEN…) : absents du dépôt, je n'en ai pas inventé.
   Fournis les fichiers et je les pose à côté du code d'extension.
7. **Le guide des états** : une photo par état reste à prendre.
8. **Un avoir** pour une commande remboursée : la facture ne bouge pas, l'avoir est à
   faire à la main.
9. **L'API vendeur de CardNexus** existe (`public-api.cardnexus.com/v1`, clé `cnk_live_`
   créée dans Settings > API keys, import en masse, y compris d'un export Cardmarket).
   Pas branchée, comme demandé.
10. **L'export CSV CardNexus** suit leurs en-têtes (`cardmarketId`, `finish`,
    `condition`…). Deux points à vérifier au premier import : le prix est écrit en euros
    (`12.50`), et les états sont convertis vers leur échelle (MT et NM → NM, EX → LP,
    GD et LP → MP, PL → HP).

## Décisions prises en route

- **Cardmarket n'est qu'une source, jamais une destination** (14 décembre). Le site ne
  renvoie pas vers Cardmarket : plus de bouton « Voir sur Cardmarket », plus de réglage pour
  l'afficher, plus de lien vers le profil dans les avis. Un article resté sur le canal
  Cardmarket ne paraît pas en vitrine. Seul passage : l'extension, de Cardmarket vers le site.
- **Une carte importée reste en vente des deux côtés** (14 décembre). L'import la crée en
  vente directe, au prix de Cardmarket (`autoPrice` coupé : le relevé CardNexus n'y touche
  pas) ; un article importé avant passe en vente directe au prochain import. Contre la vente
  en double : un import retire de la quantité de Cardmarket ce que le site a vendu depuis
  le dernier accord (`cardmarketListedAt`), et « À retirer de Cardmarket » dit combien
  d'exemplaires retirer là-bas. « Retiré » remet le décompte à zéro. Une vente sur
  Cardmarket baisse le stock du site par « Synchroniser » (inchangé).

- **Deck monté = un article que tu publies, pas un devis automatique** (5 décembre). Tu choisis
  le deck, le prix et le nombre d'exemplaires que tu peux monter ; la liste vient du deck en
  base, jamais d'une saisie. Un deck que tu n'as pas publié passe par le service client
  (sujet « Un deck monté sur mesure », adresse du deck préremplie) : son prix dépend de
  cartes que tu n'as pas, et un prix calculé à ta place serait faux (mesuré le 21 novembre :
  le prix plancher de CardNexus sous-estime un deck de 75 à 80 €).

- **La spec de design l'emporte** sur ma première mise en page libre ; la liste en lignes
  reste comme « vue liste » des cartes à l'unité.
- **Pas de variable `CARDNEXUS_MP_ID`** : l'identifiant de partenaire vit déjà dans
  `cardnexus.ts`, seul endroit autorisé pour les liens affiliés (règle d'`AGENTS.md`).
- **Appel direct à l'API Claude** (fetch) pour le repli du scan, sans le SDK : ta spec
  limite les dépendances. Modèle `claude-opus-5-5`, effort bas, sortie en JSON imposé.
- **Photos des articles en base** (`ShopImage`), comme les logos de l'overlay : le site
  n'a pas d'autre stockage.
- **Places d'une précommande limitée = sa quantité**, décomptée comme du stock ; une
  précommande sans limite ne manque jamais.
- **Numéros de facture `F000001`…**, un seul compteur continu, attribué dans la même
  transaction que le paiement.
- **« Acheter ce deck en boutique »** s'ajoute sous le bouton CardNexus des pages de deck
  au lieu de le remplacer : le clic CardNexus est mesuré et rapporte aujourd'hui.
- **Ce bouton n'apparaît que si la boutique a au moins 80 % des cartes du deck** (6 décembre,
  ton accord) : en dessous, l'acheteur passerait deux commandes et paierait deux ports pour
  quelques cartes, et CardNexus seul lui revient moins cher. Le bouton annonce le compte
  (« 11/12 cartes en stock »), en état EX ou mieux, comme la page « Acheter un deck » par
  défaut. Seuil : `COUVERTURE_MIN_DECK` (`boutique.ts`). Le calcul ne lit que les articles
  des cartes du deck et les runes (`offresDuDeck`, `boutique-vitrine.ts`), pas toute la
  vitrine : ce sont les pages les plus vues du site.
- **Runes universelles, hors du seuil** (7 décembre, ton choix) : une rune se range à sa
  couleur, quelle que soit son extension (`couleurRune`, `repartirDeck`). Six articles à 999
  exemplaires, un par couleur, que `scripts/boutique-runes.mts` crée ou remet à 999 (prix
  automatique, 0,05 €). Toujours en stock, elles ne comptent pas dans les 80 % : sinon le
  bouton passerait avec les trois quarts des autres cartes. Elles partent avec le deck acheté.
- **`host_permissions` de l'extension** limités à cardmarket.com et riftboundfrance.fr.
- **La boutique reste fermée au public tant que tu ne l'ouvres pas** (5 décembre, ta
  demande de « mode offline ») : réglage `shopOpen` de `ShopSettings`, coupé par défaut.
  Fermée, `/boutique/*`, `/cgv`, `/livraison` et `/mentions-legales` répondent comme une
  page introuvable (code 200 et `noindex`, comme les autres pages absentes du site), le
  paiement, le panier et les alertes refusent, et aucun lien n'y mène : barre, pied de
  page, pages de deck, fiche carte, plan du site. L'admin voit tout, avec un bandeau, et
  peut payer en mode test. Le suivi, la rétractation, l'annulation et la page merci
  restent joignables : un lien reçu par mail doit marcher. Sans la colonne en base (code
  fusionné avant le SQL), la lecture échoue et la boutique reste fermée.
- **« Boutique » entre dans la barre de navigation** du site dès que tu l'ouvres.
- **Palette aqua et corail** : `main` (commit `9e2751b14`, autre session) a été fusionné
  dans la branche le 3 décembre ; l'achat, les prix et les badges de la boutique sont
  passés de `gold` à `corail`, `gold` restant à la compétition. `DESIGN.md` suit.
- `prisma/boutique.sql` est ajouté de force : `*.sql` est ignoré pour les dumps de base,
  celui-ci n'en est pas un.

## Mettre en place

### Base

Le schéma est additif. Sur une base sans les tables de la boutique :

```bash
psql "$DATABASE_URL" -f prisma/boutique.sql
npx prisma generate
```

`prisma db push` marche aussi, mais **pas sur ta base locale `riftbound`** : elle porte une
table `BulkStorageLocation` d'une autre branche, que `db push` voudrait supprimer.

### Variables d'environnement (Coolify)

| Variable | Pour quoi | Obligatoire |
|---|---|---|
| `STRIPE_SECRET_KEY` | paiement (`sk_test_…` d'abord) | oui |
| `STRIPE_WEBHOOK_SECRET` | signature du webhook (`whsec_…`) | oui |
| `NEXT_PUBLIC_SITE_URL` | adresses de retour Stripe, liens des mails (existe déjà) | oui |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | mails transactionnels | oui |
| `BOUTIQUE_VENDEUR` (prénom, nom, « EI »), `BOUTIQUE_SIRET`, `BOUTIQUE_ADRESSE` (lignes séparées par `|`), `BOUTIQUE_EMAIL` | factures, CGV, livraison, mentions légales | oui, sinon pas de facture et pages légales en erreur |
| `BOUTIQUE_FORME`, `BOUTIQUE_RCS`, `BOUTIQUE_APE`, `BOUTIQUE_TVA`, `BOUTIQUE_TELEPHONE` | CGV, mentions légales | oui, à poser avant le Deploy |
| `BOUTIQUE_MEDIATEUR` | médiateur de la consommation dans les CGV (nom, site, adresse, séparés par `|`) | oui avant d'ouvrir la vente |
| `BOUTIQUE_ADMIN_EMAIL` | « M'envoyer le lien de scan » | pour ce bouton |
| `BOUTIQUE_CRON_TOKEN` | route de libération des réservations | oui |
| `EXTENSION_ORIGIN` | `chrome-extension://<id>`, seule origine acceptée en CORS | conseillée |
| `ANTHROPIC_API_KEY` | repli du scan par l'IA | non |
| `BOXTAL_ACCESS_KEY`, `BOXTAL_SECRET_KEY` | carte des points relais (application « Composant carte » de ton compte Boxtal) ; absentes, aucun mode relais n'est proposé | non |

Tâche planifiée Coolify, toutes les 15 minutes :

```bash
curl -X POST -H "Authorization: Bearer $BOUTIQUE_CRON_TOKEN" https://riftboundfrance.fr/api/boutique/cron/liberer
```

Seconde tâche, chaque matin (par exemple `0 7 * * *`), pour le prix des cartes. Elle
relève CardNexus avant de calculer et demande `CARDNEXUS_API_KEY`, déjà posée pour le
site ; sans elle, le calcul part du dernier relevé et le dit.

```bash
curl -X POST -H "Authorization: Bearer $BOUTIQUE_CRON_TOKEN" https://riftboundfrance.fr/api/boutique/cron/prix
```

Le prix d'une foil demande le détail des finitions, écrit par le relevé depuis le
3 décembre. Le fichier `data/prices/card-prices.json` du dépôt date d'avant : tant
que `npm run sync-prices` ne l'a pas refait, une foil dont la finition la moins chère
est « Standard » reste sans prix automatique (elle apparaît dans « sans prix »).

### Tableau de bord Stripe

- **Webhook** : `https://riftboundfrance.fr/api/stripe/webhook`, événements
  `checkout.session.completed`, `checkout.session.expired`,
  `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`.
  Le secret de signature va dans `STRIPE_WEBHOOK_SECRET`.
- **Paramètres publics de l'entreprise** : URL des conditions d'utilisation
  `https://riftboundfrance.fr/cgv`. Sans elle, Stripe refuse la case « J'accepte les CGV ».
- **Moyens de paiement** : cartes, Apple Pay, Google Pay activés ; le code laisse Stripe
  choisir (moyens dynamiques).
- **Essai en local** : `stripe listen --forward-to localhost:3000/api/stripe/webhook`, puis
  copier le `whsec_…` affiché. Sans Stripe : `scripts/boutique-essai-webhook.mts`.

### Réglages de la boutique (admin)

Tout est coupé au départ : boutique fermée au public, vente directe et précommandes
désactivées, aucun tarif de livraison (onglet Livraison). On l'ouvre en dernier, une fois tout réglé. Dans « Livraison » : modes et tranches de poids, poids d'une carte, seuil de livraison
offerte, et le calcul de tes frais. Dans « Réglages et accès » : pays livrés, délai
d'expédition affiché. Vide, le délai vaut « sous 5 jours ouvrés ».

### Extension Chrome

```bash
cd extension
npm install
npm run build
```

`chrome://extensions`, mode développeur, « Charger l'extension non empaquetée »,
dossier `extension/dist`. Jeton à créer dans l'admin, à coller dans les options.
Détail : `extension/README.md`.

## Essayer en local

`.claude/launch.json` lance le site sur le port 3100 avec la base `riftbound_boutique`
et des valeurs d'essai (mot de passe admin `essai-boutique`). Des articles d'essai y sont
déjà (ids `essai-…`).
