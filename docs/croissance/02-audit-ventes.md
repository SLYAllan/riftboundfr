# Chantier 2 : ce qui fait perdre des ventes

Écrit le 21 décembre 2026. Ce qui a été regardé : la production (riftboundfrance.fr) en largeur
mobile 390 px, en lecture seule ; le code de `main` et de cette branche ; la base locale d'essai ;
le comparatif des boutiques (`recherche/concurrents.md`) ; les règles relevées
(`recherche/regles-cnil-et-email.md`).

**Ce qui n'a pas été fait** : un paiement de bout en bout avec Stripe en mode test (la
configuration locale de cette copie n'a pas les clés d'essai ; le paiement a été essayé le
3 décembre, voir `PROGRESS-BOUTIQUE.md`) ; Lighthouse (le quota gratuit de PageSpeed Insights
était épuisé le 21 décembre) ; le parcours en bureau. À refaire après le Deploy.

Chaque point est noté **impact** (sur les ventes), **confiance** (dans le constat) et **effort**,
de 1 à 3.

## Le constat qui passe avant tout : presque personne ne vient

| Mesure | 6 au 12 déc. | 13 au 19 déc. | Source |
|---|---:|---:|---|
| Vues de `/boutique` (visiteurs qui acceptent le bandeau) | 49 | 3 | GA4, `docs/seo/etat.json` |
| Ajouts au panier | 5 | 0 | GA4 |
| Clics Google vers `/boutique*` | 0 | 9 | Search Console |

Avec si peu de visites, corriger la vitrine rapporte peu tant que le trafic ne vient pas. L'ordre
est donc : mesurer (chantier 1, fait), faire venir (chantiers 3 et 4), puis affiner la page.

## Les points, du plus rentable au moins rentable

| # | Constat | Preuve | Impact | Confiance | Effort | Suite |
|---|---|---|:-:|:-:|:-:|---|
| 1 | **Aucune mesure des ventes** : ni source des commandes, ni entonnoir, ni recherches vides | code de `main` | 3 | 3 | 2 | **Corrigé** (chantier 1) |
| 2 | **La boutique en double sous `/en`**, en français, indexable | `/en/boutique/cartes` : `lang=en`, canonique sur elle-même ; 282 adresses `/en/boutique` dans le plan du site (14 déc.) | 2 | 3 | 1 | **Corrigé** (chantier 3) |
| 3 | **Pas de fiches Google Shopping gratuites** | aucun flux | 3 | 2 | 1 | **Flux codé** ; compte Merchant Center à créer par Allan |
| 4 | **Les mentions légales sont cachées** (adresse non publiée) | `PROGRESS-BOUTIQUE.md`, 7 déc. | 3 | 3 | 1 | La loi l'impose (service-public F37351), Merchant Center et le règlement sur la sécurité des produits aussi : domiciliation. **À trancher** |
| 5 | **Aucun seuil de livraison offerte affiché** en production ; une carte à 0,05 € coûte au moins 2,50 € de port | bandeau mobile du 21 déc. : trois mentions, pas de seuil ; local : « Livraison offerte dès 50,00 € » | 2 | 2 | 1 | Concurrents : 35 € pour les cartes (play-in, Parkage), 50 à 60 € pour le scellé. Réglage de l'admin. **À trancher** (prix) |
| 6 | **Le titre du display Héritage ne dit pas « Legacy »** : la saisie semi-automatique de Google propose « riftbound legacy », pas « héritage » | fiche du 21 déc. ; suggestions Google du 21 déc. | 2 | 2 | 1 | Titre à écrire « Display Riftbound Héritage (Legacy), 24 boosters, EN » dans l'admin. Une page à la fois (règle SEO) |
| 7 | **Prix du display Héritage EN : 120 €** ; Parkage vend le FR 118 € en précommande | fiche du 21 déc. ; `recherche/concurrents.md` | 2 | 2 | 1 | Proposition seulement : la règle du prix reste à Allan |
| 8 | **Pas de relance de panier abandonné** | code | 2 | 3 | 2 | Permise seulement avec un accord préalable (voir plus bas) |
| 9 | **Aucun avis sur les fiches** ; les notes Cardmarket, Vinted et eBay sont recopiées à la main sur la vitrine | `vitrine.tsx` (`AvisAcheteurs`) | 2 | 2 | 2 | Google Avis clients, gratuit, une fois Merchant Center ouvert (100 avis pour les étoiles) |
| 10 | **Paiement en plusieurs fois** : seul play-in le propose (Alma, dès 50 €) | `recherche/concurrents.md` | 1 | 2 | 1 | Allan regarde dans le tableau de bord Stripe si Klarna est proposé à son compte (non vérifié ici) ; aucun code |
| 11 | **Une recherche vide renvoie vers CardNexus** | `vitrine.tsx` | 1 | 3 | 1 | Lien affilié, il rapporte : gardé. Les recherches vides sont maintenant notées : c'est la liste d'achats |
| 12 | **Pas de lien entre une fiche carte en boutique et le jeu** | | 2 | 2 | 1 | **Corrigé** : « Jouée en tournoi par » (chantier 3) |
| 13 | **Le carton du colis** ne ramène pas encore les clients | | 1 | 2 | 1 | **Préparé** (chantier 6) |

