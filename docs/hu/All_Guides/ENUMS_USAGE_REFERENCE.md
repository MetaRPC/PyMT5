# ENUM-használati referencia - MT5Account (Python)

> ENUM-előfordulási keresőtábla az összes MT5Account alacsony szintű metódushoz

---

## ✅ Összesítő statisztikák

| Metóduscsoport | ENUM-mel | Összesen | Százalék |
|--------------|------------|-------|------------|
| **Számlainformáció** | 4 | 4 | 100% |
| **Szimbóluminformáció** | 7 | 13 | 54% |
| **Pozíciók és megbízások** | 3 | 6 | 50% |
| **Market Depth/DOM** | 1 | 3 | 33% |
| **Kereskedési műveletek** | 6 | 6 | 100% |
| **Streaming metódusok** | 3 | 5 | 60% |
| **ÖSSZESEN** | **24** | **37** | **65%** |

---

## 👤 1. Számlainformáció (4 metódus)

### 4/4 metódus használ ENUM-eket (100%)

| Metódus | ENUM-szám | Leírás | Bemeneti ENUM-ek | Kimeneti ENUM-ek |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[In: 0, Out: 1]**<br>Összesen: 1 ENUM (3 érték) | Minden számlaadat egy hívásban (AJÁNLOTT) | - | `MrpcEnumAccountTradeMode` (3 érték) - Számlatípus: DEMO, CONTEST, REAL |
| **account_info_double** | **[In: 1, Out: 0]**<br>Összesen: 1 ENUM (14 érték) | Double tulajdonságok (Balance, Equity, Margin stb.) | `AccountInfoDoublePropertyType` (14 érték): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[In: 1, Out: 0]**<br>Összesen: 1 ENUM (11 érték) | Egész tulajdonságok (Login, Leverage stb.) | `AccountInfoIntegerPropertyType` (11 érték): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[In: 1, Out: 0]**<br>Összesen: 1 ENUM (4 érték) | String tulajdonságok (Currency, Company stb.) | `AccountInfoStringPropertyType` (4 érték): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. Szimbóluminformáció (13 metódus)

### 7/13 metódus használ ENUM-eket (54%)

| Metódus | ENUM-szám | Leírás | Bemeneti ENUM-ek | Kimeneti ENUM-ek |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[In: 0, Out: 0]**<br>Összesen: 0 ENUM | Összes / kiválasztott szimbólumok száma | - | - |
| **symbol_exist** | **[In: 0, Out: 0]**<br>Összesen: 0 ENUM | Létezik-e a szimbólum | - | - |
| **symbol_name** | **[In: 0, Out: 0]**<br>Összesen: 0 ENUM | Szimbólumnév index alapján | - | - |
| **symbol_select** | **[In: 0, Out: 0]**<br>Összesen: 0 ENUM | Szimbólum hozzáadása/eltávolítása a Market Watchból | - | - |
| **symbol_is_synchronized** | **[In: 0, Out: 0]**<br>Összesen: 0 ENUM | Szerverrel való sync állapot | - | - |
| **symbol_info_double** | **[In: 1, Out: 0]**<br>Összesen: 1 ENUM (60 érték) | Double tulajdonságok (Bid, Ask, Point stb.) | `SymbolInfoDoubleProperty` (60 érték) - Tulajdonságválasztó | - |
| **symbol_info_integer** | **[In: 1, Out: 0]**<br>Összesen: 1 ENUM (37 érték) | Egész tulajdonságok (Digits, Spread stb.) | `SymbolInfoIntegerProperty` (37 érték) - Tulajdonságválasztó | - |
| **symbol_info_string** | **[In: 1, Out: 0]**<br>Összesen: 1 ENUM (15 érték) | String tulajdonságok (Description stb.) | `SymbolInfoStringProperty` (15 érték) - Tulajdonságválasztó | - |
| **symbol_info_margin_rate** | **[In: 1, Out: 0]**<br>Összesen: 1 ENUM (9 érték) | Margin követelmények megbízástípusokra | `ENUM_ORDER_TYPE` (9 érték) - Megbízástípus | - |
| **symbol_info_tick** | **[In: 0, Out: 0]**<br>Összesen: 0 ENUM | Utolsó tick adatok időbélyeggel | - | - |
| **symbol_info_session_quote** | **[In: 1, Out: 0]**<br>Összesen: 1 ENUM (7 érték) | Quote session idők | `BMT5_ENUM_DAY_OF_WEEK` (7 érték) - A hét napja | - |
| **symbol_info_session_trade** | **[In: 1, Out: 0]**<br>Összesen: 1 ENUM (7 érték) | Trade session idők | `BMT5_ENUM_DAY_OF_WEEK` (7 érték) - A hét napja | - |
| **symbol_params_many** | **[In: 1, Out: 13]**<br>Összesen: 14 ENUM | Részletes paraméterek több szimbólumhoz | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 érték) - Rendezési mód | **13 ENUM a SymbolParametersben:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. Pozíciók és megbízások (6 metódus)

