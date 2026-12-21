# Chantier 1 : les habitudes des clients

Écrit le 20 décembre 2026, branche `croissance/stats`. But : savoir qui achète quoi, quand,
d'où il vient et ce qui le fait revenir, avant de toucher aux ventes, au SEO ou à la
communication.

## Ce qui existait déjà

| Source | Ce qu'elle voit | Limite |
|---|---|---|
| `Order` + `OrderItem` | chaque commande, payée ou non : statut, montants, port, code promo, code de fidélité, mode de livraison, dates de création, de paiement et d'expédition, remboursement, mail | rien sur d'où vient l'acheteur |
| `Withdrawal` | les rétractations | |
| `StockAlert` | les « Me prévenir du retour », et quand le mail est parti | |
| `ShopCart` | les paniers des visiteurs qui ont accepté le bandeau (onglet Paniers) | effacé au paiement : ne dit pas quel panier a été payé |
| Admin Commandes | chiffre du mois, panier moyen, comparaison au mois d'avant (`resumeCommandes`) | un mois fixe, rien sur le réachat ni les rayons |
| GA4 (`analytics.tsx`) | visites, et deux événements : `clic_cardnexus`, `connexion_discord`, plus tout `data-suivi` | seulement les visiteurs qui acceptent ; aucun événement de la boutique |
| Stripe | paiements, moyens de paiement, litiges | lu dans le tableau de bord Stripe, pas par le site |
| Boxtal | carte des points relais | aucun suivi de colis relu par le site |

## Ce qui est ajouté

- **`src/lib/boutique-stats.ts`** : les indicateurs, en fonctions pures, 17 tests
  (`boutique-stats.test.ts`). **`boutique-stats-serveur.ts`** : leur lecture en base, seul
  passage pour la page et le script.
- **`/admin/boutique/stats`** (onglet « Stats ») : tuiles, tableaux, période au choix
  (7, 30, 90, 365 jours, ou du/au).
- **`npm run stats:boutique`** : le même calcul en résumé markdown, 7 jours par défaut
  (`-- --jours=30`, `-- --du=2026-12-01 --au=2026-12-31`).
- **Deux tables** (`prisma/boutique.sql`, bloc du 20 décembre) : `OrderSource`, d'où vient
  l'acheteur d'une commande ; `ShopSearchMiss`, les recherches de la vitrine qui n'ont rien
  trouvé. Tables à part et pas des colonnes de `Order` : sans leur SQL, la boutique marche,
  seules ces deux mesures manquent, et le tableau de bord le dit.
- **Événements e-commerce GA4** (`ga-ecommerce.ts`, `mesure-boutique.ts`, `mesure-ga.tsx`) :
  `view_item_list` (rayons), `view_item` (fiche), `add_to_cart` (bouton, quantité du panier,
  deck complet sous la liste « Deck complet »), `remove_from_cart`, `begin_checkout`, et
  `purchase` envoyé par le serveur (`ga-serveur.ts`) depuis le webhook Stripe.
- **`/confidentialite`** décrit ces nouveaux usages.

## Les indicateurs

« Payée » = statut `PAID`, `PREORDER_PAID`, `READY_TO_SHIP`, `SHIPPED` ou `REFUNDED`
(`STATUTS_ENCAISSES`) et une date de paiement. Une commande compte dans la période de son
paiement. Montants TTC en centimes dans la base.

