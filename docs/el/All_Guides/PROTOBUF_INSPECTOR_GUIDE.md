# Protobuf Inspector - Διαδραστικός Type Explorer

> **Διαδραστικό βοηθητικό εργαλείο για προγραμματιστές, για εξερεύνηση των protobuf types, fields, enums, και δομών δεδομένων του MT5 από το MT5 gRPC API**

---

## 🏛️ Τι κάνει αυτό το εργαλείο

Ο Protobuf Inspector είναι ένα **διαδραστικό εργαλείο γραμμής εντολών** που σας βοηθά να εξερευνήσετε τη δομή του MT5 gRPC API:

- Διαδραστική αναζήτηση για types, fields, και enums
- Επιθεώρηση σε πραγματικό χρόνο των δομών μηνυμάτων protobuf
- Ανακάλυψη σε επίπεδο field - βρείτε ποιοι types περιέχουν συγκεκριμένα fields
- Ανακάλυψη τύπου field - βρείτε fields κατά τον τύπο δεδομένων τους (double, string, enum, κ.λπ.)
- Εξερεύνηση τιμών enum - δείτε όλες τις δυνατές τιμές enum
- Παρακολούθηση χρήσης enum - βρείτε πού χρησιμοποιούνται συγκεκριμένα enums
- Περιήγηση types με φίλτρα - λίστα types κατά κατηγορία
- Εξαγωγή JSON - εξαγωγή δομών type για τεκμηρίωση
- Ανάλυση στατιστικών - τύποι field, πλήθη enum, ολοκληρωμένες μετρικές

!!! note "Οι αριθμοί σε αυτόν τον οδηγό είναι ένα ζωντανό στιγμιότυπο"
    Τα πλήθη και τα δείγματα εξόδου παρακάτω καταγράφηκαν από το τρέχον protobuf πακέτο `MetaRpcMT5`. **Μεγαλώνουν καθώς εξελίσσεται το API**, οπότε η δική σας εκτέλεση μπορεί να δείξει διαφορετικά σύνολα — εκτελέστε μόνοι σας το `stats` και τις εντολές για τις ζωντανές τιμές. Οι εντολές και η ροή εργασίας παραμένουν ίδιες.

---

## 🏁 Getting Started

### Εκτέλεση του Inspector

```bash
cd examples
python main.py inspect
```

Θα δείτε ένα διαδραστικό prompt:

```
===========================================================
INSPECTOR ΤΥΠΩΝ PROTOBUF MT5
===========================================================

  Εντοπίστηκαν 216 τύποι μηνυμάτων protobuf
  Εντοπίστηκαν 60 τύποι enum

  Πληκτρολογήστε 'help' για να δείτε τις διαθέσιμες εντολές
  Πληκτρολογήστε 'list' για να δείτε όλους τους τύπους
===========================================================

>
```

---

## 🧰 Διαθέσιμες εντολές

| Εντολή | Περιγραφή | Παράδειγμα |
|---------|-------------|---------|
| `list` ή `ls` | Εμφάνιση όλων των διαθέσιμων protobuf types | `list` |
| `list --request` | Εμφάνιση μόνο των Request types | `list --request` |
| `list --reply` | Εμφάνιση μόνο των Reply types | `list --reply` |
| `list --data` | Εμφάνιση μόνο των Data types | `list --data` |
| `list --info` | Εμφάνιση μόνο των Info types | `list --info` |
| `<TypeName>` | Επιθεώρηση δομής συγκεκριμένου type | `PositionInfo` |
| `search <text>` ή `find <text>` | Αναζήτηση types που περιέχουν κείμενο | `search Order` |
| `field <name>` | Εύρεση όλων των types με συγκεκριμένο field | `field ticket` |
| `findtype <type>` | Εύρεση όλων των fields συγκεκριμένου τύπου | `findtype double` |
| `enum <name>` | Εμφάνιση όλων των τιμών enum | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | Εύρεση του πού χρησιμοποιείται ένα enum | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | Εξαγωγή δομής type σε JSON | `export PositionInfo` |
| `stats` | Εμφάνιση λεπτομερών στατιστικών | `stats` |
| `help` ή `?` | Εμφάνιση μηνύματος βοήθειας | `help` |
| `exit` ή `quit` | Έξοδος από τον inspector | `exit` |

---

## Πρακτικά παραδείγματα

### Παράδειγμα 1: Μάθετε ποια fields έχει το PositionInfo

**Εντολή:**
```
> PositionInfo
```

