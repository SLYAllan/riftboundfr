# Relecture des PR

Lu par `/code-review` et par la relecture de Claude sur GitHub. Court exprès.

- **Un échec, ici, c'est** : une decklist publiée qui ne correspond pas à sa source,
  un lien d'achat CardNexus sans l'identifiant de partenaire (vente perdue sans bruit),
  l'overlay qui tombe pendant un direct, une écriture non voulue en base de production,
  une donnée manquante avalée sans le dire. Toujours Important.
- Un constat sur le comportement cite un fichier et une ligne.
- Signaler un motif, pas un cas : chaque occurrence doit être corrigée.
- Quand `src/lib/cardnexus.ts`, `deck-cards.ts`, `overlay-envoi.ts` ou
  `scripts/validate-decklists.py` changent, relire ce qui a cassé là la dernière fois
  (`AGENTS.md`).
- Ignorer les fichiers de verrou, le code engendré (`src/lib/i18n-articles-en.ts`),
  `data/` et ce que la CI vérifie déjà (lint, types, tests).
- Style et nommage sont des Nits. En signaler cinq au plus.
