---
name: tdd
description: Projeta e executa testes orientados a comportamento e contratos, priorizando regras criticas e testes de regressao sem jamais enfraquecer assercoes para forcar aprovacao.
---

# Skill: tdd

## Descrição precisa
Garante correção comportamental por meio de testes automatizados focados em contratos públicos, regras de negócio, fluxos críticos e prevenção de regressões.

## Condições de acionamento
- Implementação de regras de negócio, cálculos, parsing, autenticação/autorização, persistência ou invariantes críticas.
- Correção de qualquer bug reproduzível (teste de regressão obrigatório).
- Tarefas `moderadas` e `criticas`.

## Objetivo
Fornecer evidência objetiva e repetível de que o sistema cumpre os critérios de aceitação e resiste a regressões.

## Entradas necessárias
- Critérios de aceitação da tarefa `ARK-XXX.json` e especificação em `.arkhe/specs/`.
- Ferramental de testes existente no projeto (ou stdlib da linguagem quando zero-dependência).

## Procedimento
1. Escreva primeiro (ou antes de concluir cada unidade lógica) testes baseados no comportamento observável e nos contratos — não em detalhes internos frágeis.
2. Cubra caminho feliz, limites/fronteiras e casos excepcionais definidos na especificação.
3. Para bugs: crie um teste que **falha** reproduzindo o bug antes da correção e **passa** após a correção.
4. Execute a suíte de testes real no terminal e colete os números exatos (`tests_passed` e `tests_total`) para registrar na tarefa JSON.
5. Em módulos de risco elevado (cálculos financeiros, segurança, permissões), caso o projeto possua ferramenta adequada de teste de mutação configurada, utilize-a para verificar a força das asserções.

## Resultado esperado
- Testes automatizados determinísticos, rápidos e aprovados, com contagem real registrada nas métricas da tarefa.

## Critérios de conclusão
- Critérios de aceitação críticos possuem cobertura automatizada verificada.
- Nenhum teste pré-existente quebrou.
- Resultado real registrado como `Testado e aprovado` (com comando executado) ou limitação honesta documentada como `Não testado`.

## Restrições
- **Proibido** apagar, pular (`skip`) ou enfraquecer asserções de um teste válido apenas para fazer o código passar.
- Não teste mocks triviais que apenas espelham a implementação interna sem validar comportamento real.
- Nunca declare testes aprovados sem tê-los executado de fato.
