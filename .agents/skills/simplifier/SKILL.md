---
name: simplifier
description: Remove complexidade acidental (abstracoes prematuras, codigo morto, duplicacoes nocivas e dependencias superfluas) preservando integralmente comportamento, contratos e testes.
---

# Skill: simplifier

## Descrição precisa
Refinamento cirúrgico pós-implementação para eliminar excesso de engenharia no código recém-criado ou modificado sem alterar seu comportamento externo.

## Condições de acionamento
- **Sob demanda:** apenas quando `review` solicitar ou quando o diff recém-criado apresentar complexidade acidental evidente, wrappers sem valor, duplicação ou código morto (não execute por padrão em toda tarefa para economizar tokens).

## Objetivo
Garantir que toda complexidade remanescente no código seja essencial ao domínio, facilitando leitura humana e economizando tokens em sessões futuras.

## Entradas necessárias
- Arquivos recém-criados ou alterados na tarefa ativa.
- Suíte de testes aprovada cobrindo o comportamento atual.

## Procedimento
1. Analise apenas o perímetro tocado pela tarefa atual (salvo tarefa explícita de simplificação).
2. Procure e remova:
   - Interfaces, classes base, factories ou wrappers com uma única implementação sem necessidade real de polimorfismo.
   - Código comentado, funções não chamadas, variáveis/parâmetros mortos e flags hipotéticas.
   - Condicionais aninhadas profundas que podem ser substituídas por cláusulas de guarda diretas.
   - Duplicação de regra de negócio que possa divergir (evitando unificar códigos que apenas parecem iguais por coincidência).
   - Dependências adicionadas que poucas linhas da biblioteca padrão resolvem melhor.
   - Nomes vagos (renomeie para o que a peça faz) e funções/arquivos que misturam responsabilidades (separe pela responsabilidade, não pelo número de linhas; `.arkhe/code-rules.md` §3–5).
3. Reexecute os testes imediatamente após simplificar; se qualquer teste ou contrato falhar, reverta a simplificação problemática.

## Resultado esperado
- Código mais direto, legível e fácil de manter, com comportamento 100% idêntico.

## Critérios de conclusão
- Todos os testes continuam passando sem alteração nos contratos públicos.
- Nenhuma abstração especulativa ou código morto permanece no escopo entregue.

## Restrições
- **Não** faça "code golf": nunca sacrifique legibilidade, nomes claros ou tratamento de erros apenas para reduzir linhas.
- **Não degrade a complexidade assintótica:** proibido trocar $O(1)$/$O(n)$ por $O(n^2)$ ou introduzir gargalo de I/O/memória por estética.
- Não altere contratos públicos ou formato de dados persistidos durante a simplificação.
