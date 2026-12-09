# Limitações de Agentes sem Acesso ao Sistema de Arquivos

O Arkhe V1 foi projetado prioritariamente para agentes com leitura e escrita local no repositório (como **Codex**, **Claude Code**, **Cursor**, **OpenCode**, **Gemini CLI** e **Antigravity**), mas também pode ser utilizado parcialmente com assistentes baseados apenas em chat web (ChatGPT Web, Claude Web, Gemini Web) desde que as limitações abaixo sejam respeitadas.

## O que muda sem acesso direto ao disco

| Capacidade | Agente com Sistema de Arquivos | Agente Apenas em Chat Web |
| :--- | :--- | :--- |
| Descoberta de `AGENTS.md` e `docs/arkhe/` | Automática / leitura sob demanda | O humano precisa anexar `protocol.md`, `state.md` e a skill pertinente |
| Criação e transição de `docs/arkhe/tasks/*.json` | Direta no disco com relógio do SO | O agente gera o bloco JSON e o humano salva; **timestamps não vêm do SO local** (`timestamp: null` ou preenchido pelo humano) |
| Execução real de testes (`tdd`) | Executada e comprovada no terminal | **Impossível comprovar execução** — toda validação deve ser marcada como `Não testado` até que o humano rode localmente |
| Revisão e depuração (`review`, `debugging`) | Inspeciona todos os módulos afetados | Limitada estritamente aos trechos colados pelo usuário (risco maior de regressão em arquivos omitidos) |
| Atualização de `.arkhe/snapshot.js` | Automática via `scripts/sync-arkhe.mjs` | Manual pelo usuário (ou leitura direta da pasta pelo menu **⋯ → Carregar pasta do projeto…** do `painel.html`) |

## Fluxo Recomendado para Chat Web
1. Use a tela **Início** do `painel.html` para gerar o prompt estruturado.
2. Anexe `.arkhe/protocol.md`, `docs/arkhe/state.md` e apenas a skill principal da tarefa.
3. Ao final da resposta, peça ao assistente o conteúdo atualizado de `docs/arkhe/state.md` e da tarefa `docs/arkhe/tasks/ARK-XXX.json` para salvar na pasta do projeto.
4. Execute os testes localmente antes de marcar a tarefa como `concluido`.
