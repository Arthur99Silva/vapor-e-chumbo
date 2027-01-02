#!/bin/sh
# Junta os arquivos de src/ em jogo/index.html e confere a sintaxe.
cd "$(dirname "$0")" || exit 1
{ cat src/*.html src/*.js; printf '</script>\n</body>\n</html>\n'; } > jogo/index.html && wc -c jogo/index.html
T=$(mktemp -d); sed -n '/^<script type="module">/,/^<\/script>/p' jogo/index.html | sed '1d;$d' > "$T/jogo.mjs"
node --check "$T/jogo.mjs" && echo "sintaxe ok"; r=$?; rm -r "$T"; exit $r
