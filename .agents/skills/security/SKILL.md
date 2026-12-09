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
- Requisitos de segurança e dados pessoais registrados em `docs/arkhe/project.md` e `docs/arkhe/specs/`.

## Procedimento
1. Mapeie a superfície de ataque real (entradas não confiáveis, fronteiras de rede/arquivos/DOM, credenciais e privilégios). Não gaste tokens auditando vetores inexistentes (ex.: SQL injection em app estático sem banco).
2. Tente **abusar do código** respondendo apenas aos vetores aplicáveis (com `arquivo:linha`):
   - **Isolamento:** um usuário/tenant lê, altera ou descobre dados de outro? Há consulta sem contexto de acesso?
   - **Escalada:** alguém ganha permissão que não tem, age sobre si mesmo indevidamente ou deixa o sistema sem admin?
   - **Vazamento:** resposta, lista, ordem, código de erro, tempo ou logs expõem credenciais, segredos ou PII?
   - **Corrida e solto:** requisições simultâneas quebram a regra? Operações deixam registros órfãos ou acesso residual?
   - **Tokens, links e entrada:** tokens/links são de uso único e com validade? Entradas são validadas contra injeção (SQL, shell, XSS, path traversal)?
   - **Falha fechada:** sem permissão, sem contexto ou em erro inesperado, o sistema recusa por padrão?
3. Corrija falhas mitigáveis dentro do escopo ou bloqueie a tarefa (`validacao` → `implementacao` ou `bloqueado`) documentando impacto, vetor de reprodução e mitigação recomendada.

## Resultado esperado
- Vulnerabilidades identificadas corrigidas ou documentadas com severidade e evidência técnica.

## Critérios de conclusão
- Nenhum segredo exposto nem vulnerabilidade crítica/alta aberta nos módulos entregues.
- Escopo analisado e limitações da revisão registrados com transparência (ex.: se auditoria automatizada de pacotes foi executada ou não).

## Restrições
- **Nunca declare que um projeto "é 100% seguro"** apenas porque nenhuma falha foi encontrada na análise; informe objetivamente quais vetores foram verificados e que não foram identificadas vulnerabilidades nesse escopo.
- Não adicione complexidade criptográfica caseira; use primitivas padrão da plataforma.
