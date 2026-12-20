# Referência de Uso de ENUMs - MT5Account (Python)

> Tabela de consulta de presença de ENUMs para todos os métodos de baixo nível do MT5Account

---

## ✅ Estatísticas Resumidas

| Grupo de Métodos | Com ENUMs | Total | Percentual |
|--------------|------------|-------|------------|
| **Account Information** | 4 | 4 | 100% |
| **Symbol Information** | 7 | 13 | 54% |
| **Positions & Orders** | 3 | 6 | 50% |
| **Market Depth/DOM** | 1 | 3 | 33% |
| **Trading Operations** | 6 | 6 | 100% |
| **Streaming Methods** | 3 | 5 | 60% |
| **TOTAL** | **24** | **37** | **65%** |

---

## 👤 1. Account Information (4 métodos)

### 4/4 métodos usam ENUMs (100%)

| Método | Contagem de ENUMs | Descrição | ENUMs de entrada | ENUMs de saída |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[In: 0, Out: 1]**<br>Total: 1 ENUM (3 valores) | Obtém todos os dados da conta em uma única chamada (RECOMENDADO) | - | `MrpcEnumAccountTradeMode` (3 valores) - Tipo de conta: DEMO, CONTEST, REAL |
| **account_info_double** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (14 valores) | Obtém propriedades double (Balance, Equity, Margin, etc.) | `AccountInfoDoublePropertyType` (14 valores): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (11 valores) | Obtém propriedades integer (Login, Leverage, etc.) | `AccountInfoIntegerPropertyType` (11 valores): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (4 valores) | Obtém propriedades string (Currency, Company, etc.) | `AccountInfoStringPropertyType` (4 valores): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. Symbol Information (13 métodos)

### 7/13 métodos usam ENUMs (54%)

| Método | Contagem de ENUMs | Descrição | ENUMs de entrada | ENUMs de saída |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[In: 0, Out: 0]**<br>Total: 0 ENUMs | Conta o total de símbolos/símbolos selecionados | - | - |
| **symbol_exist** | **[In: 0, Out: 0]**<br>Total: 0 ENUMs | Verifica se um símbolo existe | - | - |
| **symbol_name** | **[In: 0, Out: 0]**<br>Total: 0 ENUMs | Obtém o nome do símbolo pelo índice | - | - |
| **symbol_select** | **[In: 0, Out: 0]**<br>Total: 0 ENUMs | Adiciona/remove um símbolo do Market Watch | - | - |
| **symbol_is_synchronized** | **[In: 0, Out: 0]**<br>Total: 0 ENUMs | Verifica o status de sincronização com o servidor | - | - |
| **symbol_info_double** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (60 valores) | Obtém propriedades double (Bid, Ask, Point, etc.) | `SymbolInfoDoubleProperty` (60 valores) - Seletor de propriedade | - |
| **symbol_info_integer** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (37 valores) | Obtém propriedades integer (Digits, Spread, etc.) | `SymbolInfoIntegerProperty` (37 valores) - Seletor de propriedade | - |
| **symbol_info_string** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (15 valores) | Obtém propriedades string (Description, etc.) | `SymbolInfoStringProperty` (15 valores) - Seletor de propriedade | - |
| **symbol_info_margin_rate** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (9 valores) | Obtém os requisitos de margem para tipos de ordem | `ENUM_ORDER_TYPE` (9 valores) - Tipo de ordem | - |
| **symbol_info_tick** | **[In: 0, Out: 0]**<br>Total: 0 ENUMs | Obtém os dados do último tick com timestamp | - | - |
| **symbol_info_session_quote** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (7 valores) | Obtém os horários da sessão de cotações | `BMT5_ENUM_DAY_OF_WEEK` (7 valores) - Dia da semana | - |
| **symbol_info_session_trade** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (7 valores) | Obtém os horários da sessão de negociação | `BMT5_ENUM_DAY_OF_WEEK` (7 valores) - Dia da semana | - |
| **symbol_params_many** | **[In: 1, Out: 13]**<br>Total: 14 ENUMs | Obtém parâmetros detalhados para múltiplos símbolos | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 valores) - Modo de ordenação | **13 ENUMs em SymbolParameters:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. Positions & Orders Information (6 métodos)

### 3/6 métodos usam ENUMs (50%)

| Método | Contagem de ENUMs | Descrição | ENUMs de entrada | ENUMs de saída |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[In: 0, Out: 0]**<br>Total: 0 ENUMs | Conta as posições abertas | - | - |
| **opened_orders** | **[In: 1, Out: 6]**<br>Total: 7 ENUMs | Obtém todas as ordens e posições abertas | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 valores) - Modo de ordenação | **6 ENUMs:**<br>**Em PositionInfo:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**Em OpenedOrderInfo:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[In: 0, Out: 0]**<br>Total: 0 ENUMs | Obtém apenas os números de ticket (leve) | - | - |
| **order_history** | **[In: 1, Out: 7]**<br>Total: 8 ENUMs | Obtém ordens históricas com paginação | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 valores) - Modo de ordenação | **7 ENUMs:**<br>**Em OrderHistoryData:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**Em DealHistoryData:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[In: 1, Out: 1]**<br>Total: 2 ENUMs | Obtém posições históricas com P&L | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 valores) - Modo de ordenação | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 valores) - Tipo de ordem |
| **tick_value_with_size** | **[In: 0, Out: 0]**<br>Total: 0 ENUMs | Obtém o valor e o tamanho do tick para símbolos | - | - |

---

## 📚 4. Market Depth / DOM (3 métodos)

### 1/3 métodos usam ENUMs (33%)

