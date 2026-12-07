#!/bin/sh
# Arkhe — instalador (POSIX sh: Linux, macOS, WSL e Git Bash no Windows).
# Uso: clone o Arkhe DENTRO do projeto e rode a partir da raiz do projeto:
#   git clone https://github.com/Elliton-Luis/arkhe.git arkhe && sh arkhe/install.sh
# Opções:
#   --ai <lista>   agents, claude, gemini, cursor, all ou arquivo:<caminho.md> (separados por vírgula)
#   --adapters     atalho para --ai agents,claude,gemini
#   --yes          permite instalar em pasta que ainda não é repositório Git
# É idempotente: pode ser executado várias vezes. Não faz commit nem push.
set -eu

AI_CHOICE=""
YES=0
TARGET=""
while [ $# -gt 0 ]; do
  case "$1" in
    --ai)
      [ $# -ge 2 ] || { echo "Erro: --ai exige um valor (ex.: --ai claude)." >&2; exit 1; }
      AI_CHOICE="$2"
      shift 2
      ;;
    --ai=*)
      AI_CHOICE=${1#--ai=}
      shift
      ;;
    --adapters)
      AI_CHOICE="agents,claude,gemini"
      shift
      ;;
    --yes)
      YES=1
      shift
      ;;
    *)
      TARGET="$1"
      shift
      ;;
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

# 0) Escolha da IA (interativo se terminal disponível e --ai não informado)
if [ -z "$AI_CHOICE" ]; then
  if [ -t 0 ]; then
    echo "Qual IA você planeja usar neste projeto?"
    echo "  1) Codex / OpenCode / Antigravity  (AGENTS.md)"
    echo "  2) Claude Code                     (CLAUDE.md + .claude/skills/)"
    echo "  3) Gemini CLI                      (GEMINI.md + AGENTS.md)"
    echo "  4) Cursor                          (.cursor/rules/arkhe.mdc + AGENTS.md)"
    echo "  5) Todas                           (AGENTS.md, CLAUDE.md, GEMINI.md, Cursor)"
    echo "  6) Outro arquivo .md               (ex.: .github/copilot-instructions.md)"
    printf "Escolha [1-6, ou ex: 1,2] (padrão 1): "
    IFS= read -r REPLY || REPLY=""
    [ -n "$REPLY" ] || REPLY="1"
    AI_CHOICE=""
    OLD_IFS=$IFS
    IFS=','
    for tok in $REPLY; do
      tok=$(printf '%s' "$tok" | tr -d ' ')
      case "$tok" in
        1) AI_CHOICE="${AI_CHOICE:+$AI_CHOICE,}agents" ;;
        2) AI_CHOICE="${AI_CHOICE:+$AI_CHOICE,}claude" ;;
        3) AI_CHOICE="${AI_CHOICE:+$AI_CHOICE,}agents,gemini" ;;
        4) AI_CHOICE="${AI_CHOICE:+$AI_CHOICE,}agents,cursor" ;;
        5) AI_CHOICE="all" ;;
        6)
          printf "Caminho relativo do arquivo (ex.: .github/copilot-instructions.md): "
          IFS= read -r CUSTOM_PATH || CUSTOM_PATH=""
          [ -n "$CUSTOM_PATH" ] && AI_CHOICE="${AI_CHOICE:+$AI_CHOICE,}arquivo:$CUSTOM_PATH"
          ;;
        *) AI_CHOICE="${AI_CHOICE:+$AI_CHOICE,}$tok" ;;
      esac
    done
    IFS=$OLD_IFS
  fi
  [ -n "$AI_CHOICE" ] || AI_CHOICE="agents"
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

# 2) Bloco mínimo gerenciado (reutilizado no MD da IA escolhida)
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

