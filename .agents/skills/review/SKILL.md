---
name: review
description: Audita aderencia a especificacao, contratos, logica, regressoes e manutencao, classificando achados por gravidade com evidencias concretas antes de aprovar ou reprovar a tarefa.
---

# Skill: review

## Descrição precisa
Revisão técnica objetiva das alterações realizadas, separando defeitos reais com evidência de meras preferências estilísticas.

## Condições de acionamento
- Tarefas `moderadas` e `criticas` ao entrarem no estado `validacao`.
- Modo "Realizar um check-up antes da publicação".

## Objetivo
Impedir que desvios de especificação, falhas lógicas, quebras de contrato ou regressões cheguem ao estado `concluido`.

## Entradas necessárias
- Diff ou arquivos alterados pela tarefa `ARK-XXX.json`.
- Especificação em `.arkhe/specs/`, `.arkhe/decisions.md` e resultados dos testes executados.

## Procedimento
1. Caso a plataforma suporte subagentes e a tarefa seja `critica` (ou `moderada` extensa), delegue a um subagente revisor que não escreveu o código; caso contrário, execute revisão sequencial e registre honestamente como `auto-revisão sequencial`.
2. Confronte cada critério de aceitação e requisito explícito da especificação com o código real implementado.
3. Verifique: condições de corrida/borda, tratamento de erros, quebra de contratos existentes, vazamento de recursos e aderência às decisões de `.arkhe/decisions.md`.
4. Classifique cada achado com arquivo/linha e evidência:
   - **Bloqueante:** bug lógico, requisito não atendido, regressão, perda de dados ou falha de segurança.
   - **Importante:** fragilidade de manutenção, falta de teste em regra crítica ou erro mal tratado.
   - **Sugestão (não bloqueante):** melhoria opcional ou estilo.
5. **Decisão:**
   - Se houver item **Bloqueante** (ou **Importante** crítico): reprove, retorne a tarefa de `validacao` para `implementacao`, incremente `metrics.review_cycles` e defina `first_pass_approved = false`.
   - Se aprovada na primeira passagem sem bloqueios: registre `first_pass_approved = true`.

## Resultado esperado
- Parecer objetivo baseado em evidências que aprova a tarefa ou a devolve para `implementacao` com instruções exatas de correção.

## Critérios de conclusão
- Zero achados `Bloqueantes` abertos.
- Transição e métricas de revisão atualizadas em `ARK-XXX.json`.

## Restrições
- Nunca bloqueie uma entrega por preferência estética subjetiva sem impacto técnico demonstrável.
- Nunca declare que houve "revisão independente" se nenhum subagente separado foi utilizado.
- Respeite o teto de 3 ciclos de revisão (`protocol.md`); se persistir, mova para `bloqueado` e acione o humano.
