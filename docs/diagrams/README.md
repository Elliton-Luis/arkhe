# Diagramas Editáveis (`.excalidraw`)

Os diagramas do projeto utilizam o formato aberto JSON do **Excalidraw** (`.excalidraw`). Eles podem ser visualizados diretamente na aba **Documentation** do `painel.html` (offline) ou editados em qualquer instância local/web do Excalidraw e extensões de editor (VS Code / Cursor Excalidraw extension).

## Quando Criar ou Atualizar Diagramas

Gere diagramas **somente quando agregarem clareza real** ao projeto:
- `system-architecture.excalidraw` — Arquitetura geral e fronteiras externas.
- `data-model.excalidraw` — Modelo lógico de dados (quando houver múltiplas entidades relacionadas).
- `flow-<nome>.excalidraw` — Fluxos de funcionalidades críticas ou assíncronas.
- `module-deps.excalidraw` — Grafo de dependências entre módulos (em sistemas modulares médios/grandes).
- `lifecycle-<entidade>.excalidraw` — Máquinas de estado / ciclos de vida importantes.

> **Regra:** Nunca crie arquivos `.excalidraw` vazios ou fictícios apenas para preencher diretório.

## Contrato JSON Mínimo Válido para Agentes

Para economizar tokens e evitar desalinhamento visual ao gerar `.excalidraw`:
1. Use grade espaçada (múltiplos de `20px`; distância mínima de `60px` a `100px` entre caixas).
2. Dimensione a largura (`width`) das caixas proporcionalmente ao texto (`~9px` por caractere + `32px` de margem interna).
3. Use elementos `rectangle`, `ellipse` ou `diamond` para nós, elementos `text` centralizados nas coordenadas da caixa e elementos `arrow` com `points: [[0, 0], [dx, dy]]` ligando as bordas exatas.
4. Estrutura raiz obrigatória:
   ```json
   {
     "type": "excalidraw",
     "version": 2,
     "source": "https://excalidraw.com",
     "elements": [],
     "appState": { "viewBackgroundColor": "#ffffff", "gridSize": 20 },
     "files": {}
   }
   ```
