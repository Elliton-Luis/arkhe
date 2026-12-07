---
name: security
description: Avalia a superficie de ataque real do projeto (autenticacao, autorizacao, segredos, validacao, injecoes, XSS, dependencias, dados pessoais e deploy) sem falsas promessas de seguranca absoluta.
---

# Skill: security

## Descrição precisa
Análise prática de segurança proporcional à superfície de ataque real do código e da configuração do projeto.

## Condições de acionamento
- Tarefas `criticas`.
- Qualquer alteração envolvendo autenticação, autorização, sessões, pagamentos, upload/leitura de arquivos, HTML dinâmico, SQL/comandos shell, APIs externas, dados pessoais (LGPD/PII) ou configuração de deploy.
- Modo "Realizar um check-up antes da publicação".

## Objetivo
Identificar, mitigar ou reportar vulnerabilidades exploráveis reais antes da entrega ou publicação.

## Entradas necessárias
- Arquivos alterados, pontos de entrada de dados externos, manifestos de dependências e configurações de ambiente.
- Requisitos de segurança e dados pessoais registrados em `.arkhe/project.md` e `.arkhe/specs/`.

## Procedimento
1. Mapeie a superfície de ataque real (entradas não confiáveis, fronteiras de rede/arquivos/DOM, credenciais e privilégios). Não gaste tokens auditando vetores inexistentes (ex.: SQL injection em app estático sem banco).
2. Verifique os vetores aplicáveis:
   - **Segredos:** chaves, senhas ou tokens hardcoded no código, histórico ou `.arkhe/`.
   - **Injeção e XSS:** interpolação insegura em SQL, shell, `eval`, `innerHTML` sem sanitização/escape, path traversal.
   - **AuthN / AuthZ:** controle de acesso quebrado (IDOR), ausência de verificação no servidor, tokens expostos.
   - **Dados pessoais:** coleta excessiva, logs vazando PII/credenciais, armazenamento desprotegido.
   - **Dependências e publicação:** pacotes desnecessários/suspeitos, CORS permissivo indevido, modo debug ativo em produção.
3. Corrija falhas mitigáveis dentro do escopo ou bloqueie a tarefa (`validacao` → `implementacao` ou `bloqueado`) documentando impacto, vetor de reprodução e mitigação recomendada.

## Resultado esperado
- Vulnerabilidades identificadas corrigidas ou documentadas com severidade e evidência técnica.

## Critérios de conclusão
- Nenhum segredo exposto nem vulnerabilidade crítica/alta aberta nos módulos entregues.
- Escopo analisado e limitações da revisão registrados com transparência (ex.: se auditoria automatizada de pacotes foi executada ou não).

## Restrições
- **Nunca declare que um projeto "é 100% seguro"** apenas porque nenhuma falha foi encontrada na análise; informe objetivamente quais vetores foram verificados e que não foram identificadas vulnerabilidades nesse escopo.
- Não adicione complexidade criptográfica caseira; use primitivas padrão da plataforma.