Points vérifiés et bons : barre collante en bas de fiche avec le prix et « Précommander » ;
« Port dès 4,50 € pour cet article seul » sur la fiche ; date de sortie écrite deux fois ;
bandeau de réassurance (expédition depuis la France, état vérifié, paiement Stripe) ; page
UwUTCG qui dit qui vend ; produits complémentaires sur la fiche ; alerte de retour en stock ;
précommandes avec offre et cadeau ; fidélité par paliers ; rétractation en ligne.

## Le comparatif

Relevé le 20 décembre 2026, détail et liens dans `recherche/concurrents.md`.

| | UwUTCG | play-in | Parkage | UltraJeux | Philibert |
|---|---|---|---|---|---|
| Display Radiance FR | non relevé | 134,90 € | 126,00 € | 109,90 € | 124,95 € |
| Display Origines FR | non relevé | 134,90 € | 144,00 € | indisponible | 124,95 € |
| Précommande Héritage | EN 120,00 € | FR, prix non relevé | FR 118,00 € | non relevé | « À venir » |
| Cartes à l'unité en français | oui | oui, état et langue par exemplaire | fonds partiel | non trouvé | non trouvé |
| Port offert dès | non affiché en prod | 35 € (cartes) / 50 € | 35 € / 60 € | 50 € | 60 € |
| Paiement en plusieurs fois | non | Alma | non | non | non |

**Ce que seul le site peut faire** : aucune boutique relevée ne relie une liste de tournoi aux
cartes qui manquent au joueur. Le site le fait déjà (`/boutique/deck`, collection, fiches
Légende) ; c'est l'argument à mettre en avant (chantier 4).

## Relancer un panier abandonné

Sources : `recherche/regles-cnil-et-email.md` (CNIL, FAQ du 22 juillet 2026 sur les pixels ;
documentation Stripe).

- Pour la CNIL, un mail de relance de panier est de la **prospection** : il faut l'**accord
  préalable** de la personne, avec une case non cochée, et un lien pour se désinscrire.
- **Stripe ne rend pas l'adresse d'un paiement abandonné à une boutique française** : la case
  d'accord promotionnel de Stripe Checkout n'existe que pour les vendeurs et les clients des
  États-Unis.
- Donc la seule voie : demander l'adresse et l'accord **sur le site, dans le panier, avant
  Stripe** (« Recevoir un rappel si je ne termine pas ma commande », case non cochée), garder la
  preuve de l'accord, envoyer un seul rappel, sans pixel de suivi. À coder seulement si Allan le
  veut : un champ de plus dans le panier peut aussi faire fuir.

## Pas de test A/B

Pour qu'un taux de conversion passant de 2 % à 3 % soit plus que du hasard (risque de 5 %,
puissance de 80 %), il faut environ **3 800 visites de chaque côté** (calcul d'un test à deux
proportions). La boutique en a quelques dizaines par semaine. On compare donc deux périodes de
même durée avec `/admin/boutique/stats`, en notant dans `JOURNAL.md` ce qui a changé entre les
deux, et on ne conclut qu'au-delà de quelques dizaines de commandes par période.
