# Sanggunian sa Paggamit ng ENUM — MT5Account (Python)

> Lookup table kung saan may ENUM ang lahat ng low-level na method ng MT5Account

---

## ✅ Buod na istatistika

| Grupo ng method | May ENUM | Kabuuan | Porsyento |
|--------------|------------|-------|------------|
| **Impormasyon ng account** | 4 | 4 | 100% |
| **Impormasyon ng symbol** | 7 | 13 | 54% |
| **Position at order** | 3 | 6 | 50% |
| **Market depth / DOM** | 1 | 3 | 33% |
| **Operasyon sa trading** | 6 | 6 | 100% |
| **Streaming** | 3 | 5 | 60% |
| **KABUUAN** | **24** | **37** | **65%** |

---

## 👤 1. Impormasyon ng account (4 na method)

### 4/4 na method ang gumagamit ng ENUM (100%)

| Method | Bilang ng ENUM | Paglalarawan | ENUM input | ENUM output |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[In: 0, Out: 1]**<br>Kabuuan: 1 ENUM (3 value) | Kunin ang lahat ng data ng account sa isang tawag (INIREREKOMENDA) | - | `MrpcEnumAccountTradeMode` (3 value) — uri ng account: DEMO, CONTEST, REAL |
| **account_info_double** | **[In: 1, Out: 0]**<br>Kabuuan: 1 ENUM (14 value) | Kunin ang double property (Balance, Equity, Margin, atbp.) | `AccountInfoDoublePropertyType` (14 value): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[In: 1, Out: 0]**<br>Kabuuan: 1 ENUM (11 value) | Kunin ang integer property (Login, Leverage, atbp.) | `AccountInfoIntegerPropertyType` (11 value): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[In: 1, Out: 0]**<br>Kabuuan: 1 ENUM (4 value) | Kunin ang string property (Currency, Company, atbp.) | `AccountInfoStringPropertyType` (4 value): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. Impormasyon ng symbol (13 na method)

### 7/13 na method ang gumagamit ng ENUM (54%)

| Method | Bilang ng ENUM | Paglalarawan | ENUM input | ENUM output |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[In: 0, Out: 0]**<br>Kabuuan: 0 ENUM | Bilangin ang lahat / napiling symbol | - | - |
| **symbol_exist** | **[In: 0, Out: 0]**<br>Kabuuan: 0 ENUM | Suriin kung umiiral ang symbol | - | - |
| **symbol_name** | **[In: 0, Out: 0]**<br>Kabuuan: 0 ENUM | Kunin ang pangalan ng symbol ayon sa index | - | - |
| **symbol_select** | **[In: 0, Out: 0]**<br>Kabuuan: 0 ENUM | Idagdag / alisin ang symbol sa Market Watch | - | - |
| **symbol_is_synchronized** | **[In: 0, Out: 0]**<br>Kabuuan: 0 ENUM | Suriin ang sync sa server | - | - |
| **symbol_info_double** | **[In: 1, Out: 0]**<br>Kabuuan: 1 ENUM (60 value) | Kunin ang double property (Bid, Ask, Point, atbp.) | `SymbolInfoDoubleProperty` (60 value) — selector ng property | - |
| **symbol_info_integer** | **[In: 1, Out: 0]**<br>Kabuuan: 1 ENUM (37 value) | Kunin ang integer property (Digits, Spread, atbp.) | `SymbolInfoIntegerProperty` (37 value) — selector ng property | - |
| **symbol_info_string** | **[In: 1, Out: 0]**<br>Kabuuan: 1 ENUM (15 value) | Kunin ang string property (Description, atbp.) | `SymbolInfoStringProperty` (15 value) — selector ng property | - |
| **symbol_info_margin_rate** | **[In: 1, Out: 0]**<br>Kabuuan: 1 ENUM (9 value) | Kunin ang margin requirement ayon sa uri ng order | `ENUM_ORDER_TYPE` (9 value) — uri ng order | - |
| **symbol_info_tick** | **[In: 0, Out: 0]**<br>Kabuuan: 0 ENUM | Huling tick data na may timestamp | - | - |
| **symbol_info_session_quote** | **[In: 1, Out: 0]**<br>Kabuuan: 1 ENUM (7 value) | Oras ng quote session | `BMT5_ENUM_DAY_OF_WEEK` (7 value) — araw ng linggo | - |
| **symbol_info_session_trade** | **[In: 1, Out: 0]**<br>Kabuuan: 1 ENUM (7 value) | Oras ng trade session | `BMT5_ENUM_DAY_OF_WEEK` (7 value) — araw ng linggo | - |
| **symbol_params_many** | **[In: 1, Out: 13]**<br>Kabuuan: 14 ENUM | Detalyadong parameter para sa maraming symbol | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 value) — mode ng pag-sort | **13 ENUM sa SymbolParameters:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. Impormasyon ng position at order (6 na method)