### 3/6 metódus használ ENUM-eket (50%)

| Metódus | ENUM-szám | Leírás | Bemeneti ENUM-ek | Kimeneti ENUM-ek |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[In: 0, Out: 0]**<br>Összesen: 0 ENUM | Nyitott pozíciók száma | - | - |
| **opened_orders** | **[In: 1, Out: 6]**<br>Összesen: 7 ENUM | Összes nyitott megbízás és pozíció | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 érték) - Rendezési mód | **6 ENUM:**<br>**PositionInfo-ban:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**OpenedOrderInfo-ban:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[In: 0, Out: 0]**<br>Összesen: 0 ENUM | Csak ticket számok (könnyűsúlyú) | - | - |
| **order_history** | **[In: 1, Out: 7]**<br>Összesen: 8 ENUM | Historikus megbízások lapozással | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 érték) - Rendezési mód | **7 ENUM:**<br>**OrderHistoryData-ban:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**DealHistoryData-ban:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[In: 1, Out: 1]**<br>Összesen: 2 ENUM | Historikus pozíciók P&L-lel | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 érték) - Rendezési mód | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 érték) - Megbízástípus |
| **tick_value_with_size** | **[In: 0, Out: 0]**<br>Összesen: 0 ENUM | Tick érték és méret szimbólumokra | - | - |

---

## 📚 4. Market Depth / DOM (3 metódus)

### 1/3 metódus használ ENUM-eket (33%)

| Metódus | ENUM-szám | Leírás | Bemeneti ENUM-ek | Kimeneti ENUM-ek |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[In: 0, Out: 0]**<br>Összesen: 0 ENUM | Feliratkozás Depth of Market frissítésekre | - | - |
| **market_book_release** | **[In: 0, Out: 0]**<br>Összesen: 0 ENUM | Leiratkozás a DOM-ról | - | - |
| **market_book_get** | **[In: 0, Out: 1]**<br>Összesen: 1 ENUM (4 érték) | Aktuális market depth pillanatkép | - | `BookType` (4 érték) - Típus a bookban: BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. Kereskedési műveletek (6 metódus)

### 6/6 metódus használ ENUM-eket (100%)