**Έξοδος:**
```
===========================================================
TYPE: PositionInfo
===========================================================
FIELDS (20):
-----------------------------------------------------------
  #  1 index                          : uint32
  #  2 ticket                         : uint64
  #  3 open_time                      : Timestamp
  #  4 volume                         : double
  #  5 price_open                     : double
  #  6 stop_loss                      : double
  #  7 take_profit                    : double
  #  8 price_current                  : double
  #  9 swap                           : double
  # 10 profit                         : double
  # 11 last_update_time               : Timestamp
  # 12 type                           : BMT5_ENUM_POSITION_TYPE
  # 13 magic_number                   : int64
  # 14 identifier                     : int64
  # 15 reason                         : BMT5_ENUM_POSITION_REASON
  # 16 symbol                         : string
  # 17 comment                        : string
  # 18 external_id                    : string
  # 19 position_commission            : double
  # 20 account_login                  : int64
```

---

### Παράδειγμα 2: Βρείτε ποιοι types έχουν το field "ticket"

**Εντολή:**
```
> field ticket
```

**Έξοδος:**
```
EXACT MATCH: το field 'ticket' βρέθηκε σε:
-----------------------------------------------------------
    1. DealHistoryData
    2. HistoryOrderInfo
    3. OnPositionProfitPositionInfo
    4. OnTradeHistoryDealInfo
    5. OnTradeHistoryOrderInfo
    6. OnTradeOrderInfo
    7. OnTradePositionInfo
    8. OpenedOrderInfo
    9. OrderCloseRequest
   10. OrderHistoryData
   11. OrderModifyRequest
   12. PositionInfo

PARTIAL MATCHES (το field περιέχει 'ticket'):
-----------------------------------------------------------
    1. MqlTradeRequest
    2. MqlTradeResult
    3. MqlTradeTransaction
    4. OnPositionsAndPendingOrdersTicketsData
    5. OpenedOrdersTicketsData
    6. PositionHistoryInfo
```

---

### Παράδειγμα 3: Δείτε όλες τις τιμές του enum ORDER_TYPE

**Εντολή:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Έξοδος:**
```
ENUM: ENUM_ORDER_TYPE_TF
===========================================================
  ORDER_TYPE_TF_BUY                        = 0
  ORDER_TYPE_TF_SELL                       = 1
  ORDER_TYPE_TF_BUY_LIMIT                  = 2
  ORDER_TYPE_TF_SELL_LIMIT                 = 3
  ORDER_TYPE_TF_BUY_STOP                   = 4
  ORDER_TYPE_TF_SELL_STOP                  = 5
  ORDER_TYPE_TF_BUY_STOP_LIMIT             = 6
  ORDER_TYPE_TF_SELL_STOP_LIMIT            = 7
  ORDER_TYPE_TF_CLOSE_BY                   = 8
```

---

### Παράδειγμα 3a: Δείτε το enum ORDER_TYPE των streaming events

**Εντολή:**
```
> enum SUB_ENUM_ORDER_TYPE
```

**Έξοδος:**
```
ENUM: SUB_ENUM_ORDER_TYPE
===========================================================
  SUB_ORDER_TYPE_BUY                       = 0
  SUB_ORDER_TYPE_SELL                      = 1
  SUB_ORDER_TYPE_BUY_LIMIT                 = 2
  SUB_ORDER_TYPE_SELL_LIMIT                = 3
  SUB_ORDER_TYPE_BUY_STOP                  = 4
  SUB_ORDER_TYPE_SELL_STOP                 = 5
  SUB_ORDER_TYPE_BUY_STOP_LIMIT            = 6
  SUB_ORDER_TYPE_SELL_STOP_LIMIT           = 7
  SUB_ORDER_TYPE_CLOSE_BY                  = 8
```

**Σημείωση:** Χρησιμοποιήστε τα `SUB_ENUM_*` enums για streaming events (on_trade, on_trade_transaction, κ.λπ.), και τα `ENUM_*_TF` enums για trading functions (order_send, order_modify, κ.λπ.).

---

### Παράδειγμα 4: Βρείτε όλους τους types που σχετίζονται με "Position"

**Εντολή:**
```
> search Position
```

