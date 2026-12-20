# Riferimento d'uso degli ENUM - MT5Account (Python)

> Tabella di consultazione sulla presenza di ENUM per tutti i metodi di basso livello di MT5Account

---

## ✅ Statistiche di riepilogo

| Gruppo di metodi | Con ENUM | Totale | Percentuale |
|--------------|------------|-------|------------|
| **Account Information** | 4 | 4 | 100% |
| **Symbol Information** | 7 | 13 | 54% |
| **Positions & Orders** | 3 | 6 | 50% |
| **Market Depth/DOM** | 1 | 3 | 33% |
| **Trading Operations** | 6 | 6 | 100% |
| **Streaming Methods** | 3 | 5 | 60% |
| **TOTALE** | **24** | **37** | **65%** |

---

## 👤 1. Account Information (4 metodi)

### 4/4 metodi usano ENUM (100%)

| Metodo | Numero di ENUM | Descrizione | ENUM di input | ENUM di output |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[In: 0, Out: 1]**<br>Totale: 1 ENUM (3 valori) | Ottiene tutti i dati dell'account in una sola chiamata (CONSIGLIATO) | - | `MrpcEnumAccountTradeMode` (3 valori) - Tipo di account: DEMO, CONTEST, REAL |
| **account_info_double** | **[In: 1, Out: 0]**<br>Totale: 1 ENUM (14 valori) | Ottiene proprietà double (Balance, Equity, Margin, ecc.) | `AccountInfoDoublePropertyType` (14 valori): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[In: 1, Out: 0]**<br>Totale: 1 ENUM (11 valori) | Ottiene proprietà integer (Login, Leverage, ecc.) | `AccountInfoIntegerPropertyType` (11 valori): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[In: 1, Out: 0]**<br>Totale: 1 ENUM (4 valori) | Ottiene proprietà string (Currency, Company, ecc.) | `AccountInfoStringPropertyType` (4 valori): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. Symbol Information (13 metodi)

### 7/13 metodi usano ENUM (54%)

| Metodo | Numero di ENUM | Descrizione | ENUM di input | ENUM di output |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[In: 0, Out: 0]**<br>Totale: 0 ENUM | Conta i simboli totali/selezionati | - | - |
| **symbol_exist** | **[In: 0, Out: 0]**<br>Totale: 0 ENUM | Verifica se un simbolo esiste | - | - |
| **symbol_name** | **[In: 0, Out: 0]**<br>Totale: 0 ENUM | Ottiene il nome del simbolo per indice | - | - |
| **symbol_select** | **[In: 0, Out: 0]**<br>Totale: 0 ENUM | Aggiunge/rimuove un simbolo dal Market Watch | - | - |
| **symbol_is_synchronized** | **[In: 0, Out: 0]**<br>Totale: 0 ENUM | Verifica lo stato di sincronizzazione con il server | - | - |
| **symbol_info_double** | **[In: 1, Out: 0]**<br>Totale: 1 ENUM (60 valori) | Ottiene proprietà double (Bid, Ask, Point, ecc.) | `SymbolInfoDoubleProperty` (60 valori) - Selettore di proprietà | - |
| **symbol_info_integer** | **[In: 1, Out: 0]**<br>Totale: 1 ENUM (37 valori) | Ottiene proprietà integer (Digits, Spread, ecc.) | `SymbolInfoIntegerProperty` (37 valori) - Selettore di proprietà | - |
| **symbol_info_string** | **[In: 1, Out: 0]**<br>Totale: 1 ENUM (15 valori) | Ottiene proprietà string (Description, ecc.) | `SymbolInfoStringProperty` (15 valori) - Selettore di proprietà | - |
| **symbol_info_margin_rate** | **[In: 1, Out: 0]**<br>Totale: 1 ENUM (9 valori) | Ottiene i requisiti di margine per i tipi di ordine | `ENUM_ORDER_TYPE` (9 valori) - Tipo di ordine | - |
| **symbol_info_tick** | **[In: 0, Out: 0]**<br>Totale: 0 ENUM | Ottiene i dati dell'ultimo tick con timestamp | - | - |
| **symbol_info_session_quote** | **[In: 1, Out: 0]**<br>Totale: 1 ENUM (7 valori) | Ottiene gli orari della sessione di quotazione | `BMT5_ENUM_DAY_OF_WEEK` (7 valori) - Giorno della settimana | - |
| **symbol_info_session_trade** | **[In: 1, Out: 0]**<br>Totale: 1 ENUM (7 valori) | Ottiene gli orari della sessione di trading | `BMT5_ENUM_DAY_OF_WEEK` (7 valori) - Giorno della settimana | - |
| **symbol_params_many** | **[In: 1, Out: 13]**<br>Totale: 14 ENUM | Ottiene parametri dettagliati per più simboli | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 valori) - Modalità di ordinamento | **13 ENUM in SymbolParameters:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. Positions & Orders Information (6 metodi)

