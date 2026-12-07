# Arkhe

**Vibe coding na experiência. Engenharia de software no processo.**

Arkhe é uma pasta que você coloca no seu projeto para que qualquer agente de IA (Codex, Claude Code, Cursor, OpenCode, Gemini CLI, Antigravity) trabalhe com método: entende o estado atual, separa tarefas, valida o que fez e documenta. Não é uma IA, não tem servidor, não precisa instalar nada e não vira dependência do seu software.

## Como usar

Na raiz do **seu projeto** (qualquer pasta que seja um repositório Git):

```bash
git clone https://github.com/Elliton-Luis/arkhe.git arkhe
sh arkhe/install.sh            # Linux, macOS, WSL ou Git Bash no Windows
```

O instalador (idempotente, sem commit/push):

- adiciona `arkhe/` ao `.gitignore` do projeto;
- pergunta qual IA você vai usar (ou aceita `--ai agents,claude,gemini,cursor,all` / `arquivo:<caminho.md>`) e cria/atualiza o arquivo de entrada correspondente (`AGENTS.md`, `CLAUDE.md` + `.claude/skills/`, `GEMINI.md`, `.cursor/rules/arkhe.mdc`, etc.);
- cria `docs/` na raiz, **fora** do Arkhe, e aponta o Arkhe para ele.

Depois, **abra `arkhe/painel.html`** no navegador (duplo clique, offline), escolha o que quer fazer na tela **Início** e cole o prompt gerado no seu agente. Ou fale direto com o agente: ele lê o `AGENTS.md` da raiz.

## O que cada parte faz

| Parte | Função |
| :--- | :--- |
| `painel.html` | Painel offline: **Início** (assistente passo a passo que gera prompts) e **Meu projeto** (Resumo, Tarefas, Documentos e Histórico). |
| `AGENTS.md` + `.agents/skills/` | Protocolo de entrada e 13 skills carregadas só quando necessárias. |
| `.arkhe/` | Memória enxuta: estado, decisões, tarefas (`tasks/ARK-XXX.json`), specs, diário e métricas. |
| `docs/` | Modelos de documentação viva. A documentação real do seu projeto é escrita em `docs/` na **raiz do projeto**, fora do Arkhe. |
| `install.sh` | Configura `.gitignore`, `AGENTS.md` e `docs/` do projeto. |

## Os seis modos do painel

Criar projeto · Criar/modificar funcionalidade · Corrigir problema · Entender o projeto · Check-up antes de publicar · Retomar o desenvolvimento.

Veja prompts reais gerados em [`examples/`](./examples/README.md).

## Para o painel mostrar o seu projeto

- Abra o menu `⋯` → **Carregar pasta do projeto…** no painel e escolha a raiz do projeto, **ou**
- rode `node arkhe/scripts/sync-arkhe.mjs` (gera `arkhe/.arkhe/snapshot.js`; só precisa do Node).

## Validar o Arkhe

```bash
node tests/run-tests.mjs
```

Testa o motor de prompts e a consistência de skills, links, JSONs e diagramas. Sem dependências.

## Compatibilidade (o que foi e não foi verificado)

`AGENTS.md` é o ponto de entrada comum. Claude Code lê `CLAUDE.md` e usa `.claude/skills/` (crie com `node scripts/sync-arkhe.mjs --sync-claude`). Cursor usa `.cursor/rules/arkhe.mdc`. **Não foi testado com cada agente real**; quando a descoberta automática falhar, peça ao agente para ler `AGENTS.md`. Sem acesso a arquivos (chat web): veja [`docs/limitations-no-fs.md`](./docs/limitations-no-fs.md).

## Créditos e licença

MIT. Inspirações de `grill-me` e `caveman` em [`NOTICE.md`](./NOTICE.md).