upsert_managed_md() {
  DEST="$TARGET/$1"
  mkdir -p "$(dirname "$DEST")"
  if [ -f "$DEST" ] && grep -q '<!-- arkhe:start -->' "$DEST"; then
    awk '/<!-- arkhe:start -->/{skip=1} !skip{print} /<!-- arkhe:end -->/{skip=0}' "$DEST" > "$DEST.tmp"
    printf '%s\n' "$BLOCK" >> "$DEST.tmp" && mv "$DEST.tmp" "$DEST"
    echo "  $1: bloco Arkhe atualizado"
  elif [ -f "$DEST" ]; then
    printf '\n%s\n' "$BLOCK" >> "$DEST"
    echo "  $1: bloco Arkhe adicionado ao arquivo existente"
  else
    printf '%s\n' "$BLOCK" > "$DEST"
    echo "  $1: criado"
  fi
}

install_claude_skills() {
  if [ -d "$SELF_DIR/.agents/skills" ]; then
    mkdir -p "$TARGET/.claude/skills"
    cp -R "$SELF_DIR/.agents/skills/." "$TARGET/.claude/skills/"
    echo "  .claude/skills/: skills sincronizadas a partir de $REL/.agents/skills/"
  fi
}

install_cursor_rule() {
  mkdir -p "$TARGET/.cursor/rules"
  cat > "$TARGET/.cursor/rules/arkhe.mdc" <<EOF
---
description: Protocolo central Arkhe V1 — roteamento de memória persistente, tarefas Kanban e skills sob demanda.
globs:
alwaysApply: true
---

# Adaptador Arkhe para Cursor

1. Leia \`$REL/AGENTS.md\` e siga \`$REL/.arkhe/protocol.md\`.
2. Leia \`$REL/.arkhe/state.md\` e a tarefa ativa em \`$REL/.arkhe/tasks/\`.
3. Carregue skills só quando necessárias em \`$REL/.agents/skills/<nome>/SKILL.md\`.
4. Escreva a documentação do projeto em \`docs/\` (fora de \`$REL/\`).
EOF
  echo "  .cursor/rules/arkhe.mdc: criado"
}

OLD_IFS=$IFS
IFS=','
for item in $AI_CHOICE; do
  item=$(printf '%s' "$item" | tr -d ' ' | tr '[:upper:]' '[:lower:]')
  case "$item" in
    agents|codex|opencode|antigravity)
      upsert_managed_md "AGENTS.md"
      ;;
    claude)
      upsert_managed_md "CLAUDE.md"
      install_claude_skills
      ;;
    gemini)
      upsert_managed_md "GEMINI.md"
      ;;
    cursor)
      install_cursor_rule
      ;;
    all|todas)
      upsert_managed_md "AGENTS.md"
      upsert_managed_md "CLAUDE.md"
      upsert_managed_md "GEMINI.md"
      install_claude_skills
      install_cursor_rule
      ;;
    arquivo:*)
      CUSTOM=${item#arquivo:}
      [ -n "$CUSTOM" ] && upsert_managed_md "$CUSTOM"
      ;;
    *)
      [ -n "$item" ] && echo "  Aviso: opção de IA desconhecida '$item' ignorada." >&2
      ;;
  esac
done
IFS=$OLD_IFS

# 3) docs/ do projeto fica FORA do Arkhe
mkdir -p "$TARGET/docs"
[ -f "$TARGET/docs/README.md" ] || printf '# Documentação do projeto\n\nMantida pelo agente conforme o protocolo Arkhe. Modelos em `%s/docs/`.\n' "$REL" > "$TARGET/docs/README.md"
CFG="$SELF_DIR/.arkhe/config.json"
sed 's#"docs_dir": *"[^"]*"#"docs_dir": "../docs"#' "$CFG" > "$CFG.tmp" && mv "$CFG.tmp" "$CFG"
echo "  docs/: pronto (config do Arkhe aponta para ../docs)"

echo
echo "Arkhe instalado. Abra o painel: $SELF_DIR/painel.html"
