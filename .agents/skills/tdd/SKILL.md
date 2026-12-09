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
- Critérios de aceitação da tarefa `ARK-XXX.json` e especificação em `docs/arkhe/specs/`.
- Ferramental de testes existente no projeto (ou stdlib da linguagem quando zero-dependência).

## Procedimento
1. Escreva primeiro testes baseados no comportamento observável e nos contratos — um teste prova uma coisa, com nome descritivo da regra (`test_<o_que>_<quando>_<resultado>`), em três blocos (**Prepara → Executa → Confere**), sem `if`/laços escondidos e com **valores literais esperados à vista** (não importe constantes da produção para não concordar com o bug).
2. Cubra os edge cases essenciais: **limites dos dois lados** (`n` e `n+1`), **vazios** (`""`, `null`, `[]`), **recusa conferindo persistência** ("nada mudou"), **negativo junto do positivo** e **isolamento entre usuários/tenants** quando aplicável.
3. Para bugs: crie um teste determinístico que **falha** reproduzindo o bug antes da correção e **passa** após a correção.
4. Rode **apenas os testes da tarefa** durante o desenvolvimento; execute a suíte inteira somente ao fechar a entrega ou quando mexer em núcleo compartilhado. Colete `tests_passed` e `tests_total` reais.
5. Em regras de negócio críticas, isolamento ou segurança, caso o projeto tenha ferramenta de mutação configurada, mate sobreviventes adicionando testes (nunca enfraquecendo asserções).

## Resultado esperado
- Testes automatizados determinísticos, rápidos e aprovados, com contagem real registrada nas métricas da tarefa.

## Critérios de conclusão
- Critérios de aceitação críticos possuem cobertura automatizada verificada.
- Nenhum teste pré-existente quebrou.
- Resultado real registrado como `Testado e aprovado` (com comando executado) ou limitação honesta documentada como `Não testado`.

## Restrições
- **Separação cega (quando houver subagentes):** o agente de testes não lê o código novo escrito para a tarefa; apenas os contratos e interfaces pré-existentes.
- **Proibido** apagar, pular (`skip`) ou enfraquecer asserções de um teste válido apenas para fazer o código passar.
- Não teste mocks triviais que apenas espelham a implementação interna sem validar comportamento real.
- Nunca declare testes aprovados sem tê-los executado de fato.