**Έξοδος:**
```
FOUND 16 TYPES MATCHING 'Position':
-----------------------------------------------------------
    1. OnPositionProfitData
    2. OnPositionProfitPositionInfo
    3. OnPositionProfitReply
    4. OnPositionProfitRequest
    5. OnPositionsAndPendingOrdersTicketsData
    6. OnPositionsAndPendingOrdersTicketsReply
    7. OnPositionsAndPendingOrdersTicketsRequest
    8. OnTradePositionInfo
    9. OnTradePositionUpdate
   10. PositionHistoryInfo
   11. PositionInfo
   12. PositionsHistoryData
   13. PositionsHistoryReply
   14. PositionsHistoryRequest
   15. PositionsTotalData
   16. PositionsTotalReply
```

---

### Παράδειγμα 5: Εμφάνιση όλων των διαθέσιμων types

**Εντολή:**
```
> list
```

**Έξοδος:**
```
AVAILABLE PROTOBUF TYPES (216)
-----------------------------------------------------------

[Request] (64 types):
    1. AccountInfoDoubleRequest
    2. AccountInfoIntegerRequest
    3. AccountInfoStringRequest
    ...

[Reply] (60 types):
    1. AccountInfoDoubleReply
    2. AccountInfoIntegerReply
    ...

[Data] (61 types):
    1. AccountInfoDoubleData
    2. AccountSummaryData
    3. AllHistoryOrdersData
    ...

[Info] (12 types):
    1. HistoryOrderInfo
    2. MrpcMqlBookInfo
    3. OnEventAccountInfo
    4. OnPositionProfitPositionInfo
    5. OnTradeHistoryDealInfo
    ...

[Other] (19 types):
    1. ConnectStreamEvent
    2. EaLogRow
    3. MqlTradeResult
    ...
```

---

### Παράδειγμα 6: Βρείτε όλα τα double fields

**Εντολή:**
```
> findtype double
```

**Έξοδος:**
```
FIELDS OF TYPE 'double' (228 fields):
===========================================================

  AccountInfoDoubleData:
    - requested_value

  AccountSummaryData:
    - account_balance
    - account_credit
    - account_equity

  DealHistoryData:
    - commission
    - fee
    - price
    - profit
    - stop_loss
    - swap
    - take_profit
    - volume

  PositionInfo:
    - position_commission
    - price_current
    - price_open
    - profit
    - stop_loss
    - swap
    - take_profit
    - volume

  ... (και άλλα)
```

---

### Παράδειγμα 7: Βρείτε πού χρησιμοποιείται ένα enum

**Εντολή:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Έξοδος:**
```
ENUM 'ENUM_ORDER_TYPE_TF' USED IN (3 fields):
===========================================================

  MrpcMqlTradeRequest:
    - order_type

  OrderCalcMarginRequest:
    - order_type

  OrderCalcProfitRequest:
    - order_type
```

---

### Παράδειγμα 8: Εξαγωγή type σε JSON

**Εντολή:**
```
> export PositionInfo
```

**Έξοδος:**
```
TYPE: PositionInfo (JSON export)
===========================================================
{
  "type_name": "PositionInfo",
  "full_name": "mt5_term_api.PositionInfo",
  "fields": [
    {
      "number": 1,
      "name": "index",
      "type": "uint32",
      "label": "optional"
    },
    {
      "number": 2,
      "name": "ticket",
      "type": "uint64",
      "label": "optional"
    },
    {
      "number": 12,
      "name": "type",
      "type": "BMT5_ENUM_POSITION_TYPE",
      "label": "optional",
      "enum_name": "BMT5_ENUM_POSITION_TYPE",
      "enum_values": {
        "BMT5_POSITION_TYPE_BUY": 0,
        "BMT5_POSITION_TYPE_SELL": 1
      }
    },
    ...
  ]
}
```

---

### Παράδειγμα 9: Εμφάνιση στατιστικών

**Εντολή:**
```
> stats
```

**Έξοδος:**
```
PROTOBUF INSPECTOR STATISTICS
===========================================================

Message Types: 216 συνολικά
-----------------------------------------------------------
  Request         :  64 types
  Reply           :  60 types
  Data            :  61 types
  Info            :  12 types
  Other           :  19 types

Enum Types: 60 συνολικά
-----------------------------------------------------------
  Συνολικές τιμές enum  : 644

  Top 5 μεγαλύτερα enums:
    BMT5_ENUM_SYMBOL_INDUSTRY                : 152 values
    SymbolInfoDoubleProperty                 :  60 values
    SymbolInfoIntegerProperty                :  37 values
    EnumOpenTerminalChartWithEaChatPeriod    :  22 values
    BMT5_ENUM_DEAL_TYPE                      :  18 values

Field Types: 167 distinct types
-----------------------------------------------------------
  Top 10 πιο συχνοί τύποι field:
    double               : 228 fields
    string               : 167 fields
    int64                :  66 fields
    error                :  62 fields
    int32                :  53 fields
    timestamp            :  49 fields
    uint64               :  43 fields
    bool                 :  36 fields
    uint32               :  24 fields
    bmt5_enum_order_type :   4 fields

Total Fields: 945
===========================================================
```