### 3/6 na method ang gumagamit ng ENUM (50%)

| Method | Bilang ng ENUM | Paglalarawan | ENUM input | ENUM output |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[In: 0, Out: 0]**<br>Kabuuan: 0 ENUM | Bilangin ang bukas na position | - | - |
| **opened_orders** | **[In: 1, Out: 6]**<br>Kabuuan: 7 ENUM | Kunin ang lahat ng bukas na order at position | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 value) — mode ng pag-sort | **6 ENUM:**<br>**Sa PositionInfo:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**Sa OpenedOrderInfo:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[In: 0, Out: 0]**<br>Kabuuan: 0 ENUM | Ticket number lang (magaan) | - | - |
| **order_history** | **[In: 1, Out: 7]**<br>Kabuuan: 8 ENUM | Makasaysayang order na may pagination | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 value) — mode ng pag-sort | **7 ENUM:**<br>**Sa OrderHistoryData:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**Sa DealHistoryData:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[In: 1, Out: 1]**<br>Kabuuan: 2 ENUM | Makasaysayang position na may P&L | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 value) — mode ng pag-sort | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 value) — uri ng order |
| **tick_value_with_size** | **[In: 0, Out: 0]**<br>Kabuuan: 0 ENUM | Tick value at size para sa symbol | - | - |

---

## 📚 4. Market depth / DOM (3 na method)

### 1/3 na method ang gumagamit ng ENUM (33%)

| Method | Bilang ng ENUM | Paglalarawan | ENUM input | ENUM output |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[In: 0, Out: 0]**<br>Kabuuan: 0 ENUM | Mag-subscribe sa update ng Depth of Market | - | - |
| **market_book_release** | **[In: 0, Out: 0]**<br>Kabuuan: 0 ENUM | Mag-unsubscribe sa DOM | - | - |
| **market_book_get** | **[In: 0, Out: 1]**<br>Kabuuan: 1 ENUM (4 value) | Snapshot ng market depth sa ngayon | - | `BookType` (4 value) — uri ng order sa book: BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. Operasyon sa trading (6 na method)

### 6/6 na method ang gumagamit ng ENUM (100%)

| Method | Bilang ng ENUM | Paglalarawan | ENUM input | ENUM output |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[In: 2, Out: 0]**<br>Kabuuan: 2 ENUM (13 value) | Magpadala ng market o pending order | **2 ENUM:**<br>`TMT5_ENUM_ORDER_TYPE` (9 value) — uri ng order<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4 value) — lifetime ng order | - |
| **order_modify** | **[In: 1, Out: 0]**<br>Kabuuan: 1 ENUM (4 value) | Baguhin ang parameter ng umiiral na order | `TMT5_ENUM_ORDER_TYPE_TIME` (4 value) — lifetime ng order | - |
| **order_close** | **[In: 0, Out: 1]**<br>Kabuuan: 1 ENUM (3 value) | Isara ang market o pending order | - | `MRPC_ORDER_CLOSE_MODE` (3 value): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[In: 4, Out: 0]**<br>Kabuuan: 4 ENUM (23 value) | I-validate ang order bago ipadala | **4 ENUM sa MrpcMqlTradeRequest:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6 value) — uri ng trade action<br>`ENUM_ORDER_TYPE_TF` (9 value) — uri ng order<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4 value) — filling policy<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4 value) — lifetime ng order | - |
| **order_calc_margin** | **[In: 1, Out: 0]**<br>Kabuuan: 1 ENUM (9 value) | Kalkulahin ang kailangang margin | `ENUM_ORDER_TYPE_TF` (9 value) — uri ng order | - |
| **order_calc_profit** | **[In: 1, Out: 0]**<br>Kabuuan: 1 ENUM (9 value) | Kalkulahin ang posibleng tubo / lugi | `ENUM_ORDER_TYPE_TF` (9 value) — uri ng order | - |

