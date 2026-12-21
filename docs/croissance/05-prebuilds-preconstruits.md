# Chantier 5 : monter un deck de tournoi depuis les préconstruits

Écrit le 21 décembre 2026, branche `croissance/kits`. Le rapport complet du calcul est dans
`recherche/kits-base-locale-2026-12-21.md` ; la liste officielle des préconstruits et leurs prix
dans `recherche/calendrier-et-preconstruits.md`.

## Ce qui est fait

- **`src/lib/kits-preconstruits.ts`** (3 tests) : un kit = un ou deux préconstruits ; pour chaque
  kit, les listes de tournoi qu'il atteint avec le moins de cartes à ajouter, les cartes
  communes, les manquantes, celles en stock chez UwUTCG et celles qui restent du préconstruit.
  Il reprend les règles du guide `/guides/decks-de-depart` (une carte se compte à son nom, toutes
  impressions) et celles de `/guides/decks-pas-chers` (16 premiers, aucune carte interdite,
  annoncée comprise, tournois joués depuis le dernier ban).
- **`npm run kits:preconstruits`** : le rapport en markdown ; `-- --sortie=fichier.md` ;
  `-- --brouillons=3` crée les meilleurs kits « même Légende » en **brouillon** dans l'admin,
  avec la liste visée (`deckSlug`), sans prix, jamais publiés.
- Trois brouillons créés **dans la base locale seulement** (Evelynn, Fiora, Vex), pour voir la fiche.

## Ce que dit le calcul

Calcul sur la base locale `riftbound_boutique` : 1 526 listes légales de Radiance et Vendetta,
**dernier tournoi en base le 29 novembre 2026** (la production en a d'autres depuis), stock de la
boutique **d'essai** (14 articles), prix des cartes au plancher CardNexus du 8 décembre.

| Préconstruit (prix public le plus bas) | Liste de sa Légende la plus proche | Cartes fournies | À ajouter | Plancher des manquantes |
|---|---|---:|---:|---:|
| Decks de confrontation Radiance, 34,95 € | Evelynn, Elijah San Juan, 2e au Showdown de Manille (27 nov.) | 25 | 41 | 192,60 € |
| Deck Spiritforged Fiora (EN), 23,90 € | Fiora, 7e au City Challenge de Guangzhou (29 nov.) | 18 | 48 | 150,32 € |
| Deck de champion Déchaînement Vex, 22,90 € | Vex, Arcturus Gabriel Mendenilla, 5e à Manille | 17 | 49 | 137,35 € |

Seraphine, Shen, Zed, Vi et Rumble n'ont **aucune liste légale classée dans les 16 premiers**
depuis le ban du 23 novembre, dans cette base.

**Lecture** : aucun préconstruit n'approche une liste de tournoi. Le meilleur cas fournit 25
cartes sur 66 ; il en reste 41 à acheter, soit l'essentiel du prix. Deux préconstruits ensemble
n'aident presque pas (39 cartes à ajouter au mieux). Un « kit » coûte donc à peu près le prix
d'un deck monté carte par carte, avec en plus 40 à 90 cartes du préconstruit qui ne servent pas.

**Relancé sur la production le 21 décembre** (tunnel, lecture seule, sans brouillon) : 3 174
listes légales, dernier tournoi le 12 décembre. Même conclusion : de 41 à 49 cartes à ajouter.
Zed a désormais une liste (8e d'un tournoi annexe du Regional Open de Qingdao, 46 cartes à
ajouter). Le rapport complet, avec le stock réel, est gardé hors du dépôt, dans
`Documents\Claude\kits-preconstruits-2026-12-21.md`.

## Recommandation

1. **Ne pas lancer de kit préconstruit + cartes** pour l'instant : le client paie le préconstruit
   pour 17 à 25 cartes utiles. Le deck monté à partir du stock (« Je monte celui-là », onglet
   Prébuilds) reste le bon produit.
2. **Vendre le préconstruit comme produit d'entrée**, avec un lien vers la liste de sa Légende et
   la fiche Légende : le joueur qui veut aller plus loin voit tout de suite ce qui lui manque
   (la page `/boutique/deck` le fait déjà depuis une page de deck).
3. **Garder les cartes qui restent** des préconstruits ouverts pour le stock à l'unité : le
   rapport les liste pour chaque kit.
4. **Refaire le calcul à chaque set**, et surtout pour Héritage (decks Garen, Lux, Ashe,
   Tryndamere, 29 janvier 2027) et Premiers Pas deuxième édition (19 février 2027) : des decks
   pensés pour le format en cours peuvent changer la conclusion.

## Limites, à dire avant de vendre quoi que ce soit

- **Prix des cartes** : le plancher CardNexus est le prix de l'annonce la moins chère, sans le
  port. Il est réel : le 21 décembre, la Légende Jayce, Defender of Tomorrow avait 57 annonces en
  Europe, la moins chère à 0,02 €, pour un prix de marché de 0,13 € (CardNexus). Un deck de cartes
  courantes coûte donc quelques euros, et passait en tête d'un classement au prix sans que le kit
  lui apporte rien. Le classement se fait sur le nombre de cartes à ajouter ; les totaux restent
  des ordres de grandeur (le plancher sous-estimait un deck de 75 à 80 € le 21 novembre).
- **Prix d'achat des préconstruits** : ceux d'Allan ne sont pas connus ; le calcul prend le prix
  public le plus bas relevé (Philibert, Play-in). Voir « À trancher ».
- **Préconstruits absents** : les decks d'Origins (Jinx, Viktor, Lee Sin) et le coffret Premiers
  Pas ne sont pas dans `data/decks-de-depart.json`. Les listes d'Origins sont publiées par Riot
  en images dans le « Deckbuilding Primer » du 28 juillet 2025 : à saisir à la main, avec la
  source, dans `scripts/decks-de-depart.mts`. Le deck Zed garde une carte non identifiée
  (« Shadowcloaked Assassin ») : jamais remplacée.
- **Langue** : les decks Spiritforged et le Showdown Vendetta n'ont pas d'édition française
  trouvée ; un kit les mêlerait à des cartes françaises.

## Relancer sur la production

Lecture seule pour le rapport ; `--brouillons` écrit des brouillons, à ne lancer qu'avec l'accord
d'Allan :

```powershell
npx tsx scripts/prod-tunnel.mts scripts/kits-preconstruits.mts --sortie=$HOME\Documents\Claude\kits.md
```
