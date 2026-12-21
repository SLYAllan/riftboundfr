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
