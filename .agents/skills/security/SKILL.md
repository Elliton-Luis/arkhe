---
name: security
description: Avalia a superfície de ataque real (auth, autorização, segredos, validação de entrada, injeções, XSS, dependências, dados pessoais, deploy) sem prometer segurança absoluta; use em tarefa crítica, em mudança que toque esses pontos ou no check-up antes de publicar.
---

# security

Encontrar e mitigar ou reportar vulnerabilidades exploráveis antes da entrega.

## Faça
1. Leia os arquivos alterados, as entradas de dados externos, os manifestos de dependências, a config de ambiente e os requisitos de segurança/PII em `docs/arkhe/project.md` e `docs/arkhe/specs/`.
2. Mapeie a superfície real: entradas não confiáveis, fronteiras de rede, arquivos e DOM, credenciais e privilégios. Ignore vetores que não existem no projeto.
3. Tente abusar do código nos vetores aplicáveis, citando `arquivo:linha`:
   - **Isolamento:** um usuário/tenant lê, altera ou descobre dados de outro? Consulta sem contexto de acesso?
   - **Escalada:** alguém ganha permissão indevida, age sobre si mesmo indevidamente ou deixa o sistema sem admin?
   - **Vazamento:** resposta, ordem, código de erro, tempo ou logs expõem segredo ou PII?
   - **Corrida e resíduo:** requisições simultâneas quebram a regra? Sobram registros órfãos ou acesso residual?
   - **Tokens, links e entrada:** uso único e validade? Entrada validada contra SQL, shell, XSS, path traversal?
   - **Falha fechada:** sem permissão, sem contexto ou em erro, o sistema recusa por padrão?
4. Corrija o que for mitigável no escopo; senão, transição `validacao` → `implementacao` ou `bloqueado` com impacto, reprodução e mitigação recomendada.
5. Registre o escopo analisado e as limitações (ex.: auditoria de pacotes rodada ou não).

## Não faça
- Não declare o projeto "100% seguro": diga quais vetores foram verificados.
- Não escreva criptografia caseira; use primitivas padrão da plataforma.

## Pronto quando
- Nenhum segredo exposto e nenhuma vulnerabilidade crítica/alta aberta nos módulos entregues.
- Escopo e limitações registrados.