---

## 📡 6. Streaming (5 na method)

### 3/5 na method ang gumagamit ng ENUM (60%)

| Method | Bilang ng ENUM | Paglalarawan | ENUM input | ENUM output |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[In: 0, Out: 0]**<br>Kabuuan: 0 ENUM | I-stream ang tick (update ng Bid/Ask) | - | - |
| **on_trade** | **[In: 0, Out: 1]**<br>Kabuuan: 11 ENUM (75 value) | I-stream ang trade event | - | **1 direkta + 10 sa nested structure:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 value) — OnTradeData.type<br>2-11. **Sa event_data nested structure:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[In: 0, Out: 1]**<br>Kabuuan: 1 ENUM (2 value) | I-stream ang update ng P&L ng position | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 value) — uri ng event sa field na OnPositionProfitData.type |
| **on_positions_and_pending_orders_tickets** | **[In: 0, Out: 0]**<br>Kabuuan: 0 ENUM | I-stream ang pagbabago ng ticket | - | - |
| **on_trade_transaction** | **[In: 0, Out: 9]**<br>Kabuuan: 9 ENUM (107 value) | I-stream ang trade transaction event | - | **11 ENUM field mula sa 9 natatanging uri:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 value) — OnTradeTransactionData.type<br>2-6. **Sa MqlTradeTransaction:** SUB_ENUM_TRADE_TRANSACTION_TYPE (11 value), SUB_ENUM_ORDER_TYPE (9 value), SUB_ENUM_ORDER_STATE (10 value), SUB_ENUM_DEAL_TYPE (18 value), SUB_ENUM_ORDER_TYPE_TIME (4 value)<br>7-10. **Sa MqlTradeRequest:** SUB_ENUM_TRADE_REQUEST_ACTIONS (7 value), SUB_ENUM_ORDER_TYPE (9 value), SUB_ENUM_ORDER_TYPE_FILLING (4 value), SUB_ENUM_ORDER_TYPE_TIME (4 value)<br>11. **Sa MqlTradeResult:** MqlErrorTradeCode (42 value) |

---

## Mahalagang tala

### Pag-access sa ENUM sa Python

Sa Python, ina-access ang ENUM sa mga protobuf module:

**Tama:**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Gamit ang ENUM
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**Mali:**
```python
ACCOUNT_BALANCE  # NameError: name 'ACCOUNT_BALANCE' is not defined
```

### Mga espesyal na kaso

**1. AccountInfoInteger at SymbolInfoInteger:**

- May property na **tumutukoy sa ENUM** ang ibinalik, pero `int64` ang format

- **Hindi** sila typed ENUM — numero lang!

**2. ReturnedCode:**

- Ang field na ReturnedCode sa trading operation **hindi ENUM**

- Plain na `uint32` operation return code ito

---

## Tingnan din

- [MT5Account — Master Overview](../MT5Account/MT5Account.Master.Overview.md) — lahat ng low-level na method, naka-grupo (Account, Symbol, Positions & Orders, Market Depth, Trading, Streaming).
- [Return Codes Reference](RETURN_CODES_REFERENCE.md) — trade return code (hindi enum).
- [Glossary → Enums](GLOSSARY.md) — paano i-access ang enum mula sa protobuf module.