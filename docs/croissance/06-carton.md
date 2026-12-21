# Chantier 6 : le carton glissé dans les colis

Écrit le 21 décembre 2026, branche `croissance/carton`. Recherche détaillée, chaque prix avec
son lien : `recherche/carton-imprimeurs.md`. Rien n'est commandé.

## Ce qui est fait

- **`npm run gen:carton`** (`scripts/gen-carton.mts`, mise en page dans `src/lib/carton.ts`,
  4 tests) : trois variantes, chacune en PDF recto verso pour l'imprimeur et en deux aperçus
  PNG, dans `content/carton/`.

  ```powershell
  npm run gen:carton -- --code=MERCI10 --offre="-10 % sur ta commande" --campagne=colis-2027-01
  ```

  Sans `--code` ni `--offre`, les aperçus affichent « TON-CODE » et « [offre à choisir] » :
  l'offre est à décider par Allan.
- **La page d'arrivée `/boutique/colis`** : merci, comment utiliser le code, la boutique, la tier
  list, les decks pas chers, le service client, X. Hors de l'index (`noindex`). Le QR code y mène
  avec `utm_source=carton&utm_medium=print&utm_campaign=<campagne>` : la visite puis la commande
  se rangent sous « carton » dans `/admin/boutique/stats` (chantier 1), pour les visiteurs qui
  acceptent le bandeau.
