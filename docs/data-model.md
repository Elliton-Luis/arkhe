# Modelo Lógico de Dados

> Caso o projeto não utilize persistência estruturada, registre aqui explicitamente: `Não aplicável a este projeto (sem persistência de domínio)` e explique onde o estado efêmero reside.

## 1. Visão Geral de Persistência
- **Mecanismo / Armazenamento:** `[A definir — ex.: SQLite, PostgreSQL, arquivos JSON locais, IndexedDB, Não aplicável]`
- **Tratamento de dados pessoais (LGPD/PII):** `[A definir — listar campos sensíveis, retenção e proteção]`

## 2. Entidades Principais

### Entidade: `[NomeDaEntidade]`
- **Arquivo / Schema no código:** `[caminho/real]`
- **Ciclo de vida / Estados:** `[ex.: rascunho -> ativo -> arquivado]`

| Atributo | Tipo Lógico | Obrigatório | Regra / Invariante |
| :--- | :--- | :--- | :--- |
| `id` | Identificador único | Sim | Imutável após criação |

## 3. Relacionamentos e Integridade
- Descreva cardinalidades (`1:1`, `1:N`, `N:M`), chaves estrangeiras e comportamento de exclusão/cascata.
