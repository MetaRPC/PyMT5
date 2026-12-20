# Referință pentru enumerările MT5Account (Python)

> Tabelele arată ce enumerări folosesc metodele de nivel jos din MT5Account, în cereri și în răspunsuri.

---

## ✅ Sinteză

| Grup de metode | Cu enumerări | Total | Procent |
|--------------|------------|-------|------------|
| **Informații despre cont** | 4 | 4 | 100% |
| **Informații despre instrumente** | 7 | 13 | 54% |
| **Poziții și ordine** | 3 | 6 | 50% |
| **Adâncimea pieței (DOM)** | 1 | 3 | 33% |
| **Operațiuni de tranzacționare** | 6 | 6 | 100% |
| **Metode de streaming** | 3 | 5 | 60% |
| **Total** | **24** | **37** | **65%** |

---

## 👤 1. Informații despre cont (4 metode)

### 4/4 metode folosesc enumerări (100%)

| Metodă | Număr de enumerări | Descriere | Enumerări în cerere | Enumerări în răspuns |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[Cerere: 0, răspuns: 1]**<br>Total: 1 enumerare (3 valori) | Citește toate datele contului printr-un singur apel (recomandat) | - | `MrpcEnumAccountTradeMode` (3 valori) - Tipul contului: DEMO, CONTEST, REAL |
| **account_info_double** | **[Cerere: 1, răspuns: 0]**<br>Total: 1 enumerare (14 valori) | Citește proprietăți de tip double (sold, capital propriu, marjă etc.) | `AccountInfoDoublePropertyType` (14 valori): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[Cerere: 1, răspuns: 0]**<br>Total: 1 enumerare (11 valori) | Citește proprietăți întregi (numărul contului, efectul de levier etc.) | `AccountInfoIntegerPropertyType` (11 valori): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[Cerere: 1, răspuns: 0]**<br>Total: 1 enumerare (4 valori) | Citește proprietăți text (moneda, numele brokerului etc.) | `AccountInfoStringPropertyType` (4 valori): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. Informații despre instrumente (13 metode)

### 7/13 metode folosesc enumerări (54%)

| Metodă | Număr de enumerări | Descriere | Enumerări în cerere | Enumerări în răspuns |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[Cerere: 0, răspuns: 0]**<br>Total: 0 enumerări | Numără toate instrumentele sau doar pe cele selectate | - | - |
| **symbol_exist** | **[Cerere: 0, răspuns: 0]**<br>Total: 0 enumerări | Verifică dacă instrumentul există | - | - |
| **symbol_name** | **[Cerere: 0, răspuns: 0]**<br>Total: 0 enumerări | Citește numele instrumentului după index | - | - |
| **symbol_select** | **[Cerere: 0, răspuns: 0]**<br>Total: 0 enumerări | Adaugă sau scoate instrumentul din Market Watch | - | - |
| **symbol_is_synchronized** | **[Cerere: 0, răspuns: 0]**<br>Total: 0 enumerări | Verifică sincronizarea cu serverul | - | - |
| **symbol_info_double** | **[Cerere: 1, răspuns: 0]**<br>Total: 1 enumerare (60 valori) | Citește proprietăți de tip double (Bid, Ask, mărimea punctului etc.) | `SymbolInfoDoubleProperty` (60 valori) - Proprietatea cerută | - |
| **symbol_info_integer** | **[Cerere: 1, răspuns: 0]**<br>Total: 1 enumerare (37 valori) | Citește proprietăți întregi (numărul de zecimale, spread-ul etc.) | `SymbolInfoIntegerProperty` (37 valori) - Proprietatea cerută | - |
| **symbol_info_string** | **[Cerere: 1, răspuns: 0]**<br>Total: 1 enumerare (15 valori) | Citește proprietăți text (descrierea instrumentului etc.) | `SymbolInfoStringProperty` (15 valori) - Proprietatea cerută | - |
| **symbol_info_margin_rate** | **[Cerere: 1, răspuns: 0]**<br>Total: 1 enumerare (9 valori) | Citește cerințele de marjă pentru tipul de ordin | `ENUM_ORDER_TYPE` (9 valori) - Tipul ordinului | - |
| **symbol_info_tick** | **[Cerere: 0, răspuns: 0]**<br>Total: 0 enumerări | Citește ultima cotație și ora acesteia | - | - |
| **symbol_info_session_quote** | **[Cerere: 1, răspuns: 0]**<br>Total: 1 enumerare (7 valori) | Citește programul sesiunilor de cotare | `BMT5_ENUM_DAY_OF_WEEK` (7 valori) - Ziua săptămânii | - |
| **symbol_info_session_trade** | **[Cerere: 1, răspuns: 0]**<br>Total: 1 enumerare (7 valori) | Citește programul sesiunilor de tranzacționare | `BMT5_ENUM_DAY_OF_WEEK` (7 valori) - Ziua săptămânii | - |
| **symbol_params_many** | **[Cerere: 1, răspuns: 13]**<br>Total: 14 enumerări | Citește parametrii detaliați ai mai multor instrumente | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 valori) - Ordinea de sortare | **13 enumerări în SymbolParameters:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. Informații despre poziții și ordine (6 metode)

