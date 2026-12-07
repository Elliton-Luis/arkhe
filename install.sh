#!/bin/sh
# Arkhe — instalador (POSIX sh: Linux, macOS, WSL e Git Bash no Windows).
# Uso: clone o Arkhe DENTRO do projeto e rode a partir da raiz do projeto:
#   git clone https://github.com/Elliton-Luis/arkhe.git arkhe && sh arkhe/install.sh
# Opções:  --adapters   cria também CLAUDE.md e GEMINI.md (apontam para AGENTS.md)
#          --yes        permite instalar em pasta que ainda não é repositório Git
# É idempotente: pode ser executado várias vezes. Não faz commit nem push.
set -eu

ADAPTERS=0
YES=0
TARGET=""
for arg in "$@"; do
  case "$arg" in
    --adapters) ADAPTERS=1 ;;
    --yes) YES=1 ;;
    *) TARGET="$arg" ;;
  esac
done

SELF_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
[ -n "$TARGET" ] || TARGET=$(dirname "$SELF_DIR")
TARGET=$(CDPATH= cd -- "$TARGET" && pwd)
REL=${SELF_DIR#"$TARGET"/}

if [ "$REL" = "$SELF_DIR" ] || [ "$SELF_DIR" = "$TARGET" ]; then
  echo "Erro: o Arkhe precisa estar numa subpasta do projeto (ex.: <projeto>/arkhe)." >&2
  exit 1
fi

# Proteção: só altera a pasta pai se ela for um repositório Git (ou com --yes)
if [ ! -e "$TARGET/.git" ] && [ "$YES" != 1 ]; then
  echo "Erro: '$TARGET' não é um repositório Git." >&2
  echo "Rode 'git init' no projeto ou use --yes para confirmar que este é o diretório do projeto." >&2
  exit 1
fi

# 1) .gitignore: o Arkhe não entra no versionamento do projeto
GI="$TARGET/.gitignore"
touch "$GI"
if ! grep -qx "$REL/" "$GI" && ! grep -qx "$REL" "$GI"; then
  [ -z "$(tail -c1 "$GI")" ] || echo >> "$GI"
  echo "$REL/" >> "$GI"
  echo "  .gitignore: adicionado '$REL/'"
else
  echo "  .gitignore: '$REL/' já presente"
fi

# 2) AGENTS.md mínimo (bloco gerenciado, substituído a cada execução)
AG="$TARGET/AGENTS.md"
BLOCK=$(cat <<EOF
<!-- arkhe:start -->
## Arkhe

Este projeto usa o Arkhe (processo de engenharia assistida por IA), instalado em \`$REL/\` (ignorado pelo Git).

Antes de qualquer alteração:
1. Leia \`$REL/AGENTS.md\` e siga \`$REL/.arkhe/protocol.md\`.
2. Leia \`$REL/.arkhe/state.md\` e a tarefa ativa em \`$REL/.arkhe/tasks/\`.
3. Carregue skills só quando necessárias: \`$REL/.agents/skills/<nome>/SKILL.md\`.

Regras: a documentação do projeto fica em \`docs/\` (fora do Arkhe). Não leia o repositório inteiro. Não faça commit, push ou deploy sem autorização. Nunca invente horários ou resultados de testes.
<!-- arkhe:end -->
EOF
)
if [ -f "$AG" ] && grep -q '<!-- arkhe:start -->' "$AG"; then
  awk '/<!-- arkhe:start -->/{skip=1} !skip{print} /<!-- arkhe:end -->/{skip=0}' "$AG" > "$AG.tmp"
  printf '%s\n' "$BLOCK" >> "$AG.tmp" && mv "$AG.tmp" "$AG"
  echo "  AGENTS.md: bloco Arkhe atualizado"
elif [ -f "$AG" ]; then
  printf '\n%s\n' "$BLOCK" >> "$AG"
  echo "  AGENTS.md: bloco Arkhe adicionado ao arquivo existente"
else
  printf '%s\n' "$BLOCK" > "$AG"
  echo "  AGENTS.md: criado"
fi

# 3) Adaptadores opcionais para ferramentas que não leem AGENTS.md
if [ "$ADAPTERS" = 1 ]; then
  for f in CLAUDE.md GEMINI.md; do
    if [ ! -f "$TARGET/$f" ]; then
      echo "Siga as instruções de AGENTS.md (processo Arkhe em \`$REL/\`)." > "$TARGET/$f"
      echo "  $f: criado"
    fi
  done
fi

# 4) docs/ do projeto fica FORA do Arkhe
mkdir -p "$TARGET/docs"
[ -f "$TARGET/docs/README.md" ] || printf '# Documentação do projeto\n\nMantida pelo agente conforme o protocolo Arkhe. Modelos em `%s/docs/`.\n' "$REL" > "$TARGET/docs/README.md"
CFG="$SELF_DIR/.arkhe/config.json"
sed 's#"docs_dir": *"[^"]*"#"docs_dir": "../docs"#' "$CFG" > "$CFG.tmp" && mv "$CFG.tmp" "$CFG"
echo "  docs/: pronto (config do Arkhe aponta para ../docs)"

echo
echo "Arkhe instalado. Abra o painel: $SELF_DIR/painel.html"
