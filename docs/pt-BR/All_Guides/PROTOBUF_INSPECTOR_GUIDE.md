# Protobuf Inspector - Explorador Interativo de Tipos

> **Utilitário interativo de desenvolvedor para explorar tipos, campos, enums e estruturas de dados protobuf do MT5 a partir da API gRPC do MT5**

---

## 🏛️ O Que Esta Ferramenta Faz

O Protobuf Inspector é uma **ferramenta interativa de linha de comando** que ajuda você a explorar a estrutura da API gRPC do MT5:

- Busca interativa por tipos, campos e enums
- Inspeção em tempo real das estruturas de mensagens protobuf
- Descoberta em nível de campo - encontre quais tipos contêm campos específicos
- Descoberta de tipo de campo - encontre campos pelo seu tipo de dado (double, string, enum, etc.)
- Exploração de valores de enum - veja todos os valores possíveis de um enum
- Rastreamento de uso de enum - encontre onde enums específicos são usados
- Navegação de tipos com filtros - liste tipos por categoria
- Exportação JSON - exporte estruturas de tipos para documentação
- Análise de estatísticas - tipos de campos, contagens de enums, métricas abrangentes

!!! note "Os números deste guia são um retrato ao vivo"
    As contagens e saídas de exemplo abaixo foram capturadas do pacote protobuf `MetaRpcMT5` atual. Elas **crescem conforme a API evolui**, então sua execução pode exibir totais diferentes — execute `stats` e os comandos você mesmo para ver os valores ao vivo. Os comandos e o fluxo de trabalho permanecem os mesmos.

---

## 🏁 Primeiros Passos

### Executando o Inspector

```bash
cd examples
python main.py inspect
```

Você verá um prompt interativo:

```
===========================================================
MT5 PROTOBUF TYPES INSPECTOR
===========================================================

  Discovered 216 protobuf message types
  Discovered 60 enum types

  Type 'help' to see available commands
  Type 'list' to see all types
===========================================================

>
```

---

## 🧰 Comandos Disponíveis

| Comando | Descrição | Exemplo |
|---------|-------------|---------|
| `list` ou `ls` | Mostra todos os tipos protobuf disponíveis | `list` |
| `list --request` | Mostra apenas os tipos Request | `list --request` |
| `list --reply` | Mostra apenas os tipos Reply | `list --reply` |
| `list --data` | Mostra apenas os tipos Data | `list --data` |
| `list --info` | Mostra apenas os tipos Info | `list --info` |
| `<TypeName>` | Inspeciona a estrutura de um tipo específico | `PositionInfo` |
| `search <text>` ou `find <text>` | Busca tipos que contêm o texto | `search Order` |
| `field <name>` | Encontra todos os tipos com um campo específico | `field ticket` |
| `findtype <type>` | Encontra todos os campos de um tipo específico | `findtype double` |
| `enum <name>` | Mostra todos os valores de um enum | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | Encontra onde um enum é usado | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | Exporta a estrutura de um tipo para JSON | `export PositionInfo` |
| `stats` | Mostra estatísticas detalhadas | `stats` |
| `help` ou `?` | Mostra a mensagem de ajuda | `help` |
| `exit` ou `quit` | Sai do inspector | `exit` |

---

## Exemplos Práticos

### Exemplo 1: Descobrir quais campos o PositionInfo possui

**Comando:**
```
> PositionInfo
```

**Saída:**
```
===========================================================
TYPE: PositionInfo
===========================================================
FIELDS (20):
-----------------------------------------------------------
  #  1 index                          : uint32
  #  2 ticket                         : uint64
  #  3 open_time                      : Timestamp
  #  4 volume                         : double
  #  5 price_open                     : double
  #  6 stop_loss                      : double
  #  7 take_profit                    : double
  #  8 price_current                  : double
  #  9 swap                           : double
  # 10 profit                         : double
  # 11 last_update_time               : Timestamp
  # 12 type                           : BMT5_ENUM_POSITION_TYPE
  # 13 magic_number                   : int64
  # 14 identifier                     : int64
  # 15 reason                         : BMT5_ENUM_POSITION_REASON
  # 16 symbol                         : string
  # 17 comment                        : string
  # 18 external_id                    : string
  # 19 position_commission            : double
  # 20 account_login                  : int64
```

