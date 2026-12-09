# Intenção Arkhe — Criar um novo projeto

## 1. Entrada do Protocolo
Aplique o protocolo Arkhe V1 (`AGENTS.md` e `.arkhe/protocol.md`) com carregamento progressivo de contexto (não leia o repositório nem o `journal/` inteiro de uma vez).
Antes de codificar: consulte `docs/arkhe/state.md`, separe ou atualize a(s) tarefa(s) em `docs/arkhe/tasks/ARK-XXX.json` com horário real do sistema operacional, classifique a complexidade (`simples`, `moderada` ou `critica`) e execute apenas as etapas proporcionais (tarefa `simples` segue a skill `simple-mode`).

## 2. Definições Explícitas do Usuário
- Nome do projeto: ContaClara
- Ideia principal: App local para autônomos emitirem recibos e acompanharem o limite anual do MEI.
- Problema que pretende resolver: Autônomos estouram o teto do MEI sem perceber.
- Público-alvo: Prestadores de serviço sem conhecimento contábil
- Funcionalidades essenciais (V1): Emitir recibo; Alerta ao atingir 80% do limite; Exportar CSV mensal
- Plataformas de execução: Navegador desktop, funcionamento offline
- Necessidade de persistência (salvar dados): Arquivos locais / SQLite / LocalStorage

## 3. Restrições Explícitas e Limites de Escopo
- O que explicitamente NÃO deve fazer: Não armazenar senhas bancárias; não enviar dados para a nuvem
- Comportamentos que não podem falhar: Nunca perder recibos já emitidos
- Tecnologias proibidas: Serviços pagos de nuvem
- Marcado como Não Aplicável (não implementar): Necessidade de autenticação (login); Existência de pagamentos.

## 4. Decisões Delegadas ao Agente
Decida de forma proporcional e simples os itens abaixo, registrando as inferências relevantes em `docs/arkhe/decisions.md` sem contradizer requisitos explícitos:
- Requisitos de desempenho; Restrições técnicas; Preferências arquiteturais; Tecnologias desejadas; Ambiente de publicação.

## Arquivos e Skills de Referência (Carregar Sob Demanda)
- Memória/Protocolo: `AGENTS.md`, `.arkhe/protocol.md`, `docs/arkhe/project.md`, `docs/arkhe/state.md`, `docs/arkhe/decisions.md`, `.arkhe/schemas/tasks.md`
- Skills candidatas em `.agents/skills/<skill>/SKILL.md`: `arkhe`, `grill-me`, `spec-driven`, `frontend-design`, `architecture`, `implementation`, `tdd`, `documentation`

## Critérios de Conclusão
- Atender aos requisitos explícitos preservando comportamentos existentes.
- Registrar status real de validação (`Testado e aprovado`, `Testado e reprovado`, `Não testado` ou `Não aplicável`), cada transição de estado com horário real e quem revisou (`validation.review`; revisão só vale feita por outro agente) na tarefa `docs/arkhe/tasks/ARK-XXX.json`. Não grave métricas: o painel as calcula.
- Atualizar `docs/arkhe/state.md`, `docs/arkhe/decisions.md` (se houver decisão/inferência) e `docs/` afetados antes de marcar como `concluido`, indicando o ponto exato de retomada. Conduza esta tarefa até o fim nesta sessão e só então recomende `/clear` antes da próxima.