- **La mesure sans bandeau** : le code imprimé. Chaque commande qui l'utilise est comptée dans le
  tableau « Codes promo » des stats, accord ou pas. Un code par campagne de cartons (créé dans
  l'admin, onglet « Codes et fidélité ») dit combien de cartons ramènent une commande.

| Variante | Format | Recto | Verso |
|---|---|---|---|
| `merci-150` | 150 x 150 mm | merci, offre et code, QR code | un souci avec ton colis (la phrase des CGV sur les réserves), service client, le site, X |
| `aide-de-jeu-150` | 150 x 150 mm | le même | le tour en six temps, repris du guide Débuter : on le garde sur la table |
| `sous-bock-93` | 93 x 93 mm | merci, offre et code, QR code | le verso pratique, en petit |

## Les fichiers pour l'imprimeur

- **CMJN**, couleurs Nuit approchées à la main (fond C75 M35 J40 N70, 220 % d'encrage, sous le
  plafond le plus bas relevé ; aqua C45 M0 J18 N0 ; corail C0 M45 J35 N0) : **à valider sur
  le BAT**, la conversion exacte dépend du profil de l'imprimeur.
- **Texte vectorisé** : aucune police dans le fichier (Printoclock l'exige ; la licence d'une
  police achetée interdit souvent de la transmettre).
- **QR code en noir seul (N100)**, sur un panneau blanc, marge de quatre modules (Exaprint exige
  le noir seul pour les codes ; quatre modules, c'est la marge de l'inventeur du QR code, Denso
  Wave). 50 mm sur le 150, 34 mm sur le sous-bock : au-dessus des 30 mm conseillés.
- **Fond perdu et zone de sécurité** : 3 et 5 mm sur le 150, 2 et 3 mm sur le sous-bock. Les
  boîtes de coupe (`TrimBox`) et de fond perdu (`BleedBox`) sont posées dans le PDF. Si
  l'imprimeur retenu demande d'autres valeurs, elles se changent dans `FORMATS` (`carton.ts`).
- **Polices** : Rubik et Plus Jakarta Sans (licence libre OFL), pas Grift. Grift reste à vérifier
  (voir plus bas).

## Le format et le papier

**Aucun catalogue en ligne ne vend un carton rigide de 15 x 15 cm en 250 à 1 000 exemplaires**
(recherche du 20 décembre 2026 chez Pixartprinting, Exaprint, Printoclock, HelloPrint, MOO,
Realisaprint). Trois voies :

| Voie | Matière | Prix relevé (HT sauf mention) | Pour qui |
|---|---|---|---|
| Devis sur mesure (Exaprint, Pixartprinting, Printoclock) | carton de sous-bock 1,4 mm ou contrecollé, 15 x 15 | non connu | le carton voulu par Allan |
| Sous-bock 9,3 x 9,3 cm (Printoclock) | carton 580 g, 1,4 mm, recto verso possible | 250 : 61 € (J+12) à 93 € (J+7) ; 500 : 70 à 102 € ; 1 000 : 89 à 121 € ; livraison gratuite | rigide, passe dans toute enveloppe ; variante `sous-bock-93` prête |
| Carré papier 14,8 x 14,8 cm (Pixartprinting) | couché mat 350 g, pelliculé mat recto verso | 250 : 62,68 € ; 500 : 85,54 € ; 1 000 : 138,90 € (délai le plus long, promotion en cours) | moins rigide, le moins cher en grand format |

Exaprint vend aussi le sous-bock 9,3 cm : 187 € TTC les 500, 249,30 € TTC les 1 000 (recto).

**Les colis** : un carton rigide de 15 x 15 cm demande 155 mm de côté intérieur au moins. Il ne
passe pas dans une boîte pochette XS de La Poste (136 mm), il passe dans une enveloppe à bulles
D4 (180 x 260) ou une boîte plate 255 x 190 x 30 mm, qui reste au tarif lettre (3 cm). Il ajoute
13 à 18 g (calcul sur les grammages). Le sous-bock de 9,3 cm passe partout. Les emballages qu'Allan
utilise ne sont pas connus : voir « À trancher ».

## Avis clients

- **La réduction ne dépend jamais d'un avis.** Google interdit toute contrepartie à un avis,
  remise comprise ; en droit français, une contrepartie doit être affichée près des avis, et lier
  une remise à un avis positif est une pratique commerciale trompeuse (fiche DGCCRF). Le code du
  carton va à tous les clients.
- **L'invitation à laisser un avis part à part**, à tous les clients, sans rien promettre. Le
  carton ne la porte pas encore : la plateforme n'est pas choisie. Le jour où Allan la choisit, la
  page `/boutique/colis` reçoit le lien, sans réimprimer les cartons.
- **Où un avis sert** : Google Avis clients (gratuit, passe par Merchant Center ; les étoiles du
  marchand demandent environ 100 avis par pays) ; Trustpilot (gratuit jusqu'à 50 invitations par
  mois, puis 189 € par mois) ; la page UwUTCG du site. Pas de fiche Google Business Profile sans
  lieu qui reçoit du public.

## Propriété intellectuelle

Aucun logo, aucune illustration, aucune icône du jeu sur le carton. Le nom « RIFTBOUND FRANCE »
y figure en texte, comme sur le site ; il contient la marque Riftbound, et le texte de Riot
(« Legal Jibber Jabber ») interdit ses marques « anywhere in your Project » sans licence et tout
projet commercial. Le carton accompagne une vente : à faire valider (juriste, ou question écrite à
Riot ou UVS Games) avant le premier tirage. Sans cette validation, la ligne « RIFTBOUND FRANCE »
s'enlève en une ligne de `carton.ts`, et le reste tient.

## Grift

Les fichiers de Grift du dépôt portent « Grift Typeface (38-Lineart). 2025. All Rights Reserved ».
L'éditeur la vend 149 $ (licence Standard, objets promotionnels imprimés sans limite). Aucune fiche
Grift n'a été trouvée sur Envato Elements, d'où `docs/DESIGN.md` dit qu'elle vient. Le carton
n'en dépend pas (Rubik et Plus Jakarta Sans) ; le site, si.

## Ce qu'Allan doit faire

1. Choisir l'offre et créer le code dans l'admin (« Codes et fidélité »), un par campagne.
2. Choisir le format : 15 x 15 sur devis, ou le sous-bock de 9,3 cm tout de suite.
3. Lancer `npm run gen:carton` avec le code, l'offre et la campagne, et envoyer le PDF au BAT.
4. Faire valider la mention « Riftbound France » sur un objet de la boutique.
5. Après le Deploy, scanner le QR code d'un aperçu imprimé : il doit ouvrir `/boutique/colis`.
