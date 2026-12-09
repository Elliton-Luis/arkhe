# Exemplos

Arquivos gerados pelo próprio motor do painel (`panel/prompt-engine.js`). Cada `<nome>.respostas.json` gera o `<nome>.prompt.md` correspondente: depois de mudar o motor, rode `node scripts/build-examples.mjs` (os testes acusam exemplo desatualizado).

- [`novo-projeto.respostas.json`](./novo-projeto.respostas.json) — respostas exportadas; na tela de revisão do prompt, abra **Mais opções** → **Importar respostas** para carregá-las.
- [`novo-projeto.prompt.md`](./novo-projeto.prompt.md) — prompt resultante (campos vazios omitidos, decisões delegadas e "não aplicável" separadas).
- [`corrigir-problema.respostas.json`](./corrigir-problema.respostas.json) e [`corrigir-problema.prompt.md`](./corrigir-problema.prompt.md) — modo "Corrigir um problema".

Uso sem painel: diga ao agente "Siga o AGENTS.md e retome o desenvolvimento".