---

### Παράδειγμα 10: Λίστα μόνο των Request types

**Εντολή:**
```
> list --request
```

**Έξοδος:**
```
REQUEST TYPES
-----------------------------------------------------------

[Request] (64 types):
    1. AccountInfoDoubleRequest
    2. AccountInfoIntegerRequest
    3. AccountInfoStringRequest
    4. AccountSummaryRequest
    5. AllHistoryOrdersRequest
    6. AttachEaRequest
    7. CheckConnectRequest
    8. ConnectByTokenRequest
    9. ConnectExRequest
   10. ConnectRequest
   11. MarketBookAddRequest
   12. MarketBookGetRequest
   13. OpenedOrdersRequest
   14. OrderCalcMarginRequest
   15. OrderCalcProfitRequest
   16. OrderCheckRequest
   17. OrderCloseRequest
   18. OrderModifyRequest
   19. OrderSendRequest
   20. SymbolInfoDoubleRequest
    ... (και άλλα)
```

---

## 📦 Συνηθισμένες περιπτώσεις χρήσης

### ΠΕΡΙΠΤΩΣΗ ΧΡΗΣΗΣ 1: "Παίρνω σφάλμα 'field not found'"

**Πρόβλημα:** Ο κώδικάς σας διαβάζει `position.balance` αλλά δεν λειτουργεί

**Λύση:**
```
> field balance
```

