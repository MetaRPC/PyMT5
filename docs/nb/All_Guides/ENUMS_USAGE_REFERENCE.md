# ENUM-bruk i MT5Account (Python)

> Oppslagstabell for hvilke ENUM-er lavnivåmetodene i MT5Account bruker

---

## ✅ Oppsummering

| Metodegruppe | Med ENUM | Totalt | Prosent |
|--------------|------------|-------|------------|
| **Kontoinformasjon** | 4 | 4 | 100% |
| **Symbolinformasjon** | 7 | 13 | 54% |
| **Posisjoner og ordrer** | 3 | 6 | 50% |
| **Markedsdybde/DOM** | 1 | 3 | 33% |
| **Handelsoperasjoner** | 6 | 6 | 100% |
| **Strømmemetoder** | 3 | 5 | 60% |
| **TOTALT** | **24** | **37** | **65%** |

---

## 👤 1. Kontoinformasjon (4 metoder)

### 4/4 metoder bruker ENUM (100%)

| Metode | Antall ENUM | Beskrivelse | ENUM inn | ENUM ut |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[Inn: 0, Ut: 1]**<br>Totalt: 1 ENUM (3 verdier) | Hent alle kontodata i ett kall (ANBEFALT) | - | `MrpcEnumAccountTradeMode` (3 verdier) - Kontotype: DEMO, CONTEST, REAL |
| **account_info_double** | **[Inn: 1, Ut: 0]**<br>Totalt: 1 ENUM (14 verdier) | Hent double-egenskaper (saldo, egenkapital, margin og så videre) | `AccountInfoDoublePropertyType` (14 verdier): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[Inn: 1, Ut: 0]**<br>Totalt: 1 ENUM (11 verdier) | Hent heltallsegenskaper (innlogging, giring og så videre) | `AccountInfoIntegerPropertyType` (11 verdier): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[Inn: 1, Ut: 0]**<br>Totalt: 1 ENUM (4 verdier) | Hent streng-egenskaper (valuta, selskap og så videre) | `AccountInfoStringPropertyType` (4 verdier): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. Symbolinformasjon (13 metoder)

### 7/13 metoder bruker ENUM (54%)

| Metode | Antall ENUM | Beskrivelse | ENUM inn | ENUM ut |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[Inn: 0, Ut: 0]**<br>Totalt: 0 ENUM-er | Tell totalt antall eller valgte symboler | - | - |
| **symbol_exist** | **[Inn: 0, Ut: 0]**<br>Totalt: 0 ENUM-er | Sjekk om symbolet finnes | - | - |
| **symbol_name** | **[Inn: 0, Ut: 0]**<br>Totalt: 0 ENUM-er | Hent symbolnavn etter indeks | - | - |
| **symbol_select** | **[Inn: 0, Ut: 0]**<br>Totalt: 0 ENUM-er | Legg til eller fjern symbol fra Market Watch | - | - |
| **symbol_is_synchronized** | **[Inn: 0, Ut: 0]**<br>Totalt: 0 ENUM-er | Sjekk synkstatus mot serveren | - | - |
| **symbol_info_double** | **[Inn: 1, Ut: 0]**<br>Totalt: 1 ENUM (60 verdier) | Hent double-egenskaper (bid, ask, punkt og så videre) | `SymbolInfoDoubleProperty` (60 verdier) - Egenskapsvelger | - |
| **symbol_info_integer** | **[Inn: 1, Ut: 0]**<br>Totalt: 1 ENUM (37 verdier) | Hent heltallsegenskaper (desimaler, spread og så videre) | `SymbolInfoIntegerProperty` (37 verdier) - Egenskapsvelger | - |
| **symbol_info_string** | **[Inn: 1, Ut: 0]**<br>Totalt: 1 ENUM (15 verdier) | Hent streng-egenskaper (beskrivelse og så videre) | `SymbolInfoStringProperty` (15 verdier) - Egenskapsvelger | - |
| **symbol_info_margin_rate** | **[Inn: 1, Ut: 0]**<br>Totalt: 1 ENUM (9 verdier) | Hent margin-krav for ordretyper | `ENUM_ORDER_TYPE` (9 verdier) - Ordretype | - |
| **symbol_info_tick** | **[Inn: 0, Ut: 0]**<br>Totalt: 0 ENUM-er | Hent siste tick med tidsstempel | - | - |
| **symbol_info_session_quote** | **[Inn: 1, Ut: 0]**<br>Totalt: 1 ENUM (7 verdier) | Hent tider for kursøkt | `BMT5_ENUM_DAY_OF_WEEK` (7 verdier) - Ukedag | - |
| **symbol_info_session_trade** | **[Inn: 1, Ut: 0]**<br>Totalt: 1 ENUM (7 verdier) | Hent tider for handelsøkt | `BMT5_ENUM_DAY_OF_WEEK` (7 verdier) - Ukedag | - |
| **symbol_params_many** | **[Inn: 1, Ut: 13]**<br>Totalt: 14 ENUM-er | Hent detaljerte parametre for flere symboler | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 verdier) - Sorteringsmodus | **13 ENUM-er i SymbolParameters:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. Posisjoner og ordrer (6 metoder)

