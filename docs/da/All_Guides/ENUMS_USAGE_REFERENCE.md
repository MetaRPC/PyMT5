# ENUMs-brugsreference - MT5Account (Python)

> Opslagstabel over ENUM-tilstedeværelse for alle MT5Account-metoder på lavt niveau

---

## ✅ Oversigtsstatistik

| Metodegruppe | Med ENUMs | I alt | Procent |
|--------------|------------|-------|------------|
| **Account Information** | 4 | 4 | 100% |
| **Symbol Information** | 7 | 13 | 54% |
| **Positions & Orders** | 3 | 6 | 50% |
| **Market Depth/DOM** | 1 | 3 | 33% |
| **Trading Operations** | 6 | 6 | 100% |
| **Streaming Methods** | 3 | 5 | 60% |
| **I ALT** | **24** | **37** | **65%** |

---

## 👤 1. Kontooplysninger (4 metoder)

### 4/4 metoder bruger ENUMs (100%)

| Metode | Antal ENUMs | Beskrivelse | Input ENUMs | Output ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[In: 0, Out: 1]**<br>I alt: 1 ENUM (3 værdier) | Hent alle kontodata i ét kald (ANBEFALET) | - | `MrpcEnumAccountTradeMode` (3 værdier) - Kontotype: DEMO, CONTEST, REAL |
| **account_info_double** | **[In: 1, Out: 0]**<br>I alt: 1 ENUM (14 værdier) | Hent double-egenskaber (Balance, Equity, Margin osv.) | `AccountInfoDoublePropertyType` (14 værdier): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[In: 1, Out: 0]**<br>I alt: 1 ENUM (11 værdier) | Hent integer-egenskaber (Login, Leverage osv.) | `AccountInfoIntegerPropertyType` (11 værdier): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[In: 1, Out: 0]**<br>I alt: 1 ENUM (4 værdier) | Hent string-egenskaber (Currency, Company osv.) | `AccountInfoStringPropertyType` (4 værdier): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. Symboloplysninger (13 metoder)

### 7/13 metoder bruger ENUMs (54%)

| Metode | Antal ENUMs | Beskrivelse | Input ENUMs | Output ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[In: 0, Out: 0]**<br>I alt: 0 ENUMs | Tæl samlede/valgte symboler | - | - |
| **symbol_exist** | **[In: 0, Out: 0]**<br>I alt: 0 ENUMs | Tjek om et symbol findes | - | - |
| **symbol_name** | **[In: 0, Out: 0]**<br>I alt: 0 ENUMs | Hent symbolnavn ud fra indeks | - | - |
| **symbol_select** | **[In: 0, Out: 0]**<br>I alt: 0 ENUMs | Tilføj/fjern symbol fra Market Watch | - | - |
| **symbol_is_synchronized** | **[In: 0, Out: 0]**<br>I alt: 0 ENUMs | Tjek synkroniseringsstatus med serveren | - | - |
| **symbol_info_double** | **[In: 1, Out: 0]**<br>I alt: 1 ENUM (60 værdier) | Hent double-egenskaber (Bid, Ask, Point osv.) | `SymbolInfoDoubleProperty` (60 værdier) - Egenskabsvælger | - |
| **symbol_info_integer** | **[In: 1, Out: 0]**<br>I alt: 1 ENUM (37 værdier) | Hent integer-egenskaber (Digits, Spread osv.) | `SymbolInfoIntegerProperty` (37 værdier) - Egenskabsvælger | - |
| **symbol_info_string** | **[In: 1, Out: 0]**<br>I alt: 1 ENUM (15 værdier) | Hent string-egenskaber (Description osv.) | `SymbolInfoStringProperty` (15 værdier) - Egenskabsvælger | - |
| **symbol_info_margin_rate** | **[In: 1, Out: 0]**<br>I alt: 1 ENUM (9 værdier) | Hent margin-krav for ordretyper | `ENUM_ORDER_TYPE` (9 værdier) - Ordretype | - |
| **symbol_info_tick** | **[In: 0, Out: 0]**<br>I alt: 0 ENUMs | Hent seneste tick-data med tidsstempel | - | - |
| **symbol_info_session_quote** | **[In: 1, Out: 0]**<br>I alt: 1 ENUM (7 værdier) | Hent tider for kurssession | `BMT5_ENUM_DAY_OF_WEEK` (7 værdier) - Ugedag | - |
| **symbol_info_session_trade** | **[In: 1, Out: 0]**<br>I alt: 1 ENUM (7 værdier) | Hent tider for handelssession | `BMT5_ENUM_DAY_OF_WEEK` (7 værdier) - Ugedag | - |
| **symbol_params_many** | **[In: 1, Out: 13]**<br>I alt: 14 ENUMs | Hent detaljerede parametre for flere symboler | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 værdier) - Sorteringstilstand | **13 ENUMs i SymbolParameters:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. Positions- og ordreoplysninger (6 metoder)

