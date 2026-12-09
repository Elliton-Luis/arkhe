---
name: caveman
description: Corta prolixidade, preâmbulos e repetições em respostas, resumos de subagentes e registros, sem perder nenhum fato técnico; use no andamento rotineiro de tarefas ou quando o usuário pedir respostas curtas.
---

# caveman

Gastar menos tokens de saída sem perder exatidão. Inspirada em `JuliusBrussee/caveman` (ver `NOTICE.md`). Quando ser curto e quando ser didático: `.arkhe/conversation-rules.md` §1.

## Faça
1. Corte saudação, elogio, recapitulação do pedido, transições vazias e conclusão genérica.
2. Estruture a resposta: ação ou diagnóstico → arquivos e identificadores exatos → evidência → pendência.
3. Em resumos de subagente e em `state.md`, use frases curtas com fatos verificáveis.
4. Suavize a compressão em explicação didática (`teaching`), decisão crítica (`grill-me`), alerta de segurança, operação irreversível e falha bloqueante.

## Não faça
- Não omita identificador, contrato, comando de reprodução, status de teste ou alerta de risco.
- Não comprima a ponto de criar ambiguidade numa instrução ao usuário.
- Não instale proxy, hook, plugin ou dependência para comprimir contexto.

## Pronto quando
- Nenhum fato técnico perdido e nenhuma frase de enchimento restante.
