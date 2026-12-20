# Referens för användning av ENUMs - MT5Account (Python)

> Uppslagstabell över ENUM-förekomst för alla lågnivåmetoder i MT5Account

---

## ✅ Sammanfattande statistik

| Metodgrupp | Med ENUMs | Totalt | Procent |
|--------------|------------|-------|------------|
| **Kontoinformation** | 4 | 4 | 100 % |
| **Symbolinformation** | 7 | 13 | 54 % |
| **Positioner och order** | 3 | 6 | 50 % |
| **Marknadsdjup/DOM** | 1 | 3 | 33 % |
| **Handelsoperationer** | 6 | 6 | 100 % |
| **Streaming-metoder** | 3 | 5 | 60 % |
| **TOTALT** | **24** | **37** | **65 %** |

---

## 👤 1. Kontoinformation (4 metoder)

### 4/4 metoder använder ENUMs (100 %)

| Metod | Antal ENUMs | Beskrivning | Indata-ENUMs | Utdata-ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[In: 0, Ut: 1]**<br>Totalt: 1 ENUM (3 värden) | Hämtar all kontodata i ett anrop (REKOMMENDERAS) | - | `MrpcEnumAccountTradeMode` (3 värden) - Kontotyp: DEMO, CONTEST, REAL |
| **account_info_double** | **[In: 1, Ut: 0]**<br>Totalt: 1 ENUM (14 värden) | Hämtar double-egenskaper (Saldo, Equity, Marginal osv.) | `AccountInfoDoublePropertyType` (14 värden): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[In: 1, Ut: 0]**<br>Totalt: 1 ENUM (11 värden) | Hämtar heltalsegenskaper (Login, Hävstång osv.) | `AccountInfoIntegerPropertyType` (11 värden): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[In: 1, Ut: 0]**<br>Totalt: 1 ENUM (4 värden) | Hämtar strängegenskaper (Valuta, Företag osv.) | `AccountInfoStringPropertyType` (4 värden): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. Symbolinformation (13 metoder)

### 7/13 metoder använder ENUMs (54 %)

| Metod | Antal ENUMs | Beskrivning | Indata-ENUMs | Utdata-ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[In: 0, Ut: 0]**<br>Totalt: 0 ENUMs | Räknar totalt antal / valda symboler | - | - |
| **symbol_exist** | **[In: 0, Ut: 0]**<br>Totalt: 0 ENUMs | Kontrollerar om en symbol finns | - | - |
| **symbol_name** | **[In: 0, Ut: 0]**<br>Totalt: 0 ENUMs | Hämtar symbolnamn via index | - | - |
| **symbol_select** | **[In: 0, Ut: 0]**<br>Totalt: 0 ENUMs | Lägger till/tar bort symbol från Market Watch | - | - |
| **symbol_is_synchronized** | **[In: 0, Ut: 0]**<br>Totalt: 0 ENUMs | Kontrollerar synkroniseringsstatus med servern | - | - |
| **symbol_info_double** | **[In: 1, Ut: 0]**<br>Totalt: 1 ENUM (60 värden) | Hämtar double-egenskaper (Bid, Ask, Point osv.) | `SymbolInfoDoubleProperty` (60 värden) - Egenskapsväljare | - |
| **symbol_info_integer** | **[In: 1, Ut: 0]**<br>Totalt: 1 ENUM (37 värden) | Hämtar heltalsegenskaper (Digits, Spread osv.) | `SymbolInfoIntegerProperty` (37 värden) - Egenskapsväljare | - |
| **symbol_info_string** | **[In: 1, Ut: 0]**<br>Totalt: 1 ENUM (15 värden) | Hämtar strängegenskaper (Beskrivning osv.) | `SymbolInfoStringProperty` (15 värden) - Egenskapsväljare | - |
| **symbol_info_margin_rate** | **[In: 1, Ut: 0]**<br>Totalt: 1 ENUM (9 värden) | Hämtar marginalkrav för ordertyper | `ENUM_ORDER_TYPE` (9 värden) - Ordertyp | - |
| **symbol_info_tick** | **[In: 0, Ut: 0]**<br>Totalt: 0 ENUMs | Hämtar senaste tick-data med tidsstämpel | - | - |
| **symbol_info_session_quote** | **[In: 1, Ut: 0]**<br>Totalt: 1 ENUM (7 värden) | Hämtar tiderna för noteringssessioner | `BMT5_ENUM_DAY_OF_WEEK` (7 värden) - Veckodag | - |
| **symbol_info_session_trade** | **[In: 1, Ut: 0]**<br>Totalt: 1 ENUM (7 värden) | Hämtar tiderna för handelssessioner | `BMT5_ENUM_DAY_OF_WEEK` (7 värden) - Veckodag | - |
| **symbol_params_many** | **[In: 1, Ut: 13]**<br>Totalt: 14 ENUMs | Hämtar detaljerade parametrar för flera symboler | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 värden) - Sorteringsläge | **13 ENUMs i SymbolParameters:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. Information om positioner och order (6 metoder)

