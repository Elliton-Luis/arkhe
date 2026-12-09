---
name: frontend-design
description: Cria e mantém docs/design.md (tokens de cor, tipografia, espaçamento, componentes com estados, layout e acessibilidade) para telas consistentes e sem visual genérico; use só em projeto ou feature com interface sem design.md, ou em mudança visual global.
---

# frontend-design

Decidir o design uma vez num mini design system que toda tela segue. Não escreve CSS nem impõe framework.

## Faça
1. Se `docs/design.md` (em `paths.docs_dir`) já existe, não reabra: leia só as seções pertinentes. Sem interface, não use esta skill.
2. Leia `docs/arkhe/project.md` e `decisions.md`. Com UI existente, levante por busca as cores, fontes e espaçamentos em uso e consolide-os.
3. Pergunte no máximo 3 coisas via `grill-me`: tom visual, referência que o usuário gosta, prioridade mobile ou desktop. O que ficar sem resposta é delegado: decida e registre como inferência.
4. Escreva `docs/design.md` (≈ 1 página) com as seções de `## Formato`, valores concretos.
5. Mapeie os tokens uma vez no ponto central de tema da stack (variáveis CSS, tema do framework).
6. Registre em `decisions.md` as escolhas delegadas.

## Formato
- **Direção visual:** 2–3 frases de tom e o que evitar.
- **Tokens de cor:** primária, neutros (fundo, superfície, borda, texto), estados (erro, sucesso, aviso, info); contraste WCAG AA (≥ 4,5:1; ≥ 3:1 texto grande).
- **Tipografia:** família(s), escala fixa (ex.: 12/14/16/20/24/32) e pesos.
- **Espaçamento e forma:** escala (ex.: 4/8/12/16/24/32/48), raios, sombras.
- **Componentes base:** botão, campo, card, modal, lista/tabela, com estados normal, hover, foco, desabilitado, carregando, erro e vazio quando aplicáveis.
- **Layout:** breakpoints, largura máxima, mobile-first ou desktop-first.
- **Acessibilidade:** foco visível, `label` em todo campo, teclado, não depender só de cor.

## Não faça
- Não desenhe telas inexistentes nem biblioteca de componentes além do necessário.
- Não adicione framework de UI, ícones ou fontes externas sem autorização; prefira fontes do sistema.
- Não contradiga identidade visual existente ou exigida.
- Não aceite valor fora dos tokens como exceção silenciosa: atualize `design.md` deliberadamente.

## Pronto quando
- Todas as seções preenchidas ou `Não aplicável`, sem "a definir".
- Pares texto/fundo atendem ao contraste declarado.
- Nenhuma escolha delegada apresentada como pedido do usuário.