### 3/6 metode folosesc enumerări (50%)

| Metodă | Număr de enumerări | Descriere | Enumerări în cerere | Enumerări în răspuns |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[Cerere: 0, răspuns: 0]**<br>Total: 0 enumerări | Numără pozițiile deschise | - | - |
| **opened_orders** | **[Cerere: 1, răspuns: 6]**<br>Total: 7 enumerări | Citește ordinele active și pozițiile deschise | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 valori) - Ordinea de sortare | **6 enumerări:**<br>**În PositionInfo:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**În OpenedOrderInfo:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[Cerere: 0, răspuns: 0]**<br>Total: 0 enumerări | Citește doar identificatorii, cu un răspuns mai mic | - | - |
| **order_history** | **[Cerere: 1, răspuns: 7]**<br>Total: 8 enumerări | Citește istoricul ordinelor cu paginare | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 valori) - Ordinea de sortare | **7 enumerări:**<br>**În OrderHistoryData:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**În DealHistoryData:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[Cerere: 1, răspuns: 1]**<br>Total: 2 enumerări | Citește istoricul pozițiilor, inclusiv profitul și pierderea | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 valori) - Ordinea de sortare | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 valori) - Tipul ordinului |
| **tick_value_with_size** | **[Cerere: 0, răspuns: 0]**<br>Total: 0 enumerări | Citește valoarea și mărimea pasului de cotație pentru instrumente | - | - |

---

## 📚 4. Adâncimea pieței (DOM) (3 metode)

### 1/3 metode folosesc enumerări (33%)

| Metodă | Număr de enumerări | Descriere | Enumerări în cerere | Enumerări în răspuns |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[Cerere: 0, răspuns: 0]**<br>Total: 0 enumerări | Activează abonamentul la actualizările adâncimii pieței | - | - |
| **market_book_release** | **[Cerere: 0, răspuns: 0]**<br>Total: 0 enumerări | Dezactivează abonamentul la adâncimea pieței | - | - |
| **market_book_get** | **[Cerere: 0, răspuns: 1]**<br>Total: 1 enumerare (4 valori) | Citește starea curentă a adâncimii pieței | - | `BookType` (4 valori) - Tipul de ordin din registru: BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. Operațiuni de tranzacționare (6 metode)

### 6/6 metode folosesc enumerări (100%)

| Metodă | Număr de enumerări | Descriere | Enumerări în cerere | Enumerări în răspuns |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[Cerere: 2, răspuns: 0]**<br>Total: 2 enumerări (13 valori) | Trimite un ordin la piață sau în așteptare | **2 enumerări:**<br>`TMT5_ENUM_ORDER_TYPE` (9 valori) - Tipul ordinului<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4 valori) - Durata de valabilitate a ordinului | - |
| **order_modify** | **[Cerere: 1, răspuns: 0]**<br>Total: 1 enumerare (4 valori) | Modifică parametrii unui ordin existent | `TMT5_ENUM_ORDER_TYPE_TIME` (4 valori) - Durata de valabilitate a ordinului | - |
| **order_close** | **[Cerere: 0, răspuns: 1]**<br>Total: 1 enumerare (3 valori) | Închide o poziție sau anulează un ordin în așteptare | - | `MRPC_ORDER_CLOSE_MODE` (3 valori): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[Cerere: 4, răspuns: 0]**<br>Total: 4 enumerări (23 valori) | Validează ordinul înainte de trimitere | **4 enumerări în MrpcMqlTradeRequest:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6 valori) - Tipul operațiunii de tranzacționare<br>`ENUM_ORDER_TYPE_TF` (9 valori) - Tipul ordinului<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4 valori) - Politica de executare a ordinului<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4 valori) - Durata de valabilitate a ordinului | - |
| **order_calc_margin** | **[Cerere: 1, răspuns: 0]**<br>Total: 1 enumerare (9 valori) | Calculează marja necesară | `ENUM_ORDER_TYPE_TF` (9 valori) - Tipul ordinului | - |
| **order_calc_profit** | **[Cerere: 1, răspuns: 0]**<br>Total: 1 enumerare (9 valori) | Calculează profitul sau pierderea potențială | `ENUM_ORDER_TYPE_TF` (9 valori) - Tipul ordinului | - |

