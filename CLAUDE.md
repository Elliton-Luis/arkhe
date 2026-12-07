# CLAUDE.md — Adaptador Arkhe para Claude Code

Este projeto é governado pelo protocolo **Arkhe V1**.

1. **Instrução obrigatória de entrada:** Leia e siga [`AGENTS.md`](./AGENTS.md) e [`.arkhe/protocol.md`](./.arkhe/protocol.md) antes de planejar ou alterar qualquer arquivo.
2. **Fonte única das skills:** As 13 skills canônicas residem em `.agents/skills/<nome>/SKILL.md`.
   - Você pode ler `.agents/skills/<nome>/SKILL.md` diretamente sob demanda conforme a etapa ativa da pipeline.
   - Se precisar habilitar a descoberta nativa de `/skills` do Claude Code em `.claude/skills/`, clone/sincronize `.agents/skills/*` para `.claude/skills/` (ex.: `node scripts/sync-arkhe.mjs --sync-claude`, `cp -R .agents/skills/. .claude/skills/` no Linux/macOS ou `Copy-Item -Recurse -Force .agents/skills\* .claude\skills\` no PowerShell). **Nunca edite `.claude/skills/` como fonte primária**; edite sempre `.agents/skills/` e ressincronize.
