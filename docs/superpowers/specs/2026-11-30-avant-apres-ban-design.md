# Avant et après le ban du 23 novembre 2026

## Pourquoi

Dix cartes sont interdites depuis le 23 novembre 2026. Sur /decks et dans la tier
list, les listes et les chiffres d'avant le ban se mêlent à ceux d'après, alors
qu'ils décrivent un méta qui n'existe plus. Allan veut un bouton pour choisir.

## Approches

- **A. Un bouton partout** (tier list, /decks, fiches). Écartée : la tier list
  s'écrit à la main (`scripts/tier-tables.ts`), il faudrait en tenir deux, et la
  version d'après le ban resterait vide plusieurs semaines.
- **B. Séparer là où ça coûte peu (choisie par Allan le 30 novembre 2026).** Un
  bouton sur /decks. Côté tier list, un avis qui la date par rapport au ban, en
  attendant celle d'après le ban.
- **C. /decks seul.** Écartée : la tier list continuerait de passer pour le méta
  du jour.

## Ce qui se construit

**/decks, paramètre `ban`** : `apres`, `avant` ou `tout`.
- La règle vit dans `deck-listing-params.ts`, sur la date de `tournament-flags.ts`
  et `DERNIER_BAN` (`apres-ban.ts`).
- « Depuis le ban » garde les decks d'un tournoi daté du jour du ban ou après, et
  les decks sans tournoi créés depuis le ban. « Avant le ban » garde le reste.
- Le filtre porte sur `tournamentContext in [...]`. La liste des tournois est
  calculée depuis les clés de `TOURNAMENTS` qui ont une date.
- Par défaut : `apres` sur la vue de départ du set en cours, si au moins un
  tournoi de ce set est daté du jour du ban ou après. Sinon `tout`, pour ne pas
  ouvrir /decks sur une page vide. Un lien qui porte déjà une intention (Légende,
  tournoi, best-of, recherche) garde `tout`, comme `setParDefaut`.
- Le bouton « Sans carte interdite » cède la place à une phrase sous le nombre de
  decks (« Listes jouées depuis le ban du 23 novembre 2026. ») avec deux liens vers
  les autres périodes. Trois pastilles dans les filtres ont d'abord été mises en
  ligne le 30 novembre : sans étiquette et collées au tri, Allan les a jugées peu
  claires le jour même. `legales=1` reste lu, pour les anciens liens.

**Tier list.** La tier list Radiance d'aujourd'hui a été relevée le 10 novembre,
avant le ban. Elle reste telle quelle. La page dit en clair qu'elle date d'avant
le ban du 23 novembre. La date du relevé vit dans le code (`RELEVES_TIER_LIST`,
`src/lib/apres-ban.ts`), pas en base : la date de mise à jour affichée est celle
du seed, et ainsi l'avis arrive en production au prochain Deploy, sans reseed.

## Plus tard (pas maintenant)

- Une tier list Radiance d'après le ban, écrite à la main quand il y aura assez de
  tournois : au moins 3 tournois et 1 000 joueurs classés (proposition, à confirmer
  par Allan). L'actuelle passera alors dans un onglet « Radiance avant le ban ».
- Le même jour, les résultats des fiches passeront sur l'après-ban.

## Hors champ

- Rien en base, pas de migration.
- Pas de bouton sur les fiches.
