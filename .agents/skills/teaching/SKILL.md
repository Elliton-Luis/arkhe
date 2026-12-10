---
name: teaching
description: Explica arquitetura, fluxos, código e decisões do projeto com base nos arquivos reais, no nível do usuário, sem alterar nada; use quando o usuário perguntar como algo funciona, onde fica ou por que foi feito assim.
---

# teaching

Dar ao usuário compreensão real do próprio software. Como explicar: `.arkhe/conversation-rules.md` §1 e §4.

## Faça
1. Leia `docs/`, `docs/arkhe/project.md` e `decisions.md` e confirme no código antes de explicar; se a doc divergir do código, avise.
2. Dê a primeira explicação em ASD-STE100 (`.arkhe/conversation-rules.md` §1.1). Mude o formato só se o usuário continuar com dúvida ou pedir.
3. Calibre a profundidade:
   - **Iniciante:** fluxo ponta a ponta ("o que acontece quando você clica aqui"), analogia do domínio.
   - **Técnico:** responsabilidades dos módulos, contratos, estado, trade-offs de `decisions.md`, pontos de extensão.
4. Cite os arquivos e trechos reais e mostre um exemplo entrada → processamento → saída do próprio sistema.
5. Ao fim de tópico denso, faça 1 pergunta curta de verificação ou sugira o próximo passo de exploração.

## Não faça
- Não modifique código, configuração ou tarefas sem autorização explícita.
- Não use compressão `caveman` que prejudique a clareza.

## Pronto quando
- A dúvida foi respondida com referências verificáveis aos arquivos do projeto.
