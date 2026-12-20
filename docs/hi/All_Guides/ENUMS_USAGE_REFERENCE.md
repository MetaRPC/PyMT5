# ENUMs उपयोग संदर्भ — MT5Account (Python)

> MT5Account के सभी low-level methods में ENUMs के इस्तेमाल की संदर्भ तालिका

---

## ✅ सारांश आँकड़े

| Methods का समूह | ENUMs वाले methods | कुल | प्रतिशत |
|--------------|------------|-------|------------|
| **खाते की जानकारी** | 4 | 4 | 100% |
| **सिम्बल की जानकारी** | 7 | 13 | 54% |
| **Positions और Orders** | 3 | 6 | 50% |
| **Market Depth/DOM** | 1 | 3 | 33% |
| **ट्रेडिंग ऑपरेशन** | 6 | 6 | 100% |
| **Streaming methods** | 3 | 5 | 60% |
| **कुल** | **24** | **37** | **65%** |

---

## 👤 1. खाते की जानकारी (4 methods)

### 4 में से 4 methods में ENUMs का इस्तेमाल होता है (100%)

| Method | ENUMs की संख्या | विवरण | Input ENUMs | Output ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[In: 0, Out: 1]**<br>कुल: 1 ENUM (3 मान) | एक ही call में खाते का पूरा data पाएँ (RECOMMENDED) | - | `MrpcEnumAccountTradeMode` (3 मान) - खाते का प्रकार: DEMO, CONTEST, REAL |
| **account_info_double** | **[In: 1, Out: 0]**<br>कुल: 1 ENUM (14 मान) | double properties पाएँ (Balance, Equity, Margin आदि) | `AccountInfoDoublePropertyType` (14 मान): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[In: 1, Out: 0]**<br>कुल: 1 ENUM (11 मान) | integer properties पाएँ (Login, Leverage आदि) | `AccountInfoIntegerPropertyType` (11 मान): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[In: 1, Out: 0]**<br>कुल: 1 ENUM (4 मान) | string properties पाएँ (Currency, Company आदि) | `AccountInfoStringPropertyType` (4 मान): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. सिम्बल की जानकारी (13 methods)

### 13 में से 7 methods में ENUMs का इस्तेमाल होता है (54%)

| Method | ENUMs की संख्या | विवरण | Input ENUMs | Output ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[In: 0, Out: 0]**<br>कुल: 0 ENUMs | कुल या चुने गए सिम्बल की संख्या गिनें | - | - |
| **symbol_exist** | **[In: 0, Out: 0]**<br>कुल: 0 ENUMs | जाँचें कि सिम्बल मौजूद है या नहीं | - | - |
| **symbol_name** | **[In: 0, Out: 0]**<br>कुल: 0 ENUMs | Index के आधार पर सिम्बल का नाम पाएँ | - | - |
| **symbol_select** | **[In: 0, Out: 0]**<br>कुल: 0 ENUMs | Market Watch में सिम्बल जोड़ें या हटाएँ | - | - |
| **symbol_is_synchronized** | **[In: 0, Out: 0]**<br>कुल: 0 ENUMs | जाँचें कि data server के साथ synchronized है या नहीं | - | - |
| **symbol_info_double** | **[In: 1, Out: 0]**<br>कुल: 1 ENUM (60 मान) | double properties पाएँ (Bid, Ask, Point आदि) | `SymbolInfoDoubleProperty` (60 मान) - property चुनने वाला ENUM | - |
| **symbol_info_integer** | **[In: 1, Out: 0]**<br>कुल: 1 ENUM (37 मान) | integer properties पाएँ (Digits, Spread आदि) | `SymbolInfoIntegerProperty` (37 मान) - property चुनने वाला ENUM | - |
| **symbol_info_string** | **[In: 1, Out: 0]**<br>कुल: 1 ENUM (15 मान) | string properties पाएँ (Description आदि) | `SymbolInfoStringProperty` (15 मान) - property चुनने वाला ENUM | - |
| **symbol_info_margin_rate** | **[In: 1, Out: 0]**<br>कुल: 1 ENUM (9 मान) | अलग-अलग order types के लिए margin की ज़रूरत जानें | `ENUM_ORDER_TYPE` (9 मान) - order का प्रकार | - |
| **symbol_info_tick** | **[In: 0, Out: 0]**<br>कुल: 0 ENUMs | timestamp के साथ सबसे नए tick का data पाएँ | - | - |
| **symbol_info_session_quote** | **[In: 1, Out: 0]**<br>कुल: 1 ENUM (7 मान) | quote session का समय पाएँ | `BMT5_ENUM_DAY_OF_WEEK` (7 मान) - सप्ताह का दिन | - |
| **symbol_info_session_trade** | **[In: 1, Out: 0]**<br>कुल: 1 ENUM (7 मान) | trade session का समय पाएँ | `BMT5_ENUM_DAY_OF_WEEK` (7 मान) - सप्ताह का दिन | - |
| **symbol_params_many** | **[In: 1, Out: 13]**<br>कुल: 14 ENUMs | कई सिम्बल के विस्तृत parameters पाएँ | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 मान) - क्रम लगाने का तरीका | **SymbolParameters में 13 ENUMs:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. Positions और Orders की जानकारी (6 methods)