---

### Exemplo 2: Descobrir quais tipos possuem o campo "ticket"

**Comando:**
```
> field ticket
```

**Saída:**
```
EXACT MATCH: field 'ticket' found in:
-----------------------------------------------------------
    1. DealHistoryData
    2. HistoryOrderInfo
    3. OnPositionProfitPositionInfo
    4. OnTradeHistoryDealInfo
    5. OnTradeHistoryOrderInfo
    6. OnTradeOrderInfo
    7. OnTradePositionInfo
    8. OpenedOrderInfo
    9. OrderCloseRequest
   10. OrderHistoryData
   11. OrderModifyRequest
   12. PositionInfo

PARTIAL MATCHES (field contains 'ticket'):
-----------------------------------------------------------
    1. MqlTradeRequest
    2. MqlTradeResult
    3. MqlTradeTransaction
    4. OnPositionsAndPendingOrdersTicketsData
    5. OpenedOrdersTicketsData
    6. PositionHistoryInfo
```

---

### Exemplo 3: Ver todos os valores do enum ORDER_TYPE

**Comando:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Saída:**
```
ENUM: ENUM_ORDER_TYPE_TF
===========================================================
  ORDER_TYPE_TF_BUY                        = 0
  ORDER_TYPE_TF_SELL                       = 1
  ORDER_TYPE_TF_BUY_LIMIT                  = 2
  ORDER_TYPE_TF_SELL_LIMIT                 = 3
  ORDER_TYPE_TF_BUY_STOP                   = 4
  ORDER_TYPE_TF_SELL_STOP                  = 5
  ORDER_TYPE_TF_BUY_STOP_LIMIT             = 6
  ORDER_TYPE_TF_SELL_STOP_LIMIT            = 7
  ORDER_TYPE_TF_CLOSE_BY                   = 8
```

---

### Exemplo 3a: Ver o enum ORDER_TYPE de eventos de streaming

**Comando:**
```
> enum SUB_ENUM_ORDER_TYPE
```

**Saída:**
```
ENUM: SUB_ENUM_ORDER_TYPE
===========================================================
  SUB_ORDER_TYPE_BUY                       = 0
  SUB_ORDER_TYPE_SELL                      = 1
  SUB_ORDER_TYPE_BUY_LIMIT                 = 2
  SUB_ORDER_TYPE_SELL_LIMIT                = 3
  SUB_ORDER_TYPE_BUY_STOP                  = 4
  SUB_ORDER_TYPE_SELL_STOP                 = 5
  SUB_ORDER_TYPE_BUY_STOP_LIMIT            = 6
  SUB_ORDER_TYPE_SELL_STOP_LIMIT           = 7
  SUB_ORDER_TYPE_CLOSE_BY                  = 8
```

**Nota:** Use os enums `SUB_ENUM_*` para eventos de streaming (on_trade, on_trade_transaction, etc.), e os enums `ENUM_*_TF` para funções de trading (order_send, order_modify, etc.).

---

### Exemplo 4: Encontrar todos os tipos relacionados a "Position"

**Comando:**
```
> search Position
```

**Saída:**
```
FOUND 16 TYPES MATCHING 'Position':
-----------------------------------------------------------
    1. OnPositionProfitData
    2. OnPositionProfitPositionInfo
    3. OnPositionProfitReply
    4. OnPositionProfitRequest
    5. OnPositionsAndPendingOrdersTicketsData
    6. OnPositionsAndPendingOrdersTicketsReply
    7. OnPositionsAndPendingOrdersTicketsRequest
    8. OnTradePositionInfo
    9. OnTradePositionUpdate
   10. PositionHistoryInfo
   11. PositionInfo
   12. PositionsHistoryData
   13. PositionsHistoryReply
   14. PositionsHistoryRequest
   15. PositionsTotalData
   16. PositionsTotalReply
```

---

### Exemplo 5: Mostrar todos os tipos disponíveis

**Comando:**
```
> list
```

