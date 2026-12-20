# MT5Service - Επισκόπηση API μεσαίου επιπέδου

---

## ⚠️ Κρίσιμη κατανόηση

**Το MT5Service είναι ένα αρχιτεκτονικό middleware** - βρίσκεται ανάμεσα στο MT5Account (gRPC protobuf) και στο MT5Sugar (επιχειρησιακή λογική).

### Αρχιτεκτονική τριών επιπέδων:

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  ΥΨΗΛΟ                                       │
│ Επιχειρησιακή λογική, έτοιμα μοτίβα, εντολές μίας γραμμής │
└────────────────────┬─────────────────────────────────────┘
                     │  χρησιμοποιεί μεθόδους Service
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  ΜΕΣΑΙΟ     ← είστε εδώ                     │
│ Αποσυσκευάζει το protobuf σε dataclasses                 │
│ (ορισμένες μέθοδοι προσθέτουν αξία, άλλες απλώς περνούν)  │
└────────────────────┬─────────────────────────────────────┘
                     │  καλεί μεθόδους Account
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  ΧΑΜΗΛΟ                                     │
│ Άμεσες κλήσεις gRPC, επιστρέφει αντικείμενα Data protobuf │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     MT5 Terminal
```

### Έλεγχος πραγματικής αξίας

**Δεν προσθέτουν όλες οι μέθοδοι του MT5Service την ίδια αξία:**

- ✅ **Αξία ΥΨΗΛΗ/ΠΟΛΥ ΥΨΗΛΗ** - Σύνθετη αποσυσκευασία protobuf + μετατροπή σε dataclass

- ⚪ **Αξία ΜΕΣΑΙΑ/ΧΑΜΗΛΗ** - Απλή εξαγωγή πεδίου protobuf

- ⚪ **ΚΑΜΙΑ αξία** - Απευθείας διαβίβαση (`return await account.method()` ή `yield data`)

**Βασική ιδέα:** Το MT5Service υπάρχει κυρίως για τις **αρχιτεκτονικές ανάγκες του MT5Sugar**. Για την απευθείας χρήση, αξιολογήστε την πραγματική αξία επεξεργασίας κάθε μεθόδου.

---

## Γρήγορη πλοήγηση - Επισκοπήσεις ενοτήτων

### [1. Πληροφορίες λογαριασμού](./1.%20Account_Information.md)

**4 μέθοδοι** - Υπόλοιπο/equity/περιθώριο/μόχλευση λογαριασμού

- ✅ 1 με ΥΨΗΛΗ αξία: `get_account_summary()` - συγκεντρώνει 5 κλήσεις RPC + μετατροπή datetime

- ⚪ 3 με ΚΑΜΙΑ αξία: Απλοί wrappers απευθείας διαβίβασης για αρχιτεκτονική συνέπεια

### [2. Πληροφορίες συμβόλων](./2.%20Symbol_Information.md)

**13 μέθοδοι** - Ιδιότητες συμβόλων, τιμές, συνθήκες συναλλαγών

- ✅ 9 μέθοδοι έχουν αξία - το MT5Account επιστρέφει δεδομένα protobuf που χρειάζονται αποσυσκευασία (από ΠΟΛΥ ΥΨΗΛΗ έως ΧΑΜΗΛΗ)
- ⚪ 4 μέθοδοι με ΚΑΜΙΑ αξία - Απευθείας διαβίβαση για αρχιτεκτονική συνέπεια

### [3. Θέσεις & Εντολές](./3.%20Positions_Orders.md)

**5 μέθοδοι** - Ανοιχτές θέσεις, εκκρεμείς εντολές, ιστορικό

- ✅ 1 με ΜΕΣΑΙΑ αξία: `get_opened_tickets()` - μετατρέπει protobuf repeated → λίστες Python

- ⚪ 1 με ΧΑΜΗΛΗ αξία: Απλή αποσυσκευασία

- ⚪ 3 με ΚΑΜΙΑ αξία: Απευθείας διαβίβαση

### [4. Βάθος αγοράς](./4.%20Market_Depth.md)

**3 μέθοδοι** - Τιμές Level II, βιβλίο εντολών (DOM)

- ✅ 1 με ΥΨΗΛΗ αξία: `get_market_depth()` - μετατρέπει protobuf repeated → List[BookInfo]

- ⚪ 2 με ΜΕΣΑΙΑ αξία: Απλή αποσυσκευασία bool

### [5. Λειτουργίες συναλλαγών](./5.%20Trading_Operations.md)

**6 μέθοδοι** - Εκτέλεση εντολών, υπολογισμοί περιθωρίου

- ✅ 1 με ΠΟΛΥ ΥΨΗΛΗ αξία: `check_order()` - εξάγει βαθιά εμφωλευμένη δομή protobuf

- ✅ 2 με ΥΨΗΛΗ αξία: `place_order()`, `modify_order()` - ισοπεδώνουν 10 πεδία → dataclass

- ⚪ 3 με ΧΑΜΗΛΗ αξία: Απλή εξαγωγή ενός πεδίου

### [6. Μέθοδοι streaming](./6.%20Streaming_Methods.md)

**5 ασύγχρονοι generators** - Ticks, συναλλαγές, κέρδη σε πραγματικό χρόνο

- ✅ 1 με ΥΨΗΛΗ αξία: `stream_ticks()` - μετατροπή datetime + δημιουργία dataclass

- ⚪ 4 με ΚΑΜΙΑ αξία: Απευθείας διαβίβαση (`yield data`)

---

## Και οι 36 μέθοδοι - Ομαδοποιημένες κατά αξία

### ✅ Μέθοδοι που αξίζει να χρησιμοποιηθούν απευθείας

**Αξία ΠΟΛΥ ΥΨΗΛΗ** (1 μέθοδος):

- `check_order()` - Εξάγει το βαθιά εμφωλευμένο `mql_trade_check_result` → OrderCheckResult

**Αξία ΥΨΗΛΗ** (7 μέθοδοι):

- `get_account_summary()` - Συγκεντρώνει 5 κλήσεις RPC + μετατροπή datetime
- `get_symbol_params_many()` - Συγκεντρώνει 17 πεδία + αποσυσκευάζει λίστα protobuf
- `get_symbol_tick()` - Χρονοσφραγίδα Unix → datetime + αποσυσκευάζει 8 πεδία
- `get_symbol_session_quote()` - 2x protobuf Timestamp → datetime
- `get_symbol_session_trade()` - 2x protobuf Timestamp → datetime
- `place_order()` - Ισοπεδώνει 10 πεδία protobuf → dataclass OrderResult
- `modify_order()` - Ισοπεδώνει 10 πεδία protobuf → dataclass OrderResult
- `get_market_depth()` - Μετατρέπει protobuf repeated → dataclass List[BookInfo]
- `stream_ticks()` - Μετατρέπει protobuf Timestamp → datetime + dataclass SymbolTick

**Αξία ΜΕΣΑΙΑ** (3 μέθοδοι):

- `get_symbol_margin_rate()` - Αποσυσκευάζει protobuf + δημιουργεί dataclass
- `get_opened_tickets()` - Μετατρέπει protobuf repeated → λίστες Python
- `subscribe_market_depth()` - Αποσυσκευάζει το `data.opened_successfully` από protobuf
- `unsubscribe_market_depth()` - Αποσυσκευάζει το `data.closed_successfully` από protobuf

### ⚪ Μέθοδοι με ελάχιστη/μηδενική αξία

**Αξία ΧΑΜΗΛΗ** (8 μέθοδοι) - Απλή εξαγωγή ενός πεδίου:

- `get_symbols_total()` - Αποσυσκευάζει το `data.total`
- `get_symbol_double()` - Αποσυσκευάζει το `data.value`
- `get_symbol_integer()` - Αποσυσκευάζει το `data.value`
- `get_symbol_string()` - Αποσυσκευάζει το `data.value`
- `get_positions_total()` - Αποσυσκευάζει το `data.total_positions`
- `close_order()` - Αποσυσκευάζει το `data.returned_code`
- `calculate_margin()` - Αποσυσκευάζει το `data.margin`
- `calculate_profit()` - Αποσυσκευάζει το `data.profit`

**Αξία ΚΑΜΙΑ** (18 μέθοδοι) - Απευθείας διαβίβαση:

- `get_account_double()` - Απλώς καλεί το `account.account_info_double()`
- `get_account_integer()` - Απλώς καλεί το `account.account_info_integer()`
- `get_account_string()` - Απλώς καλεί το `account.account_info_string()`
- `symbol_exist()` - Απλώς καλεί το `account.symbol_exist()`
- `get_symbol_name()` - Απλώς καλεί το `account.symbol_name()`
- `symbol_select()` - Απλώς καλεί το `account.symbol_select()`
- `is_symbol_synchronized()` - Απλώς καλεί το `account.symbol_is_synchronized()`
- `get_opened_orders()` - Απλώς καλεί το `account.opened_orders()`
- `get_order_history()` - Απλώς καλεί το `account.order_history()`
- `get_positions_history()` - Απλώς καλεί το `account.positions_history()`
- `stream_trade_updates()` - Απλώς `yield data`
- `stream_position_profits()` - Απλώς `yield data`
- `stream_opened_tickets()` - Απλώς `yield data`
- `stream_transactions()` - Απλώς `yield data`

---

## Πότε να χρησιμοποιείτε MT5Service έναντι MT5Account

### Χρησιμοποιήστε το MT5Service όταν:

- ✅ Η μέθοδος προσθέτει σημαντική αξία (ΥΨΗΛΗ/ΠΟΛΥ ΥΨΗΛΗ από τη λίστα παραπάνω)
- ✅ Χρειάζεστε καθαρότερο API από το protobuf (μετατροπή datetime, dataclasses)
- ✅ Εργάζεστε με το MT5Sugar (αρχιτεκτονική απαίτηση)

### Χρησιμοποιήστε απευθείας το MT5Account όταν:

- Η μέθοδος έχει ΚΑΜΙΑ/ΧΑΜΗΛΗ αξία (απευθείας διαβίβαση ή απλή αποσυσκευασία)
- Χρειάζεστε πλήρη έλεγχο στις δομές protobuf
- Η απόδοση είναι κρίσιμη (αποφυγή επιπλέον επιπέδου)
- Η μέθοδος δεν είναι διαθέσιμη στο MT5Service

**Πρόσβαση στο MT5Account από το MT5Service:**

```python
account = service.get_account()
# Τώρα καλέστε απευθείας τις μεθόδους χαμηλού επιπέδου
```

---

## Μοτίβο χρήσης

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # Πελάτης gRPC χαμηλού επιπέδου
from pymt5.mt5_service import MT5Service  # Wrapper μεσαίου επιπέδου
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. Δημιουργία MT5Account (πελάτης gRPC χαμηλού επιπέδου)
    account = MT5Account(
        user=12345678,  # Αριθμός login MT5
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # προεπιλογή "mt5.mrpc.pro:443"
        id_=uuid4()  # προαιρετικό UUID για την παρουσία terminal
    )

    # 2. Σύνδεση στον διακομιστή MT5
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # Όνομα διακομιστή/cluster broker MT5
        base_chart_symbol="EURUSD",  # σύμβολο για την αρχικοποίηση του γραφήματος
        timeout_seconds=120
    )

    # 3. Τύλιγμα σε MT5Service (μεσαίο επίπεδο)
    service = MT5Service(account)

    # 4. Χρήση μεθόδων ΥΨΗΛΗΣ αξίας
    summary = await service.get_account_summary()
    print(f"Υπόλοιπο: ${summary.balance:.2f}, Equity: ${summary.equity:.2f}")

    # 5. Για μεθόδους ΚΑΜΙΑΣ αξίας, εξετάστε την απευθείας κλήση του Account
    # Αντί για: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # Απευθείας κλήση: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. Κλείσιμο της σύνδεσης όταν τελειώσετε
    await account.disconnect()

asyncio.run(main())
```

