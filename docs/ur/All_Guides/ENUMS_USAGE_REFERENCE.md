# ENUMs Usage حوالہ — MT5Account (Python)

> تمام MT5Account کم سطح methods کے لیے ENUM موجودگی کی lookup table

---

## ✅ خلاصہ اعداد و شمار

| Method Group | ENUMs والے | کل | فیصد |
|--------------|------------|-------|------------|
| **Account Information** | 4 | 4 | 100% |
| **Symbol Information** | 7 | 13 | 54% |
| **Positions & Orders** | 3 | 6 | 50% |
| **Market Depth/DOM** | 1 | 3 | 33% |
| **Trading Operations** | 6 | 6 | 100% |
| **Streaming Methods** | 3 | 5 | 60% |
| **TOTAL** | **24** | **37** | **65%** |

---

## 👤 1. Account Information (4 methods)

### 4/4 methods میں ENUMs (100%)

| Method | ENUMs Count | Description | Input ENUMs | Output ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[In: 0, Out: 1]**<br>کل: 1 ENUM (3 values) | ایک call میں پورا اکاؤنٹ ڈیٹا (تجویز کردہ) | - | `MrpcEnumAccountTradeMode` (3 values) — اکاؤنٹ قسم: DEMO, CONTEST, REAL |
| **account_info_double** | **[In: 1, Out: 0]**<br>کل: 1 ENUM (14 values) | double properties (Balance, Equity, Margin، وغیرہ) | `AccountInfoDoublePropertyType` (14 values): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[In: 1, Out: 0]**<br>کل: 1 ENUM (11 values) | integer properties (Login, Leverage، وغیرہ) | `AccountInfoIntegerPropertyType` (11 values): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[In: 1, Out: 0]**<br>کل: 1 ENUM (4 values) | string properties (Currency, Company، وغیرہ) | `AccountInfoStringPropertyType` (4 values): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. Symbol Information (13 methods)

### 7/13 methods میں ENUMs (54%)

| Method | ENUMs Count | Description | Input ENUMs | Output ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[In: 0, Out: 0]**<br>کل: 0 ENUMs | کل/منتخب symbols کی گنتی | - | - |
| **symbol_exist** | **[In: 0, Out: 0]**<br>کل: 0 ENUMs | symbol موجود ہے یا نہیں | - | - |
| **symbol_name** | **[In: 0, Out: 0]**<br>کل: 0 ENUMs | index سے symbol نام | - | - |
| **symbol_select** | **[In: 0, Out: 0]**<br>کل: 0 ENUMs | Market Watch میں symbol add/remove | - | - |
| **symbol_is_synchronized** | **[In: 0, Out: 0]**<br>کل: 0 ENUMs | سرور کے ساتھ sync status | - | - |
| **symbol_info_double** | **[In: 1, Out: 0]**<br>کل: 1 ENUM (60 values) | double properties (Bid, Ask, Point، وغیرہ) | `SymbolInfoDoubleProperty` (60 values) — property selector | - |
| **symbol_info_integer** | **[In: 1, Out: 0]**<br>کل: 1 ENUM (37 values) | integer properties (Digits, Spread، وغیرہ) | `SymbolInfoIntegerProperty` (37 values) — property selector | - |
| **symbol_info_string** | **[In: 1, Out: 0]**<br>کل: 1 ENUM (15 values) | string properties (Description، وغیرہ) | `SymbolInfoStringProperty` (15 values) — property selector | - |
| **symbol_info_margin_rate** | **[In: 1, Out: 0]**<br>کل: 1 ENUM (9 values) | order types کے لیے margin requirements | `ENUM_ORDER_TYPE` (9 values) — order type | - |
| **symbol_info_tick** | **[In: 0, Out: 0]**<br>کل: 0 ENUMs | timestamp کے ساتھ آخری tick | - | - |
| **symbol_info_session_quote** | **[In: 1, Out: 0]**<br>کل: 1 ENUM (7 values) | quote session اوقات | `BMT5_ENUM_DAY_OF_WEEK` (7 values) — ہفتے کا دن | - |
| **symbol_info_session_trade** | **[In: 1, Out: 0]**<br>کل: 1 ENUM (7 values) | trade session اوقات | `BMT5_ENUM_DAY_OF_WEEK` (7 values) — ہفتے کا دن | - |
| **symbol_params_many** | **[In: 1, Out: 13]**<br>کل: 14 ENUMs | متعدد symbols کی تفصیلی parameters | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 values) — sort mode | **SymbolParameters میں 13 ENUMs:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. Positions & Orders Information (6 methods)

### 3/6 methods میں ENUMs (50%)

| Method | ENUMs Count | Description | Input ENUMs | Output ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[In: 0, Out: 0]**<br>کل: 0 ENUMs | open positions کی گنتی | - | - |
| **opened_orders** | **[In: 1, Out: 6]**<br>کل: 7 ENUMs | تمام open orders اور positions | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 values) — sort mode | **6 ENUMs:**<br>**PositionInfo میں:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**OpenedOrderInfo میں:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[In: 0, Out: 0]**<br>کل: 0 ENUMs | صرف ticket numbers (ہلکا) | - | - |
| **order_history** | **[In: 1, Out: 7]**<br>کل: 8 ENUMs | pagination کے ساتھ تاریخی orders | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 values) — sort mode | **7 ENUMs:**<br>**OrderHistoryData میں:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**DealHistoryData میں:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[In: 1, Out: 1]**<br>کل: 2 ENUMs | P&L کے ساتھ تاریخی positions | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 values) — sort mode | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 values) — order type |
| **tick_value_with_size** | **[In: 0, Out: 0]**<br>کل: 0 ENUMs | symbols کے لیے tick value اور size | - | - |