| Método | Contagem de ENUMs | Descrição | ENUMs de entrada | ENUMs de saída |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[In: 0, Out: 0]**<br>Total: 0 ENUMs | Inscreve-se nas atualizações do Depth of Market | - | - |
| **market_book_release** | **[In: 0, Out: 0]**<br>Total: 0 ENUMs | Cancela a inscrição no DOM | - | - |
| **market_book_get** | **[In: 0, Out: 1]**<br>Total: 1 ENUM (4 valores) | Obtém um snapshot da profundidade de mercado atual | - | `BookType` (4 valores) - Tipo de ordem no book: BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. Trading Operations (6 métodos)

### 6/6 métodos usam ENUMs (100%)

| Método | Contagem de ENUMs | Descrição | ENUMs de entrada | ENUMs de saída |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[In: 2, Out: 0]**<br>Total: 2 ENUMs (13 valores) | Envia uma ordem a mercado ou pendente | **2 ENUMs:**<br>`TMT5_ENUM_ORDER_TYPE` (9 valores) - Tipo de ordem<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4 valores) - Tempo de vida da ordem | - |
| **order_modify** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (4 valores) | Modifica os parâmetros de uma ordem existente | `TMT5_ENUM_ORDER_TYPE_TIME` (4 valores) - Tempo de vida da ordem | - |
| **order_close** | **[In: 0, Out: 1]**<br>Total: 1 ENUM (3 valores) | Fecha uma ordem a mercado ou pendente | - | `MRPC_ORDER_CLOSE_MODE` (3 valores): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[In: 4, Out: 0]**<br>Total: 4 ENUMs (23 valores) | Valida uma ordem antes de enviá-la | **4 ENUMs em MrpcMqlTradeRequest:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6 valores) - Tipo de ação de trade<br>`ENUM_ORDER_TYPE_TF` (9 valores) - Tipo de ordem<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4 valores) - Política de preenchimento da ordem<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4 valores) - Tempo de vida da ordem | - |
| **order_calc_margin** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (9 valores) | Calcula a margem necessária | `ENUM_ORDER_TYPE_TF` (9 valores) - Tipo de ordem | - |
| **order_calc_profit** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (9 valores) | Calcula o lucro/prejuízo potencial | `ENUM_ORDER_TYPE_TF` (9 valores) - Tipo de ordem | - |

---

## 📡 6. Streaming Methods (5 métodos)

### 3/5 métodos usam ENUMs (60%)

| Método | Contagem de ENUMs | Descrição | ENUMs de entrada | ENUMs de saída |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[In: 0, Out: 0]**<br>Total: 0 ENUMs | Transmite dados de tick (atualizações de Bid/Ask) | - | - |
| **on_trade** | **[In: 0, Out: 1]**<br>Total: 11 ENUMs (75 valores) | Transmite eventos de trade | - | **1 direto + 10 em estruturas aninhadas:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 valores) - OnTradeData.type<br>2-11. **Em estruturas aninhadas de event_data:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[In: 0, Out: 1]**<br>Total: 1 ENUM (2 valores) | Transmite atualizações de P&L de posições | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 valores) - Tipo de evento no campo OnPositionProfitData.type |
| **on_positions_and_pending_orders_tickets** | **[In: 0, Out: 0]**<br>Total: 0 ENUMs | Transmite as mudanças de ticket | - | - |
| **on_trade_transaction** | **[In: 0, Out: 9]**<br>Total: 9 ENUMs (107 valores) | Transmite eventos de transação de trade | - | **11 campos de ENUM a partir de 9 tipos únicos:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 valores) - OnTradeTransactionData.type<br>2-6. **Em MqlTradeTransaction:** SUB_ENUM_TRADE_TRANSACTION_TYPE (11 valores), SUB_ENUM_ORDER_TYPE (9 valores), SUB_ENUM_ORDER_STATE (10 valores), SUB_ENUM_DEAL_TYPE (18 valores), SUB_ENUM_ORDER_TYPE_TIME (4 valores)<br>7-10. **Em MqlTradeRequest:** SUB_ENUM_TRADE_REQUEST_ACTIONS (7 valores), SUB_ENUM_ORDER_TYPE (9 valores), SUB_ENUM_ORDER_TYPE_FILLING (4 valores), SUB_ENUM_ORDER_TYPE_TIME (4 valores)<br>11. **Em MqlTradeResult:** MqlErrorTradeCode (42 valores) |

---

## Notas Importantes

### Acesso a ENUMs em Python

O Python acessa os ENUMs através de módulos protobuf:

**Correto:**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Usando o ENUM
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**Incorreto:**
```python
ACCOUNT_BALANCE  # NameError: name 'ACCOUNT_BALANCE' is not defined
```

### Casos Especiais

**1. AccountInfoInteger e SymbolInfoInteger:**

- Algumas propriedades retornam valores que **representam ENUMs**, mas são retornados como `int64`

- Esses **NÃO são ENUMs tipados**, apenas números!

**2. ReturnedCode:**

- O campo ReturnedCode nas operações de trading **NÃO é um ENUM**

- É um código de retorno de operação do tipo uint32 simples

---

## Veja Também

- [MT5Account — Master Overview](../MT5Account/MT5Account.Master.Overview.md) — todos os métodos de baixo nível, agrupados (Account, Symbol, Positions & Orders, Market Depth, Trading, Streaming).
- [Referência de Return Codes](RETURN_CODES_REFERENCE.md) — os códigos de retorno de trade (não são enums).
- [Glossário → Enums](GLOSSARY.md) — como os enums são acessados a partir dos módulos protobuf.
