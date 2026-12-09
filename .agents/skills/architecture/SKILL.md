---
name: architecture
description: Escolhe estrutura, módulos e tecnologias proporcionais aos requisitos e registra as decisões em docs/arkhe/decisions.md; use ao definir a stack de um projeto novo, adicionar dependência, persistência, autenticação, integração ou reorganizar módulos.
---

# architecture

Escolher a estrutura mais simples que atenda com segurança aos requisitos atuais.

## Faça
1. Leia `docs/arkhe/project.md`, a spec ativa, `docs/arkhe/decisions.md` e, em projeto existente, a árvore de diretórios e os manifestos de dependências.
2. Respeite tecnologias obrigatórias, proibidas e restrições de ambiente do usuário.
3. Projeto existente: mantenha a stack e as convenções já adotadas, salvo instrução fundamentada. Projeto novo com stack delegada: ferramentas maduras, poucas dependências, fácil de rodar e testar localmente.
4. Defina fronteiras entre módulos, pontos de entrada e fluxo de dados.
5. Registre cada escolha estrutural em `decisions.md` com origem (`Definido pelo usuário` ou `Delegado ao agente`), justificativa e trade-off.
6. Quebre a execução em tarefas ordenadas por `depends_on` (skill `tasks`).

## Não faça
- Não imponha microsserviços, Clean Architecture em várias camadas, DDD pesado, mensageria ou ORM complexo sem necessidade demonstrada.
- Não adicione dependência sem necessidade demonstrável.
- Não torne o Arkhe dependência de execução da aplicação.

## Pronto quando
- Toda decisão estrutural está em `decisions.md` com justificativa e trade-off.
- Nenhuma tecnologia proibida incluída.
- Tarefas criadas sem dois responsáveis nos mesmos arquivos ao mesmo tempo.
