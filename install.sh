#!/bin/sh
# Arkhe — instalador (POSIX sh: Linux, macOS, WSL, Git Bash; no Windows use install.cmd).
# Uso: clone o Arkhe DENTRO do projeto e rode a partir da raiz do projeto:
#   git clone https://github.com/Elliton-Luis/arkhe.git arkhe && sh arkhe/install.sh
# É idempotente: pode ser executado várias vezes. Nunca sobrescreve a memória do projeto
# (docs/arkhe/) e nunca altera os arquivos do próprio Arkhe. Não faz commit nem push.
set -eu
set -f # sem expansão de curingas ao separar a lista de IAs

usage() {
  cat <<'EOF'
Uso: sh arkhe/install.sh [opções] [pasta-do-projeto]
     arkhe\install.cmd [opções]              (Windows: PowerShell ou CMD)

Opções:
  --ai <lista>   agents, claude, gemini, cursor, all ou arquivo:<caminho.md>
                 (separados por vírgula; ex.: --ai claude,cursor)
  --adapters     atalho para --ai agents,claude,gemini
  --yes          permite instalar em pasta que ainda não é repositório Git
  -h, --help     mostra esta ajuda

Cria/atualiza: .gitignore (arkhe/), arquivo de entrada da IA, docs/ e docs/arkhe/ (memória
versionada do projeto: estado, decisões, tarefas). Para atualizar o Arkhe: git pull em arkhe/.
EOF
}

fail() { echo "Erro: $*" >&2; exit 1; }

AI_CHOICE=""
YES=0
TARGET=""
while [ $# -gt 0 ]; do
  case "$1" in
    --ai)
      [ $# -ge 2 ] || fail "--ai exige um valor (ex.: --ai claude)."
      AI_CHOICE="$2"
      shift 2
      ;;
    --ai=*) AI_CHOICE=${1#--ai=}; shift ;;
    --adapters) AI_CHOICE="agents,claude,gemini"; shift ;;
    --yes) YES=1; shift ;;
    -h|--help) usage; exit 0 ;;
    -*) usage >&2; fail "opção desconhecida '$1'." ;;
    *)
      [ -z "$TARGET" ] || fail "mais de uma pasta de projeto informada ('$TARGET' e '$1')."
      TARGET="$1"
      shift
      ;;
  esac
done