---

## Πλήρες ευρετήριο μεθόδων

### 1. Πληροφορίες λογαριασμού (4 μέθοδοι)

**Επισκόπηση:** [Account_Information.md](./1.%20Account_Information.md)

| Μέθοδος | Αξία | Τι κάνει |
|--------|-------|--------------|
| `get_account_summary()` | ✅ ΥΨΗΛΗ | Συγκεντρώνει 5 κλήσεις RPC + μετατροπή datetime |
| `get_account_double()` | ⚪ ΚΑΜΙΑ | Απευθείας διαβίβαση: `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ ΚΑΜΙΑ | Απευθείας διαβίβαση: `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ ΚΑΜΙΑ | Απευθείας διαβίβαση: `return await account.account_info_string()` |

---

### 2. Πληροφορίες συμβόλων (13 μέθοδοι)

**Επισκόπηση:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| Μέθοδος | Αξία | Τι κάνει |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ ΠΟΛΥ ΥΨΗΛΗ | Συγκεντρώνει 17 πεδία + αποσυσκευάζει λίστα protobuf |
| `get_symbol_tick()` | ✅ ΥΨΗΛΗ | Χρονοσφραγίδα Unix → datetime + αποσυσκευάζει 8 πεδία |
| `get_symbol_session_quote()` | ✅ ΥΨΗΛΗ | 2x protobuf Timestamp → datetime |
| `get_symbol_session_trade()` | ✅ ΥΨΗΛΗ | 2x protobuf Timestamp → datetime |
| `get_symbol_margin_rate()` | ⚪ ΜΕΣΑΙΑ | Αποσυσκευάζει protobuf + δημιουργεί dataclass |
| `get_symbols_total()` | ⚪ ΧΑΜΗΛΗ | Αποσυσκευάζει το `data.total` από protobuf |
| `get_symbol_double()` | ⚪ ΧΑΜΗΛΗ | Αποσυσκευάζει το `data.value` από protobuf |
| `get_symbol_integer()` | ⚪ ΧΑΜΗΛΗ | Αποσυσκευάζει το `data.value` από protobuf |
| `get_symbol_string()` | ⚪ ΧΑΜΗΛΗ | Αποσυσκευάζει το `data.value` από protobuf |
| `symbol_exist()` | ⚪ ΚΑΜΙΑ | Απευθείας διαβίβαση: `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ ΚΑΜΙΑ | Απευθείας διαβίβαση: `return await account.symbol_name()` |
| `symbol_select()` | ⚪ ΚΑΜΙΑ | Απευθείας διαβίβαση: `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ ΚΑΜΙΑ | Απευθείας διαβίβαση: `return await account.symbol_is_synchronized()` |