### 6 में से 3 methods में ENUMs का इस्तेमाल होता है (50%)

| Method | ENUMs की संख्या | विवरण | Input ENUMs | Output ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[In: 0, Out: 0]**<br>कुल: 0 ENUMs | खुली positions की संख्या गिनें | - | - |
| **opened_orders** | **[In: 1, Out: 6]**<br>कुल: 7 ENUMs | सभी खुली orders और positions पाएँ | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 मान) - क्रम लगाने का तरीका | **6 ENUMs:**<br>**PositionInfo में:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**OpenedOrderInfo में:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[In: 0, Out: 0]**<br>कुल: 0 ENUMs | केवल ticket numbers पाएँ (कम data) | - | - |
| **order_history** | **[In: 1, Out: 7]**<br>कुल: 8 ENUMs | pagination के साथ पुराने orders पाएँ | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 मान) - क्रम लगाने का तरीका | **7 ENUMs:**<br>**OrderHistoryData में:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**DealHistoryData में:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[In: 1, Out: 1]**<br>कुल: 2 ENUMs | P&L सहित पुरानी positions पाएँ | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 मान) - क्रम लगाने का तरीका | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 मान) - order का प्रकार |
| **tick_value_with_size** | **[In: 0, Out: 0]**<br>कुल: 0 ENUMs | सिम्बल के tick value और size पाएँ | - | - |

---

## 📚 4. Market Depth / DOM (3 methods)

### 3 में से 1 method में ENUMs का इस्तेमाल होता है (33%)

| Method | ENUMs की संख्या | विवरण | Input ENUMs | Output ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[In: 0, Out: 0]**<br>कुल: 0 ENUMs | Depth of Market updates की subscription लें | - | - |
| **market_book_release** | **[In: 0, Out: 0]**<br>कुल: 0 ENUMs | DOM subscription बंद करें | - | - |
| **market_book_get** | **[In: 0, Out: 1]**<br>कुल: 1 ENUM (4 मान) | Market Depth का मौजूदा snapshot पाएँ | - | `BookType` (4 मान) - order का प्रकार in book: BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. ट्रेडिंग ऑपरेशन (6 methods)

### सभी 6 methods में ENUMs का इस्तेमाल होता है (100%)

| Method | ENUMs की संख्या | विवरण | Input ENUMs | Output ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[In: 2, Out: 0]**<br>कुल: 2 ENUMs (13 मान) | Market या pending order भेजें | **2 ENUMs:**<br>`TMT5_ENUM_ORDER_TYPE` (9 मान) - order का प्रकार<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4 मान) - order कितनी देर तक मान्य रहेगा | - |
| **order_modify** | **[In: 1, Out: 0]**<br>कुल: 1 ENUM (4 मान) | मौजूदा order के parameters बदलें | `TMT5_ENUM_ORDER_TYPE_TIME` (4 मान) - order कितनी देर तक मान्य रहेगा | - |
| **order_close** | **[In: 0, Out: 1]**<br>कुल: 1 ENUM (3 मान) | Market या pending order बंद करें | - | `MRPC_ORDER_CLOSE_MODE` (3 मान): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[In: 4, Out: 0]**<br>कुल: 4 ENUMs (23 मान) | order भेजने से पहले उसकी जाँच करें | **MrpcMqlTradeRequest में 4 ENUMs:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6 मान) - trade action का प्रकार<br>`ENUM_ORDER_TYPE_TF` (9 मान) - order का प्रकार<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4 मान) - order भरने की policy<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4 मान) - order कितनी देर तक मान्य रहेगा | - |
| **order_calc_margin** | **[In: 1, Out: 0]**<br>कुल: 1 ENUM (9 मान) | ज़रूरी margin की गणना करें | `ENUM_ORDER_TYPE_TF` (9 मान) - order का प्रकार | - |
| **order_calc_profit** | **[In: 1, Out: 0]**<br>कुल: 1 ENUM (9 मान) | संभावित profit/loss की गणना करें | `ENUM_ORDER_TYPE_TF` (9 मान) - order का प्रकार | - |

