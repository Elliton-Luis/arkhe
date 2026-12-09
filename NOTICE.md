# Atribuições e Licenças de Referências Upstream (`NOTICE.md`)

O **Arkhe V1** é uma implementação original e autocontida. Duas de suas 16 skills (`.agents/skills/grill-me/SKILL.md` e `.agents/skills/caveman/SKILL.md`) foram escritas em português para o protocolo Arkhe inspirando-se nos conceitos operacionais dos projetos open-source abaixo. Nenhum código binário, CLI, proxy, hook ou extensão externa desses repositórios é instalado ou executado pelo Arkhe.

---

## 1. Grill Me (`grill-me`)

- **Repositório upstream principal:** `https://github.com/mattpocock/skills` (`grill-me/SKILL.md`, referência `main` / 2025–2026) e coleção complementar `https://github.com/JuliusBrussee/skills` (`skills/grill-me/SKILL.md`).
- **Conceitos reutilizados/adaptados:** Entrevista de estresse de requisitos com uma pergunta por vez, recomendação padrão para cada pergunta e inspeção prévia do repositório antes de questionar o usuário.
- **Licença upstream (`mattpocock/skills`):** MIT License.

```text
MIT License

Copyright (c) Matt Pocock

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
```

---

## 2. Caveman (`caveman`)

- **Repositório upstream:** `https://github.com/JuliusBrussee/caveman` (referência série `v3.x`, 2026).
- **Conceitos reutilizados/adaptados:** Disciplina de compressão textual para economia de tokens de saída preservando identificadores técnicos, código, contratos e desativação automática da compressão em contextos críticos/segurança.
- **Licença upstream (`JuliusBrussee/caveman`):** Apache License, Version 2.0 (versões anteriores a v3.0.0 sob MIT License).

```text
Copyright (c) Julius Brussee

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
```
