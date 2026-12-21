# Mission « Référence » : plan

Écrit le 20 décembre 2026. Le journal du travail est dans `JOURNAL.md`, la synthèse
pour Allan dans `SYNTHESE.md`.

## Ordre et dépendances

| # | Chantier | Dépend de | Où |
|---|---|---|---|
| 0 | Chiffres d'`AGENTS.md`, renvoi en tête de `docs/PROJET.md` | rien | commit à part sur `main` |
| 1 | Stats d'habitudes clients | rien | branche `croissance/stats` |
| 2 | Audit des ventes | 1 (pour mesurer l'avant/après) | branche `croissance/ventes` |
| 3 | SEO de la boutique, flux Merchant Center | 1 (conversions) | branche `croissance/seo` |
| 5 | Kits depuis les préconstruits | données des decks de départ, stock | branche `croissance/kits` |
| 4 | Plan de communication | 1, 3 et 5 (il vend ce qu'ils ont trouvé) | doc seule |
| 6 | Carton glissé dans les colis | 1 (mesure du QR code) | branche `croissance/carton` |
| 7 | Tapis de jeu | rien | doc seule (recherche) |

Les recherches externes (6, 7, règles CNIL, Merchant Center, concurrents, calendrier du
jeu, préconstruits officiels) partent en sous-agents dès le début, par vagues de quatre.

## Hypothèses prises sans attendre Allan

Chacune est reprise dans `SYNTHESE.md`, section « À trancher », quand elle engage un choix.

1. **Le dépôt est public** (vérifié le 20 décembre : `gh repo view` rend `PUBLIC`). Rien
   de privé n'entre dans `docs/croissance/` : ni prix d'achat d'Allan, ni chiffre
   d'affaires réel, ni ce qui touche à Solary. Un calcul qui demande ces chiffres est
   écrit comme une formule à remplir. Les chiffres de production sortent par le script
   `stats:boutique`, dans le terminal d'Allan, jamais dans un fichier suivi par Git.
2. **Aucune donnée de production n'est lue par moi.** Le tunnel reste fermé ; je travaille
   sur la base locale `riftbound_boutique` (18 commandes d'essai le 20 décembre) et sur
   les pages publiques de riftboundfrance.fr. La commande qui sort les vrais chiffres est
   donnée à Allan.
3. **Ce qui tourne en production n'est pas `main`.** Les commits des 14, 19 et 20 décembre
   attendent un Deploy. L'audit des ventes regarde les deux et dit lequel il a vu.
4. **Le carton est un vrai carton épais d'environ 15 x 15 cm** (précision d'Allan du
   20 décembre), pas un flyer.
5. **Le tapis se chiffre en 60 x 35 et en 60 x 60 cm**, l'écart de taille étant signalé.
6. **Une nouvelle table ne doit pas casser la production si le Deploy passe avant le SQL.**
   Toute donnée nouvelle va dans une table à part (jamais une colonne de plus sur `Order`
   ou `ShopListing`, que chaque requête lit), écrite et lue sous `try`/`safeQuery`.
7. **Pas de test A/B** : le trafic de la boutique est trop faible pour qu'il conclue.
   Les comparaisons se font avant/après, sur les indicateurs du chantier 1.

## Ce qui reste à Allan, quoi qu'il arrive

Deploy Coolify, tout SQL en production, ouverture du tunnel, comptes (Merchant Center,
Search Console, Bing, imprimeur, Alibaba), toute dépense, tout message envoyé, toute
publication d'un produit ou d'un article, tout changement de prix en masse.
