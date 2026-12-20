# ENUMs-gebruiksreferentie - MT5Account (Python)

> Opzoektabel voor de aanwezigheid van ENUMs in alle low-level methoden van MT5Account

---

## ✅ Samenvattende statistieken

| Methodegroep | Met ENUMs | Totaal | Percentage |
|--------------|------------|-------|------------|
| **Account-informatie** | 4 | 4 | 100% |
| **Symboolinformatie** | 7 | 13 | 54% |
| **Posities & orders** | 3 | 6 | 50% |
| **Marktdiepte/DOM** | 1 | 3 | 33% |
| **Trading-operaties** | 6 | 6 | 100% |
| **Streaming-methoden** | 3 | 5 | 60% |
| **TOTAAL** | **24** | **37** | **65%** |

---

## 👤 1. Account-informatie (4 methoden)

### 4/4 methoden gebruiken ENUMs (100%)

| Methode | Aantal ENUMs | Beschrijving | Invoer-ENUMs | Uitvoer-ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[In: 0, Uit: 1]**<br>Totaal: 1 ENUM (3 waarden) | Haal alle account-data op in één aanroep (AANBEVOLEN) | - | `MrpcEnumAccountTradeMode` (3 waarden) - Account-type: DEMO, CONTEST, REAL |
| **account_info_double** | **[In: 1, Uit: 0]**<br>Totaal: 1 ENUM (14 waarden) | Haal double-properties op (Saldo, Equity, Marge, enz.) | `AccountInfoDoublePropertyType` (14 waarden): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[In: 1, Uit: 0]**<br>Totaal: 1 ENUM (11 waarden) | Haal integer-properties op (Login, Hefboom, enz.) | `AccountInfoIntegerPropertyType` (11 waarden): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[In: 1, Uit: 0]**<br>Totaal: 1 ENUM (4 waarden) | Haal string-properties op (Valuta, Bedrijf, enz.) | `AccountInfoStringPropertyType` (4 waarden): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. Symboolinformatie (13 methoden)

### 7/13 methoden gebruiken ENUMs (54%)

| Methode | Aantal ENUMs | Beschrijving | Invoer-ENUMs | Uitvoer-ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[In: 0, Uit: 0]**<br>Totaal: 0 ENUMs | Tel totale/geselecteerde symbolen | - | - |
| **symbol_exist** | **[In: 0, Uit: 0]**<br>Totaal: 0 ENUMs | Controleer of een symbool bestaat | - | - |
| **symbol_name** | **[In: 0, Uit: 0]**<br>Totaal: 0 ENUMs | Haal symboolnaam op via index | - | - |
| **symbol_select** | **[In: 0, Uit: 0]**<br>Totaal: 0 ENUMs | Voeg symbool toe aan/verwijder uit Market Watch | - | - |
| **symbol_is_synchronized** | **[In: 0, Uit: 0]**<br>Totaal: 0 ENUMs | Controleer synchronisatiestatus met de server | - | - |
| **symbol_info_double** | **[In: 1, Uit: 0]**<br>Totaal: 1 ENUM (60 waarden) | Haal double-properties op (Bid, Ask, Point, enz.) | `SymbolInfoDoubleProperty` (60 waarden) - Property-selector | - |
| **symbol_info_integer** | **[In: 1, Uit: 0]**<br>Totaal: 1 ENUM (37 waarden) | Haal integer-properties op (Digits, Spread, enz.) | `SymbolInfoIntegerProperty` (37 waarden) - Property-selector | - |
| **symbol_info_string** | **[In: 1, Uit: 0]**<br>Totaal: 1 ENUM (15 waarden) | Haal string-properties op (Description, enz.) | `SymbolInfoStringProperty` (15 waarden) - Property-selector | - |
| **symbol_info_margin_rate** | **[In: 1, Uit: 0]**<br>Totaal: 1 ENUM (9 waarden) | Haal marge-vereisten op voor ordertypes | `ENUM_ORDER_TYPE` (9 waarden) - Ordertype | - |
| **symbol_info_tick** | **[In: 0, Uit: 0]**<br>Totaal: 0 ENUMs | Haal de laatste tick-data op met timestamp | - | - |
| **symbol_info_session_quote** | **[In: 1, Uit: 0]**<br>Totaal: 1 ENUM (7 waarden) | Haal de tijden van koerssessies op | `BMT5_ENUM_DAY_OF_WEEK` (7 waarden) - Dag van de week | - |
| **symbol_info_session_trade** | **[In: 1, Uit: 0]**<br>Totaal: 1 ENUM (7 waarden) | Haal de tijden van trade-sessies op | `BMT5_ENUM_DAY_OF_WEEK` (7 waarden) - Dag van de week | - |
| **symbol_params_many** | **[In: 1, Uit: 13]**<br>Totaal: 14 ENUMs | Haal gedetailleerde parameters op voor meerdere symbolen | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 waarden) - Sorteermodus | **13 ENUMs in SymbolParameters:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. Informatie over posities & orders (6 methoden)