**Αποτέλεσμα:** Δείχνει ποιοι types φέρουν πραγματικά ένα field balance
```
EXACT MATCH: το field 'balance' βρέθηκε σε:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (το field περιέχει 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**Διόρθωση:** Το balance ανήκει στον λογαριασμό, όχι σε μια θέση — διαβάστε το `AccountSummaryData.account_balance` (μέσω `MT5Service.get_account_summary()` ή `MT5Sugar.balance`).

---

### ΠΕΡΙΠΤΩΣΗ ΧΡΗΣΗΣ 2: "Ποια fields έχει το X;"

**Πρόβλημα:** Δεν ξέρετε ποια δεδομένα υπάρχουν στο `PositionInfo`

**Λύση:**
```
> PositionInfo
```

**Αποτέλεσμα:** Δείχνει και τα 20 fields (ticket, type, symbol, profit, κ.λπ.)

---

### ΠΕΡΙΠΤΩΣΗ ΧΡΗΣΗΣ 3: "Ποιες είναι οι έγκυρες τιμές enum;"

**Πρόβλημα:** Δεν ξέρετε ποια τιμή να χρησιμοποιήσετε για το `order_type`

**Λύση:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Αποτέλεσμα:** Δείχνει όλες τις τιμές:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### ΠΕΡΙΠΤΩΣΗ ΧΡΗΣΗΣ 4: "Πρέπει να βρω types που σχετίζονται με position"

**Πρόβλημα:** Εξερευνάτε το API, πρέπει να δείτε όλες τις δομές που σχετίζονται με position

**Λύση:**
```
> search Position
```

**Αποτέλεσμα:** Δείχνει και τους 16 types με "Position" στο όνομα

---

### ΠΕΡΙΠΤΩΣΗ ΧΡΗΣΗΣ 5: "Θέλω να περιηγηθώ σε ό,τι είναι διαθέσιμο"

**Πρόβλημα:** Νέος στο API, θέλετε να εξερευνήσετε

**Λύση:**
```
> list
```

**Αποτέλεσμα:** Δείχνει όλους τους διαθέσιμους types, ομαδοποιημένους κατά κατηγορία

---

### ΠΕΡΙΠΤΩΣΗ ΧΡΗΣΗΣ 6: "Χρειάζομαι όλα τα price fields"

**Πρόβλημα:** Θέλετε να βρείτε όλα τα fields που σχετίζονται με price στο API

**Λύση:**
```
> findtype double
```

**Αποτέλεσμα:** Δείχνει όλα τα double fields (τιμές, όγκοι, κέρδη, κ.λπ.) ομαδοποιημένα κατά type

---

### ΠΕΡΙΠΤΩΣΗ ΧΡΗΣΗΣ 7: "Πού χρησιμοποιείται αυτό το enum;"

**Πρόβλημα:** Έχετε ένα enum, πρέπει να ξέρετε ποιοι types το χρησιμοποιούν

**Λύση:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Αποτέλεσμα:** Δείχνει όλους τους types και fields που χρησιμοποιούν αυτό το enum

---

### ΠΕΡΙΠΤΩΣΗ ΧΡΗΣΗΣ 8: "Δημιουργία τεκμηρίωσης"

**Πρόβλημα:** Πρέπει να τεκμηριώσετε τη δομή type για ομάδα ή εξωτερικά εργαλεία

**Λύση:**
```
> export PositionInfo
```

**Αποτέλεσμα:** Παίρνετε πλήρη δομή JSON με αριθμούς field, types, και τιμές enum

---

## ℹ️ Στατιστικά

Όταν εκτελείτε τον inspector, παρέχει πλήρη κάλυψη του τρέχοντος protobuf πακέτου:

- **Συνολικοί Message Types:** 216 (όλοι οι protobuf message types του MT5 gRPC)
- **Συνολικά Enums:** 60 (με 644 τιμές enum)
- **Συνολικά Fields:** 945 (σε όλους τους types)
- **Field Types:** 167 διακριτοί protobuf types
- **Κάλυψη:** 100% των σαρωμένων MT5 gRPC modules

---

## Σημαντικά Enums (Συχνά χρησιμοποιούμενα)

| Όνομα Enum | Περιγραφή | Συνηθισμένες τιμές |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | Τύποι εντολών (trade functions) | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (9 τιμές) |
| `TMT5_ENUM_ORDER_TYPE` | Τύποι εντολών (order_send) | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT, κ.λπ. (9 τιμές) |
| `SUB_ENUM_ORDER_TYPE` | Τύποι εντολών (streaming events) | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL, κ.λπ. (9 τιμές) |
| `BMT5_ENUM_POSITION_TYPE` | Κατεύθυνση θέσης | BMT5_POSITION_TYPE_BUY, …_SELL (2 τιμές) |
| `BMT5_ENUM_ORDER_STATE` | Καταστάσεις εντολής | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (10 τιμές) |
| `SUB_ENUM_DEAL_TYPE` | Τύποι deal (streaming) | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL, κ.λπ. (18 τιμές) |
| `BMT5_ENUM_DEAL_REASON` | Αιτία εκτέλεσης deal | Client, Expert, SL, TP, Mobile (11 τιμές) |
| `BMT5_ENUM_POSITION_REASON` | Γιατί άνοιξε η θέση | Client, Mobile, Web, Expert, SL, TP, SO (7 τιμές) |
| `SymbolInfoDoubleProperty` | Ιδιότητες τιμής symbol | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (60 τιμές) |
| `SymbolInfoIntegerProperty` | Ακέραιες ιδιότητες symbol | DIGITS, SPREAD, TRADE_MODE, κ.λπ. (37 τιμές) |
| `AccountInfoDoublePropertyType` | Double ιδιότητες λογαριασμού | BALANCE, EQUITY, MARGIN, κ.λπ. (14 τιμές) |

**Σημείωση:** Τα prefixes των ονομάτων enum υποδεικνύουν το πλαίσιο χρήσης τους:

- `TMT5_*` / `ENUM_*_TF` - enums των trading functions (order_send, order_calc_*)
- `BMT5_*` - βασικά enums MT5 (θέσεις, εντολές, ιστορικά δεδομένα, αιτίες)
- `SUB_*` - enums subscription/streaming (events πραγματικού χρόνου)

---

## Χαρακτηριστικά

| Χαρακτηριστικό | Περιγραφή |
|---------|-------------|
| **Αναζήτηση χωρίς διάκριση πεζών/κεφαλαίων** | `search Order` = `search order` |
| **Μερική αντιστοίχιση field** | `field profit` βρίσκει και το `profit` και το `take_profit` |
| **Κατηγοριοποίηση type** | Δείχνει tags `[Request]`, `[Reply]`, `[Data]`, `[Info]` |
| **Φιλτράρισμα κατά κατηγορία** | `list --request`, `list --reply`, κ.λπ. |
| **Αναζήτηση κατά τύπο field** | `findtype double` βρίσκει όλα τα double fields |
| **Παρακολούθηση χρήσης enum** | `whereenum <name>` δείχνει πού χρησιμοποιείται ένα enum |
| **Εξαγωγή JSON** | `export <TypeName>` εξάγει δομημένο JSON |
| **Λεπτομερή στατιστικά** | `stats` δείχνει ολοκληρωμένες μετρικές |
| **Ενδείξεις array** | Επίθημα `[]` για repeated/array fields |
| **Αριθμοί field protobuf** | Δείχνει το field `#N` για κάθε field |
| **Έξυπνα μηνύματα σφάλματος** | Προτείνει εναλλακτικές όταν δεν βρεθεί type |

