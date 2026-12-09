# Intenção Arkhe — Corrigir um problema

## 1. Entrada do Protocolo
Aplique o protocolo Arkhe V1 (`AGENTS.md` e `.arkhe/protocol.md`) com carregamento progressivo de contexto (não leia o repositório nem o `journal/` inteiro de uma vez).
Antes de codificar: consulte `docs/arkhe/state.md`, separe ou atualize a(s) tarefa(s) em `docs/arkhe/tasks/ARK-XXX.json` com horário real do sistema operacional, classifique a complexidade (`simples`, `moderada` ou `critica`) e execute apenas as etapas proporcionais (tarefa `simples` segue a skill `simple-mode`).

## 2. Definições Explícitas do Usuário
- Qual problema está acontecendo: Ao exportar o CSV, acentos aparecem quebrados no Excel.
- Passos para reproduzir: 1. Emito um recibo com 'João'  2. Exporto o CSV  3. Abro no Excel

## Arquivos e Skills de Referência (Carregar Sob Demanda)
- Memória/Protocolo: `AGENTS.md`, `.arkhe/protocol.md`, `docs/arkhe/state.md`, `docs/arkhe/tasks/`
- Skills candidatas em `.agents/skills/<skill>/SKILL.md`: `arkhe`, `debugging`, `tdd`, `implementation`, `review`

## Critérios de Conclusão
- Atender aos requisitos explícitos preservando comportamentos existentes.
- Registrar status real de validação (`Testado e aprovado`, `Testado e reprovado`, `Não testado` ou `Não aplicável`), cada transição de estado com horário real e quem revisou (`validation.review`; revisão só vale feita por outro agente) na tarefa `docs/arkhe/tasks/ARK-XXX.json`. Não grave métricas: o painel as calcula.
- Atualizar `docs/arkhe/state.md`, `docs/arkhe/decisions.md` (se houver decisão/inferência) e `docs/` afetados antes de marcar como `concluido`, indicando o ponto exato de retomada. Conduza esta tarefa até o fim nesta sessão e só então recomende `/clear` antes da próxima.