### 3/6 metoder använder ENUMs (50 %)

| Metod | Antal ENUMs | Beskrivning | Indata-ENUMs | Utdata-ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[In: 0, Ut: 0]**<br>Totalt: 0 ENUMs | Räknar öppna positioner | - | - |
| **opened_orders** | **[In: 1, Ut: 6]**<br>Totalt: 7 ENUMs | Hämtar alla öppnade order och positioner | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 värden) - Sorteringsläge | **6 ENUMs:**<br>**I PositionInfo:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**I OpenedOrderInfo:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[In: 0, Ut: 0]**<br>Totalt: 0 ENUMs | Hämtar endast ticketnummer (lättviktigt) | - | - |
| **order_history** | **[In: 1, Ut: 7]**<br>Totalt: 8 ENUMs | Hämtar historiska order med paginering | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 värden) - Sorteringsläge | **7 ENUMs:**<br>**I OrderHistoryData:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**I DealHistoryData:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[In: 1, Ut: 1]**<br>Totalt: 2 ENUMs | Hämtar historiska positioner med P&L | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 värden) - Sorteringsläge | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 värden) - Ordertyp |
| **tick_value_with_size** | **[In: 0, Ut: 0]**<br>Totalt: 0 ENUMs | Hämtar tickvärde och -storlek för symboler | - | - |

---

## 📚 4. Marknadsdjup / DOM (3 metoder)

### 1/3 metoder använder ENUMs (33 %)

| Metod | Antal ENUMs | Beskrivning | Indata-ENUMs | Utdata-ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[In: 0, Ut: 0]**<br>Totalt: 0 ENUMs | Prenumererar på uppdateringar av marknadsdjup | - | - |
| **market_book_release** | **[In: 0, Ut: 0]**<br>Totalt: 0 ENUMs | Avslutar prenumerationen på DOM | - | - |
| **market_book_get** | **[In: 0, Ut: 1]**<br>Totalt: 1 ENUM (4 värden) | Hämtar en ögonblicksbild av aktuellt marknadsdjup | - | `BookType` (4 värden) - Ordertyp i orderboken: BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. Handelsoperationer (6 metoder)

### 6/6 metoder använder ENUMs (100 %)

| Metod | Antal ENUMs | Beskrivning | Indata-ENUMs | Utdata-ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[In: 2, Ut: 0]**<br>Totalt: 2 ENUMs (13 värden) | Skickar en marknadsorder eller väntande order | **2 ENUMs:**<br>`TMT5_ENUM_ORDER_TYPE` (9 värden) - Ordertyp<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4 värden) - Orderns livslängd | - |
| **order_modify** | **[In: 1, Ut: 0]**<br>Totalt: 1 ENUM (4 värden) | Ändrar parametrar för en befintlig order | `TMT5_ENUM_ORDER_TYPE_TIME` (4 värden) - Orderns livslängd | - |
| **order_close** | **[In: 0, Ut: 1]**<br>Totalt: 1 ENUM (3 värden) | Stänger en marknadsorder eller väntande order | - | `MRPC_ORDER_CLOSE_MODE` (3 värden): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[In: 4, Ut: 0]**<br>Totalt: 4 ENUMs (23 värden) | Validerar en order innan den skickas | **4 ENUMs i MrpcMqlTradeRequest:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6 värden) - Typ av handelsåtgärd<br>`ENUM_ORDER_TYPE_TF` (9 värden) - Ordertyp<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4 värden) - Orderfyllningspolicy<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4 värden) - Orderns livslängd | - |
| **order_calc_margin** | **[In: 1, Ut: 0]**<br>Totalt: 1 ENUM (9 värden) | Beräknar nödvändig marginal | `ENUM_ORDER_TYPE_TF` (9 värden) - Ordertyp | - |
| **order_calc_profit** | **[In: 1, Ut: 0]**<br>Totalt: 1 ENUM (9 värden) | Beräknar potentiell vinst/förlust | `ENUM_ORDER_TYPE_TF` (9 värden) - Ordertyp | - |