### 3/6 metoder bruker ENUM (50%)

| Metode | Antall ENUM | Beskrivelse | ENUM inn | ENUM ut |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[Inn: 0, Ut: 0]**<br>Totalt: 0 ENUM-er | Tell åpne posisjoner | - | - |
| **opened_orders** | **[Inn: 1, Ut: 6]**<br>Totalt: 7 ENUM-er | Hent alle åpne ordrer og posisjoner | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 verdier) - Sorteringsmodus | **6 ENUM-er:**<br>**I PositionInfo:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**I OpenedOrderInfo:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[Inn: 0, Ut: 0]**<br>Totalt: 0 ENUM-er | Hent bare ticket-numre (lett) | - | - |
| **order_history** | **[Inn: 1, Ut: 7]**<br>Totalt: 8 ENUM-er | Hent historiske ordrer med paginering | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 verdier) - Sorteringsmodus | **7 ENUM-er:**<br>**I OrderHistoryData:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**I DealHistoryData:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[Inn: 1, Ut: 1]**<br>Totalt: 2 ENUM-er | Hent historiske posisjoner med resultat | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 verdier) - Sorteringsmodus | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 verdier) - Ordretype |
| **tick_value_with_size** | **[Inn: 0, Ut: 0]**<br>Totalt: 0 ENUM-er | Hent tick-verdi og størrelse for symboler | - | - |

---

## 📚 4. Markedsdybde / DOM (3 metoder)

### 1/3 metoder bruker ENUM (33%)

| Metode | Antall ENUM | Beskrivelse | ENUM inn | ENUM ut |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[Inn: 0, Ut: 0]**<br>Totalt: 0 ENUM-er | Abonner på oppdateringer av markedsdybde | - | - |
| **market_book_release** | **[Inn: 0, Ut: 0]**<br>Totalt: 0 ENUM-er | Avslutt abonnement på DOM | - | - |
| **market_book_get** | **[Inn: 0, Ut: 1]**<br>Totalt: 1 ENUM (4 verdier) | Hent øyeblikksbilde av markedsdybden | - | `BookType` (4 verdier) - Ordretype i boken: BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. Handelsoperasjoner (6 metoder)

### 6/6 metoder bruker ENUM (100%)

| Metode | Antall ENUM | Beskrivelse | ENUM inn | ENUM ut |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[Inn: 2, Ut: 0]**<br>Totalt: 2 ENUM-er (13 verdier) | Send markedsordre eller ventende ordre | **2 ENUM-er:**<br>`TMT5_ENUM_ORDER_TYPE` (9 verdier) - Ordretype<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4 verdier) - Ordrevarighet | - |
| **order_modify** | **[Inn: 1, Ut: 0]**<br>Totalt: 1 ENUM (4 verdier) | Endre parametre på en eksisterende ordre | `TMT5_ENUM_ORDER_TYPE_TIME` (4 verdier) - Ordrevarighet | - |
| **order_close** | **[Inn: 0, Ut: 1]**<br>Totalt: 1 ENUM (3 verdier) | Lukk markedsordre eller ventende ordre | - | `MRPC_ORDER_CLOSE_MODE` (3 verdier): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[Inn: 4, Ut: 0]**<br>Totalt: 4 ENUM-er (23 verdier) | Valider ordren før sending | **4 ENUM-er i MrpcMqlTradeRequest:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6 verdier) - Type handelsaksjon<br>`ENUM_ORDER_TYPE_TF` (9 verdier) - Ordretype<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4 verdier) - Fyllingspolicy<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4 verdier) - Ordrevarighet | - |
| **order_calc_margin** | **[Inn: 1, Ut: 0]**<br>Totalt: 1 ENUM (9 verdier) | Beregn nødvendig margin | `ENUM_ORDER_TYPE_TF` (9 verdier) - Ordretype | - |
| **order_calc_profit** | **[Inn: 1, Ut: 0]**<br>Totalt: 1 ENUM (9 verdier) | Beregn mulig gevinst eller tap | `ENUM_ORDER_TYPE_TF` (9 verdier) - Ordretype | - |

