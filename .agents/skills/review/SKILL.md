---
name: review
description: Revisa o diff de uma tarefa contra a spec, os contratos e as regras de código, classificando achados por gravidade com evidência; use quando a tarefa entra em validação (moderada, crítica ou simples acima do limite) ou num check-up antes de publicar.
---

# review

Impedir que desvio de spec, bug, quebra de contrato ou regressão chegue a `concluido`.

## Faça
1. Garanta que quem revisa não é o autor: um subagente revisor ou uma sessão nova após `/clear` que lê só o diff e os critérios de aceite. Leitura e restrições do revisor: `.arkhe/protocol.md` §3.
2. Revise só o diff da tarefa (`git diff` + arquivos novos) contra `acceptance_criteria`, a spec em `docs/arkhe/specs/`, `docs/arkhe/decisions.md` e a saída dos testes.
3. Procure: bordas e corrida, erro mal tratado, contrato quebrado, duplicação, fronteira de módulo violada, testes sem limites/vazios/recusas, e `.arkhe/code-rules.md` §3–5 (nomes vagos, mais de uma responsabilidade, tamanho muito acima do guia sem motivo). Em UI com `docs/design.md`: valor fora dos tokens, estado ausente (foco, erro, vazio, carregando), acessibilidade.
4. Registre cada achado com `arquivo:linha`, evidência (código observado, saída de comando ou inferência) e gravidade:
   - **Bloqueante:** bug, requisito não atendido, regressão, perda de dados, falha de segurança.
   - **Importante:** fragilidade de manutenção, duplicação, regra crítica sem teste, erro mal tratado.
   - **Sugestão:** opcional, não bloqueia.
5. Decida: com bloqueante, reprove com instruções exatas de correção; a reprovação é uma transição `validacao` → `implementacao` com o motivo. Sem bloqueante, aprove. Peça `simplifier` só com complexidade acidental evidente.

## Não faça
- Não edite código nem testes.
- Não reprove por gosto estético nem invente achado.
- Não registre revisão feita pelo próprio autor: sem outro agente, o registro é `sem revisão`.
- Não passe de `limits.max_review_cycles` (3): depois, `bloqueado` e pergunte ao humano.

## Pronto quando
- Revisão feita por outro agente, ou `sem revisão` registrado honestamente.
- Zero bloqueantes abertos, ou a transição de retorno foi anexada com o motivo.
