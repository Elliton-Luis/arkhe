---
name: debugging
description: Diagnostica falhas reproduzindo o erro, testando hipóteses e isolando a causa raiz antes de mudar código; use em relato de bug ou falha inesperada de teste, build ou execução.
---

# debugging

Corrigir a causa raiz na primeira intervenção limpa, sem chutes.

## Faça
1. Parta do sintoma, mensagem de erro, stack trace ou passos informados e reproduza de forma consistente (teste, comando ou fluxo determinístico). Sem reprodução, colete mais evidência antes de editar.
2. Rastreie o fluxo da entrada até o ponto onde o estado diverge do contrato.
3. Formule hipóteses explícitas e teste uma variável por vez (leitura cirúrgica, log temporário, teste mínimo).
4. Confirme por que o estado inválido nasceu, não só onde explodiu.
5. Remova a instrumentação temporária, aplique a correção mínima na causa e adicione teste de regressão que falha sem ela (`tdd`).
6. Verifique consumidores e fluxos vizinhos.
7. Registre causa raiz e validação na tarefa `ARK-XXX.json`.

## Não faça
- Não aplique correções especulativas em cascata.
- Não mascare sintoma silenciando exceção ou com `try/catch` genérico.

## Pronto quando
- O cenário que falhava passa de forma determinística e os testes existentes seguem verdes.
- Causa raiz e evidência registradas na tarefa.