SELF_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
[ -n "$TARGET" ] || TARGET=$(dirname "$SELF_DIR")
[ -d "$TARGET" ] || fail "a pasta do projeto '$TARGET' não existe."
TARGET=$(CDPATH= cd -- "$TARGET" && pwd)
REL=${SELF_DIR#"$TARGET"/}

if [ "$REL" = "$SELF_DIR" ] || [ "$SELF_DIR" = "$TARGET" ]; then
  fail "o Arkhe precisa estar numa subpasta do projeto (ex.: <projeto>/arkhe)."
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

# Caminho escolhido pelo usuário: relativo, dentro do projeto, sem "..". Imprime normalizado.
custom_md_path() {
  P=$(printf '%s' "$1" | tr '\\' '/')
  case "$P" in
    ""|/*|~*|[A-Za-z]:*) fail "arquivo:'$1' deve ser um caminho relativo à raiz do projeto." ;;
  esac
  case "/$P/" in
    */../*) fail "arquivo:'$1' não pode sair da pasta do projeto (..)." ;;
  esac
  printf '%s' "$P"
}

# Valida a lista inteira ANTES de alterar qualquer arquivo.
OLD_IFS=$IFS
IFS=','
for item in $AI_CHOICE; do
  item=$(printf '%s' "$item" | sed 's/^[[:space:]]*//; s/[[:space:]]*$//')
  case "$item" in
    [Aa][Rr][Qq][Uu][Ii][Vv][Oo]:*) custom_md_path "${item#*:}" > /dev/null ;;
  esac
done
IFS=$OLD_IFS

# 1) .gitignore: o core do Arkhe não entra no versionamento do projeto
GI="$TARGET/.gitignore"
touch "$GI"
if ! grep -qxF "$REL/" "$GI" && ! grep -qxF "$REL" "$GI"; then
  [ -z "$(tail -c1 "$GI")" ] || echo >> "$GI"
  echo "$REL/" >> "$GI"
  echo "  .gitignore: adicionado '$REL/'"
else
  echo "  .gitignore: '$REL/' já presente"
fi

# 2) Memória do projeto em docs/arkhe/ (versionada). Só cria o que não existe.
MEM="$TARGET/docs/arkhe"
mkdir -p "$MEM"
# Migração do layout antigo (memória dentro de arkhe/.arkhe/)
for old in state.md project.md decisions.md tasks specs journal metrics; do
  if [ -e "$SELF_DIR/.arkhe/$old" ] && [ ! -e "$MEM/$old" ]; then
    cp -R "$SELF_DIR/.arkhe/$old" "$MEM/$old"
    echo "  docs/arkhe/$old: migrado de $REL/.arkhe/$old"
  fi
done
SEED="$SELF_DIR/.arkhe/seed"
for f in $(cd "$SEED" && find . -type f | sed 's#^\./##'); do
  if [ ! -e "$MEM/$f" ]; then
    mkdir -p "$(dirname "$MEM/$f")"
    cp "$SEED/$f" "$MEM/$f"
    echo "  docs/arkhe/$f: criado"
  fi
done
mkdir -p "$TARGET/docs"
[ -f "$TARGET/docs/README.md" ] || printf '# Documentação do projeto\n\nMantida pelo agente conforme o protocolo Arkhe. Memória do processo em `docs/arkhe/`; modelos em `%s/docs/`.\n' "$REL" > "$TARGET/docs/README.md"

# 3) Bloco mínimo gerenciado (reutilizado no MD da IA escolhida)
BLOCK=$(cat <<EOF
<!-- arkhe:start -->
## Arkhe

Este projeto usa o Arkhe (processo de engenharia assistida por IA). Core em \`$REL/\` (ignorado pelo Git); memória do projeto em \`docs/arkhe/\` (versionada).

Antes de qualquer alteração:
1. Leia \`$REL/AGENTS.md\` e siga \`$REL/.arkhe/protocol.md\`.
2. Leia \`docs/arkhe/state.md\` e a tarefa ativa em \`docs/arkhe/tasks/\`.
3. Carregue skills só quando necessárias: \`$REL/.agents/skills/<nome>/SKILL.md\`.

Regras: a documentação do projeto fica em \`docs/\`. Não leia o repositório inteiro. Não faça commit, push ou deploy sem autorização. Nunca invente horários ou resultados de testes.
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

install_custom_md() { upsert_managed_md "$(custom_md_path "$1")"; }

install_claude_skills() {
  [ -d "$SELF_DIR/.agents/skills" ] || return 0
  mkdir -p "$TARGET/.claude/skills"
  for name in $(cd "$SELF_DIR/.agents/skills" && ls); do
    [ -d "$SELF_DIR/.agents/skills/$name" ] || continue
    rm -rf "$TARGET/.claude/skills/$name" # remove arquivos obsoletos da versão anterior
    cp -R "$SELF_DIR/.agents/skills/$name" "$TARGET/.claude/skills/$name"
  done
  echo "  .claude/skills/: skills sincronizadas a partir de $REL/.agents/skills/"
}

install_cursor_rule() {
  mkdir -p "$TARGET/.cursor/rules"
  cat > "$TARGET/.cursor/rules/arkhe.mdc" <<EOF
---
description: Protocolo central Arkhe V1 — memória do projeto, tarefas Kanban e skills sob demanda.
globs:
alwaysApply: true
---

# Adaptador Arkhe para Cursor

1. Leia \`$REL/AGENTS.md\` e siga \`$REL/.arkhe/protocol.md\`.
2. Leia \`docs/arkhe/state.md\` e a tarefa ativa em \`docs/arkhe/tasks/\`.
3. Carregue skills só quando necessárias em \`$REL/.agents/skills/<nome>/SKILL.md\`.
4. Escreva a documentação do projeto em \`docs/\` (fora de \`$REL/\`).
EOF
  echo "  .cursor/rules/arkhe.mdc: criado"
}

OLD_IFS=$IFS
IFS=','
for item in $AI_CHOICE; do
  IFS=$OLD_IFS
  item=$(printf '%s' "$item" | sed 's/^[[:space:]]*//; s/[[:space:]]*$//')
  case "$item" in
    [Aa][Rr][Qq][Uu][Ii][Vv][Oo]:*) install_custom_md "${item#*:}"; IFS=','; continue ;;
  esac
  key=$(printf '%s' "$item" | tr '[:upper:]' '[:lower:]')
  case "$key" in
    agents|codex|opencode|antigravity) upsert_managed_md "AGENTS.md" ;;
    claude) upsert_managed_md "CLAUDE.md"; install_claude_skills ;;
    gemini) upsert_managed_md "GEMINI.md" ;;
    cursor) install_cursor_rule ;;
    all|todas)
      upsert_managed_md "AGENTS.md"
      upsert_managed_md "CLAUDE.md"
      upsert_managed_md "GEMINI.md"
      install_claude_skills
      install_cursor_rule
      ;;
    "") ;;
    *) echo "  Aviso: opção de IA desconhecida '$item' ignorada." >&2 ;;
  esac
  IFS=','
done
IFS=$OLD_IFS

echo
echo "Arkhe instalado. Memória do projeto: docs/arkhe/ (faça commit dela junto com o código)."
PANEL="$SELF_DIR/painel.html"
# Git Bash/MSYS: mostra o caminho no formato do Windows (C:\...), que o usuário consegue abrir.
if command -v cygpath > /dev/null 2>&1; then PANEL=$(cygpath -w "$PANEL"); fi
echo "Abra o painel: $PANEL"