---

### 3. Θέσεις & Εντολές (5 μέθοδοι)

**Επισκόπηση:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| Μέθοδος | Αξία | Τι κάνει |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ ΜΕΣΑΙΑ | Μετατρέπει protobuf repeated → λίστες Python |
| `get_positions_total()` | ⚪ ΧΑΜΗΛΗ | Αποσυσκευάζει το `data.total_positions` από protobuf |
| `get_opened_orders()` | ⚪ ΚΑΜΙΑ | Απευθείας διαβίβαση: `return await account.opened_orders()` |
| `get_order_history()` | ⚪ ΚΑΜΙΑ | Απευθείας διαβίβαση: `return await account.order_history()` |
| `get_positions_history()` | ⚪ ΚΑΜΙΑ | Απευθείας διαβίβαση: `return await account.positions_history()` |

---

### 4. Βάθος αγοράς (3 μέθοδοι)

**Επισκόπηση:** [Market_Depth.md](./4.%20Market_Depth.md)

| Μέθοδος | Αξία | Τι κάνει |
|--------|-------|--------------|
| `get_market_depth()` | ✅ ΥΨΗΛΗ | Μετατρέπει protobuf repeated → dataclass List[BookInfo] |
| `subscribe_market_depth()` | ⚪ ΜΕΣΑΙΑ | Αποσυσκευάζει το `data.opened_successfully` από protobuf |
| `unsubscribe_market_depth()` | ⚪ ΜΕΣΑΙΑ | Αποσυσκευάζει το `data.closed_successfully` από protobuf |

