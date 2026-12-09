---
name: documentation
description: Mantem a documentacao viva (docs/, diagramas .excalidraw, state.md e journal/) sincronizada com o codigo real, atualizando apenas artefatos afetados com base em evidencias.
---

# Skill: documentation

## Descrição precisa
Mantém a memória viva e os diagramas editáveis do projeto fiéis ao código real, garantindo navegabilidade para humanos e agentes.

## Condições de acionamento
- Conclusão de tarefa que cria/altera arquitetura, módulos, fluxos de funcionalidades, modelo de dados, pontos de entrada ou instruções de execução/teste.
- Fechamento de marcos de desenvolvimento.

## Objetivo
Assegurar que nenhum documento ou diagrama em `docs/` (incluindo `docs/arkhe/`) minta sobre o código atual, sem gerar documentação redundante.

## Entradas necessárias
- Código real dos módulos alterados, tarefa `ARK-XXX.json` e `docs/arkhe/decisions.md`.
- Arquivos existentes em `docs/`, `docs/arkhe/state.md` e `docs/diagrams/README.md`.

## Procedimento
0. Escreva a documentação do projeto no diretório indicado por `paths.docs_dir` de `.arkhe/config.json` (normalmente `../docs`, na raiz do projeto, fora do Arkhe). Use os modelos de `docs/` da pasta do Arkhe.
1. Identifique **apenas** os documentos de `docs/` impactados pela mudança (`architecture.md`, `data-model.md`, `modules/*.md`, `flows/*.md`, `contributing.md`). Não reescreva documentos intactos.
2. Referencie sempre os caminhos reais dos arquivos de código correspondentes.
3. **Diagramas `.excalidraw`:** quando houver mudança estrutural relevante (arquitetura geral, modelo de dados, fluxo crítico, dependências entre módulos ou ciclo de vida de entidade), crie ou atualize o arquivo `.excalidraw` em `docs/diagrams/` seguindo o schema JSON válido documentado em `docs/diagrams/README.md`, com layout limpo, sem sobreposição de caixas e com conexões coerentes.
4. Atualize `docs/arkhe/state.md` mantendo-o compacto (estado presente, tarefa ativa/próximos passos, saúde dos testes).
5. Se a entrega representar um marco relevante, adicione uma nota enxuta em `docs/arkhe/journal/YYYY-MM-DD-<slug>.md`.
6. Se disponível no ambiente, execute o sincronizador (`scripts/sync-arkhe.mjs`) para atualizar `.arkhe/snapshot.js` do painel.

## Resultado esperado
- Documentação viva, diagramas `.excalidraw` pertinentes e `state.md` 100% alinhados ao código verificado.

## Critérios de conclusão
- Todas as referências a arquivos e comandos citados na documentação existem no repositório.
- Diagramas `.excalidraw` criados/editados são JSONs válidos e legíveis.
- Mudanças estruturais estão refletidas em `docs/`.

## Restrições
- **Proibido** apresentar suposições ou planos futuros como se já estivessem implementados.
- **Proibido** gerar diagramas `.excalidraw` vazios, decorativos ou fictícios apenas para preencher pastas.
- Nunca registre segredos, credenciais ou conversas integrais de chat na documentação ou no diário.
