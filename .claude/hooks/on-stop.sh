#!/bin/bash
# Hook Stop : renvoie Claude au travail tant que scripts/check.sh échoue.
# Seulement en session cloud : en local, Allan lance la porte lui-même et un hook de
# deux minutes à chaque fin de tour coûterait plus qu'il ne rapporte.
[ "$CLAUDE_CODE_REMOTE" = "true" ] || exit 0
cd "$CLAUDE_PROJECT_DIR" || exit 2

if bash scripts/check.sh > /tmp/check.log 2>&1 < /dev/null; then
  rm -f /tmp/check.tries
  exit 0
fi

# Trois essais au plus : une vérification impossible ne doit pas tourner sans fin.
echo try >> /tmp/check.tries
if [ "$(wc -l < /tmp/check.tries)" -gt 3 ]; then
  rm -f /tmp/check.tries
  echo '{"systemMessage": "scripts/check.sh échoue encore après trois essais"}'
  exit 0
fi

echo "scripts/check.sh a échoué :" >&2
tail -n 80 /tmp/check.log | tail -c 8000 >&2
echo "Si une vérification est fausse ou que tu ne peux pas joindre quelque chose, ne la contourne pas : dis ce qui bloque." >&2
# Sans cet echo, une sortie vide fait croire à Claude Code que le script manque.
echo "Checks failed"
exit 2