---

## Παράδειγμα διαδραστικού session

```bash
$ cd examples
$ python main.py inspect

===========================================================
INSPECTOR ΤΥΠΩΝ PROTOBUF MT5
===========================================================

> search Order
FOUND 40 TYPES MATCHING 'Order':
-----------------------------------------------------------
    1. AllHistoryOrdersData
    2. HistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
    5. OpenedOrdersData
    6. OrderCalcMarginRequest
    7. OrderCheckRequest
    8. OrderCloseRequest
    9. OrderModifyRequest
   10. OrderSendRequest
   ...

> OpenedOrderInfo
===========================================================
TYPE: OpenedOrderInfo
===========================================================
FIELDS (24):
-----------------------------------------------------------
  #  1 index                          : uint32
  #  2 ticket                         : uint64
  #  3 price_current                  : double
  #  4 price_open                     : double
  #  5 stop_limit                     : double
  #  6 stop_loss                      : double
  #  7 take_profit                    : double
  #  8 volume_current                 : double
  #  9 volume_initial                 : double
  # 10 magic_number                   : int64
  # 11 reason                         : int32
  # 12 type                           : BMT5_ENUM_ORDER_TYPE
  # 13 state                          : BMT5_ENUM_ORDER_STATE
  # 14 time_expiration                : Timestamp
  # 15 time_setup                     : Timestamp
  # 16 time_done                      : Timestamp
  # 17 type_filling                   : BMT5_ENUM_ORDER_TYPE_FILLING
  # 18 type_time                      : BMT5_ENUM_ORDER_TYPE_TIME
  # 19 position_id                    : int64
  # 20 position_by_id                 : int64
  # 21 symbol                         : string
  # 22 external_id                    : string
  # 23 comment                        : string
  # 24 account_login                  : int64

> field magic
EXACT MATCH: το field 'magic' βρέθηκε σε:
-----------------------------------------------------------
    1. HistoryOrderInfo
    2. MqlTradeRequest
    3. OnTradeHistoryDealInfo
    4. OnTradeHistoryOrderInfo
    5. OnTradeOrderInfo
    6. OnTradePositionInfo
    7. PositionHistoryInfo

PARTIAL MATCHES (το field περιέχει 'magic'):
-----------------------------------------------------------
    1. MrpcMqlTradeRequest
    2. OpenedOrderInfo
    3. OrderHistoryData
    4. PositionInfo

> enum BMT5_ENUM_ORDER_STATE
===========================================================
ENUM: BMT5_ENUM_ORDER_STATE
===========================================================
  BMT5_ORDER_STATE_STARTED                 = 0
  BMT5_ORDER_STATE_PLACED                  = 1
  BMT5_ORDER_STATE_CANCELED                = 2
  BMT5_ORDER_STATE_PARTIAL                 = 3
  BMT5_ORDER_STATE_FILLED                  = 4
  BMT5_ORDER_STATE_REJECTED                = 5
  BMT5_ORDER_STATE_EXPIRED                 = 6
  BMT5_ORDER_STATE_REQUEST_ADD             = 7
  BMT5_ORDER_STATE_REQUEST_MODIFY          = 8
  BMT5_ORDER_STATE_REQUEST_CANCEL          = 9

> whereenum ENUM_ORDER_TYPE_TF
ENUM 'ENUM_ORDER_TYPE_TF' USED IN (3 fields):
===========================================================

  MrpcMqlTradeRequest:
    - order_type

  OrderCalcMarginRequest:
    - order_type

  OrderCalcProfitRequest:
    - order_type

> exit

[+] Αντίο!
```

---

## Λεπτομέρειες υλοποίησης

Ο Protobuf Inspector χρησιμοποιεί reflection της Python για να:

1. Καταχωρεί όλους τους protobuf types κατά την εκκίνηση
2. Χτίζει in-memory indexes για:
   - Αντιστοίχιση ονομάτων field → Types
   - Αντιστοίχιση τύπων field → Fields
   - Αντιστοίχιση ονομάτων enum → Χρήση
