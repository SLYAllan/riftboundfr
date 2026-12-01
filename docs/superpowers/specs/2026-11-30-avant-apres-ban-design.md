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
le ban du 23 novembre. L'avis vit dans le code, pas en base : la date de mise à jour
affichée est celle du seed. (`RELEVES_TIER_LIST` le soir même remplacé par
`AVIS_TIER_LIST`, voir plus bas.)

## Deuxième passe (30 novembre au soir, demande d'Allan)

- **Tier list Radiance d'après le ban** : `radianceApresBanTier` (`scripts/tier-tables.ts`),
  mesurée sur les six tournois d'après le ban (1 489 joueurs) par
  `tier-stats.mts Radiance 0.10 15 --apres-ban`. Aucun écart ne tient le test : pas de
  S, règle habituelle choisie par Allan. Elle devient la liste courante ; celle d'avant
  le ban reste en ligne sous l'onglet « Radiance avant le ban » (`setContext` à part,
  absente de l'accueil). L'avis sous la date vit dans `AVIS_TIER_LIST`
  (`src/lib/apres-ban.ts`). La coupe au ban est dans `chargerCorpus(set, periode)`,
  sur la règle `joueDepuisBan` de `deck-listing-params.ts`.
- **/meta** : même phrase que /decks, l'après-ban par défaut sur le set en cours.
- **/tournois** : un intertitre « Depuis le ban » / « Avant le ban » dans chaque liste
  qui passe le ban.
- **Guides des Légendes** : les listes d'après le ban passent en tête des meilleures
  listes, juste après le set.
- **Decks pas chers** : la liste d'après le ban d'abord, même plus chère ; une Légende
  sans liste d'après garde celle d'avant, marquée « Jouée avant le ban » (choix d'Allan).

## Troisième passe : les fiches (30 novembre, demande d'Allan)

- Lettres : `fiches-maj.mts` suit `radianceApresBanTier`. Une Légende de la liste
  d'avant le ban absente de celle d'après (moins de 15 joueurs) perd sa lettre.
- Résultats : `fiches-stats.mts` compte le set en cours depuis le ban
  (`chargerCorpus(set, "apres")`), sauf pour une Légende que personne n'a jouée
  depuis. `partsDuSet` (rang, part du champ et conversion des fiches, de /legendes et
  de l'accueil) coupe aussi au ban ; le bandeau de l'accueil garde le set entier.

## Quatrième passe : la prose (30 novembre et 1er décembre)

- Les 32 fiches Radiance réécrites sur l'après-ban, en sept lots de cinq, et dix
  guides créés pour les Légendes qui n'en avaient pas (53 guides en tout).
- `maj:stats` a une étape 7, `prose-ecarts.mts`, qui liste les proses à relire
  (demande d'Allan, 1er décembre) : nombre de joueurs faux, carte plus jouée, guide
  manquant.

## Hors champ

- Pas de migration. Seule la tier list passe par la base (reseed des tier lists).
- Pas de bouton sur les fiches.
