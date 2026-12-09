---
name: implementation
description: Escreve ou altera código de produção em passos pequenos e fiéis à tarefa, à spec e às convenções do projeto, sem refatorar fora do escopo; use quando a tarefa entra em implementação ou volta com falhas da validação.
---

# implementation

Entregar exatamente o comportamento pedido, com código legível e sem efeitos colaterais.

## Faça
1. Confirme que `depends_on` está concluído, que você está na branch da tarefa (`.arkhe/protocol.md` §5) e anexe a transição para `implementacao`. O que este papel lê e não lê: protocol §3.
2. Leia a tarefa `ARK-XXX.json`, a spec vinculada, `docs/arkhe/decisions.md` e só os arquivos dos módulos afetados.
3. Antes de criar lógica, busque se ela já existe e reutilize ou estenda (`.arkhe/code-rules.md` §2).
4. Siga o estilo, os nomes e o tratamento de erro dos arquivos vizinhos e as regras de `.arkhe/code-rules.md` §3–6.
5. Rode build, tipos, linter e só os testes da tarefa; corrija o código de produção pela saída.
6. Entregue no formato de `.arkhe/code-rules.md` §7.

## Não faça
- Não refatore, renomeie ou formate arquivos fora da tarefa.
- Não escreva código especulativo para o futuro (exceção: retrabalho conhecido da próxima tarefa, declarado na entrega).
- Não adicione dependência não aprovada no planejamento.
- Não faça commit direto na branch principal.

## Pronto quando
- Compila e executa sem erro de sintaxe ou tipo.
- Requisitos e contratos da tarefa implementados por inteiro.
- Testes da tarefa e funcionalidades vizinhas seguem passando.