| Indicateur | Définition et formule | Source | État |
|---|---|---|---|
| Chiffre encaissé | somme de (`total` - `refundedAmount`) des commandes payées ; port compris, réductions déduites | base | mesuré |
| Commandes | nombre de commandes payées | base | mesuré |
| Panier moyen | chiffre encaissé / commandes | base | mesuré |
| Articles par commande | somme des quantités / commandes | base | mesuré |
| Part par rayon | prix × quantité des lignes, par rayon : cartes, scellé, accessoires, précommandes, decks montés (`deckSlug` posé) | base | mesuré |
| Écart à la période d'avant | même calcul sur la période de même durée juste avant | base | mesuré |
| Clients | adresses mail distinctes (minuscules) ayant payé, depuis l'ouverture | base | mesuré |
| Réachat | clients à deux commandes payées ou plus / clients | base | mesuré |
| Délai avant la 2e commande | médiane, en jours, entre la 1re et la 2e commande payée d'un client | base | mesuré |
| Cohortes | clients rangés par mois de leur 1re commande : combien, combien revenus, leur chiffre | base | mesuré |
| Valeur d'un client | chiffre encaissé depuis l'ouverture / clients | base | mesuré |
| Paiements commencés | commandes créées dans la période (chaque passage chez Stripe en crée une) | base | mesuré |
| Abandon de paiement | annulées sans paiement / (commencées - encore en cours) | base | mesuré |
| Vue produit, ajout au panier | `view_item`, `add_to_cart` | GA4 | mesuré, visiteurs consentants seulement |
| Début de paiement | `begin_checkout` | GA4 et base | mesuré |
| Abandon de panier | paniers suivis jamais payés (onglet Paniers) ; dans GA4, `add_to_cart` sans `purchase` | base (consentants) et GA4 | mesuré en partie |
| Source de la commande | `OrderSource` : `utm_source`, sinon le site d'où l'on arrive (google, x, discord…), sinon « direct » ; plus `medium`, `campaign`, page d'arrivée | base, après accord | mesuré à partir du Deploy + SQL |
| Page d'entrée (fiche Légende, deck, carte, guide, article) | `OrderSource.landing` ; dans GA4, la page de destination de la session de l'achat | base et GA4 | mesuré à partir du Deploy + SQL |
| Recherches sans résultat | `ShopSearchMiss` : texte normalisé, nombre de fois, dernière fois | base | mesuré à partir du Deploy + SQL |
| Alertes de retour | posées, prévenues, converties (même mail, article commandé après le mail) | base | mesuré |
| Cartes demandées absentes | recherches vides + alertes en attente + paniers sur des articles épuisés | base | mesuré en partie |
| Méta et ventes | ventes par semaine à côté des articles de tournoi et des tier lists de la période | base | à lire à l'œil (voir plus bas) |
| Codes promo | commandes par code, réduction, chiffre | base | mesuré |
| Fidélité | codes de fidélité envoyés ; leur usage se lit dans les codes promo | base | mesuré |
| « Je monte celui-là » | les decks montés vendus (rayon Decks montés) | base | mesuré |
| Achat du deck complet | `add_to_cart` avec `item_list_name = "Deck complet"` | GA4 | mesuré, consentants seulement |
| Mode de livraison | `shippingMethod` des commandes payées | base | mesuré |
| Délai d'expédition | médiane, en heures, entre paiement et expédition | base | mesuré |
| Rétractations, remboursements | `Withdrawal`, `refundedAmount` | base | mesuré |
| Carton du colis | code promo dédié (seul signal sans accord) + `utm_source=carton` du QR code | base | prêt, voir chantier 6 |

### Ce qui n'est pas mesuré, et pourquoi

- **Le choix de la livraison** (`add_shipping_info`) se fait sur la page de Stripe, où le
  site ne voit rien. Le mode retenu est dans la commande payée.
- **Les visiteurs qui refusent le bandeau** : ni GA4, ni source sur la commande. La base
  compte quand même leurs commandes. Sur la part « inconnue » des sources, ne pas conclure
  qu'elle vient de nulle part.
- **Le lien entre méta et ventes** : un calcul automatique (ventes d'une carte la semaine
  après un tournoi) ne dira rien avec quelques commandes par semaine. La page met les deux
  côte à côte ; on en refera un vrai calcul au-delà d'une centaine de commandes par mois.

## Règles suivies pour la mesure

Sources : `recherche/regles-cnil-et-email.md` (lu le 20 décembre 2026, chaque point y a son
lien).