### 3/6 metodi usano ENUM (50%)

| Metodo | Numero di ENUM | Descrizione | ENUM di input | ENUM di output |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[In: 0, Out: 0]**<br>Totale: 0 ENUM | Conta le posizioni aperte | - | - |
| **opened_orders** | **[In: 1, Out: 6]**<br>Totale: 7 ENUM | Ottiene tutti gli ordini e le posizioni aperti | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 valori) - Modalità di ordinamento | **6 ENUM:**<br>**In PositionInfo:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**In OpenedOrderInfo:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[In: 0, Out: 0]**<br>Totale: 0 ENUM | Ottiene solo i numeri di ticket (leggero) | - | - |
| **order_history** | **[In: 1, Out: 7]**<br>Totale: 8 ENUM | Ottiene gli ordini storici con paginazione | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 valori) - Modalità di ordinamento | **7 ENUM:**<br>**In OrderHistoryData:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**In DealHistoryData:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[In: 1, Out: 1]**<br>Totale: 2 ENUM | Ottiene le posizioni storiche con P&L | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 valori) - Modalità di ordinamento | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 valori) - Tipo di ordine |
| **tick_value_with_size** | **[In: 0, Out: 0]**<br>Totale: 0 ENUM | Ottiene il valore e la dimensione del tick per i simboli | - | - |

---

## 📚 4. Market Depth / DOM (3 metodi)

### 1/3 metodi usano ENUM (33%)

| Metodo | Numero di ENUM | Descrizione | ENUM di input | ENUM di output |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[In: 0, Out: 0]**<br>Totale: 0 ENUM | Si iscrive agli aggiornamenti del Depth of Market | - | - |
| **market_book_release** | **[In: 0, Out: 0]**<br>Totale: 0 ENUM | Annulla l'iscrizione al DOM | - | - |
| **market_book_get** | **[In: 0, Out: 1]**<br>Totale: 1 ENUM (4 valori) | Ottiene uno snapshot della profondità di mercato corrente | - | `BookType` (4 valori) - Tipo di ordine nel book: BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. Trading Operations (6 metodi)

### 6/6 metodi usano ENUM (100%)

| Metodo | Numero di ENUM | Descrizione | ENUM di input | ENUM di output |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[In: 2, Out: 0]**<br>Totale: 2 ENUM (13 valori) | Invia un ordine a mercato o pendente | **2 ENUM:**<br>`TMT5_ENUM_ORDER_TYPE` (9 valori) - Tipo di ordine<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4 valori) - Durata dell'ordine | - |
| **order_modify** | **[In: 1, Out: 0]**<br>Totale: 1 ENUM (4 valori) | Modifica i parametri di un ordine esistente | `TMT5_ENUM_ORDER_TYPE_TIME` (4 valori) - Durata dell'ordine | - |
| **order_close** | **[In: 0, Out: 1]**<br>Totale: 1 ENUM (3 valori) | Chiude un ordine a mercato o pendente | - | `MRPC_ORDER_CLOSE_MODE` (3 valori): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[In: 4, Out: 0]**<br>Totale: 4 ENUM (23 valori) | Valida un ordine prima dell'invio | **4 ENUM in MrpcMqlTradeRequest:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6 valori) - Tipo di azione di trade<br>`ENUM_ORDER_TYPE_TF` (9 valori) - Tipo di ordine<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4 valori) - Policy di filling dell'ordine<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4 valori) - Durata dell'ordine | - |
| **order_calc_margin** | **[In: 1, Out: 0]**<br>Totale: 1 ENUM (9 valori) | Calcola il margine richiesto | `ENUM_ORDER_TYPE_TF` (9 valori) - Tipo di ordine | - |
| **order_calc_profit** | **[In: 1, Out: 0]**<br>Totale: 1 ENUM (9 valori) | Calcola il potenziale profitto/perdita | `ENUM_ORDER_TYPE_TF` (9 valori) - Tipo di ordine | - |