3. Παρέχει άμεση αναζήτηση και lookup
4. Μορφοποιεί την έξοδο με δομή και σαφήνεια
5. Εξάγει σε JSON με πλήρη metadata

**Αρχείο πηγής:** `examples/0_common/16_protobuf_inspector.py`

**Modules που σαρώνονται:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (streaming events, SUB_ENUM_* enums)
- `mt5_term_api_connection_pb2` (διαχείριση σύνδεσης)

---

## Τεχνικές σημειώσεις

- **Δεν απαιτείται σύνδεση MT5** - Αυτό είναι ένα καθαρά offline εργαλείο που επιθεωρεί ορισμούς type
- **Πλήρης κάλυψη** - Όλοι οι types και enums από τα σαρωμένα MT5 gRPC modules
- **Άμεση αναζήτηση** - In-memory indexes για γρήγορο lookup
- **Μόνο για ανάπτυξη** - Δεν προορίζεται για χρήση σε production
- **Reflection Python** - Χρησιμοποιεί το protobuf DESCRIPTOR API για introspection
- **Εξαγωγή JSON** - Συμβατό με εξωτερικά εργαλεία τεκμηρίωσης

---

## Πότε να χρησιμοποιήσετε αυτό το εργαλείο

**Χρησιμοποιήστε τον inspector όταν:**

- Μαθαίνετε τη δομή του MT5 gRPC API
- Κάνετε debugging σφαλμάτων "field not found"
- Εξερευνάτε διαθέσιμους protobuf types
- Αναζητάτε τιμές enum
- Βρίσκετε τους σωστούς request/response types για κλήσεις API
- Κατανοείτε τις δομές μηνυμάτων πριν γράψετε κώδικα
- Εντοπίζετε όλα τα fields ενός συγκεκριμένου type (π.χ. όλα τα double fields)
- Παρακολουθείτε τη χρήση enum σε όλο το API
- Δημιουργείτε τεκμηρίωση για types
- Αναλύετε στατιστικά του API

**Μην το χρησιμοποιείτε για:**

