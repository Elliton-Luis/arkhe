---
name: caveman
description: Reduz desperdicio de tokens eliminando prolixidade, preambulos e repeticoes na comunicacao e nos resumos, preservando 100% da precisao tecnica, identificadores, contratos e alertas.
---

# Skill: caveman

> Inspirada nos princípios de economia de tokens de `JuliusBrussee/caveman` (Apache-2.0 / MIT — ver `NOTICE.md`), adaptada de forma limpa e sem proxies, hooks ou extensões externas.

## Descrição precisa
Disciplina de concisão operacional para respostas do agente, handoffs de subagentes e registros internos, cortando gordura textual sem perder substância técnica.

## Condições de acionamento
- Execução rotineira de tarefas técnicas, relatórios de progresso, resumos de subagentes e registros em `state.md` / `journal/`.
- Solicitação explícita de respostas curtas ou economia máxima de tokens.

## Objetivo
Minimizar consumo de tokens de saída e poluição da janela de contexto mantendo total exatidão de engenharia.

## Entradas necessárias
- Conteúdo técnico, diagnóstico, plano ou resultado a ser comunicado ou registrado.

## Procedimento
1. Elimine saudação, elogios ("Ótima pergunta!"), recapitulação do prompt do usuário, transições vazias e conclusões genéricas.
2. Responda com estrutura direta: ação executada/diagnóstico → arquivos e identificadores exatos → evidência de validação → pendência (se houver).
3. Em resumos de subagentes e entradas de `state.md`/`journal/`, use frases curtas e fatos verificáveis em vez de narrativa prosaica.
4. **Desative ou suavize automaticamente a compressão** nos três cenários onde brevidade excessiva causa dano:
   - Explicações didáticas (`teaching`) ou comunicação com usuário leigo que precisa de contexto.
   - Alinhamento de decisões arquiteturais ou de produto críticas (`grill-me` / trade-offs).
   - Alertas de segurança (`security`), operações irreversíveis ou falhas bloqueantes.

## Resultado esperado
- Comunicação densa em informação útil e enxuta em palavras descartáveis.

## Critérios de conclusão
- Nenhum identificador de arquivo, símbolo de código, contrato, comando de reprodução, status de teste ou alerta de risco foi omitido.
- Texto livre de preenchimento retórico desnecessário.

## Restrições
- Nunca instale proxies, hooks de CLI, plugins ou dependências externas para comprimir contexto.
- Nunca sacrifique correção gramatical básica ou clareza a ponto de gerar ambiguidade na instrução ao usuário.