---

## 📡 6. Streaming-metoder (5 metoder)

### 3/5 metoder använder ENUMs (60 %)

| Metod | Antal ENUMs | Beskrivning | Indata-ENUMs | Utdata-ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[In: 0, Ut: 0]**<br>Totalt: 0 ENUMs | Strömmar tick-data (Bid/Ask-uppdateringar) | - | - |
| **on_trade** | **[In: 0, Ut: 1]**<br>Totalt: 11 ENUMs (75 värden) | Strömmar handelshändelser | - | **1 direkt + 10 i nästlade strukturer:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 värden) - OnTradeData.type<br>2-11. **I nästlade strukturer i event_data:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[In: 0, Ut: 1]**<br>Totalt: 1 ENUM (2 värden) | Strömmar P&L-uppdateringar för positioner | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 värden) - Händelsetyp i fältet OnPositionProfitData.type |
| **on_positions_and_pending_orders_tickets** | **[In: 0, Ut: 0]**<br>Totalt: 0 ENUMs | Strömmar ticketändringar | - | - |
| **on_trade_transaction** | **[In: 0, Ut: 9]**<br>Totalt: 9 ENUMs (107 värden) | Strömmar händelser för handelstransaktioner | - | **11 ENUM-fält från 9 unika typer:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 värden) - OnTradeTransactionData.type<br>2-6. **I MqlTradeTransaction:** SUB_ENUM_TRADE_TRANSACTION_TYPE (11 värden), SUB_ENUM_ORDER_TYPE (9 värden), SUB_ENUM_ORDER_STATE (10 värden), SUB_ENUM_DEAL_TYPE (18 värden), SUB_ENUM_ORDER_TYPE_TIME (4 värden)<br>7-10. **I MqlTradeRequest:** SUB_ENUM_TRADE_REQUEST_ACTIONS (7 värden), SUB_ENUM_ORDER_TYPE (9 värden), SUB_ENUM_ORDER_TYPE_FILLING (4 värden), SUB_ENUM_ORDER_TYPE_TIME (4 värden)<br>11. **I MqlTradeResult:** MqlErrorTradeCode (42 värden) |

---

## Viktiga anmärkningar

### Åtkomst till ENUMs från Python

Python kommer åt ENUMs via protobuf-moduler:

**Korrekt:**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Använder ENUM
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**Felaktigt:**
```python
ACCOUNT_BALANCE  # NameError: namnet 'ACCOUNT_BALANCE' är inte definierat
```

### Specialfall

**1. AccountInfoInteger och SymbolInfoInteger:**

- Vissa egenskaper returnerar värden som **representerar ENUMs**, men returneras som `int64`

- Dessa är **INTE typade ENUMs**, bara tal!

**2. ReturnedCode:**

- Fältet ReturnedCode i handelsoperationer är **INTE en ENUM**

- Det är en vanlig uint32-returkod för operationer

---

## Se även

- [MT5Account — Huvudöversikt](../MT5Account/MT5Account.Master.Overview.md) — alla lågnivåmetoder, grupperade (Konto, Symbol, Positioner och order, Marknadsdjup, Trading, Streaming).
- [Referens för returkoder](RETURN_CODES_REFERENCE.md) — handelns returkoder (inte enums).
- [Ordlista → Enums](GLOSSARY.md) — hur enums nås från protobuf-moduler.