---

## 📡 6. Streaming methods (5 methods)

### 5 में से 3 methods में ENUMs का इस्तेमाल होता है (60%)

| Method | ENUMs की संख्या | विवरण | Input ENUMs | Output ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[In: 0, Out: 0]**<br>कुल: 0 ENUMs | tick data की stream लें (Bid/Ask updates) | - | - |
| **on_trade** | **[In: 0, Out: 1]**<br>कुल: 11 ENUMs (75 मान) | trade events की stream लें | - | **1 सीधे और 10 nested structures में:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 मान) - OnTradeData.type<br>2-11. **event_data के nested structures में:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[In: 0, Out: 1]**<br>कुल: 1 ENUM (2 मान) | position के P&L updates की stream लें | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 मान) - OnPositionProfitData.type field में event का प्रकार |
| **on_positions_and_pending_orders_tickets** | **[In: 0, Out: 0]**<br>कुल: 0 ENUMs | ticket में होने वाले बदलावों की stream लें | - | - |
| **on_trade_transaction** | **[In: 0, Out: 9]**<br>कुल: 9 ENUMs (107 मान) | trade transaction events की stream लें | - | **9 अलग-अलग types में 11 ENUM fields:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 मान) - OnTradeTransactionData.type<br>2-6. **MqlTradeTransaction में:** SUB_ENUM_TRADE_TRANSACTION_TYPE (11 मान), SUB_ENUM_ORDER_TYPE (9 मान), SUB_ENUM_ORDER_STATE (10 मान), SUB_ENUM_DEAL_TYPE (18 मान), SUB_ENUM_ORDER_TYPE_TIME (4 मान)<br>7-10. **MqlTradeRequest में:** SUB_ENUM_TRADE_REQUEST_ACTIONS (7 मान), SUB_ENUM_ORDER_TYPE (9 मान), SUB_ENUM_ORDER_TYPE_FILLING (4 मान), SUB_ENUM_ORDER_TYPE_TIME (4 मान)<br>11. **MqlTradeResult में:** MqlErrorTradeCode (42 मान) |

---

## ज़रूरी बातें

### Python में ENUMs का इस्तेमाल

Python में ENUMs को protobuf modules के ज़रिए access किया जाता है:

**सही तरीका:**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# ENUM का इस्तेमाल
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**गलत तरीका:**
```python
ACCOUNT_BALANCE  # NameError: name 'ACCOUNT_BALANCE' is not defined
```

### कुछ खास मामले

**1. AccountInfoInteger और SymbolInfoInteger:**

- कुछ properties ऐसी values लौटाती हैं जो **ENUMs को दर्शाती हैं**, लेकिन उनका return type `int64` होता है।

- ये **typed ENUMs नहीं**, बल्कि केवल numbers हैं।

**2. ReturnedCode:**

- Trading operations में ReturnedCode field **ENUM नहीं है**।

- यह सामान्य `uint32` operation return code है।

---

## संबंधित जानकारी

- [MT5Account — Master Overview](../MT5Account/MT5Account.Master.Overview.md) — सभी low-level methods समूहों के अनुसार (खाता, सिम्बल, Positions और Orders, Market Depth, ट्रेडिंग, Streaming)।
- [रिटर्न कोड संदर्भ](RETURN_CODES_REFERENCE.md) — trade के return codes (ENUMs नहीं)।
- [शब्दावली → Enums](GLOSSARY.md) — protobuf modules से enums को access करने का तरीका।
