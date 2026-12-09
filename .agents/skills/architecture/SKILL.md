---
name: architecture
description: Seleciona estruturas, modulos e tecnologias proporcionais aos requisitos, priorizando convencoes idiomaticas e registrando decisoes em docs/arkhe/decisions.md sem sobre-engenharia.
---

# Skill: architecture

## Descrição precisa
Define ou evolui o desenho técnico do projeto de forma proporcional ao problema real, registrando decisões arquiteturais (ADRs) e limites entre módulos.

## Condições de acionamento
- Escolha de stack inicial em novo projeto.
- Introdução de nova dependência externa, camada de persistência, autenticação, integração ou reorganização estrutural de pastas/módulos.

## Objetivo
Escolher a estrutura mais simples que atenda com segurança aos requisitos atuais, evitando lock-in acidental e arquiteturas cerimoniais.

## Entradas necessárias
- `docs/arkhe/project.md`, especificação ativa em `docs/arkhe/specs/` e `docs/arkhe/decisions.md`.
- Estrutura de diretórios e manifestos de dependências existentes (se projeto em andamento).

## Procedimento
1. Verifique tecnologias obrigatórias, proibidas e restrições de ambiente/publicação definidas pelo usuário.
2. Em projeto existente, preserve a stack e as convenções idiomáticas já adotadas, salvo instrução contrária fundamentada.
3. Em projeto novo com stack delegada ao agente, escolha ferramentas maduras, com mínimo de dependências, fácil execução local e boa ergonomia de testes.
4. Defina fronteiras claras de responsabilidade entre módulos, pontos de entrada e fluxo de dados.
5. Registre cada escolha estrutural relevante em `docs/arkhe/decisions.md` (incluindo origem: `Definido pelo usuário` ou `Delegado ao agente`, justificativa e trade-offs).
6. Quebre a execução em tarefas ordenadas com `depends_on` explícito em `docs/arkhe/tasks/`.

## Resultado esperado
- Desenho estrutural enxuto, decisões registradas em `docs/arkhe/decisions.md` e tarefas prontas para execução sem conflitos de arquivos.

## Critérios de conclusão
- Toda decisão arquitetural relevante está documentada com justificativa e trade-off.
- Nenhuma tecnologia proibida foi incluída.
- Dependências externas adicionadas possuem necessidade demonstrável.

## Restrições
- **Proibido** impor microsserviços, Clean Architecture em múltiplas camadas, DDD tático pesado, mensageria ou ORMs complexos sem necessidade comprovada pelos requisitos.
- Nunca torne o Arkhe uma dependência de execução da aplicação criada.
