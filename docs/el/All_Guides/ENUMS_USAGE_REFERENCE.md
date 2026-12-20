# Αναφορά χρήσης ENUMs - MT5Account (Python)

> Πίνακας αναζήτησης παρουσίας ENUM για όλες τις μεθόδους χαμηλού επιπέδου MT5Account

---

## ✅ Συγκεντρωτικά στατιστικά

| Ομάδα μεθόδων | Με ENUMs | Σύνολο | Ποσοστό |
|--------------|------------|-------|------------|
| **Account Information** | 4 | 4 | 100% |
| **Symbol Information** | 7 | 13 | 54% |
| **Positions & Orders** | 3 | 6 | 50% |
| **Market Depth/DOM** | 1 | 3 | 33% |
| **Trading Operations** | 6 | 6 | 100% |
| **Streaming Methods** | 3 | 5 | 60% |
| **ΣΥΝΟΛΟ** | **24** | **37** | **65%** |

---

## 👤 1. Account Information (4 μέθοδοι)

### 4/4 μέθοδοι χρησιμοποιούν ENUMs (100%)

| Μέθοδος | Πλήθος ENUMs | Περιγραφή | ENUMs εισόδου | ENUMs εξόδου |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[Είσοδος: 0, Έξοδος: 1]**<br>Σύνολο: 1 ENUM (3 τιμές) | Λήψη όλων των δεδομένων λογαριασμού με μία κλήση (ΣΥΝΙΣΤΑΤΑΙ) | - | `MrpcEnumAccountTradeMode` (3 τιμές) - Τύπος λογαριασμού: DEMO, CONTEST, REAL |
| **account_info_double** | **[Είσοδος: 1, Έξοδος: 0]**<br>Σύνολο: 1 ENUM (14 τιμές) | Λήψη ιδιοτήτων double (Υπόλοιπο, Equity, Περιθώριο, κ.λπ.) | `AccountInfoDoublePropertyType` (14 τιμές): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[Είσοδος: 1, Έξοδος: 0]**<br>Σύνολο: 1 ENUM (11 τιμές) | Λήψη ιδιοτήτων integer (Login, Μόχλευση, κ.λπ.) | `AccountInfoIntegerPropertyType` (11 τιμές): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[Είσοδος: 1, Έξοδος: 0]**<br>Σύνολο: 1 ENUM (4 τιμές) | Λήψη ιδιοτήτων string (Νόμισμα, Εταιρεία, κ.λπ.) | `AccountInfoStringPropertyType` (4 τιμές): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. Symbol Information (13 μέθοδοι)

### 7/13 μέθοδοι χρησιμοποιούν ENUMs (54%)

| Μέθοδος | Πλήθος ENUMs | Περιγραφή | ENUMs εισόδου | ENUMs εξόδου |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[Είσοδος: 0, Έξοδος: 0]**<br>Σύνολο: 0 ENUMs | Μέτρηση συνολικών/επιλεγμένων symbols | - | - |
| **symbol_exist** | **[Είσοδος: 0, Έξοδος: 0]**<br>Σύνολο: 0 ENUMs | Έλεγχος αν υπάρχει symbol | - | - |
| **symbol_name** | **[Είσοδος: 0, Έξοδος: 0]**<br>Σύνολο: 0 ENUMs | Λήψη ονόματος symbol κατά index | - | - |
| **symbol_select** | **[Είσοδος: 0, Έξοδος: 0]**<br>Σύνολο: 0 ENUMs | Προσθήκη/αφαίρεση symbol από το Market Watch | - | - |
| **symbol_is_synchronized** | **[Είσοδος: 0, Έξοδος: 0]**<br>Σύνολο: 0 ENUMs | Έλεγχος κατάστασης sync με τον server | - | - |
| **symbol_info_double** | **[Είσοδος: 1, Έξοδος: 0]**<br>Σύνολο: 1 ENUM (60 τιμές) | Λήψη ιδιοτήτων double (Bid, Ask, Point, κ.λπ.) | `SymbolInfoDoubleProperty` (60 τιμές) - Επιλογέας ιδιότητας | - |
| **symbol_info_integer** | **[Είσοδος: 1, Έξοδος: 0]**<br>Σύνολο: 1 ENUM (37 τιμές) | Λήψη ιδιοτήτων integer (Digits, Spread, κ.λπ.) | `SymbolInfoIntegerProperty` (37 τιμές) - Επιλογέας ιδιότητας | - |
| **symbol_info_string** | **[Είσοδος: 1, Έξοδος: 0]**<br>Σύνολο: 1 ENUM (15 τιμές) | Λήψη ιδιοτήτων string (Description, κ.λπ.) | `SymbolInfoStringProperty` (15 τιμές) - Επιλογέας ιδιότητας | - |
| **symbol_info_margin_rate** | **[Είσοδος: 1, Έξοδος: 0]**<br>Σύνολο: 1 ENUM (9 τιμές) | Λήψη απαιτήσεων περιθωρίου για τύπους εντολών | `ENUM_ORDER_TYPE` (9 τιμές) - Τύπος εντολής | - |
| **symbol_info_tick** | **[Είσοδος: 0, Έξοδος: 0]**<br>Σύνολο: 0 ENUMs | Λήψη δεδομένων τελευταίου tick με timestamp | - | - |
| **symbol_info_session_quote** | **[Είσοδος: 1, Έξοδος: 0]**<br>Σύνολο: 1 ENUM (7 τιμές) | Λήψη ωρών συνεδρίας τιμών | `BMT5_ENUM_DAY_OF_WEEK` (7 τιμές) - Ημέρα της εβδομάδας | - |
| **symbol_info_session_trade** | **[Είσοδος: 1, Έξοδος: 0]**<br>Σύνολο: 1 ENUM (7 τιμές) | Λήψη ωρών συνεδρίας συναλλαγών | `BMT5_ENUM_DAY_OF_WEEK` (7 τιμές) - Ημέρα της εβδομάδας | - |
| **symbol_params_many** | **[Είσοδος: 1, Έξοδος: 13]**<br>Σύνολο: 14 ENUMs | Λήψη λεπτομερών παραμέτρων για πολλαπλά symbols | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 τιμές) - Λειτουργία ταξινόμησης | **13 ENUMs σε SymbolParameters:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. Positions & Orders Information (6 μέθοδοι)

