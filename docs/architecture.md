# Visão Geral da Arquitetura

> **Nota para o agente:** Atualize este documento com evidências reais do repositório assim que a arquitetura da aplicação do usuário for definida ou alterada.

## 1. Resumo Arquitetural
- **Estilo adotado:** [A definir conforme requisitos — ex.: Monólito modular / CLI / SPA estática / API REST]
- **Diagrama principal:** [`docs/diagrams/arkhe-architecture.excalidraw`](./diagrams/arkhe-architecture.excalidraw) (substitua ou complemente com `system-architecture.excalidraw` do projeto desenvolvido)
- **Decisões de referência:** [`docs/arkhe/decisions.md`](./arkhe/decisions.md)

## 2. Mapa de Responsabilidades dos Módulos

| Módulo / Caminho | Responsabilidade Principal | Entradas / Contratos | Não Faz (Fronteira) |
| :--- | :--- | :--- | :--- |
| `painel.html` + `panel/` | Interface offline (**Início** e **Meu projeto**), motor determinístico de prompts e métricas calculadas das transições. Scripts clássicos, um por responsabilidade, que funcionam via `file://` | Memória `docs/arkhe/` e formulários do usuário | Não executa IA nem backend |
| `docs/arkhe/` | Memória versionada do projeto: estado, decisões, tarefas Kanban JSON, specs e diário de marcos | Leitura/escrita por agentes e humanos | Não é dependência de runtime da aplicação |
| `.agents/skills/` | 16 procedimentos especializados carregados sob demanda | Acionadas conforme risco da tarefa | Não impõem stack ao software do usuário |

*(Adicione abaixo os módulos de código-fonte da aplicação assim que forem criados.)*

## 3. Comunicação entre Componentes
- Descreva protocolos internos (chamadas diretas de função, eventos, HTTP/JSON, filas, IPC) e como erros atravessam as fronteiras entre módulos.

## 4. Pontos de Entrada
- **Scaffolding / Painel:** `painel.html` (via navegador `file://`) e `AGENTS.md` (via agente de IA).
- **Aplicação do usuário:** `[A preencher com o caminho real — ex.: src/main.ts, app.py, index.html]`.

## 5. Dependências Internas e Externas

### Dependências do Scaffolding Arkhe
- **Runtime:** Zero dependências externas.

### Dependências da Aplicação Desenvolvida
| Pacote / Serviço | Versão | Finalidade | Crítica? |
| :--- | :--- | :--- | :--- |
| `[A preencher]` | `-` | `-` | `-` |

## 6. Instruções de Execução
```bash
# Painel Arkhe (sem instalação):
# Abra painel.html diretamente no navegador (duplo clique ou file://)

# Aplicação do projeto (atualizar quando definida):
# [comando real de execução]
```

## 7. Instruções de Testes
```bash
# Testes e validação estrutural do Arkhe V1 (zero dependências externas, Node stdlib):
node tests/run-tests.mjs


# Testes da aplicação do projeto (atualizar quando definidos):
# [comando real de testes]
```