| Metódus | ENUM-szám | Leírás | Bemeneti ENUM-ek | Kimeneti ENUM-ek |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[In: 2, Out: 0]**<br>Összesen: 2 ENUM (13 érték) | Piaci vagy pending megbízás küldése | **2 ENUM:**<br>`TMT5_ENUM_ORDER_TYPE` (9 érték) - Megbízástípus<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4 érték) - Megbízás élettartama | - |
| **order_modify** | **[In: 1, Out: 0]**<br>Összesen: 1 ENUM (4 érték) | Meglévő megbízás paramétereinek módosítása | `TMT5_ENUM_ORDER_TYPE_TIME` (4 érték) - Megbízás élettartama | - |
| **order_close** | **[In: 0, Out: 1]**<br>Összesen: 1 ENUM (3 érték) | Piaci vagy pending megbízás zárása | - | `MRPC_ORDER_CLOSE_MODE` (3 érték): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[In: 4, Out: 0]**<br>Összesen: 4 ENUM (23 érték) | Megbízás validálása küldés előtt | **4 ENUM a MrpcMqlTradeRequestben:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6 érték) - Trade akció típusa<br>`ENUM_ORDER_TYPE_TF` (9 érték) - Megbízástípus<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4 érték) - Kitöltési politika<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4 érték) - Megbízás élettartama | - |
| **order_calc_margin** | **[In: 1, Out: 0]**<br>Összesen: 1 ENUM (9 érték) | Szükséges margin számítása | `ENUM_ORDER_TYPE_TF` (9 érték) - Megbízástípus | - |
| **order_calc_profit** | **[In: 1, Out: 0]**<br>Összesen: 1 ENUM (9 érték) | Potenciális profit/veszteség számítása | `ENUM_ORDER_TYPE_TF` (9 érték) - Megbízástípus | - |

---

## 📡 6. Streaming metódusok (5 metódus)

### 3/5 metódus használ ENUM-eket (60%)

| Metódus | ENUM-szám | Leírás | Bemeneti ENUM-ek | Kimeneti ENUM-ek |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[In: 0, Out: 0]**<br>Összesen: 0 ENUM | Tick adatok streamelése (Bid/Ask frissítések) | - | - |
| **on_trade** | **[In: 0, Out: 1]**<br>Összesen: 11 ENUM (75 érték) | Trade események streamelése | - | **1 közvetlen + 10 nested struktúrában:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 érték) - OnTradeData.type<br>2-11. **Az event_data nested struktúráiban:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[In: 0, Out: 1]**<br>Összesen: 1 ENUM (2 érték) | Pozíció P&L frissítések streamelése | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 érték) - Eseménytípus az OnPositionProfitData.type mezőben |
| **on_positions_and_pending_orders_tickets** | **[In: 0, Out: 0]**<br>Összesen: 0 ENUM | Ticket változások streamelése | - | - |
| **on_trade_transaction** | **[In: 0, Out: 9]**<br>Összesen: 9 ENUM (107 érték) | Trade tranzakció események streamelése | - | **11 ENUM mező 9 egyedi típusból:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 érték) - OnTradeTransactionData.type<br>2-6. **MqlTradeTransactionben:** SUB_ENUM_TRADE_TRANSACTION_TYPE (11), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4)<br>7-10. **MqlTradeRequestben:** SUB_ENUM_TRADE_REQUEST_ACTIONS (7), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_TYPE_TIME (4)<br>11. **MqlTradeResultben:** MqlErrorTradeCode (42) |

---

## Fontos megjegyzések

### Python ENUM-hozzáférés

A Python az ENUM-eket protobuf modulokon keresztül éri el:

**Helyes:**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Using ENUM
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**Helytelen:**
```python
ACCOUNT_BALANCE  # NameError: name 'ACCOUNT_BALANCE' is not defined
```

### Speciális esetek

**1. AccountInfoInteger és SymbolInfoInteger:**

- Egyes tulajdonságok olyan értékeket adnak vissza, amelyek **ENUM-eket képviselnek**, de `int64`-ként jönnek

- Ezek **NEM típusos ENUM-ek**, csak számok!

**2. ReturnedCode:**

- A kereskedési műveletek `ReturnedCode` mezője **NEM ENUM**

- Egyszerű uint32 műveleti visszatérési kód

---

## Lásd még

- [MT5Account — Fő áttekintés](../MT5Account/MT5Account.Master.Overview.md) — minden alacsony szintű metódus, csoportosítva (Account, Symbol, Positions & Orders, Market Depth, Trading, Streaming).
- [Visszatérési kódok referencia](RETURN_CODES_REFERENCE.md) — a trade visszatérési kódok (nem enumok).
- [Szójegyzék → Enumok](GLOSSARY.md) — hogyan férünk az enumokhoz a protobuf modulokból.
