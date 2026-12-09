# Arkhe

**Vibe coding na experiência. Engenharia de software no processo.**

Arkhe é uma pasta que você coloca no seu projeto para que qualquer agente de IA (Codex, Claude Code, Cursor, OpenCode, Gemini CLI, Antigravity) trabalhe com método: entende o estado atual, separa tarefas, valida o que fez e documenta. Não é uma IA, não tem servidor, não precisa instalar nada e não vira dependência do seu software.

## Como usar

Na raiz do **seu projeto** (qualquer pasta que seja um repositório Git):

```bash
git clone https://github.com/Elliton-Luis/arkhe.git arkhe
sh arkhe/install.sh            # Linux, macOS, WSL ou Git Bash
arkhe\install.cmd              # Windows (PowerShell ou CMD), usa o sh do Git for Windows
```

O instalador (idempotente, sem commit/push):

- adiciona `arkhe/` ao `.gitignore` do projeto;
- pergunta qual IA você vai usar (ou aceita `--ai agents,claude,gemini,cursor,all` / `arquivo:<caminho.md>`) e cria/atualiza o arquivo de entrada correspondente (`AGENTS.md`, `CLAUDE.md` + `.claude/skills/`, `GEMINI.md`, `.cursor/rules/arkhe.mdc`, etc.);
- cria `docs/arkhe/` na raiz: a **memória do projeto** (estado, decisões, tarefas), versionada com o seu código. Nunca sobrescreve o que já existe;
- não altera nenhum arquivo do próprio Arkhe: para atualizar, basta `git pull` dentro de `arkhe/`.

**Privacidade do histórico:** a pasta `arkhe/` fica fora do Git do seu projeto. Os commits de quem mantém o Arkhe ficam só em `arkhe/.git`, na sua máquina, e servem apenas para o `git pull` de atualização; eles nunca entram no histórico nem no GitHub do seu projeto.

Depois, **abra `arkhe/painel.html`** no navegador (duplo clique, offline), escolha o que quer fazer na tela **Início** e cole o prompt gerado no seu agente. Ou fale direto com o agente: ele lê o `AGENTS.md` da raiz.

## O que cada parte faz

| Parte | Função |
| :--- | :--- |
| `painel.html` + `panel/` | Painel offline: **Início** (assistente passo a passo que gera prompts) e **Meu projeto** (Resumo, Tarefas, Documentos e Histórico). O HTML só carrega os arquivos de `panel/` (estilos e scripts, um por responsabilidade). |
| `AGENTS.md` + `.agents/skills/` | Protocolo de entrada e 16 skills carregadas só quando necessárias. |
| `.arkhe/` | Core do processo: protocolo, regras, schemas, modelos e a semente da memória (`seed/`). |
| `docs/arkhe/` (no seu projeto) | Memória enxuta e versionada: estado, decisões, tarefas (`tasks/ARK-XXX.json`), specs e diário (só marcos). As métricas o painel calcula das transições das tarefas. |
| `docs/` | Modelos de documentação viva. A documentação real do seu projeto é escrita em `docs/` na **raiz do projeto**, fora do Arkhe. |
| `install.sh` / `install.cmd` | Configura `.gitignore`, o arquivo de entrada da IA e `docs/arkhe/` do projeto. |

## Os seis modos do painel

Criar projeto · Criar/modificar funcionalidade · Corrigir problema · Entender o projeto · Check-up antes de publicar · Retomar o desenvolvimento.

Veja prompts reais gerados em [`examples/`](./examples/README.md).

## Para o painel mostrar o seu projeto

- Abra o menu `⋯` → **Carregar pasta do projeto…** no painel e escolha a raiz do projeto, **ou**
- rode `node arkhe/scripts/sync-arkhe.mjs` (gera `arkhe/.arkhe/snapshot.js`, arquivo local fora do Git; só precisa do Node). Ele também avisa quando as skills copiadas em `.claude/skills/` ficaram para trás depois de um `git pull` do Arkhe.

## Validar o Arkhe

```bash
node tests/run-tests.mjs
```

Testa o motor de prompts, a lógica do painel (métricas, filtro de pastas) e a consistência de skills, links, JSONs, exemplos e diagramas. Sem dependências. Depois de mudar o motor de prompts, rode `node scripts/build-examples.mjs` para regenerar `examples/`.

## Compatibilidade (o que foi e não foi verificado)

`AGENTS.md` é o ponto de entrada comum. Claude Code lê `CLAUDE.md` e usa `.claude/skills/` (criadas por `install.sh --ai claude`; rode de novo após atualizar o Arkhe). Cursor usa `.cursor/rules/arkhe.mdc`. **Não foi testado com cada agente real**; quando a descoberta automática falhar, peça ao agente para ler `AGENTS.md`. Sem acesso a arquivos (chat web): veja [`docs/limitations-no-fs.md`](./docs/limitations-no-fs.md).

## Créditos e licença

MIT. Inspirações de `grill-me` e `caveman` em [`NOTICE.md`](./NOTICE.md).
