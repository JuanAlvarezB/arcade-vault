#!/usr/bin/env bash
# PostToolUse (Write|Edit): formatea con Prettier y lintea con ESLint el archivo tocado.
# Si ESLint deja errores sin corregir, sale con código 2 para que Claude los reciba y los arregle.

f=$(jq -r '.tool_response.filePath // .tool_input.file_path // empty')
project="${CLAUDE_PROJECT_DIR:-$(pwd)}"

[ -n "$f" ] && [ -f "$f" ] || exit 0
case "$f" in
  "$project"/*) ;;
  *) exit 0 ;;
esac

cd "$project" || exit 0

npx --no-install prettier --write --ignore-unknown --log-level warn "$f" >/dev/null

case "$f" in
  *.ts|*.tsx|*.js|*.jsx|*.mjs|*.cjs)
    if ! out=$(npx --no-install eslint --fix --no-warn-ignored "$f" 2>&1); then
      echo "ESLint encontró problemas en $f que no pudo corregir automáticamente:" >&2
      echo "$out" >&2
      exit 2
    fi
    ;;
esac

exit 0
