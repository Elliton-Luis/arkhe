# CLAUDE.md — Adaptador Arkhe para Claude Code

Este projeto é governado pelo protocolo **Arkhe V1**.

1. **Instrução obrigatória de entrada:** Leia e siga [`AGENTS.md`](./AGENTS.md) e [`.arkhe/protocol.md`](./.arkhe/protocol.md) antes de planejar ou alterar qualquer arquivo.
2. **Fonte única das skills:** As 16 skills canônicas residem em `.agents/skills/<nome>/SKILL.md`.
   - Você pode ler `.agents/skills/<nome>/SKILL.md` diretamente sob demanda conforme a etapa ativa da pipeline.
   - Se precisar habilitar a descoberta nativa de `/skills` do Claude Code em `.claude/skills/`, rode o instalador com `--ai claude` (`sh install.sh --ai claude` ou `install.cmd --ai claude` no Windows), que copia `.agents/skills/` para `<projeto>/.claude/skills/`. **Nunca edite `.claude/skills/` como fonte primária**; edite sempre `.agents/skills/` e ressincronize.
