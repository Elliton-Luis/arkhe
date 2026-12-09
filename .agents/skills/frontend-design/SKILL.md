---
name: frontend-design
description: Define a especificacao de design da interface (docs/design.md) com tokens de cor, tipografia, espacamento, componentes com estados, layout responsivo, acessibilidade e direcao visual, para telas consistentes e sem aparencia generica. Somente para tarefas com interface.
---

# Skill: frontend-design

## Descrição precisa
Cria e mantém `docs/design.md` (em `docs_dir` de `.arkhe/config.json`): um mini design system enxuto que toda tela do projeto segue. Não escreve CSS nem impõe framework.

## Condições de acionamento
- Novo projeto ou funcionalidade **com interface** (web, mobile, desktop) e `docs/design.md` ainda inexistente.
- Pedido explícito de mudança visual global (tema, marca, reorganização de layout).
- Nunca em tarefas sem interface (backend, CLI, scripts). Se `docs/design.md` já existe, **não reabra**: apenas leia as seções pertinentes.

## Objetivo
Evitar telas inconsistentes (cores, espaçamentos e componentes improvisados a cada pedido) e o visual genérico de IA, gastando a decisão de design uma única vez.

## Entradas necessárias
- `docs/arkhe/project.md` (público, plataformas, restrições) e `docs/arkhe/decisions.md`.
- Código de UI existente (tema, CSS/tokens, componentes) quando houver: **extraia o padrão real antes de propor um novo**.

## Procedimento
1. Se já houver UI, levante os valores em uso (cores, fontes, espaçamentos) via busca e consolide-os; não invente um design paralelo.
2. Pergunte ao usuário **no máximo 3 coisas** (via `grill-me`, uma por vez, com recomendação): tom visual, referência (site/app que gosta) e prioridade mobile ou desktop. O que não for respondido é **delegado**: decida e registre como inferência.
3. Escreva `docs/design.md` com, no máximo, estas seções:
   - **Direção visual:** 2–3 frases de tom (ex.: "sóbrio, denso, foco em dados") e o que evitar.
   - **Tokens de cor:** primária, neutros (fundo, superfície, borda, texto), estados (erro, sucesso, aviso, info). Texto sobre fundo com contraste WCAG AA (≥ 4,5:1; ≥ 3:1 para texto grande).
   - **Tipografia:** família(s) e escala fixa (ex.: 12/14/16/20/24/32) com pesos.
   - **Espaçamento e forma:** escala (ex.: 4/8/12/16/24/32/48), raios e sombras permitidos.
   - **Componentes base:** botão, campo, card, modal, lista/tabela — cada um com os estados normal, hover, foco, desabilitado, carregando, erro e vazio quando aplicáveis.
   - **Layout:** breakpoints, largura máxima e abordagem (mobile-first ou desktop-first).
   - **Acessibilidade mínima:** foco visível, `label` em todo campo, navegação por teclado, não depender só de cor.
4. Mapeie os tokens para a stack escolhida (variáveis CSS, tema do framework) **uma vez**, no ponto central de tema do projeto.
5. Registre em `docs/arkhe/decisions.md` (ADR) as escolhas de design delegadas ao agente.

## Resultado esperado
- `docs/design.md` curto (≈ 1 página) referenciado pelas tarefas de UI; implementação e `review` usam-no como contrato visual.

## Critérios de conclusão
- Todas as seções acima preenchidas ou marcadas `Não aplicável`, com valores concretos (sem "a definir").
- Pares de cor texto/fundo atendem ao contraste mínimo declarado.
- Nenhuma escolha delegada apresentada como pedido explícito do usuário.

## Restrições
- Não gere design para telas que não existem nem crie biblioteca de componentes além do necessário à tarefa.
- Não adicione dependências de UI (frameworks, ícones, fontes externas) sem autorização; prefira fontes do sistema por padrão.
- Não contradiga identidade visual existente ou exigida pelo usuário.
- Em tarefas seguintes, valores fora dos tokens exigem atualização deliberada de `docs/design.md`, nunca exceção silenciosa no código.
