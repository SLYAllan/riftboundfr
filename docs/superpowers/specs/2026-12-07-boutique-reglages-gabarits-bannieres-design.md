# Boutique : réglages rangés, gabarit des photos produit, bannière de la vitrine

Demande d'Allan, 7 décembre 2026 : « Améliore la partie réglages des boutiques mais c'est
pas opti, crée un template pour les produits et crée les bannières pour la vitrine
boutique. » Puis : « le template c'était les images juste ». Choix : gabarit Photoshop
(A) pour les produits, bannière réglable dans l'admin (B).

## Pourquoi

- La page `/admin/boutique/reglages` se lit mal : quatre cases à cocher noyées dans de
  longs paragraphes, un seul bouton tout en bas, le message d'enregistrement en haut (hors
  de vue au moment du clic), des pays tapés en codes, les jetons collés au reste.
- Les photos de scellé n'ont pas de cadre commun : chaque vitrine aurait des fonds et des
  cadrages différents.
- La vitrine n'a aucun bandeau pour mettre en avant une précommande ou un rayon.

## Approches

| Partie | Retenue | Écartée, et pourquoi |
|---|---|---|
| Gabarit produit | **A. Fichier Photoshop** tiré par script (comme les gabarits de l'overlay) | B. Le site compose la photo sur le fond : une photo mal détourée rend mal sur fond sombre, et c'est du code à tenir |
| Bannière | **B. Réglable dans l'admin**, changée sans Deploy | A. Image du dépôt : chaque changement demande un commit et un Deploy |

## 1. Réglages (`/admin/boutique/reglages`)

Même page, mêmes champs, même API (`PATCH /api/admin/boutique/reglages`), rangés en
panneaux comme la maquette Nuit (`page-admin-boutique.html`, onglet Réglages) :

1. **Ouverture** : « Boutique ouverte au public ». L'aide passe à une ligne ; la mise en
   garde sur la rétractation reste, plus courte.
2. **Vente** : vente directe, précommandes, articles Cardmarket.
3. **Fiches et expédition** : pays livrés, délai d'expédition affiché, seuil des photos
   réelles. Sous le champ des pays, leurs noms (`Intl.DisplayNames`), pour voir tout de
   suite qu'un code est faux.
4. **Bannière de la vitrine** (nouveau, voir 3).
5. **Accès du téléphone et de l'extension** : les jetons, inchangés.

- Les cases deviennent des interrupteurs (`role="switch"`), avec une aide d'une ligne.
- Une barre collée en bas de l'écran porte le bouton « Enregistrer » et le message. Elle
  dit « Modifications non enregistrées » dès qu'un champ diffère de l'état chargé.
- Rien ne change dans les règles : mêmes valeurs par défaut, même validation serveur.

## 2. Gabarit des photos produit

- `public/img/boutique/gabarits/gabarit-produit.psd`, **1488 × 2078** (deux fois la tuile
  de la vitrine, `aspect-[744/1039]`) : l'image remplit la tuile sans bande vide.
- Calques nommés en français : fond Nuit, lueur aqua discrète, ombre au sol,
  « REMPLACE : photo du produit » (zone de sécurité marquée), petit logo du site.
- **Aucun texte dans l'image** : la tuile affiche déjà langue, extension et précommande.
  Les écrire dans la photo les doublerait, et les rendrait faux au premier changement.
- Écrit par `scripts/gen-gabarit-boutique.py` (PIL + `psd-tools`, déjà installé), qui
  relit le PSD et sort en 1 s'il s'écarte du rendu attendu, comme `gen-gabarit-psd.py`.
- Un aperçu PNG du gabarit vide. Pas d'exemple avec un faux produit : les seules photos
  réelles sont celles des articles d'essai, utilisées si elles existent.
- Lien « Télécharger le gabarit » à côté des photos, dans la fiche article de l'admin.

## 3. Bannière de la vitrine

- **Une seule bannière** à la fois. En tête de `/boutique`, sous le titre, avant la
  recherche. Pas de carrousel.
- Données : une colonne `banner` (`Json?`) dans `ShopSettings` :
  `{ image, titre, texte?, lien, active }`. Vide ou coupée : rien ne s'affiche.
- Le **texte est du HTML** posé sur l'image, pas écrit dedans : il reste lisible par un
  lecteur d'écran et se change sans refaire l'image.
- Bureau : image entière en 16:5, texte à gauche sur le voile sombre (le seul dégradé
  permis par `AGENTS.md`). Mobile : image recadrée en 16:9, texte dessous.
- Image envoyée par la route existante (`/api/admin/boutique/images`, 4 Mo au plus), ou
  l'un des visuels fournis dans `public/img/boutique/bannieres/`.
- Validation serveur : titre de 80 caractères au plus, texte de 160, **lien interne
  seulement** (commence par `/`, jamais `//`), image venant de `/api/boutique/images/` ou
  de `/img/boutique/bannieres/`.
- **Visuels fournis** : trois bannières de 2560 × 800, tirées des illustrations de
  Légendes du site (en couleur, comme les tuiles des rayons ; la bichromie aqua reste à
  l'accueil). Plus `gabarit-banniere.psd` : zone de texte à gauche, cadrage mobile en
  repère. Les textes proposés viendront avec les visuels, à valider par Allan.

## Contraintes

- **Base de prod** : `ALTER TABLE "ShopSettings" ADD COLUMN "banner" JSONB;`, ajouté à
  `prisma/boutique.sql`, à passer **avant** le Deploy, par le tunnel, avec l'accord
  d'Allan. Sans la colonne, les pages de la boutique et son admin tombent en erreur
  (`reglages()` lit tout) ; le reste du site tient (`boutiqueOuverte` ne lit que `shopOpen`).
  Jamais de `prisma db push` sur la prod (`WishlistItem`).
- La version `/en` montre le titre de la bannière en français : `i18n-en.ts` est indexé
  par le texte du code, pas par ce qu'on saisit dans l'admin.
- Le travail se fait dans le worktree `boutique`. Porte : `npm run verify`, `npx eslint`
  sur les fichiers touchés, tests de la validation.

## Laissé au constructeur

Les teintes exactes du fond du gabarit (jetons Nuit de `globals.css`), le choix des trois
Légendes des bannières, l'ordre des calques.