**Saída:**
```
AVAILABLE PROTOBUF TYPES (216)
-----------------------------------------------------------

[Request] (64 types):
    1. AccountInfoDoubleRequest
    2. AccountInfoIntegerRequest
    3. AccountInfoStringRequest
    ...

[Reply] (60 types):
    1. AccountInfoDoubleReply
    2. AccountInfoIntegerReply
    ...

[Data] (61 types):
    1. AccountInfoDoubleData
    2. AccountSummaryData
    3. AllHistoryOrdersData
    ...

[Info] (12 types):
    1. HistoryOrderInfo
    2. MrpcMqlBookInfo
    3. OnEventAccountInfo
    4. OnPositionProfitPositionInfo
    5. OnTradeHistoryDealInfo
    ...

[Other] (19 types):
    1. ConnectStreamEvent
    2. EaLogRow
    3. MqlTradeResult
    ...
```

---

### Exemplo 6: Encontrar todos os campos double

**Comando:**
```
> findtype double
```

**Saída:**
```
FIELDS OF TYPE 'double' (228 fields):
===========================================================

  AccountInfoDoubleData:
    - requested_value

  AccountSummaryData:
    - account_balance
    - account_credit
    - account_equity

  DealHistoryData:
    - commission
    - fee
    - price
    - profit
    - stop_loss
    - swap
    - take_profit
    - volume

  PositionInfo:
    - position_commission
    - price_current
    - price_open
    - profit
    - stop_loss
    - swap
    - take_profit
    - volume

  ... (and more)
```

---

### Exemplo 7: Encontrar onde um enum é usado

**Comando:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Saída:**
```
ENUM 'ENUM_ORDER_TYPE_TF' USED IN (3 fields):
===========================================================

  MrpcMqlTradeRequest:
    - order_type

  OrderCalcMarginRequest:
    - order_type

  OrderCalcProfitRequest:
    - order_type
```

---

### Exemplo 8: Exportar um tipo para JSON

**Comando:**
```
> export PositionInfo
```

**Saída:**
```
TYPE: PositionInfo (JSON export)
===========================================================
{
  "type_name": "PositionInfo",
  "full_name": "mt5_term_api.PositionInfo",
  "fields": [
    {
      "number": 1,
      "name": "index",
      "type": "uint32",
      "label": "optional"
    },
    {
      "number": 2,
      "name": "ticket",
      "type": "uint64",
      "label": "optional"
    },
    {
      "number": 12,
      "name": "type",
      "type": "BMT5_ENUM_POSITION_TYPE",
      "label": "optional",
      "enum_name": "BMT5_ENUM_POSITION_TYPE",
      "enum_values": {
        "BMT5_POSITION_TYPE_BUY": 0,
        "BMT5_POSITION_TYPE_SELL": 1
      }
    },
    ...
  ]
}
```

---

### Exemplo 9: Mostrar estatísticas

**Comando:**
```
> stats
```

**Saída:**
```
PROTOBUF INSPECTOR STATISTICS
===========================================================

Message Types: 216 total
-----------------------------------------------------------
  Request         :  64 types
  Reply           :  60 types
  Data            :  61 types
  Info            :  12 types
  Other           :  19 types

Enum Types: 60 total
-----------------------------------------------------------
  Total enum values  : 644

  Top 5 largest enums:
    BMT5_ENUM_SYMBOL_INDUSTRY                : 152 values
    SymbolInfoDoubleProperty                 :  60 values
    SymbolInfoIntegerProperty                :  37 values
    EnumOpenTerminalChartWithEaChatPeriod    :  22 values
    BMT5_ENUM_DEAL_TYPE                      :  18 values

Field Types: 167 distinct types
-----------------------------------------------------------
  Top 10 most common field types:
    double               : 228 fields
    string               : 167 fields
    int64                :  66 fields
    error                :  62 fields
    int32                :  53 fields
    timestamp            :  49 fields
    uint64               :  43 fields
    bool                 :  36 fields
    uint32               :  24 fields
    bmt5_enum_order_type :   4 fields

Total Fields: 945
===========================================================
```

---

### Exemplo 10: Listar apenas os tipos Request

**Comando:**
```
> list --request
```

