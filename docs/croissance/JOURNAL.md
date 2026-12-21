# Journal de la mission « Référence »

Tenu au fil de l'eau. Trois rubriques par jour : fait, trouvé, en attente d'Allan.

## 20 décembre 2026

### Fait

- Worktree `.claude/worktrees/croissance` tiré d'`origin/main` (5b7ed4c48). Le dossier
  principal `RiftboundFr` a 174 commits de retard et des modifications non commitées
  d'une autre session : je n'y touche pas.
- Chantier 0 : chiffres relevés et corrigés dans `AGENTS.md` et `.hermes/PROJECT.md`
  (96 fichiers et 798 tests verts, lint 0 erreur et 121 avertissements, 32 modèles dont
  12 pour la boutique, 61 pages publiques et 19 d'admin, 93 routes d'API) ; renvoi vers
  l'état réel en tête de `docs/PROJET.md`. Commit `e17185612`.
- Quatre recherches lancées en sous-agents : tapis (chantier 7), carton (chantier 6),
  règles CNIL et e-mail, Merchant Center et données structurées.

### Trouvé

- Le dépôt GitHub est **public** : voir l'hypothèse 1 du plan.
- La variable `DATABASE_URL` est posée dans le shell de cette machine, vers une base que
  je ne connais pas. Tous mes scripts la fixent à la base locale
  `postgresql://postgres:postgres@127.0.0.1:5433/riftbound_boutique` (celle de
  `.claude/launch.json`).
- La page de remerciement (`/boutique/merci`) coupe Google Analytics, exprès (audit du
  7 décembre : l'adresse porte la clé de la commande). Un événement `purchase` ne peut donc
  pas partir du navigateur : il partira du serveur.

### En attente d'Allan

- Précision du carton : faite (15 x 15 cm, carton épais). Recherche réorientée.

## 21 décembre 2026

### Fait

- Chantier 1 committé (`croissance/stats`) : module de stats, page admin, script, événements
  GA4, achat par le serveur, source des commandes, recherches vides. Essayé en local avec un
  identifiant GA factice (`G-ESSAILOCAL0`) pour ne pas salir les vraies statistiques : la source
  « carton / print / colis » s'écrit sur la commande, la recherche « ahri nine tailed » est notée,
  `add_to_cart` et `begin_checkout` partent.
- Chantier 3 (`croissance/seo`) : flux Merchant Center, double anglais de la boutique supprimé,
  règle d'état commune au flux et au schéma, « Jouée en tournoi par », plan du site complété.
- Chantiers 6 et 7 (`croissance/carton`) : générateur du carton, page `/boutique/colis`, rapport
  tapis avec demande de devis et contrôle de l'échantillon.
- Chantier 5 (`croissance/kits`) : calcul des kits, rapport, trois brouillons dans la base locale.
- Chantiers 2 et 4 : rapports. Synthèse écrite.
- `npm ci` dans le worktree : Turbopack refusait le `node_modules` partagé par jonction.

### Trouvé

- Les quatre premières recherches et les trois suivantes se sont arrêtées sur la limite
  d'usage ; relancées, elles ont fini.
- **DataForSEO répond « fetch failed »** (deux essais à moi, trois au sous-agent) ;
  **PageSpeed Insights** a épuisé son quota anonyme du jour.
- Le plancher CardNexus met des cartes à 0,02 €, une Légende comprise ; en production,
  `/guides/decks-pas-chers` affiche un deck Jayce complet à 3 €. **Corrigé plus bas : ces prix
  sont réels**, ce n'est pas un bug.
- Aucun préconstruit ne fournit plus de 25 cartes sur 66 d'une liste de tournoi légale.
- Aucun imprimeur en ligne ne vend un carton rigide de 15 x 15 cm sans devis.

### En attente d'Allan

Tout est dans `SYNTHESE.md`, section « À trancher », et la liste des dix actions.

### Correction, 21 décembre (suite)

- **Les prix à 0,02 € sont réels.** Vérifié sur CardNexus le 21 décembre : la Légende Jayce,
  Defender of Tomorrow (rare, VEN 149) a 57 annonces en Europe, la moins chère à 0,02 €, prix de
  marché 0,13 € ; Forecaster, Cloud Drake et Stupefy partent à 0,02 €. Le deck Jayce de la page
  `/guides/decks-pas-chers` coûte bien environ 3 € de cartes. Ce qui manque à la page, c'est le
  port de chaque vendeur : proposition « hors frais de port », à caler avec la passe SEO.
  J'avais écrit « prix faux » dans la synthèse, le plan de com et le rapport des kits : corrigé.
- Retour envoyé à Stripe avec l'accord d'Allan (fbk_Vqn7QGbP8wYGv1) : la case d'accord
  promotionnel de Checkout est réservée aux États-Unis, ce qui bloque la relance de panier en
  France.
- Tunnel ouvert par Allan : SQL du 20 décembre passé en production (`OrderSource`,
  `ShopSearchMiss`, une transaction, colonnes vérifiées, vides). Stats sur 30 jours et kits
  relancés sur la production, en lecture seule ; les résultats sont dans `Documents\Claude\`,
  hors du dépôt public. Le script des kits lit maintenant ses données à côté de lui : le tunnel
  se lance depuis la racine, dont les fichiers datent.
- **Deploy le 21 décembre** (dit par Allan), vérifié en production en lecture seule :
  `/boutique/flux-google.xml` en 200 (373 articles, port sur chacun, 2 EAN) ;
  `/boutique/colis` en `noindex, follow` ; plan du site à 8 016 adresses, plus aucune
  `/en/boutique`, accessoires et UwUTCG présents ; `/en/boutique/*` et `/en/cgv` en
  `X-Robots-Tag: noindex` ; la boutique française sans `hreflang`, le reste du site avec ;
  « Jouée en tournoi par » sur la fiche de Battle Preparations, schéma Product avec l'état et
  le port. Les changements SEO se jugent à partir du 4 janvier 2027 (deux semaines).
- Merchant Center : le compte existait (nommé « Riftbound France »), 285 produits trouvés seuls
  sur le site, tous refusés (« poids du colis manquant », « attribut manquant : availability »).
  Le flux porte maintenant le poids (0982b5915), déployé et vérifié : 373 articles, cartes à
  10 g, displays à 850 g. Le flux est mis en cache une heure : juste après un Deploy, l'adresse
  normale peut servir l'ancienne version pendant ce temps.
- `GA_API_SECRET` posé par Allan et déployé le 21 décembre ; à vérifier au premier achat.
