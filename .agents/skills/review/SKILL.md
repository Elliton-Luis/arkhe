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
- Especificação em `docs/arkhe/specs/`, `docs/arkhe/decisions.md` e resultados dos testes executados.

## Procedimento
1. Caso a plataforma suporte subagentes e a tarefa seja `critica` (ou `moderada` extensa), delegue a um subagente revisor que não escreveu o código; caso contrário, execute revisão sequencial e registre honestamente como `auto-revisão sequencial`.
2. Revise **apenas a diferença da tarefa** (`git diff` e arquivos novos) contra os critérios de aceitação e requisitos explícitos — não revise o repositório inteiro.
3. Verifique: condições de corrida/borda, duplicação de lógica, papéis/fronteiras entre módulos, tratamento de erros, quebra de contratos existentes, cobertura dos testes (limites, vazios, recusas) e aderência a `docs/arkhe/decisions.md`. Aplique os princípios de `.arkhe/code-rules.md`: nomes vagos que obrigam a inferir (§3), peças com mais de uma responsabilidade (§4) e tamanho muito acima do guia sem motivo declarado (§5). Em diff de UI com `docs/design.md`, aponte valores fora dos tokens, estados ausentes (foco, erro, vazio, carregando) e falhas de acessibilidade.
4. Classifique cada achado com `arquivo:linha` e evidência (diferenciando fato observado no código de saída de comando ou inferência):
   - **Bloqueante:** bug lógico, requisito não atendido, regressão, perda de dados ou falha de segurança.
   - **Importante:** fragilidade de manutenção, duplicação indevida, falta de teste em regra crítica ou erro mal tratado.
   - **Sugestão (não bloqueante):** melhoria opcional ou estilo.
5. **Decisão:**
   - Se houver item **Bloqueante** (ou **Importante** crítico): reprove, retorne a tarefa de `validacao` para `implementacao`, incremente `metrics.review_cycles` e defina `first_pass_approved = false`.
   - Se aprovada na primeira passagem sem bloqueios: registre `first_pass_approved = true`. Só acione `simplifier` se houver complexidade acidental evidente no diff.

## Resultado esperado
- Parecer objetivo baseado em evidências que aprova a tarefa ou a devolve para `implementacao` com instruções exatas de correção.

## Critérios de conclusão
- Zero achados `Bloqueantes` abertos.
- Transição e métricas de revisão atualizadas em `ARK-XXX.json`.

## Restrições
- Nunca bloqueie uma entrega por preferência estética subjetiva sem impacto técnico demonstrável, nem invente achado para parecer útil.
- Nunca altere código ou testes durante a revisão (apenas aponte o que deve ser corrigido e por quem).
- Nunca declare que houve "revisão independente" se nenhum subagente separado foi utilizado.
- Respeite o teto de 3 ciclos de revisão (`protocol.md`); se persistir, mova para `bloqueado` e acione o humano.