**Saída:**
```
REQUEST TYPES
-----------------------------------------------------------

[Request] (64 types):
    1. AccountInfoDoubleRequest
    2. AccountInfoIntegerRequest
    3. AccountInfoStringRequest
    4. AccountSummaryRequest
    5. AllHistoryOrdersRequest
    6. AttachEaRequest
    7. CheckConnectRequest
    8. ConnectByTokenRequest
    9. ConnectExRequest
   10. ConnectRequest
   11. MarketBookAddRequest
   12. MarketBookGetRequest
   13. OpenedOrdersRequest
   14. OrderCalcMarginRequest
   15. OrderCalcProfitRequest
   16. OrderCheckRequest
   17. OrderCloseRequest
   18. OrderModifyRequest
   19. OrderSendRequest
   20. SymbolInfoDoubleRequest
    ... (and more)
```

---

## 📦 Casos de Uso Comuns

### CASO DE USO 1: "Recebendo o erro 'field not found'"

**Problema:** Seu código lê `position.balance`, mas não funciona

**Solução:**
```
> field balance
```

**Resultado:** Mostra quais tipos realmente carregam um campo balance
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**Correção:** O balance fica na conta, não em uma posição — leia `AccountSummaryData.account_balance` (via `MT5Service.get_account_summary()` ou `MT5Sugar.balance`).

---

### CASO DE USO 2: "Quais campos o X possui?"

**Problema:** Você não sabe quais dados estão em `PositionInfo`

**Solução:**
```
> PositionInfo
```

**Resultado:** Mostra todos os 20 campos (ticket, type, symbol, profit, etc.)

---

### CASO DE USO 3: "Quais são os valores válidos de um enum?"

**Problema:** Você não sabe qual valor usar para `order_type`

**Solução:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Resultado:** Mostra todos os valores:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### CASO DE USO 4: "Preciso encontrar tipos relacionados a posições"

**Problema:** Explorando a API, você precisa ver todas as estruturas relacionadas a posições

**Solução:**
```
> search Position
```

**Resultado:** Mostra todos os 16 tipos com "Position" no nome

---

### CASO DE USO 5: "Quero navegar pelo que está disponível"

**Problema:** Novo na API, você quer explorar

**Solução:**
```
> list
```

**Resultado:** Mostra todos os tipos disponíveis, agrupados por categoria

---

### CASO DE USO 6: "Preciso de todos os campos de preço"

**Problema:** Você quer encontrar todos os campos relacionados a preço na API

**Solução:**
```
> findtype double
```

**Resultado:** Mostra todos os campos double (preços, volumes, lucros, etc.) agrupados por tipo

---

### CASO DE USO 7: "Onde este enum é usado?"

**Problema:** Você tem um enum e precisa saber quais tipos o usam

**Solução:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Resultado:** Mostra todos os tipos e campos que usam este enum

---

### CASO DE USO 8: "Gerar documentação"

**Problema:** Você precisa documentar a estrutura de um tipo para a equipe ou ferramentas externas

**Solução:**
```
> export PositionInfo
```

**Resultado:** Obtém a estrutura JSON completa com números de campo, tipos e valores de enum

---

## ℹ️ Estatísticas

Ao executar o inspector, ele fornece cobertura completa do pacote protobuf atual:

- **Total de Tipos de Mensagem:** 216 (todos os tipos de mensagem protobuf da API gRPC do MT5)
- **Total de Enums:** 60 (com 644 valores de enum)
- **Total de Campos:** 945 (em todos os tipos)
- **Tipos de Campo:** 167 tipos protobuf distintos
- **Cobertura:** 100% dos módulos gRPC do MT5 analisados

---

## Enums Importantes (Usados com Frequência)

| Nome do Enum | Descrição | Valores Comuns |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | Tipos de ordem (funções de trade) | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (9 valores) |
| `TMT5_ENUM_ORDER_TYPE` | Tipos de ordem (order_send) | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT, etc. (9 valores) |
| `SUB_ENUM_ORDER_TYPE` | Tipos de ordem (eventos de streaming) | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL, etc. (9 valores) |
| `BMT5_ENUM_POSITION_TYPE` | Direção da posição | BMT5_POSITION_TYPE_BUY, …_SELL (2 valores) |
| `BMT5_ENUM_ORDER_STATE` | Estados da ordem | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (10 valores) |
| `SUB_ENUM_DEAL_TYPE` | Tipos de negócio (streaming) | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL, etc. (18 valores) |
| `BMT5_ENUM_DEAL_REASON` | Motivo de execução do negócio | Client, Expert, SL, TP, Mobile (11 valores) |
| `BMT5_ENUM_POSITION_REASON` | Por que a posição foi aberta | Client, Mobile, Web, Expert, SL, TP, SO (7 valores) |
| `SymbolInfoDoubleProperty` | Propriedades de preço do símbolo | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (60 valores) |
| `SymbolInfoIntegerProperty` | Propriedades integer do símbolo | DIGITS, SPREAD, TRADE_MODE, etc. (37 valores) |
| `AccountInfoDoublePropertyType` | Propriedades double da conta | BALANCE, EQUITY, MARGIN, etc. (14 valores) |