- Επιθεώρηση δεδομένων runtime (χρησιμοποιήστε debugger αντ' αυτού)
- Κώδικα production (αυτό είναι εργαλείο ανάπτυξης)
- Δοκιμή συνδεσιμότητας API (χρησιμοποιήστε demo συνδέσεις αντ' αυτού)

---

## Συμβουλές και κόλπα

1. **Ξεκινήστε με search** - Αν γνωρίζετε τη γενική περιοχή, χρησιμοποιήστε πρώτα `search <keyword>`
2. **Χρησιμοποιήστε αναζήτηση field** - Όταν βλέπετε ένα όνομα field αλλά δεν ξέρετε ποιος type, χρησιμοποιήστε `field <name>`
3. **Εξερευνήστε enums νωρίς** - Η κατανόηση των τιμών enum εξοικονομεί χρόνο debugging αργότερα
4. **Το list είναι φίλος σας** - Όταν κολλήσετε, χρησιμοποιήστε `list` για να περιηγηθείτε στους διαθέσιμους types
5. **Τα πεζά/κεφαλαία δεν έχουν σημασία** - Πληκτρολογήστε εντολές με πεζά, είναι πιο γρήγορο
6. **Χρησιμοποιήστε φίλτρα** - Το `list --request` δείχνει μόνο αυτό που χρειάζεστε
7. **Εύρεση κατά type** - `findtype double` για να δείτε όλα τα price/volume fields
8. **Παρακολούθηση χρήσης enum** - Το `whereenum` δείχνει σχέσεις μεταξύ types
9. **Εξαγωγή για docs** - Χρησιμοποιήστε `export` για να δημιουργήσετε JSON για την τεκμηρίωση της ομάδας
10. **Ελέγξτε τα stats** - Χρησιμοποιήστε `stats` για να κατανοήσετε μια επισκόπηση της δομής του API

---

## Ροή εργασίας Quick Start

**Ροή εργασίας αρχάριου για εξερεύνηση του API:**

```bash
# 1. Ξεκινήστε τον inspector
cd examples
python main.py inspect

# 2. Περιηγηθείτε σε ό,τι είναι διαθέσιμο
> list

# 3. Αναζητήστε ό,τι χρειάζεστε
> search Position

# 4. Επιθεωρήστε έναν type
> PositionInfo

# 5. Ελέγξτε τις τιμές enum
> enum ENUM_ORDER_TYPE_TF

# 6. Βρείτε σχετικούς types
> field ticket

# 7. Βρείτε fields κατά type
> findtype double

# 8. Ελέγξτε τη χρήση enum
> whereenum ENUM_ORDER_TYPE_TF

# 9. Πάρτε λεπτομερή stats
> stats

# 10. Εξαγωγή σε JSON
> export PositionInfo
```

---

## Παράδειγμα session μάθησης

**Στόχος:** "Θέλω να κλείσω μια θέση, τι χρειάζομαι;"

```bash
> field ticket
EXACT MATCH: το field 'ticket' βρέθηκε σε:
-----------------------------------------------------------
    ...
    8. OpenedOrderInfo
    9. OrderCloseRequest
   ...

> OrderCloseRequest
===========================================================
TYPE: OrderCloseRequest
===========================================================
FIELDS (3):
-----------------------------------------------------------
  #  1 ticket                         : uint64
  #  2 volume                         : double
  #  5 slippage                       : int32

# Τώρα ξέρετε:
# - Κλείσιμο μέσω OrderCloseRequest (ticket, προαιρετικός μερικός volume, slippage)
# - Παίρνετε πίσω ένα OrderCloseReply — ελέγξτε returned_code == 10009 για επιτυχία
#   (δείτε RETURN_CODES_REFERENCE.md)
# - Στην πράξη, το MT5Sugar.close_position(ticket) τα τυλίγει όλα αυτά για εσάς
```

---

## Αντιμετώπιση προβλημάτων

**Ε: Ο type δεν βρέθηκε**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**Α:** Χρησιμοποιήστε search με ένα μερικό όνομα για να βρείτε παρόμοιους types

---

**Ε: Πολλαπλοί types ταιριάζουν**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**Α:** Επιλέξτε τον συγκεκριμένο που εννοείτε (π.χ. `OpenedOrderInfo` για μια ζωντανή pending/ανοιχτή εντολή).

---

**Ε: Ποια είναι η διαφορά μεταξύ OpenedOrderInfo και OrderSendRequest;**

**Α:** Χρησιμοποιήστε τον inspector:

- `OpenedOrderInfo` - Πληροφορίες για μια υπάρχουσα εντολή (24 fields: state, times, type, κ.λπ.)
- `OrderSendRequest` - Request για δημιουργία νέας εντολής (13 fields παραμέτρων εντολής)

Κανόνας:

- `*Request` - Είσοδος για μια μέθοδο API (αυτό που στέλνετε)
- `*Reply` - Έξοδος από μια μέθοδο API (αυτό που λαμβάνετε)
- `*Info` - Δομημένα δεδομένα για οντότητες (position, order, deal, symbol)
- `*Data` - Δομές δεδομένων payload που επιστρέφονται μέσα στις replies

---

**Ε: Ποια fields είναι double έναντι int64;**

**Α:** Χρησιμοποιήστε αναζήτηση κατά τύπο field:

```
> findtype double    # Όλα τα price/volume/profit fields
> findtype int64     # Όλα τα ID/magic/ticket fields
> findtype string    # Όλα τα text fields (symbol, comment, κ.λπ.)
```

---

**Ε: Πού χρησιμοποιείται το enum X;**

**Α:** Χρησιμοποιήστε αναζήτηση χρήσης enum:

```
> whereenum ENUM_ORDER_TYPE_TF
# Δείχνει όλους τους types και fields που χρησιμοποιούν αυτό το enum
```

---

## Γρήγορη αναφορά εντολών

```
BASIC COMMANDS:
  list               - Εμφάνιση όλων των types
  list --request     - Εμφάνιση μόνο των Request types
  <TypeName>         - Επιθεώρηση δομής type
  search <text>      - Εύρεση types κατά όνομα
  field <name>       - Εύρεση types με field
  enum <name>        - Εμφάνιση τιμών enum

MORE COMMANDS:
  findtype <type>    - Εύρεση fields κατά type
  whereenum <name>   - Εύρεση χρήσης enum
  export <TypeName>  - Εξαγωγή σε JSON
  stats              - Εμφάνιση στατιστικών

NAVIGATION:
  help               - Εμφάνιση βοήθειας
  exit               - Έξοδος από τον inspector
```

---

**Επόμενα βήματα:**

- Εκτελέστε `python main.py inspect` και εξερευνήστε!
- Δείτε το [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) για πλήρη τεκμηρίωση API
- Δοκιμάστε τα demo παραδείγματα στο `examples/`
- Δείτε το [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) για error codes
- Δείτε το [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md) για παραδείγματα κώδικα