### 3/6 methoden gebruiken ENUMs (50%)

| Methode | Aantal ENUMs | Beschrijving | Invoer-ENUMs | Uitvoer-ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[In: 0, Uit: 0]**<br>Totaal: 0 ENUMs | Tel open posities | - | - |
| **opened_orders** | **[In: 1, Uit: 6]**<br>Totaal: 7 ENUMs | Haal alle geopende orders & posities op | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 waarden) - Sorteermodus | **6 ENUMs:**<br>**In PositionInfo:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**In OpenedOrderInfo:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[In: 0, Uit: 0]**<br>Totaal: 0 ENUMs | Haal alleen ticketnummers op (lichtgewicht) | - | - |
| **order_history** | **[In: 1, Uit: 7]**<br>Totaal: 8 ENUMs | Haal historische orders op met paginering | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 waarden) - Sorteermodus | **7 ENUMs:**<br>**In OrderHistoryData:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**In DealHistoryData:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[In: 1, Uit: 1]**<br>Totaal: 2 ENUMs | Haal historische posities op met P&L | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 waarden) - Sorteermodus | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 waarden) - Ordertype |
| **tick_value_with_size** | **[In: 0, Uit: 0]**<br>Totaal: 0 ENUMs | Haal tick-waarde en -grootte op voor symbolen | - | - |

---

## 📚 4. Marktdiepte / DOM (3 methoden)

### 1/3 methoden gebruiken ENUMs (33%)

| Methode | Aantal ENUMs | Beschrijving | Invoer-ENUMs | Uitvoer-ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[In: 0, Uit: 0]**<br>Totaal: 0 ENUMs | Abonneer op Depth of Market-updates | - | - |
| **market_book_release** | **[In: 0, Uit: 0]**<br>Totaal: 0 ENUMs | Annuleer het abonnement op DOM | - | - |
| **market_book_get** | **[In: 0, Uit: 1]**<br>Totaal: 1 ENUM (4 waarden) | Haal een snapshot van de huidige marktdiepte op | - | `BookType` (4 waarden) - Ordertype in het orderboek: BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. Trading-operaties (6 methoden)

### 6/6 methoden gebruiken ENUMs (100%)

| Methode | Aantal ENUMs | Beschrijving | Invoer-ENUMs | Uitvoer-ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[In: 2, Uit: 0]**<br>Totaal: 2 ENUMs (13 waarden) | Verstuur een market- of pending order | **2 ENUMs:**<br>`TMT5_ENUM_ORDER_TYPE` (9 waarden) - Ordertype<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4 waarden) - Orderlevensduur | - |
| **order_modify** | **[In: 1, Uit: 0]**<br>Totaal: 1 ENUM (4 waarden) | Wijzig parameters van een bestaande order | `TMT5_ENUM_ORDER_TYPE_TIME` (4 waarden) - Orderlevensduur | - |
| **order_close** | **[In: 0, Uit: 1]**<br>Totaal: 1 ENUM (3 waarden) | Sluit een market- of pending order | - | `MRPC_ORDER_CLOSE_MODE` (3 waarden): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[In: 4, Uit: 0]**<br>Totaal: 4 ENUMs (23 waarden) | Valideer een order voordat je die verstuurt | **4 ENUMs in MrpcMqlTradeRequest:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6 waarden) - Trade-actietype<br>`ENUM_ORDER_TYPE_TF` (9 waarden) - Ordertype<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4 waarden) - Order-fillingbeleid<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4 waarden) - Orderlevensduur | - |
| **order_calc_margin** | **[In: 1, Uit: 0]**<br>Totaal: 1 ENUM (9 waarden) | Bereken de vereiste marge | `ENUM_ORDER_TYPE_TF` (9 waarden) - Ordertype | - |
| **order_calc_profit** | **[In: 1, Uit: 0]**<br>Totaal: 1 ENUM (9 waarden) | Bereken de potentiële winst/verlies | `ENUM_ORDER_TYPE_TF` (9 waarden) - Ordertype | - |

