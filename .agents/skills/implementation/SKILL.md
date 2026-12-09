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
- Tarefa `docs/arkhe/tasks/ARK-XXX.json` (movida para `implementacao` com timestamp real).
- Especificação vinculada (quando houver), `docs/arkhe/decisions.md` e apenas os arquivos dos módulos afetados.

## Procedimento
1. Confirme que as dependências (`depends_on`) da tarefa estão concluídas e transicione a tarefa para `implementacao`.
2. **Varredura de reaproveitamento (`grep`/busca):** antes de criar qualquer lógica, verifique se já existe no projeto. Reutilize ou estenda (se um helper privado for útil em outro módulo, promova-o no lugar certo em vez de copiar).
3. Inspecione os arquivos vizinhos afetados para seguir estilo, nomenclatura e padrões de erro do projeto.
4. Implemente de forma incremental e legível, seguindo os princípios de `.arkhe/code-rules.md` (nomes claros, responsabilidade única, guia de tamanho): funções curtas e coesas, **retorno antecipado** (guard clauses em vez de `if` aninhado), constantes com nome no topo em vez de valores mágicos repetidos, tratamento explícito de erros e **YAGNI estrito**.
5. **Comentário é exceção:** se precisa explicar *o que* o código faz, renomeie ou simplifique; comente apenas o *porquê* não óbvio.
6. Execute verificações locais (build, tipos, linter e **apenas os testes da tarefa**, lendo a saída sem alterar testes em fluxo separado).

## Resultado esperado
- Alteração cirúrgica e funcional restrita aos módulos pertinentes ao escopo da tarefa.

## Critérios de conclusão
- Código compila/executa sem erros de sintaxe ou tipos.
- Requisitos e contratos da tarefa foram implementados integralmente.
- Funcionalidades adjacentes permanecem intactas.

## Restrições
- Não realize refatorações oportunistas, renomeações cosméticas globais ou formatação em arquivos não relacionados à tarefa.
- Não adicione código especulativo ("para o futuro") fora dos requisitos atuais (única exceção: evitar retrabalho conhecido na próxima tarefa, declarado na entrega).
- Quando houver subagente separado para testes, **nunca** abra, leia ou altere os arquivos de teste (apenas rode e corrija o código de produção).
- Não introduza dependências externas não aprovadas na etapa de planejamento/arquitetura.
