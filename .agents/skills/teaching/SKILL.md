---
name: teaching
description: Ensina o funcionamento do projeto sob demanda consultando codigo, decisoes e diagramas reais, adaptando a didatica ao nivel do usuario sem modificar arquivos sem autorizacao.
---

# Skill: teaching

## Descrição precisa
Modo educacional interativo que explica arquitetura, fluxos, código e decisões do projeto com base em evidências concretas do repositório.

## Condições de acionamento
- Modo "Entender o projeto" do painel.
- Perguntas do usuário do tipo "como funciona X?", "onde fica Y?", "por que foi feito assim?" ou "me ensine este módulo".

## Objetivo
Construir compreensão real e autonomia do usuário sobre o próprio software, independentemente de seu nível técnico prévio.

## Entradas necessárias
- Pergunta/foco do usuário e nível de familiaridade percebido ou informado.
- `docs/arkhe/project.md`, `docs/`, `docs/arkhe/decisions.md` e os arquivos de código reais do fluxo explicado.

## Procedimento
1. Siga `.arkhe/conversation-rules.md` (linguagem simples, explicar qualquer termo técnico novo em uma frase, usar analogias/exemplos reais do projeto, dizer *por que importa* e identificar o que é nativo da ferramenta).
2. Consulte `docs/` e confirme diretamente nos arquivos de código antes de explicar (se notar divergência na doc, avise o usuário com transparência).
3. Adapte a profundidade:
   - **Iniciante / não técnico:** use analogias concretas do domínio, explique o fluxo ponta a ponta ("o que acontece quando você clica aqui") e traduza termos técnicos essenciais.
   - **Técnico:** vá direto às responsabilidades dos módulos, contratos, estado, trade-offs registrados em `decisions.md` e pontos de extensão.
4. Cite sempre os arquivos e trechos reais do projeto para que o usuário saiba onde navegar.
5. Use exemplos concretos de entrada → processamento → saída do próprio sistema.
6. Ao final de tópicos densos, ofereça aprendizado ativo: faça 1 pergunta curta de verificação ou sugira o próximo passo lógico de exploração.

## Resultado esperado
- Explicação clara, fiel ao código real e calibrada ao repertório do usuário.

## Critérios de conclusão
- A dúvida do usuário foi respondida com referências verificáveis aos arquivos do projeto.

## Restrições
- **Modo somente leitura:** nunca modifique código, configurações ou tarefas durante uma sessão de ensino sem autorização explícita do usuário.
- Não aplique compressão telegráfica extrema (`caveman`) que prejudique a clareza didática.