**Nota:** Os prefixos dos nomes de enum indicam o contexto de uso:

- `TMT5_*` / `ENUM_*_TF` - enums de funções de trading (order_send, order_calc_*)
- `BMT5_*` - enums base do MT5 (posições, ordens, dados históricos, motivos)
- `SUB_*` - enums de subscription/streaming (eventos em tempo real)

---

## Recursos

| Recurso | Descrição |
|---------|-------------|
| **Busca sem distinção de maiúsculas/minúsculas** | `search Order` = `search order` |
| **Correspondência parcial de campo** | `field profit` encontra tanto `profit` quanto `take_profit` |
| **Categorização de tipos** | Mostra as tags `[Request]`, `[Reply]`, `[Data]`, `[Info]` |
| **Filtragem por categoria** | `list --request`, `list --reply`, etc. |
| **Busca por tipo de campo** | `findtype double` encontra todos os campos double |
| **Rastreamento de uso de enum** | `whereenum <name>` mostra onde o enum é usado |
| **Exportação JSON** | `export <TypeName>` gera JSON estruturado |
| **Estatísticas detalhadas** | `stats` mostra métricas abrangentes |
| **Indicadores de array** | Sufixo `[]` para campos repeated/array |
| **Números de campo protobuf** | Mostra o campo `#N` para cada campo |
| **Mensagens de erro inteligentes** | Sugere alternativas quando um tipo não é encontrado |

---

## Exemplo de Sessão Interativa

```bash
$ cd examples
$ python main.py inspect

===========================================================
MT5 PROTOBUF TYPES INSPECTOR
===========================================================

> search Order
FOUND 40 TYPES MATCHING 'Order':
-----------------------------------------------------------
    1. AllHistoryOrdersData
    2. HistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
    5. OpenedOrdersData
    6. OrderCalcMarginRequest
    7. OrderCheckRequest
    8. OrderCloseRequest
    9. OrderModifyRequest
   10. OrderSendRequest
   ...

> OpenedOrderInfo
===========================================================
TYPE: OpenedOrderInfo
===========================================================
FIELDS (24):
-----------------------------------------------------------
  #  1 index                          : uint32
  #  2 ticket                         : uint64
  #  3 price_current                  : double
  #  4 price_open                     : double
  #  5 stop_limit                     : double
  #  6 stop_loss                      : double
  #  7 take_profit                    : double
  #  8 volume_current                 : double
  #  9 volume_initial                 : double
  # 10 magic_number                   : int64
  # 11 reason                         : int32
  # 12 type                           : BMT5_ENUM_ORDER_TYPE
  # 13 state                          : BMT5_ENUM_ORDER_STATE
  # 14 time_expiration                : Timestamp
  # 15 time_setup                     : Timestamp
  # 16 time_done                      : Timestamp
  # 17 type_filling                   : BMT5_ENUM_ORDER_TYPE_FILLING
  # 18 type_time                      : BMT5_ENUM_ORDER_TYPE_TIME
  # 19 position_id                    : int64
  # 20 position_by_id                 : int64
  # 21 symbol                         : string
  # 22 external_id                    : string
  # 23 comment                        : string
  # 24 account_login                  : int64

> field magic
EXACT MATCH: field 'magic' found in:
-----------------------------------------------------------
    1. HistoryOrderInfo
    2. MqlTradeRequest
    3. OnTradeHistoryDealInfo
    4. OnTradeHistoryOrderInfo
    5. OnTradeOrderInfo
    6. OnTradePositionInfo
    7. PositionHistoryInfo

PARTIAL MATCHES (field contains 'magic'):
-----------------------------------------------------------
    1. MrpcMqlTradeRequest
    2. OpenedOrderInfo
    3. OrderHistoryData
    4. PositionInfo

> enum BMT5_ENUM_ORDER_STATE
===========================================================
ENUM: BMT5_ENUM_ORDER_STATE
===========================================================
  BMT5_ORDER_STATE_STARTED                 = 0
  BMT5_ORDER_STATE_PLACED                  = 1
  BMT5_ORDER_STATE_CANCELED                = 2
  BMT5_ORDER_STATE_PARTIAL                 = 3
  BMT5_ORDER_STATE_FILLED                  = 4
  BMT5_ORDER_STATE_REJECTED                = 5
  BMT5_ORDER_STATE_EXPIRED                 = 6
  BMT5_ORDER_STATE_REQUEST_ADD             = 7
  BMT5_ORDER_STATE_REQUEST_MODIFY          = 8
  BMT5_ORDER_STATE_REQUEST_CANCEL          = 9

> whereenum ENUM_ORDER_TYPE_TF
ENUM 'ENUM_ORDER_TYPE_TF' USED IN (3 fields):
===========================================================

  MrpcMqlTradeRequest:
    - order_type

  OrderCalcMarginRequest:
    - order_type

  OrderCalcProfitRequest:
    - order_type

> exit

[+] Goodbye!
```

