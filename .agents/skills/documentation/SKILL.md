---
name: documentation
description: Mantém docs/, diagramas .excalidraw e docs/arkhe/state.md fiéis ao código real, atualizando só o que a mudança afetou; use ao concluir tarefa que altera arquitetura, módulos, fluxos, dados, contratos ou instruções de execução, e ao fechar um marco.
---

# documentation

Nenhum documento pode mentir sobre o código atual, e nada redundante é criado.

## Faça
1. Escreva no diretório de `paths.docs_dir` (`.arkhe/config.json`, normalmente `../docs`), usando os modelos de `docs/` da pasta do Arkhe.
2. Atualize só os documentos afetados (`architecture.md`, `data-model.md`, `modules/*.md`, `flows/*.md`, `contributing.md`), citando os caminhos reais do código.
3. Mudança estrutural (arquitetura, modelo de dados, fluxo crítico, dependências entre módulos, ciclo de vida de entidade): crie ou atualize o `.excalidraw` em `docs/diagrams/` conforme o schema de `docs/diagrams/README.md`, sem caixas sobrepostas.
4. Mantenha `docs/arkhe/state.md` compacto: estado atual, ponto exato de retomada, próximos passos, saúde dos testes.
5. Só em marco (fim de tarefa mãe/feature, decisão importante, release): nota enxuta em `docs/arkhe/journal/YYYY-MM-DD-<slug>.md`.
6. Rode `node scripts/sync-arkhe.mjs` se houver Node.

## Não faça
- Não reescreva documento intacto nem escreva no `journal/` a cada tarefa.
- Não apresente plano ou suposição como implementado.
- Não crie diagrama vazio, decorativo ou fictício.
- Não registre segredos, credenciais ou conversa integral.

## Pronto quando
- Todo arquivo e comando citado existe no repositório.
- Diagramas editados são JSON válido e legível.
- Mudanças estruturais refletidas em `docs/` e `state.md` com o ponto de retomada.
