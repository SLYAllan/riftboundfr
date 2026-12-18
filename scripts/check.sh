#!/usr/bin/env bash
# Les vérifications rapides, celles qu'une session doit passer avant de rendre la main.
# Lancé par la CI, par le hook Stop des sessions cloud, et à la main.
# Le build (plusieurs minutes) et le validateur de decklists (plus de cinq) restent
# dans la CI seule : ce script tourne à chaque fin de tour et doit rester sous deux
# minutes.
cd "$(dirname "$0")/.." || exit 1

[ -d node_modules ] || npm ci --no-audit --no-fund || exit 1

echecs=()
npm run lint --silent || echecs+=("lint")
npx tsc --noEmit || echecs+=("tsc")
# Les worktrees de .claude/ portent leurs propres copies des tests.
npx vitest run --pool=threads --exclude '.claude/**' || echecs+=("vitest")

if [ ${#echecs[@]} -gt 0 ]; then
  echo "Échecs : ${echecs[*]}"
  exit 1
fi
echo "Tout passe."