---

## 📡 6. Strømmemetoder (5 metoder)

### 3/5 metoder bruker ENUM (60%)

| Metode | Antall ENUM | Beskrivelse | ENUM inn | ENUM ut |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[Inn: 0, Ut: 0]**<br>Totalt: 0 ENUM-er | Strøm tick-data (oppdateringer av bid/ask) | - | - |
| **on_trade** | **[Inn: 0, Ut: 1]**<br>Totalt: 11 ENUM-er (75 verdier) | Strøm handelshendelser | - | **1 direkte + 10 i nestede strukturer:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 verdier) - OnTradeData.type<br>2-11. **I nestede strukturer i event_data:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[Inn: 0, Ut: 1]**<br>Totalt: 1 ENUM (2 verdier) | Strøm oppdateringer av posisjonsresultat | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 verdier) - Hendelsestype i feltet OnPositionProfitData.type |
| **on_positions_and_pending_orders_tickets** | **[Inn: 0, Ut: 0]**<br>Totalt: 0 ENUM-er | Strøm endringer i ticket | - | - |
| **on_trade_transaction** | **[Inn: 0, Ut: 9]**<br>Totalt: 9 ENUM-er (107 verdier) | Strøm hendelser for handelstransaksjoner | - | **11 ENUM-felt fra 9 unike typer:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 verdier) - OnTradeTransactionData.type<br>2-6. **I MqlTradeTransaction:** SUB_ENUM_TRADE_TRANSACTION_TYPE (11 verdier), SUB_ENUM_ORDER_TYPE (9 verdier), SUB_ENUM_ORDER_STATE (10 verdier), SUB_ENUM_DEAL_TYPE (18 verdier), SUB_ENUM_ORDER_TYPE_TIME (4 verdier)<br>7-10. **I MqlTradeRequest:** SUB_ENUM_TRADE_REQUEST_ACTIONS (7 verdier), SUB_ENUM_ORDER_TYPE (9 verdier), SUB_ENUM_ORDER_TYPE_FILLING (4 verdier), SUB_ENUM_ORDER_TYPE_TIME (4 verdier)<br>11. **I MqlTradeResult:** MqlErrorTradeCode (42 verdier) |

---

## Viktige merknader

### ENUM-tilgang i Python

Python når ENUM-er gjennom protobuf-moduler:

**Riktig:**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Bruk av ENUM
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**Feil:**
```python
ACCOUNT_BALANCE  # NameError: name 'ACCOUNT_BALANCE' is not defined
```

### Spesialtilfeller

**1. AccountInfoInteger og SymbolInfoInteger:**

- Noen egenskaper returnerer verdier som **står for ENUM-er**, men kommer tilbake som `int64`

- Dette er **ikke typede ENUM-er**, bare tall.

**2. ReturnedCode:**

- Feltet ReturnedCode i handelsoperasjoner er **ikke en ENUM**

- Det er en vanlig returkode av typen uint32

---

## Se også

- [MT5Account — hovedoversikt](../MT5Account/MT5Account.Master.Overview.md) — alle lavnivåmetoder, gruppert (konto, symbol, posisjoner og ordrer, markedsdybde, handel, strømming).
- [Returkoder](RETURN_CODES_REFERENCE.md) — handelsreturkodene (ikke enum).
- [Ordliste → Enum](GLOSSARY.md) — hvordan enum hentes fra protobuf-moduler.
