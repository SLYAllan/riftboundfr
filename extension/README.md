# Extension Chrome : stock Cardmarket

Elle relie ton compte Cardmarket à la boutique du site, sans API Cardmarket : elle lit
seulement les pages que tu ouvres toi-même.

## Ce qu'elle fait

- **Mon stock (Riftbound)** : bouton « Ajouter cette page ». Les lignes s'accumulent page
  après page. Dans la popup : « Aperçu » (nouveaux, mis à jour, inchangés), puis
  « Envoyer au site ». Les articles arrivent dans la boutique en vente directe, au prix de
  Cardmarket, et restent en vente des deux côtés. Un nouvel import ne remet pas en stock
  ce que le site a vendu depuis.
  « Exporter en CSV » garde une copie locale.
- **Mise en vente en masse** : « Remplir depuis le site » pré-remplit quantité, prix,
  langue, état, foil et signée pour les articles Cardmarket pas encore listés. Tu relis
  et tu valides toi-même ; ensuite « Marquer comme listés ».
- **Ventes payées** (ou la page d'une commande) : « Synchroniser cette page » décompte le
  stock du site. Une vente déjà vue ne recompte jamais.
- **Popup, « À retirer de Cardmarket »** : ce qu'il faut retirer là-bas, avec le lien vers
  l'annonce. Soit l'annonce entière (stock à zéro, article archivé), soit le nombre
  d'exemplaires vendus sur le site depuis le dernier « Retiré ». Clique « Retiré » une fois
  l'annonce corrigée sur Cardmarket : le décompte repart de zéro.

Elle ne navigue jamais seule, ne charge aucune autre page Cardmarket et ne clique sur
aucun bouton de validation.

## À faire avant le premier usage : vérifier les sélecteurs

`src/selectors.ts` contient tout ce que l'extension sait du HTML de Cardmarket. **Aucun
sélecteur n'a été vérifié sur une vraie page** (pas d'accès à un compte vendeur pendant
l'écriture). Ouvre chaque page, clic droit > Inspecter, et corrige chaque entrée marquée
TODO. Si la popup dit « 0 ligne lue », c'est un sélecteur à corriger, pas un stock vide.
Les adresses des pages (`PAGES`) sont aussi à confirmer.

## Installer

```bash
cd extension
npm install
npm run build
```

Puis dans Chrome : `chrome://extensions`, activer le **mode développeur**, « Charger
l'extension non empaquetée », choisir le dossier `extension/dist`. Après chaque
`npm run build`, cliquer sur la flèche de rechargement de l'extension.

## Relier au site

1. Admin du site, Boutique, « Réglages et accès » : « Jeton pour l'extension ». Copie-le,
   il ne s'affiche qu'une fois.
2. Options de l'extension : colle le jeton, « Enregistrer et tester ».
3. Sur le serveur, pose `EXTENSION_ORIGIN=chrome-extension://<id>` (l'id est affiché sur
   `chrome://extensions`). Sans elle, les appels marchent quand même depuis l'extension
   (elle a le droit d'appeler le site), mais aucune autre origine n'est acceptée en CORS.

Pour un essai contre le site lancé en local, ajoute `http://localhost:3100/*` à
`host_permissions` dans `manifest.json` et l'adresse acceptée dans `src/background.ts`,
le temps de l'essai seulement.