---

### 5. Λειτουργίες συναλλαγών (6 μέθοδοι)

**Επισκόπηση:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| Μέθοδος | Αξία | Τι κάνει |
|--------|-------|--------------|
| `check_order()` | ✅ ΠΟΛΥ ΥΨΗΛΗ | Εξάγει το βαθιά εμφωλευμένο `mql_trade_check_result` → OrderCheckResult (8 πεδία) |
| `place_order()` | ✅ ΥΨΗΛΗ | Ισοπεδώνει 10 πεδία protobuf → dataclass OrderResult |
| `modify_order()` | ✅ ΥΨΗΛΗ | Ισοπεδώνει 10 πεδία protobuf → dataclass OrderResult |
| `close_order()` | ⚪ ΧΑΜΗΛΗ | Αποσυσκευάζει το `data.returned_code` από protobuf → int |
| `calculate_margin()` | ⚪ ΧΑΜΗΛΗ | Αποσυσκευάζει το `data.margin` από protobuf → float |
| `calculate_profit()` | ⚪ ΧΑΜΗΛΗ | Αποσυσκευάζει το `data.profit` από protobuf → float |

---

### 6. Μέθοδοι streaming (5 ασύγχρονοι generators)

**Επισκόπηση:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| Μέθοδος | Αξία | Τι κάνει |
|--------|-------|--------------|
| `stream_ticks()` | ✅ ΥΨΗΛΗ | Μετατρέπει protobuf Timestamp → datetime + δημιουργεί dataclass SymbolTick (8 πεδία) |
| `stream_trade_updates()` | ⚪ ΚΑΜΙΑ | Απευθείας διαβίβαση: `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ ΚΑΜΙΑ | Απευθείας διαβίβαση: `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ ΚΑΜΙΑ | Απευθείας διαβίβαση: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ ΚΑΜΙΑ | Απευθείας διαβίβαση: `async for data in account.on_trade_transaction(): yield data` |

