# Registro de Decisões (`decisions.md`)

> Registre aqui decisões arquiteturais, técnicas e de produto relevantes — inclusive **decisões delegadas ao agente** que foram inferidas. Nunca contradiga requisitos explícitos do usuário.

## Formato Padrão

```markdown
### ADR-XXX: [Título curto da decisão]
- **Data:** YYYY-MM-DD
- **Origem:** [Definido pelo usuário | Delegado ao agente (inferência) | Restrição externa]
- **Status:** [Aceita | Substituída por ADR-YYY]
- **Contexto:** [Qual problema ou escolha precisava ser resolvido]
- **Decisão:** [O que foi escolhido objetivamente]
- **Justificativa e Trade-offs:** [Por que esta opção e o que deixamos de ganhar]
- **Arquivos / Módulos afetados:** [Caminhos relevantes]
```

---

### ADR-000: Adoção do Scaffolding Arkhe V1
- **Data:** 2026-12-06
- **Origem:** Definido pelo usuário
- **Status:** Aceita
- **Contexto:** Necessidade de conduzir o desenvolvimento assistido por IA com previsibilidade, memória persistente, tarefas rastreáveis em JSON e baixo desperdício de tokens, sem acoplar o software final a nenhum framework ou plataforma.
- **Decisão:** Manter o core do Arkhe em `arkhe/` (ignorado pelo Git) e a memória do projeto (estado, decisões, tarefas Kanban, specs, diário e métricas) em `docs/arkhe/`, versionada junto com o código; `arkhe/.agents/skills/` é a fonte única das skills.
- **Justificativa e Trade-offs:** Mantém zero dependências de runtime na aplicação desenvolvida e total portabilidade entre agentes (Codex, Claude Code, Cursor, OpenCode, Gemini CLI, Antigravity) e sistemas operacionais.
- **Arquivos / Módulos afetados:** `AGENTS.md`, `docs/arkhe/`, `arkhe/`.