### 3/6 metoder bruger ENUMs (50%)

| Metode | Antal ENUMs | Beskrivelse | Input ENUMs | Output ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[In: 0, Out: 0]**<br>I alt: 0 ENUMs | Tæl åbne positioner | - | - |
| **opened_orders** | **[In: 1, Out: 6]**<br>I alt: 7 ENUMs | Hent alle åbne ordrer og positioner | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 værdier) - Sorteringstilstand | **6 ENUMs:**<br>**I PositionInfo:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**I OpenedOrderInfo:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[In: 0, Out: 0]**<br>I alt: 0 ENUMs | Hent kun ticket-numre (letvægts) | - | - |
| **order_history** | **[In: 1, Out: 7]**<br>I alt: 8 ENUMs | Hent historiske ordrer med paginering | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 værdier) - Sorteringstilstand | **7 ENUMs:**<br>**I OrderHistoryData:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**I DealHistoryData:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[In: 1, Out: 1]**<br>I alt: 2 ENUMs | Hent historiske positioner med P&L | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 værdier) - Sorteringstilstand | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 værdier) - Ordretype |
| **tick_value_with_size** | **[In: 0, Out: 0]**<br>I alt: 0 ENUMs | Hent tick-værdi og -størrelse for symboler | - | - |

---

## 📚 4. Market Depth / DOM (3 metoder)

### 1/3 metoder bruger ENUMs (33%)

| Metode | Antal ENUMs | Beskrivelse | Input ENUMs | Output ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[In: 0, Out: 0]**<br>I alt: 0 ENUMs | Abonnér på Depth of Market-opdateringer | - | - |
| **market_book_release** | **[In: 0, Out: 0]**<br>I alt: 0 ENUMs | Afmeld DOM | - | - |
| **market_book_get** | **[In: 0, Out: 1]**<br>I alt: 1 ENUM (4 værdier) | Hent øjebliksbillede af aktuel markedsdybde | - | `BookType` (4 værdier) - Ordretype i book: BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. Handelsoperationer (6 metoder)

### 6/6 metoder bruger ENUMs (100%)

| Metode | Antal ENUMs | Beskrivelse | Input ENUMs | Output ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[In: 2, Out: 0]**<br>I alt: 2 ENUMs (13 værdier) | Send market- eller pending-ordre | **2 ENUMs:**<br>`TMT5_ENUM_ORDER_TYPE` (9 værdier) - Ordretype<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4 værdier) - Ordrelevetid | - |
| **order_modify** | **[In: 1, Out: 0]**<br>I alt: 1 ENUM (4 værdier) | Ændr parametre for en eksisterende ordre | `TMT5_ENUM_ORDER_TYPE_TIME` (4 værdier) - Ordrelevetid | - |
| **order_close** | **[In: 0, Out: 1]**<br>I alt: 1 ENUM (3 værdier) | Luk market- eller pending-ordre | - | `MRPC_ORDER_CLOSE_MODE` (3 værdier): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[In: 4, Out: 0]**<br>I alt: 4 ENUMs (23 værdier) | Validér ordre før afsendelse | **4 ENUMs i MrpcMqlTradeRequest:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6 værdier) - Type af handelshandling<br>`ENUM_ORDER_TYPE_TF` (9 værdier) - Ordretype<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4 værdier) - Ordreudfyldningspolitik<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4 værdier) - Ordrelevetid | - |
| **order_calc_margin** | **[In: 1, Out: 0]**<br>I alt: 1 ENUM (9 værdier) | Beregn påkrævet margin | `ENUM_ORDER_TYPE_TF` (9 værdier) - Ordretype | - |
| **order_calc_profit** | **[In: 1, Out: 0]**<br>I alt: 1 ENUM (9 værdier) | Beregn potentiel gevinst/tab | `ENUM_ORDER_TYPE_TF` (9 værdier) - Ordretype | - |

