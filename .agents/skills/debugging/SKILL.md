---
name: debugging
description: Diagnostica falhas reproduzindo o erro, coletando evidencias, formulando hipoteses testaveis e isolando a causa raiz antes de modificar qualquer codigo.
---

# Skill: debugging

## Descrição precisa
Processo disciplinado de investigação e correção de defeitos baseado em evidências e isolamento de causa raiz, eliminando tentativas aleatórias ("chutes").

## Condições de acionamento
- Modo "Corrigir um problema" do painel ou relato de bug/erro pelo usuário.
- Falha inesperada em testes, build ou execução durante o desenvolvimento.

## Objetivo
Encontrar e corrigir a causa raiz exata do defeito na primeira intervenção limpa, prevenindo recorrência.

## Entradas necessárias
- Relato do sintoma, mensagem de erro, stack trace ou passos informados.
- Código dos módulos envolvidos e histórico recente pertinente.

## Procedimento
1. **Reproduza o problema** de forma consistente (via teste automatizado, comando CLI ou fluxo determinístico). Se não for reproduzível de imediato, colete evidências adicionais antes de editar código.
2. **Rastreie o fluxo de dados/execução** da entrada até o ponto exato onde o estado diverge do contrato esperado.
3. **Formule hipóteses explícitas** e teste uma variável por vez usando leitura cirúrgica, logs temporários ou testes mínimos.
4. **Confirme a causa raiz** (por que o estado inválido nasceu, não apenas onde o erro explodiu).
5. Remova qualquer instrumentação temporária de diagnóstico, aplique a correção mínima na causa raiz e adicione teste de regressão (`tdd`).
6. Verifique se módulos consumidores ou fluxos vizinhos sofreram regressão.

## Resultado esperado
- Causa raiz documentada, correção mínima aplicada e validada por teste de regressão ou reprodução objetiva.

## Critérios de conclusão
- O cenário que antes falhava agora passa de forma determinística.
- A suíte de testes existente continua aprovada.
- A causa raiz e a validação foram registradas na tarefa `ARK-XXX.json` (e no `journal/` se o bug for relevante).

## Restrições
- **Proibido** aplicar "correções especulativas" em cascata sem entender por que o erro ocorria.
- Não mascare sintomas silenciando exceções ou adicionando `try/catch` genérico que esconde dados corrompidos.