---

## 📡 6. Metode de streaming (5 metode)

### 3/5 metode folosesc enumerări (60%)

| Metodă | Număr de enumerări | Descriere | Enumerări în cerere | Enumerări în răspuns |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[Cerere: 0, răspuns: 0]**<br>Total: 0 enumerări | Transmite cotații noi (actualizări Bid și Ask) | - | - |
| **on_trade** | **[Cerere: 0, răspuns: 1]**<br>Total: 11 enumerări (75 valori) | Transmite evenimente de tranzacționare | - | **O enumerare directă și alte 10 în structurile imbricate:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 valori) - OnTradeData.type<br>2-11. **În structurile imbricate din event_data:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[Cerere: 0, răspuns: 1]**<br>Total: 1 enumerare (2 valori) | Transmite actualizări ale profitului și pierderii pozițiilor | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 valori) - Tipul evenimentului în câmpul OnPositionProfitData.type |
| **on_positions_and_pending_orders_tickets** | **[Cerere: 0, răspuns: 0]**<br>Total: 0 enumerări | Transmite modificările listei de identificatori | - | - |
| **on_trade_transaction** | **[Cerere: 0, răspuns: 9]**<br>Total: 9 enumerări (107 valori) | Transmite evenimente legate de execuția tranzacțiilor | - | **11 câmpuri de enumerare din 9 tipuri distincte:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 valori) - OnTradeTransactionData.type<br>2-6. **În MqlTradeTransaction:** SUB_ENUM_TRADE_TRANSACTION_TYPE (11 valori), SUB_ENUM_ORDER_TYPE (9 valori), SUB_ENUM_ORDER_STATE (10 valori), SUB_ENUM_DEAL_TYPE (18 valori), SUB_ENUM_ORDER_TYPE_TIME (4 valori)<br>7-10. **În MqlTradeRequest:** SUB_ENUM_TRADE_REQUEST_ACTIONS (7 valori), SUB_ENUM_ORDER_TYPE (9 valori), SUB_ENUM_ORDER_TYPE_FILLING (4 valori), SUB_ENUM_ORDER_TYPE_TIME (4 valori)<br>11. **În MqlTradeResult:** MqlErrorTradeCode (42 valori) |

---

## Observații importante

### Accesarea enumerărilor din Python

În Python, enumerările sunt disponibile prin modulele Protobuf.

**Corect:**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Accesează valoarea prin enumerarea din modulul Protobuf
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**Incorect:**
```python
ACCOUNT_BALANCE  # NameError: numele 'ACCOUNT_BALANCE' nu este definit
```

### Cazuri particulare

**1. AccountInfoInteger și SymbolInfoInteger**

- Unele proprietăți returnează valori de enumerare sub formă de `int64`

- Rezultatul este un număr întreg, fără tipul de enumerare.

**2. Câmpul ReturnedCode**

- În operațiunile de tranzacționare, câmpul ReturnedCode are tip numeric.

- Acest cod de rezultat este un `uint32`.

---

## Vezi și

- [Prezentare MT5Account](../MT5Account/MT5Account.Master.Overview.md) — toate metodele de nivel jos, grupate după operațiune.
- [Referința codurilor de rezultat](RETURN_CODES_REFERENCE.md) — codurile de rezultat pentru tranzacții.
- [Glosar → Enumerări](GLOSSARY.md) — accesarea enumerărilor din modulele Protobuf.