### 3/6 μέθοδοι χρησιμοποιούν ENUMs (50%)

| Μέθοδος | Πλήθος ENUMs | Περιγραφή | ENUMs εισόδου | ENUMs εξόδου |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[Είσοδος: 0, Έξοδος: 0]**<br>Σύνολο: 0 ENUMs | Μέτρηση ανοιχτών θέσεων | - | - |
| **opened_orders** | **[Είσοδος: 1, Έξοδος: 6]**<br>Σύνολο: 7 ENUMs | Λήψη όλων των ανοιχτών εντολών & θέσεων | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 τιμές) - Λειτουργία ταξινόμησης | **6 ENUMs:**<br>**Σε PositionInfo:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**Σε OpenedOrderInfo:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[Είσοδος: 0, Έξοδος: 0]**<br>Σύνολο: 0 ENUMs | Λήψη μόνο των αριθμών ticket (ελαφρύ) | - | - |
| **order_history** | **[Είσοδος: 1, Έξοδος: 7]**<br>Σύνολο: 8 ENUMs | Λήψη ιστορικών εντολών με pagination | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 τιμές) - Λειτουργία ταξινόμησης | **7 ENUMs:**<br>**Σε OrderHistoryData:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**Σε DealHistoryData:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[Είσοδος: 1, Έξοδος: 1]**<br>Σύνολο: 2 ENUMs | Λήψη ιστορικών θέσεων με P&L | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 τιμές) - Λειτουργία ταξινόμησης | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 τιμές) - Τύπος εντολής |
| **tick_value_with_size** | **[Είσοδος: 0, Έξοδος: 0]**<br>Σύνολο: 0 ENUMs | Λήψη τιμής και μεγέθους tick για symbols | - | - |

---

## 📚 4. Market Depth / DOM (3 μέθοδοι)

### 1/3 μέθοδοι χρησιμοποιούν ENUMs (33%)

| Μέθοδος | Πλήθος ENUMs | Περιγραφή | ENUMs εισόδου | ENUMs εξόδου |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[Είσοδος: 0, Έξοδος: 0]**<br>Σύνολο: 0 ENUMs | Εγγραφή σε ενημερώσεις Depth of Market | - | - |
| **market_book_release** | **[Είσοδος: 0, Έξοδος: 0]**<br>Σύνολο: 0 ENUMs | Κατάργηση εγγραφής από το DOM | - | - |
| **market_book_get** | **[Είσοδος: 0, Έξοδος: 1]**<br>Σύνολο: 1 ENUM (4 τιμές) | Λήψη τρέχοντος snapshot βάθους αγοράς | - | `BookType` (4 τιμές) - Τύπος εντολής στο book: BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. Trading Operations (6 μέθοδοι)

### 6/6 μέθοδοι χρησιμοποιούν ENUMs (100%)

