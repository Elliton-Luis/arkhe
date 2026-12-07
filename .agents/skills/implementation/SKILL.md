---
name: implementation
description: Executa alteracoes de codigo incrementais, limpas e fieis as especificacoes, contratos e convencoes do projeto, preservando comportamentos existentes sem refatoracoes fora do escopo.
---

# Skill: implementation

## Descrição precisa
Escreve ou modifica código de produção em passos pequenos e verificáveis, guiado pela tarefa ativa (`ARK-XXX.json`), especificação e decisões do projeto.

## Condições de acionamento
- Tarefa no estado `pronto` entrando em `implementacao`.
- Correção de falhas apontadas durante `validacao` (`review`, `tdd` ou `security`).

## Objetivo
Entregar exatamente o comportamento especificado com código legível, idiomático e sem efeitos colaterais indesejados.

## Entradas necessárias
- Tarefa `.arkhe/tasks/ARK-XXX.json` (movida para `implementacao` com timestamp real).
- Especificação vinculada (quando houver), `.arkhe/decisions.md` e apenas os arquivos dos módulos afetados.

## Procedimento
1. Confirme que as dependências (`depends_on`) da tarefa estão concluídas e transicione a tarefa para `implementacao`.
2. Inspecione os arquivos vizinhos para seguir estilo, nomenclatura, tratamento de erros e padrões já usados no projeto.
3. Implemente de forma incremental, respeitando contratos de entrada/saída, casos excepcionais e invariantes.
4. Trate erros explicitamente (evite `catch` vazio ou falhas silenciosas) e valide entradas nas fronteiras do sistema.
5. Execute verificações locais (build, checagem de tipos, linter, testes existentes) após cada incremento relevante.

## Resultado esperado
- Alteração cirúrgica e funcional restrita aos módulos pertinentes ao escopo da tarefa.

## Critérios de conclusão
- Código compila/executa sem erros de sintaxe ou tipos.
- Requisitos e contratos da tarefa foram implementados integralmente.
- Funcionalidades adjacentes permanecem intactas.

## Restrições
- Não realize refatorações oportunistas, renomeações cosméticas globais ou formatação em arquivos não relacionados à tarefa.
- Não adicione código especulativo ("para o futuro") fora dos requisitos atuais.
- Não introduza dependências externas não aprovadas na etapa de planejamento/arquitetura.