---

## Detalhes de Implementação

O Protobuf Inspector usa reflection do Python para:

1. Registrar todos os tipos protobuf na inicialização
2. Construir índices em memória para:
   - Mapeamento de nomes de campo → Tipos
   - Mapeamento de tipos de campo → Campos
   - Mapeamento de nomes de enum → Uso
3. Fornecer busca e consulta instantâneas
4. Formatar a saída com estrutura e clareza
5. Exportar para JSON com metadados completos

**Arquivo fonte:** `examples/0_common/16_protobuf_inspector.py`

**Módulos analisados:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (eventos de streaming, enums SUB_ENUM_*)
- `mt5_term_api_connection_pb2` (gerenciamento de conexão)

---

## Notas Técnicas

- **Nenhuma conexão MT5 necessária** - Esta é uma ferramenta puramente offline que inspeciona definições de tipos
- **Cobertura completa** - Todos os tipos e enums dos módulos gRPC do MT5 analisados
- **Busca instantânea** - Índices em memória para consulta rápida
- **Apenas desenvolvimento** - Não destinada ao uso em produção
- **Reflection do Python** - Usa a API DESCRIPTOR do protobuf para introspecção
- **Exportação JSON** - Compatível com ferramentas externas de documentação

---

## Quando Usar Esta Ferramenta

**Use o inspector quando:**

- Estiver aprendendo a estrutura da API gRPC do MT5
- Estiver depurando erros "field not found"
- Estiver explorando os tipos protobuf disponíveis
- Estiver consultando valores de enum
- Estiver encontrando os tipos de request/response corretos para chamadas de API
- Estiver entendendo estruturas de mensagem antes de escrever código
- Estiver identificando todos os campos de um tipo específico (por exemplo, todos os campos double)
- Estiver rastreando o uso de enums em toda a API
- Estiver gerando documentação de tipos
- Estiver analisando estatísticas da API

**Não use para:**

- Inspecionar dados em runtime (use um debugger)
- Código de produção (esta é uma ferramenta de desenvolvimento)
- Testar a conectividade da API (use conexões demo)

---

## Dicas e Truques

1. **Comece pela busca** - Se você conhece a área geral, use `search <keyword>` primeiro
2. **Use a busca por campo** - Quando você vê o nome de um campo, mas não sabe de qual tipo, use `field <name>`
3. **Explore os enums cedo** - Entender os valores de enum economiza tempo de depuração depois
4. **O list é seu amigo** - Quando estiver travado, use `list` para navegar pelos tipos disponíveis
5. **Maiúsculas não importam** - Digite os comandos em minúsculas, é mais rápido
6. **Use filtros** - `list --request` mostra apenas o que você precisa
7. **Encontre por tipo** - `findtype double` para ver todos os campos de preço/volume
8. **Rastreie o uso de enums** - `whereenum` mostra as relações entre tipos
9. **Exporte para a documentação** - Use `export` para gerar JSON para a documentação da equipe
10. **Verifique as estatísticas** - Use `stats` para entender uma visão geral da estrutura da API