| Μέθοδος | Πλήθος ENUMs | Περιγραφή | ENUMs εισόδου | ENUMs εξόδου |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[Είσοδος: 2, Έξοδος: 0]**<br>Σύνολο: 2 ENUMs (13 τιμές) | Αποστολή market ή pending εντολής | **2 ENUMs:**<br>`TMT5_ENUM_ORDER_TYPE` (9 τιμές) - Τύπος εντολής<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4 τιμές) - Διάρκεια ζωής εντολής | - |
| **order_modify** | **[Είσοδος: 1, Έξοδος: 0]**<br>Σύνολο: 1 ENUM (4 τιμές) | Τροποποίηση παραμέτρων υπάρχουσας εντολής | `TMT5_ENUM_ORDER_TYPE_TIME` (4 τιμές) - Διάρκεια ζωής εντολής | - |
| **order_close** | **[Είσοδος: 0, Έξοδος: 1]**<br>Σύνολο: 1 ENUM (3 τιμές) | Κλείσιμο market ή pending εντολής | - | `MRPC_ORDER_CLOSE_MODE` (3 τιμές): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[Είσοδος: 4, Έξοδος: 0]**<br>Σύνολο: 4 ENUMs (23 τιμές) | Επικύρωση εντολής πριν την αποστολή | **4 ENUMs σε MrpcMqlTradeRequest:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6 τιμές) - Τύπος ενέργειας συναλλαγής<br>`ENUM_ORDER_TYPE_TF` (9 τιμές) - Τύπος εντολής<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4 τιμές) - Πολιτική filling εντολής<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4 τιμές) - Διάρκεια ζωής εντολής | - |
| **order_calc_margin** | **[Είσοδος: 1, Έξοδος: 0]**<br>Σύνολο: 1 ENUM (9 τιμές) | Υπολογισμός απαιτούμενου περιθωρίου | `ENUM_ORDER_TYPE_TF` (9 τιμές) - Τύπος εντολής | - |
| **order_calc_profit** | **[Είσοδος: 1, Έξοδος: 0]**<br>Σύνολο: 1 ENUM (9 τιμές) | Υπολογισμός πιθανού κέρδους/ζημίας | `ENUM_ORDER_TYPE_TF` (9 τιμές) - Τύπος εντολής | - |

---

## 📡 6. Streaming Methods (5 μέθοδοι)

### 3/5 μέθοδοι χρησιμοποιούν ENUMs (60%)

| Μέθοδος | Πλήθος ENUMs | Περιγραφή | ENUMs εισόδου | ENUMs εξόδου |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[Είσοδος: 0, Έξοδος: 0]**<br>Σύνολο: 0 ENUMs | Stream δεδομένων tick (ενημερώσεις Bid/Ask) | - | - |
| **on_trade** | **[Είσοδος: 0, Έξοδος: 1]**<br>Σύνολο: 11 ENUMs (75 τιμές) | Stream συμβάντων συναλλαγών | - | **1 άμεσο + 10 σε nested δομές:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 τιμές) - OnTradeData.type<br>2-11. **Σε nested δομές event_data:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[Είσοδος: 0, Έξοδος: 1]**<br>Σύνολο: 1 ENUM (2 τιμές) | Stream ενημερώσεων P&L θέσεων | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 τιμές) - Τύπος συμβάντος στο πεδίο OnPositionProfitData.type |
| **on_positions_and_pending_orders_tickets** | **[Είσοδος: 0, Έξοδος: 0]**<br>Σύνολο: 0 ENUMs | Stream αλλαγών ticket | - | - |
| **on_trade_transaction** | **[Είσοδος: 0, Έξοδος: 9]**<br>Σύνολο: 9 ENUMs (107 τιμές) | Stream συμβάντων trade transaction | - | **11 πεδία ENUM από 9 μοναδικούς τύπους:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 τιμές) - OnTradeTransactionData.type<br>2-6. **Σε MqlTradeTransaction:** SUB_ENUM_TRADE_TRANSACTION_TYPE (11 τιμές), SUB_ENUM_ORDER_TYPE (9 τιμές), SUB_ENUM_ORDER_STATE (10 τιμές), SUB_ENUM_DEAL_TYPE (18 τιμές), SUB_ENUM_ORDER_TYPE_TIME (4 τιμές)<br>7-10. **Σε MqlTradeRequest:** SUB_ENUM_TRADE_REQUEST_ACTIONS (7 τιμές), SUB_ENUM_ORDER_TYPE (9 τιμές), SUB_ENUM_ORDER_TYPE_FILLING (4 τιμές), SUB_ENUM_ORDER_TYPE_TIME (4 τιμές)<br>11. **Σε MqlTradeResult:** MqlErrorTradeCode (42 τιμές) |

---

## Σημαντικές σημειώσεις

### Πρόσβαση σε ENUM από Python

Η Python έχει πρόσβαση στα ENUMs μέσω protobuf modules:

**Σωστό:**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Χρήση ENUM
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**Λανθασμένο:**
```python
ACCOUNT_BALANCE  # NameError: το όνομα 'ACCOUNT_BALANCE' δεν έχει οριστεί
```

### Ειδικές περιπτώσεις

**1. AccountInfoInteger και SymbolInfoInteger:**

- Ορισμένες ιδιότητες επιστρέφουν τιμές που **αντιπροσωπεύουν ENUMs**, αλλά επιστρέφονται ως `int64`

- Αυτά **ΔΕΝ είναι typed ENUMs**, απλώς αριθμοί!

**2. ReturnedCode:**

- Το πεδίο ReturnedCode στις λειτουργίες trading **ΔΕΝ είναι ENUM**

- Είναι ένας απλός return code λειτουργίας uint32

---

## Δείτε επίσης

- [MT5Account — Master Overview](../MT5Account/MT5Account.Master.Overview.md) — όλες οι μέθοδοι χαμηλού επιπέδου, ομαδοποιημένες (Account, Symbol, Positions & Orders, Market Depth, Trading, Streaming).
- [Return Codes Reference](RETURN_CODES_REFERENCE.md) — οι trade return codes (όχι enums).
- [Glossary → Enums](GLOSSARY.md) — πώς προσπελαύνονται τα enums από τα protobuf modules.