---

## 📡 6. Streaming Methods (5 metodi)

### 3/5 metodi usano ENUM (60%)

| Metodo | Numero di ENUM | Descrizione | ENUM di input | ENUM di output |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[In: 0, Out: 0]**<br>Totale: 0 ENUM | Streaming dei dati dei tick (aggiornamenti Bid/Ask) | - | - |
| **on_trade** | **[In: 0, Out: 1]**<br>Totale: 11 ENUM (75 valori) | Streaming degli eventi di trade | - | **1 diretto + 10 in strutture annidate:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 valori) - OnTradeData.type<br>2-11. **In strutture annidate event_data:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[In: 0, Out: 1]**<br>Totale: 1 ENUM (2 valori) | Streaming degli aggiornamenti di P&L delle posizioni | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 valori) - Tipo di evento nel campo OnPositionProfitData.type |
| **on_positions_and_pending_orders_tickets** | **[In: 0, Out: 0]**<br>Totale: 0 ENUM | Streaming dei cambiamenti dei ticket | - | - |
| **on_trade_transaction** | **[In: 0, Out: 9]**<br>Totale: 9 ENUM (107 valori) | Streaming degli eventi di transazione di trade | - | **11 campi ENUM da 9 tipi unici:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 valori) - OnTradeTransactionData.type<br>2-6. **In MqlTradeTransaction:** SUB_ENUM_TRADE_TRANSACTION_TYPE (11 valori), SUB_ENUM_ORDER_TYPE (9 valori), SUB_ENUM_ORDER_STATE (10 valori), SUB_ENUM_DEAL_TYPE (18 valori), SUB_ENUM_ORDER_TYPE_TIME (4 valori)<br>7-10. **In MqlTradeRequest:** SUB_ENUM_TRADE_REQUEST_ACTIONS (7 valori), SUB_ENUM_ORDER_TYPE (9 valori), SUB_ENUM_ORDER_TYPE_FILLING (4 valori), SUB_ENUM_ORDER_TYPE_TIME (4 valori)<br>11. **In MqlTradeResult:** MqlErrorTradeCode (42 valori) |

---

## Note importanti

### Accesso agli ENUM in Python

Python accede agli ENUM attraverso i moduli protobuf:

**Corretto:**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Using ENUM
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**Errato:**
```python
ACCOUNT_BALANCE  # NameError: name 'ACCOUNT_BALANCE' is not defined
```

### Casi speciali

**1. AccountInfoInteger e SymbolInfoInteger:**

- Alcune proprietà restituiscono valori che **rappresentano ENUM**, ma vengono restituiti come `int64`

- Questi **NON sono ENUM tipizzati**, solo numeri!

**2. ReturnedCode:**

- Il campo ReturnedCode nelle operazioni di trading **NON è un ENUM**

- È un semplice return code di operazione uint32

---

## Vedi anche

- [MT5Account — Master Overview](../MT5Account/MT5Account.Master.Overview.md) — tutti i metodi di basso livello, raggruppati (Account, Symbol, Positions & Orders, Market Depth, Trading, Streaming).
- [Return Codes Reference](RETURN_CODES_REFERENCE.md) — i return code di trade (non enum).
- [Glossary → Enums](GLOSSARY.md) — come si accede agli enum dai moduli protobuf.