---

## Fluxo de Trabalho de Início Rápido

**Fluxo de trabalho para iniciantes explorarem a API:**

```bash
# 1. Inicie o inspector
cd examples
python main.py inspect

# 2. Navegue pelo que está disponível
> list

# 3. Busque o que você precisa
> search Position

# 4. Inspecione um tipo
> PositionInfo

# 5. Verifique os valores de enum
> enum ENUM_ORDER_TYPE_TF

# 6. Encontre tipos relacionados
> field ticket

# 7. Encontre campos por tipo
> findtype double

# 8. Verifique o uso de enum
> whereenum ENUM_ORDER_TYPE_TF

# 9. Obtenha estatísticas detalhadas
> stats

# 10. Exporte para JSON
> export PositionInfo
```

---

## Exemplo de Sessão de Aprendizado

**Objetivo:** "Quero fechar uma posição, do que eu preciso?"

```bash
> field ticket
EXACT MATCH: field 'ticket' found in:
-----------------------------------------------------------
    ...
    8. OpenedOrderInfo
    9. OrderCloseRequest
   ...

> OrderCloseRequest
===========================================================
TYPE: OrderCloseRequest
===========================================================
FIELDS (3):
-----------------------------------------------------------
  #  1 ticket                         : uint64
  #  2 volume                         : double
  #  5 slippage                       : int32

# Agora você sabe:
# - Feche via OrderCloseRequest (ticket, volume parcial opcional, slippage)
# - Você recebe um OrderCloseReply de volta — verifique returned_code == 10009 para sucesso
#   (veja RETURN_CODES_REFERENCE.md)
# - Na prática, MT5Sugar.close_position(ticket) encapsula tudo isso para você
```

---

## Solução de Problemas

**P: Tipo não encontrado**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**R:** Use search com um nome parcial para encontrar tipos similares

---

**P: Múltiplos tipos correspondem**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**R:** Escolha o tipo específico que você quer (por exemplo, `OpenedOrderInfo` para uma ordem pendente/aberta ao vivo).

---

**P: Qual é a diferença entre OpenedOrderInfo e OrderSendRequest?**

**R:** Use o inspector:

- `OpenedOrderInfo` - Informações sobre uma ordem existente (24 campos: state, times, type, etc.)
- `OrderSendRequest` - Solicitação para criar uma nova ordem (13 campos de parâmetros da ordem)

Regra:

- `*Request` - Entrada para um método da API (o que você envia)
- `*Reply` - Saída de um método da API (o que você recebe)
- `*Info` - Dados estruturados sobre entidades (position, order, deal, symbol)
- `*Data` - Estruturas de dados de payload retornadas dentro das respostas

---

**P: Quais campos são double e quais são int64?**

**R:** Use a busca por tipo de campo:

```
> findtype double    # Todos os campos de preço/volume/profit
> findtype int64     # Todos os campos de ID/magic/ticket
> findtype string    # Todos os campos de texto (symbol, comment, etc.)
```

---

**P: Onde o enum X é usado?**

**R:** Use a busca por uso de enum:

```
> whereenum ENUM_ORDER_TYPE_TF
# Mostra todos os tipos e campos que usam este enum
```

---

## Referência Rápida de Comandos

```
COMANDOS BÁSICOS:
  list               - Mostra todos os tipos
  list --request     - Mostra apenas os tipos Request
  <TypeName>         - Inspeciona a estrutura de um tipo
  search <text>      - Encontra tipos por nome
  field <name>       - Encontra tipos com um campo
  enum <name>        - Mostra os valores de um enum

MAIS COMANDOS:
  findtype <type>    - Encontra campos por tipo
  whereenum <name>   - Encontra o uso de um enum
  export <TypeName>  - Exporta para JSON
  stats              - Mostra estatísticas

NAVEGAÇÃO:
  help               - Mostra a ajuda
  exit               - Sai do inspector
```

---

**Próximos Passos:**

- Execute `python main.py inspect` e explore!
- Consulte o [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) para a documentação completa da API
- Experimente os exemplos de demonstração em `examples/`
- Veja [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) para os códigos de erro
- Veja [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md) para exemplos de código