---

## 📚 4. Market Depth / DOM (3 methods)

### 1/3 methods میں ENUMs (33%)

| Method | ENUMs Count | Description | Input ENUMs | Output ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[In: 0, Out: 0]**<br>کل: 0 ENUMs | Depth of Market updates کی subscribe | - | - |
| **market_book_release** | **[In: 0, Out: 0]**<br>کل: 0 ENUMs | DOM سے unsubscribe | - | - |
| **market_book_get** | **[In: 0, Out: 1]**<br>کل: 1 ENUM (4 values) | market depth کا موجودہ snapshot | - | `BookType` (4 values) — book میں order type: BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. Trading Operations (6 methods)

### 6/6 methods میں ENUMs (100%)

| Method | ENUMs Count | Description | Input ENUMs | Output ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[In: 2, Out: 0]**<br>کل: 2 ENUMs (13 values) | market یا pending order بھیجیں | **2 ENUMs:**<br>`TMT5_ENUM_ORDER_TYPE` (9 values) — order type<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4 values) — order lifetime | - |
| **order_modify** | **[In: 1, Out: 0]**<br>کل: 1 ENUM (4 values) | موجودہ order parameters بدلیں | `TMT5_ENUM_ORDER_TYPE_TIME` (4 values) — order lifetime | - |
| **order_close** | **[In: 0, Out: 1]**<br>کل: 1 ENUM (3 values) | market یا pending order بند کریں | - | `MRPC_ORDER_CLOSE_MODE` (3 values): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[In: 4, Out: 0]**<br>کل: 4 ENUMs (23 values) | بھیجنے سے پہلے order validate | **MrpcMqlTradeRequest میں 4 ENUMs:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6 values) — trade action type<br>`ENUM_ORDER_TYPE_TF` (9 values) — order type<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4 values) — filling policy<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4 values) — order lifetime | - |
| **order_calc_margin** | **[In: 1, Out: 0]**<br>کل: 1 ENUM (9 values) | ضروری margin حساب | `ENUM_ORDER_TYPE_TF` (9 values) — order type | - |
| **order_calc_profit** | **[In: 1, Out: 0]**<br>کل: 1 ENUM (9 values) | ممکنہ profit/loss حساب | `ENUM_ORDER_TYPE_TF` (9 values) — order type | - |

---

## 📡 6. Streaming Methods (5 methods)

### 3/5 methods میں ENUMs (60%)

| Method | ENUMs Count | Description | Input ENUMs | Output ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[In: 0, Out: 0]**<br>کل: 0 ENUMs | tick data stream (Bid/Ask updates) | - | - |
| **on_trade** | **[In: 0, Out: 1]**<br>کل: 11 ENUMs (75 values) | trade events stream | - | **1 direct + nested میں 10:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 values) — OnTradeData.type<br>2-11. **event_data nested structures میں:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[In: 0, Out: 1]**<br>کل: 1 ENUM (2 values) | position P&L updates stream | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 values) — OnPositionProfitData.type فیلڈ میں event type |
| **on_positions_and_pending_orders_tickets** | **[In: 0, Out: 0]**<br>کل: 0 ENUMs | ticket changes stream | - | - |
| **on_trade_transaction** | **[In: 0, Out: 9]**<br>کل: 9 ENUMs (107 values) | trade transaction events stream | - | **9 unique types سے 11 ENUM fields:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 values) — OnTradeTransactionData.type<br>2-6. **MqlTradeTransaction میں:** SUB_ENUM_TRADE_TRANSACTION_TYPE (11 values), SUB_ENUM_ORDER_TYPE (9 values), SUB_ENUM_ORDER_STATE (10 values), SUB_ENUM_DEAL_TYPE (18 values), SUB_ENUM_ORDER_TYPE_TIME (4 values)<br>7-10. **MqlTradeRequest میں:** SUB_ENUM_TRADE_REQUEST_ACTIONS (7 values), SUB_ENUM_ORDER_TYPE (9 values), SUB_ENUM_ORDER_TYPE_FILLING (4 values), SUB_ENUM_ORDER_TYPE_TIME (4 values)<br>11. **MqlTradeResult میں:** MqlErrorTradeCode (42 values) |

---

## اہم نوٹس

### Python میں ENUM رسائی

Python ENUMs protobuf modules سے لیتا ہے:

**درست:**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Using ENUM
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**غلط:**
```python
ACCOUNT_BALANCE  # NameError: name 'ACCOUNT_BALANCE' is not defined
```

### خاص صورتیں

**1. AccountInfoInteger اور SymbolInfoInteger:**

- کچھ properties ایسی values لوٹاتی ہیں جو **ENUMs کی نمائندگی** کرتی ہیں، مگر `int64` کے طور پر آتی ہیں

- یہ **typed ENUMs نہیں**، صرف numbers!

**2. ReturnedCode:**

- trading operations میں ReturnedCode فیلڈ **ENUM نہیں**

- یہ سادہ uint32 operation return code ہے

---

## مزید دیکھیں

- [MT5Account — Master Overview](../MT5Account/MT5Account.Master.Overview.md) — تمام کم سطح methods، گروپوں میں (Account, Symbol, Positions & Orders, Market Depth, Trading, Streaming)۔
- [Return Codes Reference](RETURN_CODES_REFERENCE.md) — trade return codes (enums نہیں)۔
- [Glossary → Enums](GLOSSARY.md) — protobuf modules سے enums کیسے لیں۔