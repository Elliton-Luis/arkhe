# Arkhe

**Vibe coding na experiência. Engenharia de software no processo.**

Arkhe é uma pasta que você coloca no seu projeto para que qualquer agente de IA (Codex, Claude Code, Cursor, OpenCode, Gemini CLI, Antigravity) trabalhe com método: entende o estado atual, separa tarefas, valida o que fez e documenta. Não é uma IA, não tem servidor, não precisa instalar nada e não vira dependência do seu software.

## Como usar (3 passos)

1. **Copie** para a raiz do seu projeto: `AGENTS.md`, `.arkhe/`, `.agents/` e (opcional) `painel.html`, `CLAUDE.md`, `GEMINI.md`, `.cursor/`.
2. **Abra o `painel.html`** no navegador (duplo clique, funciona offline) → aba **Playground** → escolha o que quer fazer → copie o prompt e cole no seu agente.
3. **Ou fale direto com o agente**: ele lê `AGENTS.md` e segue o protocolo sozinho.

## O que cada parte faz

| Parte | Função |
| :--- | :--- |
| `painel.html` | Painel offline: Playground (gera prompts), Overview, Kanban, Documentation e Timeline. |
| `AGENTS.md` + `.agents/skills/` | Protocolo de entrada e 13 skills carregadas só quando necessárias. |
| `.arkhe/` | Memória enxuta: estado, decisões, tarefas (`tasks/ARK-XXX.json`), specs, diário e métricas. |
| `docs/` | Documentação viva do **seu** projeto (fica fora de `.arkhe/`): arquitetura, módulos, fluxos e diagramas `.excalidraw`. |

## Os seis modos do painel

Criar projeto · Criar/modificar funcionalidade · Corrigir problema · Entender o projeto · Check-up antes de publicar · Retomar o desenvolvimento.

Veja prompts reais gerados em [`examples/`](./examples/README.md).

## Para o painel mostrar o seu projeto

- Clique em **Abrir pasta** no painel e escolha a raiz do projeto, **ou**
- rode `node scripts/sync-arkhe.mjs` (gera `.arkhe/snapshot.js`; só precisa do Node).

## Validar o Arkhe

```bash
node tests/run-tests.mjs
```

Testa o motor de prompts e a consistência de skills, links, JSONs e diagramas. Sem dependências.

## Compatibilidade (o que foi e não foi verificado)

`AGENTS.md` é o ponto de entrada comum. Claude Code lê `CLAUDE.md` e usa `.claude/skills/` (crie com `node scripts/sync-arkhe.mjs --sync-claude`). Cursor usa `.cursor/rules/arkhe.mdc`. **Não foi testado com cada agente real**; quando a descoberta automática falhar, peça ao agente para ler `AGENTS.md`. Sem acesso a arquivos (chat web): veja [`docs/limitations-no-fs.md`](./docs/limitations-no-fs.md).

## Créditos e licença

MIT. Inspirações de `grill-me` e `caveman` em [`NOTICE.md`](./NOTICE.md).