- **GA4 reste derrière le bandeau.** La CNIL ne l'exempte pas de consentement (fiche
  « Cookies : solutions pour les outils de mesure d'audience », juillet 2025). Le site est en
  « mode basique » : gtag n'est chargé qu'après « Accepter », rien ne part avant.
- **La source d'une commande n'est gardée qu'après accord.** La garder dans le navigateur
  jusqu'au paiement est un traceur (article 82) ; ni l'exemption « mesure d'audience » (l'outil
  d'auto-évaluation de la CNIL exclut la mesure des campagnes) ni « strictement nécessaire » ne
  la couvrent. Elle vit dans le `sessionStorage` le temps de l'onglet.
- **Aucune donnée personnelle dans GA4** (règles de Google Analytics) : ni mail, ni nom, ni
  adresse ; les identifiants d'articles et les montants seulement.
- **L'achat part du serveur**, parce que la page de remerciement coupe GA (son adresse porte la
  clé de la commande, audit du 7 décembre). Il ne part que si le navigateur a transmis son
  `client_id`, donc après accord. `ad_user_data` et `ad_personalization` sont envoyés à
  « refusé ». `transaction_id` = numéro de facture : GA4 ne compte pas deux fois le même achat.

## Ce qu'Allan doit faire

1. ~~Passer le SQL du 20 décembre en production~~ : **fait le 21 décembre** par le tunnel
   (deux tables, colonnes vérifiées, vides).
2. **Créer le secret du Measurement Protocol** : GA4 > Administration > Flux de données >
   le flux du site > Secrets du Measurement Protocol > Créer. Le poser dans Coolify sous
   `GA_API_SECRET`. Sans lui, l'achat ne part pas vers GA4 (le journal le dit une fois) ; la
   base compte tout de même.
3. **Dans GA4**, vérifier que `purchase` est bien un événement clé (Administration >
   Événements clés) et que la recherche sur site lit le paramètre `q` (Flux de données >
   Mesure améliorée > Recherche sur site).
4. **Lancer le Deploy.**

## Sortir les vrais chiffres

En local, sur la base d'essai :

```powershell
$env:DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5433/riftbound_boutique"; npm run stats:boutique -- --jours=30
```

Sur la production, par le tunnel (lecture seule, rien n'est écrit), depuis la racine du dépôt,
qui seule porte `.env.prod.local`. La racine doit être à jour (`git pull`) : sinon `tsx` lit un
`tsconfig` qui ne connaît pas les nouveaux modules et le script s'arrête sur
« Cannot find module '@/lib/boutique-stats' » (vu le 21 décembre) ; à défaut, le préfixer de
`$env:TSX_TSCONFIG_PATH="<copie à jour>\tsconfig.json";`.

```powershell
npx tsx scripts/prod-tunnel.mts scripts/stats-boutique.mts --jours=30
```

Le résumé sort dans le terminal. Le dépôt est public : ne pas l'enregistrer dans
`docs/croissance/`. Pour le garder, le rediriger hors du dépôt, par exemple
`> $HOME\Documents\Claude\stats-boutique-2026-12.md`.

## Lire le tableau de bord

- **Peu de commandes, aucune conclusion.** Pour qu'un écart de taux de conversion de
  2 % à 3 % soit plus que du hasard, il faut de l'ordre de 3 800 visites de chaque côté
  (calcul classique d'un test à deux proportions, risque de 5 %, puissance de 80 %). Avec
  quelques dizaines de commandes par mois, on compare des périodes de même durée et on note
  ce qui a changé entre les deux dans le journal.
- **Le taux d'abandon de paiement** compte les gens partis chez Stripe sans payer. Un taux
  au-dessus d'un sur deux mérite qu'on regarde les frais de port et le total affiché avant
  Stripe (chantier 2).
- **La part « inconnue » des sources** est la part des acheteurs qui ont refusé ou ignoré le
  bandeau. Les proportions entre sources connues restent utiles.
- **Les recherches vides** sont la liste d'achats la plus directe : ce que les clients
  cherchent et que la boutique n'a pas.