---

## 📡 6. Streaming-methoden (5 methoden)

### 3/5 methoden gebruiken ENUMs (60%)

| Methode | Aantal ENUMs | Beschrijving | Invoer-ENUMs | Uitvoer-ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[In: 0, Uit: 0]**<br>Totaal: 0 ENUMs | Stream tick-data (Bid/Ask-updates) | - | - |
| **on_trade** | **[In: 0, Uit: 1]**<br>Totaal: 11 ENUMs (75 waarden) | Stream trade-events | - | **1 direct + 10 in geneste structuren:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 waarden) - OnTradeData.type<br>2-11. **In geneste event_data-structuren:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[In: 0, Uit: 1]**<br>Totaal: 1 ENUM (2 waarden) | Stream positie-P&L-updates | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 waarden) - Event-type in het veld OnPositionProfitData.type |
| **on_positions_and_pending_orders_tickets** | **[In: 0, Uit: 0]**<br>Totaal: 0 ENUMs | Stream ticketwijzigingen | - | - |
| **on_trade_transaction** | **[In: 0, Uit: 9]**<br>Totaal: 9 ENUMs (107 waarden) | Stream trade-transactie-events | - | **11 ENUM-velden uit 9 unieke types:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 waarden) - OnTradeTransactionData.type<br>2-6. **In MqlTradeTransaction:** SUB_ENUM_TRADE_TRANSACTION_TYPE (11 waarden), SUB_ENUM_ORDER_TYPE (9 waarden), SUB_ENUM_ORDER_STATE (10 waarden), SUB_ENUM_DEAL_TYPE (18 waarden), SUB_ENUM_ORDER_TYPE_TIME (4 waarden)<br>7-10. **In MqlTradeRequest:** SUB_ENUM_TRADE_REQUEST_ACTIONS (7 waarden), SUB_ENUM_ORDER_TYPE (9 waarden), SUB_ENUM_ORDER_TYPE_FILLING (4 waarden), SUB_ENUM_ORDER_TYPE_TIME (4 waarden)<br>11. **In MqlTradeResult:** MqlErrorTradeCode (42 waarden) |

---

## Belangrijke opmerkingen

### ENUM-toegang in Python

Python benadert ENUMs via protobuf-modules:

**Correct:**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Een ENUM gebruiken
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**Incorrect:**
```python
ACCOUNT_BALANCE  # NameError: naam 'ACCOUNT_BALANCE' is niet gedefinieerd
```

### Speciale gevallen

**1. AccountInfoInteger en SymbolInfoInteger:**

- Sommige properties geven waarden terug die **ENUMs voorstellen**, maar worden geretourneerd als `int64`

- Dit zijn **GEEN getypeerde ENUMs**, gewoon getallen!

**2. ReturnedCode:**

- Het veld ReturnedCode in trading-operaties is **GEEN ENUM**

- Het is een gewone uint32-operatie-return-code

---

## Zie ook

- [MT5Account — Master Overview](../MT5Account/MT5Account.Master.Overview.md) — alle low-level methoden, gegroepeerd (Account, Symbol, Positions & Orders, Market Depth, Trading, Streaming).
- [Return codes-referentie](RETURN_CODES_REFERENCE.md) — de trade-return-codes (geen enums).
- [Woordenlijst → Enums](GLOSSARY.md) — hoe enums worden benaderd vanuit protobuf-modules.
