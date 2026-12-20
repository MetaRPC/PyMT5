# 🗺️ Mapa do Projeto PyMT5

> O projeto inteiro como uma única árvore anotada, com links. **Os links apontam para as *visões gerais* das seções, nunca para páginas de métodos individuais** — abra uma visão geral para detalhar seus métodos.

---

## 🧱 As três camadas

O PyMT5 é construído em três camadas desacopladas. Seu código pode entrar em qualquer nível.

| Camada | Fonte | O que faz | Visão geral |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | Conveniência sobre a Service: dimensionamento por risco, normalização de preço/volume, métodos auxiliares de deslocamento por pontos, fechamento/cancelamento em lote. | [Visão geral do MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | Facade tipado: assinaturas limpas que retornam dados Python prontos (sem proto puro). O que a maioria do código usa. | [Visão geral do MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | gRPC de baixo nível: request/reply proto, connect/sessão, reconexão automática, streaming. Todo o resto é construído sobre ela. | [Visão geral do MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
Seu código  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  gateway MetaRPC → terminal MT5
```

---

## 🌳 Árvore do repositório

- **`PyMT5/`** — raiz do repositório (projeto de exemplos/demo; o próprio SDK é o pacote importável `pymt5`)
  - **`src/pymt5/`** — o pacote que você `import`
    - `mt5_service.py` — fonte da **Camada 2** → [Visão geral do MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — fonte da **Camada 3** → [Visão geral do MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — camada gRPC de baixo nível
    - `mt5_account.py` — fonte da **Camada 1** → [Visão geral do MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`, auxiliares de conexão e retry
    - `*_pb2.py` / `*_pb2_grpc.py` — stubs gRPC / protobuf gerados (o contrato puro)
  - **`examples/`** — demos executáveis (o menu numerado), iniciados a partir de `main.py`
    - `main.py` — menu interativo / executor de CLI → [Getting Started](GETTING_STARTED.md)
    - **`0_common/`** — auxiliares compartilhados (`demo_helpers.py`, `progress_bar.py`) + `settings.json` (suas credenciais do MT5) · protobuf inspector (16) → [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [Visão geral do MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [Visão geral do MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [Visão geral do MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [Visão geral das Estratégias](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [UserCode Sandbox](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — este site de documentação (veja o mapa abaixo)
  - **`tests/`** — testes unitários
  - `mkdocs.yml` — config do site de docs · `.github/workflows/` — CI

---

## 📚 Árvore da documentação

- **`docs/`**
  - [Home](../index.md) — página inicial
  - **`All_Guides/`** — os guias (Getting Started, Your First Project, Glossário, Sync vs Async, gRPC Streaming, ENUMs, Códigos de Retorno, …); navegue por eles na barra lateral esquerda ou no [site de docs](https://metarpc.github.io/PyMT5/)
  - **`MT5Account/`** — docs do gRPC de baixo nível → [visão geral](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(páginas por método internamente)*
  - **`MT5Service/`** — docs do facade tipado → [visão geral](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(páginas por método internamente)*
  - **`MT5Sugar/`** — docs da API de conveniência → [visão geral](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(páginas por método internamente)*
  - **`Strategies/`** — os cinco orquestradores → [visão geral](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(páginas por estratégia internamente)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — recursos e tema

> As pastas `MT5Account/`, `MT5Service/`, `MT5Sugar/` e `Strategies/` contêm páginas por método / por estratégia. Por design, este mapa aponta apenas para suas **visões gerais** — cada visão geral é o índice para suas próprias páginas de detalhe.

---

## 🎯 Qual camada você deve usar?

- **A maioria dos apps de trading → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).** O dimensionamento por risco e a normalização automática protegem você de rejeições por preço fora do mercado (off-quote) e volume inválido.
- **Execução personalizada → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).** Chamadas tipadas quando você gerencia seu próprio dimensionamento/normalização.
- **Controle em nível de protocolo → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).** Estruturas proto puras e streams.