---

## Βέλτιστες πρακτικές

### 1. Χρησιμοποιήστε μεθόδους ΥΨΗΛΗΣ αξίας

```python
# ΚΑΛΟ - χρησιμοποιήστε μεθόδους που προσθέτουν πραγματική αξία
summary = await service.get_account_summary()  # Συγκεντρώνει 5 κλήσεις RPC
symbols, _ = await service.get_symbol_params_many("EURUSD")  # Συγκεντρώνει 17 πεδία
result = await service.check_order(request)  # Εξάγει βαθιά εμφωλευμένο protobuf

# ΕΞΕΤΑΣΤΕ - για μεθόδους ΚΑΜΙΑΣ αξίας, καλέστε απευθείας το Account
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# Αντί για: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. Επικυρώστε τις λειτουργίες συναλλαγών

```python
# ΠΑΝΤΑ χρησιμοποιείτε το check_order() πριν από το place_order() - έχει ΠΟΛΥ ΥΨΗΛΗ αξία!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"Επιτυχία! Εντολή: {result.order}")
```

### 3. Διαχείριση σφαλμάτων

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"Σφάλμα: {e}")
```

### 4. Χρησιμοποιήστε συμβάντα ακύρωσης για τα streams

```python
import asyncio

cancel_event = asyncio.Event()

# Χρήση του stream_ticks() ΥΨΗΛΗΣ αξίας
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # ο χρόνος είναι ήδη datetime!
    if should_stop:
        cancel_event.set()
```

---


**Επιλέξτε σοφά με βάση την πραγματική αξία επεξεργασίας, όχι μόνο το επίπεδο του API!**