---

## 📡 6. Streaming-metoder (5 metoder)

### 3/5 metoder bruger ENUMs (60%)

| Metode | Antal ENUMs | Beskrivelse | Input ENUMs | Output ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[In: 0, Out: 0]**<br>I alt: 0 ENUMs | Stream tick-data (Bid/Ask-opdateringer) | - | - |
| **on_trade** | **[In: 0, Out: 1]**<br>I alt: 11 ENUMs (75 værdier) | Stream handelshændelser | - | **1 direkte + 10 i indlejrede strukturer:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 værdier) - OnTradeData.type<br>2-11. **I indlejrede event_data-strukturer:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[In: 0, Out: 1]**<br>I alt: 1 ENUM (2 værdier) | Stream P&L-opdateringer for positioner | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 værdier) - Hændelsestype i feltet OnPositionProfitData.type |
| **on_positions_and_pending_orders_tickets** | **[In: 0, Out: 0]**<br>I alt: 0 ENUMs | Stream ticket-ændringer | - | - |
| **on_trade_transaction** | **[In: 0, Out: 9]**<br>I alt: 9 ENUMs (107 værdier) | Stream handelstransaktionshændelser | - | **11 ENUM-felter fra 9 unikke typer:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 værdier) - OnTradeTransactionData.type<br>2-6. **I MqlTradeTransaction:** SUB_ENUM_TRADE_TRANSACTION_TYPE (11 værdier), SUB_ENUM_ORDER_TYPE (9 værdier), SUB_ENUM_ORDER_STATE (10 værdier), SUB_ENUM_DEAL_TYPE (18 værdier), SUB_ENUM_ORDER_TYPE_TIME (4 værdier)<br>7-10. **I MqlTradeRequest:** SUB_ENUM_TRADE_REQUEST_ACTIONS (7 værdier), SUB_ENUM_ORDER_TYPE (9 værdier), SUB_ENUM_ORDER_TYPE_FILLING (4 værdier), SUB_ENUM_ORDER_TYPE_TIME (4 værdier)<br>11. **I MqlTradeResult:** MqlErrorTradeCode (42 værdier) |

---

## Vigtige bemærkninger

### ENUM-adgang i Python

Python tilgår ENUMs gennem protobuf-moduler:

**Korrekt:**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Brug af ENUM
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**Forkert:**
```python
ACCOUNT_BALANCE  # NameError: name 'ACCOUNT_BALANCE' is not defined
```

### Særtilfælde

**1. AccountInfoInteger og SymbolInfoInteger:**

- Nogle egenskaber returnerer værdier, der **repræsenterer ENUMs**, men returneres som `int64`

- Disse er **IKKE typede ENUMs**, bare tal!

**2. ReturnedCode:**

- ReturnedCode-feltet i handelsoperationer er **IKKE en ENUM**

- Det er en almindelig uint32-operationsreturkode

---

## Se også

- [MT5Account — Master Overview](../MT5Account/MT5Account.Master.Overview.md) — alle metoder på lavt niveau, grupperet (Account, Symbol, Positions & Orders, Market Depth, Trading, Streaming).
- [Return Codes Reference](RETURN_CODES_REFERENCE.md) — handelsreturkoderne (ikke enums).
- [Glossary → Enums](GLOSSARY.md) — hvordan enums tilgås fra protobuf-moduler.
