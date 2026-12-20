# Γλωσσάρι PyMT5

> Όροι και έννοιες ειδικά για το έργο. Αυτό το γλωσσάρι καλύπτει την αρχιτεκτονική του PyMT5, τα στοιχεία του και την ορολογία αυτοματοποίησης συναλλαγών που χρησιμοποιείται σε όλη τη βάση κώδικα.

---

## 🏗️ Αρχιτεκτονικοί όροι

### Τριεπίπεδη αρχιτεκτονική (Three-Tier Architecture)

Το βασικό σχεδιαστικό μοτίβο του PyMT5 με τρία επίπεδα αφαίρεσης:

- **Tier 1 (MT5Account):** Επικοινωνία gRPC χαμηλού επιπέδου με το τερματικό MT5
- **Tier 2 (MT5Service):** Μέθοδοι-wrapper με dataclasses και τύπους Python
- **Tier 3 (MT5Sugar):** Μέθοδοι ευκολίας υψηλού επιπέδου με έτοιμα μοτίβα

---

### MT5Account

**🔹 Tier 1 - API χαμηλού επιπέδου**

Βασικό επίπεδο που παρέχει άμεση πρόσβαση στο τερματικό MT5 μέσω του πρωτοκόλλου gRPC.

**Βασικά χαρακτηριστικά:**

- Ακατέργαστες κλήσεις gRPC προς το τερματικό MT5
- Ενσωματωμένη ανθεκτικότητα σύνδεσης με αυτόματη επανασύνδεση
- Λειτουργεί με αντικείμενα protobuf Request/Response
- Πλήρης έλεγχος, μέγιστη πολυπλοκότητα
- **43 async μέθοδοι**, που καλύπτουν όλες τις λειτουργίες MT5
- Επιστρέφει αντικείμενα protobuf Data
- Αυτόματη επανασύνδεση με exponential backoff
- Διαχείριση session με παρακολούθηση UUID

**Πότε να το χρησιμοποιήσετε:** Προχωρημένοι χρήστες που χρειάζονται λεπτομερή έλεγχο, προσαρμοσμένες ενσωματώσεις, δημιουργία προσαρμοσμένων wrappers.

**Τοποθεσία:** `package/MetaRpcMT5/mt5_account.py` (~1900 γραμμές) — η κλάση που εξάγεται από το `MetaRpcMT5`

**Τεκμηρίωση:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 Tier 2 - API με Wrappers**

Μεσαίο επίπεδο που παρέχει απλοποιημένες υπογραφές μεθόδων χωρίς την πολυπλοκότητα του proto.

**Βασικά χαρακτηριστικά:**

- Επιστρέφει καθαρούς τύπους Python (float, int, str, datetime)
- Αποσυσκευάζει αυτόματα τα protobuf .data wrappers
- Μετατρέπει το Timestamp σε αντικείμενα datetime
- Μετατροπή τύπων (proto σε primitives/dataclasses της Python)
- Απλοποιημένα ονόματα μεθόδων
- Χωρίς αυτόματη κανονικοποίηση (εσείς ελέγχετε την ακρίβεια)
- **37 μέθοδοι** για συνηθισμένα σενάρια
- Κύριος σκοπός: Αρχιτεκτονικό ενδιάμεσο επίπεδο για το MT5Sugar

**Κατανομή αξίας:**

- ✅ **11 μέθοδοι αξίας HIGH/VERY HIGH** - Συγκεντρώνουν πολλαπλές κλήσεις RPC, σύνθετη αποσυσκευασία protobuf, μετατροπές datetime

- ⚪ **25 μέθοδοι αξίας NONE/LOW** - Άμεση διαμεσολάβηση (pass-through) ή απλή εξαγωγή ενός πεδίου

**Πότε να το χρησιμοποιήσετε:** Δημιουργία προσαρμοσμένων στρατηγικών που χρειάζονται περισσότερο έλεγχο από το Sugar αλλά λιγότερη πολυπλοκότητα από το MT5Account.

**Τοποθεσία:** `src/pymt5/mt5_service.py` (1200+ γραμμές)

**Τεκμηρίωση:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 Tier 3 - API ευκολίας**

API υψηλού επιπέδου για συνηθισμένες λειτουργίες συναλλαγών.

**Βασικά χαρακτηριστικά:**

- Properties για άμεση πρόσβαση (`await sugar.balance`)
- Υποστήριξη context manager (`async with MT5Sugar(service) as sugar`)
- Enums αντί για magic numbers (`Period.TODAY`, `OrderType.BUY`)
- Ενοποιημένες μέθοδοι με έξυπνες προεπιλογές
- Λειτουργίες μίας γραμμής
- Type hints παντού
- Το πιο απλό API, χειρίζεται τις ακραίες περιπτώσεις
- **Το καλύτερο σημείο εκκίνησης** για το 95% των περιπτώσεων χρήσης
- **62 μέθοδοι + 7 properties = 69 συνολικά**

**Βασικά χαρακτηριστικά:**

- `buy_market(symbol, volume)` - μία γραμμή για το άνοιγμα μιας θέσης
- `calculate_position_size(symbol, risk_percent, sl_pips)` - αυτόματος υπολογισμός volume ανά ρίσκο
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` - άνοιγμα με SL/TP σε pips
- `get_balance()`, `get_equity()` - async μέθοδοι για πληροφορίες λογαριασμού
- `close_all_positions()` - έξοδος έκτακτης ανάγκης

**Πότε να το χρησιμοποιήσετε:** Γρήγορη ανάπτυξη, prototyping, απλές στρατηγικές, γρήγορα scripts.

**Τοποθεσία:** `src/pymt5/mt5_sugar.py` (2100+ γραμμές)

**Τεκμηρίωση:** [MT5Sugar Overview](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 Έννοιες ειδικές για την Python

### Μοτίβο Async/Await
Το ενσωματωμένο μοντέλο ασύγχρονου προγραμματισμού της Python.

**Όλες οι μέθοδοι στο PyMT5 είναι async:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Δημιουργία και σύνδεση
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # Πρέπει να χρησιμοποιείτε 'await' για όλες τις async λειτουργίες
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# Εκτέλεση της async συνάρτησης
asyncio.run(main())
```

**Γιατί async;**

- Μη αποκλειστικό (non-blocking) I/O για κλήσεις gRPC
- Καλύτερη απόδοση για πολλαπλές λειτουργίες
- Μπορεί να χειριστεί αποδοτικά δεδομένα streaming
- Τυπικό μοτίβο της Python για λειτουργίες δικτύου

**Τεκμηρίωση:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclasses
Οι δομημένοι περιέκτες δεδομένων της Python.

**Το MT5Service χρησιμοποιεί dataclasses για καθαρές δομές δεδομένων:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # Αριθμός login λογαριασμού
    balance: float                                  # Υπόλοιπο λογαριασμού
    equity: float                                   # Equity (balance + κυμαινόμενο P&L)
    user_name: str                                  # Όνομα πελάτη
    leverage: int                                   # Μόχλευση λογαριασμού (π.χ. 100)
    trade_mode: Any                                 # Κατάσταση συναλλαγών (demo/real/contest)
    company_name: str                               # Όνομα εταιρείας broker
    currency: str                                   # Νόμισμα κατάθεσης
    server_time: Optional[datetime]                 # Ώρα διακομιστή
    utc_timezone_shift_minutes: int                 # Μετατόπιση ζώνης ώρας UTC
    credit: float                                   # Πιστωτική διευκόλυνση
    margin: float                                   # Χρησιμοποιημένο περιθώριο
    free_margin: float                              # Ελεύθερο περιθώριο
    margin_level: float                             # Επίπεδο περιθωρίου %
    profit: float                                   # Κυμαινόμενο P&L

# Χρήση
summary = await service.get_account_summary()
print(f"Υπόλοιπο: {summary.balance}")  # Καθαρή πρόσβαση σε attribute
print(f"Ώρα: {summary.server_time}")  # Ήδη αντικείμενο datetime
```

**Πλεονεκτήματα:**

- Type hints για autocomplete του IDE
- Καθαρή πρόσβαση σε attributes (χωρίς κλειδιά dict)
- Αυτόματα __repr__ και __eq__
- Αμετάβλητα (immutable) με frozen=True

---

### Async Generators
Ο τρόπος της Python να μεταδίδει δεδομένα ασύγχρονα.

**Οι μέθοδοι streaming επιστρέφουν async generators:**
```python
# Το streaming επιστρέφει async generator
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"Ώρα: {tick.time}")

    # Μπορείτε να διακόψετε οποιαδήποτε στιγμή
    if some_condition:
        break

# Αυτόματος καθαρισμός όταν τερματίζεται ο βρόχος
```

**Κρίσιμοι κανόνες:**

- Χρησιμοποιήστε `async for` για να καταναλώσετε δεδομένα
- Ο generator σταματά αυτόματα όταν κάνετε break
- Δεν απαιτείται χειροκίνητος καθαρισμός
- Μπορείτε να χρησιμοποιήσετε `async with` για streaming με εμβέλεια

**Παράδειγμα με timeout:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("Λήξη χρονικού ορίου επεξεργασίας")
```

---

### ➕ Properties
Τα υπολογιζόμενα attributes της Python που μοιάζουν με απλά πεδία.

**Το MT5Sugar χρησιμοποιεί properties για άμεση πρόσβαση:**

```python
# Properties - δεν χρειάζονται παρενθέσεις!
balance = await sugar.balance       # Όχι sugar.get_balance()
equity = await sugar.equity         # Όχι sugar.get_equity()
margin = await sugar.margin         # Όχι sugar.get_margin()
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# Όλα είναι async properties
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**Πλεονεκτήματα:**

- Καθαρότερη σύνταξη
- Μοιάζει με πρόσβαση σε attribute
- Εξακολουθεί να είναι async από κάτω
- Καλύτερο για γρήγορα scripts

---

### Context Managers
Το μοτίβο της Python για αυτόματο καθαρισμό πόρων.

**Το MT5Sugar υποστηρίζει async with:**
```python
# Δημιουργία πλήρους στοίβας
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)

service = MT5Service(account)

# Χρήση του sugar με context manager
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# Καθαρισμός όταν τελειώσετε
await account.disconnect()
```

**Γιατί context managers;**

- Καθαρότερη δομή κώδικα
- Τυπικό μοτίβο της Python
- Χρήση πόρων με εμβέλεια

**Σημαντικό: Απαιτείται χειροκίνητος καθαρισμός**

Καλέστε το `await account.disconnect()` όταν τελειώσετε. Κλείνει την επίμονη σύνδεση gRPC (`account.channel`) και απελευθερώνει πόρους:

- Κλείνει την επίμονη σύνδεση gRPC
- Απελευθερώνει πόρους δικτύου
- Αποτρέπει διαρροές σύνδεσης
- Αποφεύγει σφάλματα DEADLINE_EXCEEDED κατά την έξοδο

Χωρίς το `disconnect()`, η σύνδεση παραμένει ανοιχτή και μπορεί να προκαλέσει διαρροές πόρων ή σφάλματα κατά τον τερματισμό του προγράμματος.

**Συνιστώμενο μοτίβο με σωστό καθαρισμό:**

```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )

    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Εργασία εδώ
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # Πάντα καθαρισμός
```

---

## 📦 Τεχνικές έννοιες

### Αυτόματη κανονικοποίηση (Auto-Normalization)
Αυτόματη προσαρμογή των παραμέτρων συναλλαγών στις απαιτήσεις του broker.

**Τι κανονικοποιείται:**

- **Volumes:** Στρογγυλοποιούνται στο βήμα volume του broker (π.χ. 0.01 lot)
- **Τιμές:** Στρογγυλοποιούνται στο tick size/digits του συμβόλου (π.χ. 5 δεκαδικά για το EURUSD)
- **Stop Loss / Take Profit:** Προσαρμόζονται στην ακρίβεια του συμβόλου

**Πού:** Το ίδιο το τερματικό MT5 χειρίζεται την κανονικοποίηση (επωφελούνται τόσο το MT5Service όσο και το MT5Sugar)

**Παράδειγμα:**
```python
# Περνάτε: volume=0.0234
# Το τερματικό κανονικοποιεί σε: volume=0.02 (αν το βήμα του broker είναι 0.01)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**Χειροκίνητη κανονικοποίηση αν χρειαστεί:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Λήψη του βήματος volume
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# Στρογγυλοποίηση στο βήμα
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# Αποτέλεσμα: 0.02

# Λήψη των digits του συμβόλου για κανονικοποίηση τιμής
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# Στρογγυλοποίηση τιμής στα digits
price = 1.09876543
normalized_price = round(price, digits)
# Αποτέλεσμα: 1.09877 (για broker 5 digits)
```

---

### Υπολογισμός volume βάσει ρίσκου

Υπολογισμός του μεγέθους θέσης βάσει του ρίσκου σε δολάρια αντί για σταθερό μέγεθος lot.

**Τύπος:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**Παράμετροι:**

- `risk_amount` - Το ποσό σε δολάρια που είστε διατεθειμένοι να ρισκάρετε (π.χ. $50)
- `stop_loss_pips` - Απόσταση έως το SL σε pips (π.χ. 20 pips)
- Αποτέλεσμα: Μέγεθος lot που ρισκάρει ακριβώς $50 αν χτυπήσει το SL

**Μέθοδοι (MT5Sugar):**

```python
# Υπολογισμός volume για δεδομένο ρίσκο
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# Ρίσκο 2% με SL 50 pips

# Αγορά με υπολογισμό βάσει ρίσκου
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**Περίπτωση χρήσης:** Συνεπής διαχείριση ρίσκου σε όλες τις συναλλαγές.

---

### Points vs Pips
**Point:** Η μικρότερη κίνηση τιμής για ένα σύμβολο (1 tick).

**Pip:** Παραδοσιακή μονάδα forex (0.0001 για τα περισσότερα ζεύγη).

**Σχέση:**

- **Brokers 5 digits:** 1 pip = 10 points (EURUSD: 1.10000 έως 1.10010 = 1 pip)
- **Brokers 3 digits:** 1 pip = 1 point (USDJPY: 110.00 έως 110.01 = 1 pip)

**Στο PyMT5:** Όλα τα API χρησιμοποιούν **points** για συνέπεια.

**Μετατροπή:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Λήψη του μεγέθους point
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# point = 0.00001 για broker 5 digits

# Μετατροπή pips σε points
pips = 20
points = pips * 10  # Για ζεύγη 5 digits
```

**Γιατί points;** Καθολικά για όλα τα instruments (forex, μέταλλα, δείκτες, crypto).

---

### Μέθοδοι βάσει Pip
Μέθοδοι ευκολίας που λειτουργούν με pips αντί για points, για traders του forex.

**Μέθοδοι (MT5Sugar):**

```python
# Εντολές αγοράς με SL/TP σε pips
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# Ή χρησιμοποιήστε alias:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# Ή χρησιμοποιήστε alias:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# Εκκρεμείς εντολές με SL/TP σε pips (απαιτεί απόλυτη τιμή)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**Πλεονεκτήματα:**

- SL/TP καθορισμένα σε pips (οικεία για traders του forex)
- Αυτόματη μετατροπή σε τιμές
- Λιγότερα σφάλματα από τους χειροκίνητους υπολογισμούς

---

### Trailing Stop

Δυναμικό Stop Loss που ακολουθεί την τιμή προς την κατεύθυνση του κέρδους.

**Πώς λειτουργεί:**

1. Η θέση ανοίγει με αρχικό SL
2. Όταν το κέρδος φτάσει το όριο (π.χ. +40 pips)
3. Το SL μετακινείται στο breakeven ή καλύτερα
4. Το SL συνεχίζει να ακολουθεί την τιμή σε σταθερή απόσταση
5. Κλειδώνει το κέρδος καθώς η τιμή κινείται ευνοϊκά

**Παράδειγμα υλοποίησης:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # Λήψη της θέσης για έλεγχο του κέρδους
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # δολάρια
    trailing_distance_pips = 20  # 20 pips

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # Για 5 digits

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # Μετακίνηση του SL μόνο προς τα πάνω (για θέση BUY)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**Περίπτωση χρήσης:** Κλείδωμα κέρδους σε αγορές με τάση.

---

### Hedging
Άνοιγμα αντίθετης θέσης για κλείδωμα του τρέχοντος επιπέδου κέρδους/ζημίας.

**Πώς λειτουργεί:**

1. Κύρια θέση ανοιχτή (π.χ. BUY EURUSD 0.1 lot)
2. Η τιμή κινείται εναντίον σας (-50 pips)
3. Ενεργοποιείται το hedge: SELL EURUSD 0.1 lot
4. Καθαρή θέση = 0 (η ζημία κλειδώνεται στα -50 pips)

**Σκοπός:**

- Κλείδωμα ζημιών αντί για κλείσιμο στο stop-loss
- Προστασία της θέσης κατά τη μεταβλητότητα/τα νέα
- Αναμονή για καλύτερη ευκαιρία εξόδου

**Υλοποίηση:**
```python
# Κύρια θέση
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... η τιμή κινείται εναντίον σας ...

# Hedge
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# Καθαρή θέση = 0, η ζημία κλειδώθηκε
```

**ΠΡΟΕΙΔΟΠΟΙΗΣΗ:** Δεν επιτρέπουν όλοι οι brokers/κανονισμοί το hedging. Οι brokers των ΗΠΑ συνήθως δεν υποστηρίζουν hedging.

---

### Εκκρεμής εντολή (Pending Order)
Εντολή που εκτελείται αυτόματα όταν η τιμή φτάσει σε καθορισμένο επίπεδο.

**Τύποι:**

- **BUY LIMIT:** Αγορά σε τιμή ΚΑΤΩ από την τρέχουσα (αναμονή pullback, μετά άνοδος)
- **SELL LIMIT:** Πώληση σε τιμή ΠΑΝΩ από την τρέχουσα (αναμονή rally, μετά πτώση)
- **BUY STOP:** Αγορά σε τιμή ΠΑΝΩ από την τρέχουσα (breakout προς τα πάνω)
- **SELL STOP:** Πώληση σε τιμή ΚΑΤΩ από την τρέχουσα (breakout προς τα κάτω)

**Μέθοδοι (MT5Sugar):**

```python
# Buy limit χωρίς SL/TP
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# Buy limit με SL/TP
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# Sell stop χωρίς SL/TP
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# Sell stop με SL/TP (χωρίς ειδική μέθοδο, χρησιμοποιήστε sell_stop + modify)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 Όροι gRPC και πρωτοκόλλου

### gRPC

Framework RPC (Remote Procedure Call) υψηλής απόδοσης που χρησιμοποιεί HTTP/2.

**Στο PyMT5:**

- Το επίπεδο MT5Account στέλνει αιτήματα gRPC στο τερματικό MT5
- Το τερματικό εκτελεί διακομιστή gRPC (ρυθμισμένο μέσω gateway)
- Μοτίβο Request/Response για όλες τις λειτουργίες
- Async/await για μη αποκλειστικές κλήσεις

**Ρύθμιση σύνδεσης:**
```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)
```

**Τεκμηρίωση:** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers - η ανεξάρτητη γλώσσας μορφή σειριοποίησης δεδομένων της Google.

**Στο PyMT5:**

- Όλες οι μέθοδοι του MT5Account χρησιμοποιούν protobuf Request/Response
- Παράγονται από αρχεία .proto
- Αποδοτική δυαδική σειριοποίηση
- Δομές μηνυμάτων με ασφάλεια τύπων

**Παράδειγμα:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Επίπεδο MT5Account - αποσυσκευάζει ήδη την απάντηση protobuf εσωτερικά
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Επιστρέφει: float (π.χ. 10000.0)
# ΣΗΜΕΙΩΣΗ: Η μέθοδος εξάγει εσωτερικά το res.data.requested_value πριν την επιστροφή

# Επίπεδο MT5Service - ίδιο αποτέλεσμα, απλώς διαφορετικό όνομα μεθόδου
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Επιστρέφει: float (π.χ. 10000.0)
```

**Τόσο το MT5Account όσο και το MT5Service επιστρέφουν καθαρούς τύπους Python (float, int, str), όχι αντικείμενα protobuf.**

---

### ℹ️ Κωδικοί επιστροφής

Κωδικοί επιστροφής protobuf που υποδεικνύουν την επιτυχία/αποτυχία της λειτουργίας.

**Συνηθισμένοι κωδικοί:**

- **10009** = Επιτυχία (TRADE_RETCODE_DONE)
- **10008** = Τοποθετήθηκε εκκρεμής εντολή (TRADE_RETCODE_PLACED)
- **10004** = Requote
- **10006** = Το αίτημα απορρίφθηκε
- **10013** = Μη έγκυρο αίτημα
- **10014** = Μη έγκυρο volume
- **10015** = Μη έγκυρη τιμή
- **10016** = Μη έγκυρα stops
- **10018** = Η αγορά είναι κλειστή
- **10019** = Ανεπαρκή κεφάλαια
- **10031** = Καμία σύνδεση με τον διακομιστή συναλλαγών

**Ελέγχετε πάντα το returned_code στις λειτουργίες συναλλαγών.**

**Παράδειγμα:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"Επιτυχής συναλλαγή! Ticket: {result.order}")
elif result.returned_code == 10019:
    print("Ανεπαρκή κεφάλαια")
else:
    print(f"Η συναλλαγή απέτυχε: κωδικός {result.returned_code}")
```

**Τεκμηρίωση:** [Αναφορά κωδικών επιστροφής](RETURN_CODES_REFERENCE.md)

---

### 📡 Μοτίβο Streaming
Ροές δεδομένων σε πραγματικό χρόνο με χρήση async generators.

**Μέθοδοι streaming:**
```python
# Ροή δεδομένων tick
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # Αυτόματος καθαρισμός

# Ροή γεγονότων συναλλαγών
async for trade_data in account.on_trade():
    print(f"Τύπος: {trade_data.type}")
    if trade_data.event_data:
        print(f"Νέες εντολές: {len(trade_data.event_data.new_orders)}")

# Ροή κέρδους θέσεων (poll κάθε 500ms)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Ticket {pos.ticket}: ${pos.profit}")
```

**Κρίσιμοι κανόνες:**

- Χρησιμοποιήστε `async for` για να καταναλώσετε τη ροή
- Κάντε break για να σταματήσετε τη ροή (αυτόματος καθαρισμός)
- Δεν απαιτείται χειροκίνητος καθαρισμός
- Μπορείτε να χρησιμοποιήσετε asyncio.timeout για χρονικά όρια (Python 3.11+)

**Με timeout:**
```python
import asyncio

# Python 3.11+
async with asyncio.timeout(60):  # 60 δευτερόλεπτα το πολύ
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 και παλαιότερα - χρησιμοποιήστε asyncio.wait_for
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**Τεκμηρίωση:** [gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ Όροι συναλλαγών

### Βασικοί όροι συναλλαγών

Βασικές έννοιες συναλλαγών που κάθε trader πρέπει να κατανοήσει πριν εργαστεί με το MT5.

| Όρος | Περιγραφή | Παράδειγμα / Λεπτομέρειες |
|------|-------------|-------------------|
| **Bid** | Τιμή στην οποία ο broker **αγοράζει** από εσάς (εσείς **πουλάτε** στο Bid) | EURUSD Bid: 1.10000 |
| **Ask** | Τιμή στην οποία ο broker **πουλάει** σε εσάς (εσείς **αγοράζετε** στο Ask) | EURUSD Ask: 1.10002 |
| **Spread** | Διαφορά μεταξύ Ask και Bid (προμήθεια του broker) | Ask 1.10002 - Bid 1.10000 = spread 2 pips |
| **Long / Buy** | Άνοιγμα θέσης BUY (κέρδος όταν η τιμή ανεβαίνει) | Αγορά EURUSD στο 1.10000, κλείσιμο στο 1.10050 = +50 pips κέρδος |
| **Short / Sell** | Άνοιγμα θέσης SELL (κέρδος όταν η τιμή πέφτει) | Πώληση EURUSD στο 1.10000, κλείσιμο στο 1.09950 = +50 pips κέρδος |
| **Θέση (Position)** | Ανοιχτή συναλλαγή (BUY ή SELL) που μπορεί να καταλήξει σε κέρδος ή ζημία | BUY 0.1 lot EURUSD στο 1.10000 (αυτή τη στιγμή σε κέρδος +$50) |
| **Εντολή (Order)** | Εντολή για άνοιγμα θέσης | Εντολή αγοράς (άμεση), Εκκρεμής εντολή (σε συγκεκριμένη τιμή) |
| **Εντολή αγοράς (Market Order)** | Εντολή που εκτελείται άμεσα στην τρέχουσα τιμή | BUY EURUSD στην τρέχουσα τιμή Ask |
| **Εκκρεμής εντολή (Pending Order)** | Εντολή που ενεργοποιείται αυτόματα όταν η τιμή φτάσει σε επίπεδο | BUY LIMIT στο 1.09950 (όταν η τιμή πέσει σε αυτό το επίπεδο) |
| **Lot / Volume** | Μέγεθος θέσης (1 lot = 100.000 μονάδες του βασικού νομίσματος) | 0.01 lot = 1.000 μονάδες (micro lot) |
| **Stop Loss (SL)** | Επίπεδο τιμής για αυτόματη έξοδο με περιορισμό ζημίας | SL στο 1.09950 περιορίζει τη ζημία στα 50 pips |
| **Take Profit (TP)** | Επίπεδο τιμής για αυτόματη έξοδο με κατοχύρωση κέρδους | TP στο 1.10050 κλειδώνει κέρδος 50 pips |
| **Pip** | Τυπική μονάδα κίνησης τιμής (0.0001 για τα περισσότερα forex) | EURUSD: 1.10000 έως 1.10001 = 1 pip |
| **Point** | Η μικρότερη κίνηση τιμής (1 tick) | Για broker 5 digits: 1 pip = 10 points |
| **Μόχλευση (Leverage)** | Δανεικό κεφάλαιο από τον broker (π.χ. 1:100) | Με 1:100, ελέγχετε $100.000 με margin $1.000 |
| **Περιθώριο (Margin)** | Κεφάλαια δεσμευμένα ως εγγύηση για ανοιχτές θέσεις | Άνοιγμα 1 lot EURUSD με μόχλευση 1:100 = margin $1.000 |
| **Ελεύθερο περιθώριο (Free Margin)** | Διαθέσιμα κεφάλαια για άνοιγμα νέων θέσεων | Balance $10.000 - Margin $1.000 = Free Margin $9.000 |
| **Υπόλοιπο (Balance)** | Κεφάλαια λογαριασμού χωρίς να λαμβάνονται υπόψη οι ανοιχτές θέσεις | Αρχική κατάθεση + κέρδος/ζημία κλεισμένων συναλλαγών |
| **Equity** | Τρέχουσα αξία λογαριασμού (Balance +/- κυμαινόμενο κέρδος/ζημία) | Balance $10.000 + Κυμαινόμενο κέρδος $500 = Equity $10.500 |
| **Floating P/L** | Μη πραγματοποιημένο κέρδος/ζημία ανοιχτών θέσεων | Θέση αυτή τη στιγμή σε κέρδος +$50 (δεν έχει κλείσει ακόμα) |
| **Επίπεδο περιθωρίου (Margin Level)** | Λόγος του Equity προς το Margin (%) | Equity $10.500 / Margin $1.000 = 1050% |
| **Margin Call** | Προειδοποίηση όταν το Margin Level πέσει κάτω από το όριο | Ο broker προειδοποιεί στο 100% Margin Level |
| **Stop Out** | Αναγκαστικό κλείσιμο θέσεων όταν το Margin Level είναι κρίσιμα χαμηλό | Ο broker κλείνει θέσεις στο 50% Margin Level |
| **Drawdown** | Πτώση από το μέγιστο balance/equity | Μέγιστο $11.000 έως τρέχον $10.000 = drawdown $1.000 (9,09%) |
| **Slippage** | Διαφορά μεταξύ αναμενόμενης και εκτελεσμένης τιμής | Ζητήθηκε 1.10000, εκτελέστηκε στο 1.10003 = slippage 3 pips |

**Κρίσιμο για τη χρήση του API:**

```python
# Λήψη τιμών
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# Λήψη κατάστασης λογαριασμού
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# Άνοιγμα θέσεων
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# Κλείσιμο θέσεων
await sugar.close_position(buy_ticket)

# Τροποποίηση SL/TP
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### Ποσό ρίσκου (Risk Amount)
Ποσό σε δολάρια που είστε διατεθειμένοι να ρισκάρετε αν χτυπήσει το Stop Loss.

**Παράδειγμα:** Ρίσκο $50 ανά συναλλαγή σημαίνει ότι αν χτυπήσει το SL, χάνετε ακριβώς $50.

**Χρησιμοποιείται σε:**

```python
# Υπολογισμός volume για ρίσκο 2% με SL 50 pips
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# Άνοιγμα με υπολογισμό βάσει ρίσκου
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# Ρίσκο ακριβώς 2% του balance
```

---

### Breakeven
Μετακίνηση του Stop Loss στην τιμή εισόδου για εξάλειψη του ρίσκου.

**Παράδειγμα:**

- Είσοδος: BUY στο 1.10000
- Η τιμή ανεβαίνει στο 1.10050 (+50 pips κέρδος)
- Μετακίνηση του SL από 1.09950 σε 1.10000 (breakeven)
- Τώρα χωρίς ρίσκο: χειρότερη περίπτωση = breakeven

**Υλοποίηση:**
```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # pips

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```

---

### Grid Trading
Στρατηγική που τοποθετεί πολλαπλές εκκρεμείς εντολές σε ίσα διαστήματα πάνω και κάτω από την τρέχουσα τιμή.

**Πώς λειτουργεί:**

1. Τοποθέτηση εντολών Buy Limit κάτω από την τρέχουσα τιμή (π.χ. κάθε 20 pips)
2. Τοποθέτηση εντολών Sell Limit πάνω από την τρέχουσα τιμή (π.χ. κάθε 20 pips)
3. Καθώς η τιμή ταλαντεύεται, οι εντολές ενεργοποιούνται και κλείνουν στο TP
4. Λειτουργεί καλύτερα σε αγορές εύρους (ranging)

**Παράδειγμα:**
```
Τιμή: 1.10000
Buy Limits:  1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
Sell Limits: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```

**Υλοποίηση:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # Μετατροπή pips σε points

    # Buy Limit κάτω από το Ask
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Sell Limit πάνω από το Bid
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**ΠΡΟΕΙΔΟΠΟΙΗΣΗ:** Η υψηλή μεταβλητότητα μπορεί να ενεργοποιήσει πολλές εντολές, αυξάνοντας την έκθεση.

---

### Scalping
Γρήγορη στρατηγική συναλλαγών με μικρά κέρδη (5-25 pips) και στενά stops (10-20 pips).

**Χαρακτηριστικά:**

- Πολύ σύντομοι χρόνοι κατοχής (δευτερόλεπτα-λεπτά)
- Υψηλό win rate, μικρό κέρδος ανά συναλλαγή
- Risk:Reward συνήθως 1:1 έως 1:2
- Απαιτεί χαμηλά spreads

**Υλοποίηση:**
```python
# Scalp με SL 10 pips, TP 15 pips
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### News Trading
Τοποθέτηση εντολών και στις δύο πλευρές της τιμής πριν από μεγάλα γεγονότα ειδήσεων.

**Πώς λειτουργεί:**

1. Πριν τα νέα: Τοποθέτηση Buy Stop πάνω + Sell Stop κάτω
2. Δημοσίευση νέων: Η τιμή σπάει προς μία κατεύθυνση
3. Μία εντολή ενεργοποιείται, ακυρώνετε την άλλη
4. Εκμετάλλευση της αιχμής μεταβλητότητας

**Παράδειγμα:**
```
Τρέχουσα τιμή: 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
Νέα -> Η τιμή εκτοξεύεται στο 1.10050 -> Ενεργοποιείται το Buy Stop -> Ακύρωση του Sell Stop
```

**Υλοποίηση:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 pips

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... αναμονή για τα νέα ...

# ΣΗΜΕΙΩΣΗ: Το MT5Sugar δεν έχει μέθοδο delete_order
# Για ακύρωση εκκρεμών εντολών, χρησιμοποιήστε μεθόδους επιπέδου MT5Service ή MT5Account
```

**ΠΡΟΕΙΔΟΠΟΙΗΣΗ:** Το slippage κατά τη διάρκεια των νέων μπορεί να ενεργοποιήσει και τις δύο εντολές.

---

### Όρια Volume (Volume Limits)
Περιορισμοί του broker στο μέγεθος θέσης.

**Λήψη μέσω:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**Χρησιμοποιείται για:** Επικύρωση volume.

**Επικύρωση:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def validate_volume(service, symbol, volume):
    min_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
    max_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
    step_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)

    if volume < min_vol:
        volume = min_vol
    if volume > max_vol:
        volume = max_vol

    # Στρογγυλοποίηση στο βήμα
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 Όροι διαμόρφωσης

### settings.json

Τα παραδείγματα διαβάζουν τη διαμόρφωσή τους από το **`examples/0_common/settings.json`** — απλό JSON που φορτώνεται από τη `load_settings()` στο `examples/0_common/demo_helpers.py`. Δεν υπάρχει επίπεδο `.env` / μεταβλητών περιβάλλοντος σε αυτό το έργο.

**Πεδία:**
```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "FxPro-MT5 Demo",
  "test_symbol": "EURUSD",
  "api_key": "TRIAL",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "test_volume": 0.01
}
```

- **Υποχρεωτικά** (επικυρώνονται από τη `load_settings()`): `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`.
- **Προαιρετικά:** `api_key` — καταφεύγει στη μεταβλητή περιβάλλοντος `MRPC_API_KEY`, μετά στο `"TRIAL"`.
- Τα `host`, `port` και `test_volume` διατηρούνται για αναφορά αλλά **δεν** διαβάζονται από τη `load_settings()` / `create_and_connect_mt5()`.

Το `grpc_server` είναι η διεύθυνση του gateway MetaRPC· το `mt_cluster` είναι το όνομα του διακομιστή MT5 που περνάει στη `connect_by_server_name()`.

**Χρήση:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # διαβάζει το settings.json
account = await create_and_connect_mt5(config)  # δημιουργεί MT5Account, μετά connect_by_server_name(server_name=config["mt_cluster"])
```

**ΠΡΟΕΙΔΟΠΟΙΗΣΗ:** Το `settings.json` περιέχει πραγματικά διαπιστευτήρια — κρατήστε το εκτός git (προσθέστε το στο `.gitignore`).

---

## Όροι διασταύρωσης στοιχείων

### Μαζικές λειτουργίες (Batch Operations)
Εκτέλεση μιας ενέργειας σε πολλαπλές θέσεις/εντολές ταυτόχρονα.

**Μέθοδοι (MT5Sugar):**
```python
# Κλείσιμο όλων των θέσεων
count = await sugar.close_all_positions()          # Όλες οι θέσεις
count = await sugar.close_all_positions("EURUSD")  # Μόνο ανά σύμβολο
```

**Σημείωση:** Για διαγραφή εκκρεμών εντολών, χρησιμοποιήστε μεθόδους επιπέδου MT5Service ή MT5Account.

**Περίπτωση χρήσης:** Έξοδοι έκτακτης ανάγκης, καθαρισμός τέλους session, επαναφορές στρατηγικής.

---

### 📝 Ερωτήματα ιστορικού (History Queries)
Ανάκτηση παλαιότερων εντολών και θέσεων για ανάλυση.

**Μέθοδοι (MT5Account):**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# Λήψη ιστορικού εντολών
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# Λήψη ιστορικού θέσεων
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**Περίπτωση χρήσης:** Ανάλυση απόδοσης, logs συναλλαγών, επικύρωση στρατηγικής.

---

### Εκπαιδευτικό έργο

Τα παραδείγματα και οι helpers του PyMT5 είναι εκπαιδευτικό υλικό και επιδείξεις API, ΟΧΙ συστήματα συναλλαγών παραγωγής.

**Συνέπειες:**

- Μελέτη κώδικα και μοτίβων (ΝΑΙ)
- Τροποποίηση για τις ανάγκες σας (ΝΑΙ)
- Δοκιμή σε demo λογαριασμούς (ΝΑΙ)
- Χρήση ως templates για τη δημιουργία των στρατηγικών σας (ΝΑΙ)
- Μην τα χρησιμοποιείτε ως έχουν με πραγματικά χρήματα (ΟΧΙ)
- Μην περιμένετε διαχείριση ρίσκου επιπέδου παραγωγής (ΟΧΙ)
- Μην περιμένετε σωστό χειρισμό σφαλμάτων για όλες τις ακραίες περιπτώσεις (ΟΧΙ)

**Θυμηθείτε:** Αυτά είναι εκπαιδευτικά παραδείγματα, όχι δοκιμασμένα στη μάχη συστήματα παραγωγής.

---

## Μοτίβα ειδικά για την Python

### Χειρισμός εξαιρέσεων (Exception Handling)
Ο μηχανισμός χειρισμού σφαλμάτων της Python για σφάλματα API.

**Προσαρμοσμένες εξαιρέσεις:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"Η σύνδεση απέτυχε: {e}")
except ApiExceptionMT5 as e:
    print(f"Σφάλμα API: {e}")
```

**Σφάλματα λειτουργιών συναλλαγών:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Η θέση άνοιξε: ticket {ticket}")
except RuntimeError as e:
    # Το MT5Sugar εγείρει RuntimeError αν returned_code != 10009
    print(f"Η συναλλαγή απέτυχε: {e}")
except Exception as e:
    print(f"Απροσδόκητο σφάλμα: {e}")
```

---

### Type Hints
Η προαιρετική στατική τυποποίηση της Python για καλύτερη υποστήριξη IDE.

**Όλος ο κώδικας του PyMT5 χρησιμοποιεί type hints:**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """Λήψη υπολοίπου λογαριασμού."""
    from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2
    return await self.service.get_account_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )

async def buy_market(
    self,
    symbol: str,
    volume: float,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> int:
    """Άνοιγμα θέσης BUY στην τιμή αγοράς.

    Returns:
        int: Αριθμός ticket
    """
    pass
```

**Πλεονεκτήματα:**

- Autocomplete του IDE
- Στατικός έλεγχος τύπων (mypy)
- Καλύτερη τεκμηρίωση
- Εντοπισμός σφαλμάτων πριν την εκτέλεση

---

### 🧱 Enums
Οι τύποι απαρίθμησης της Python για ονομασμένες σταθερές.

**Το PyMT5 χρησιμοποιεί enums αντί για magic numbers:**
```python
# Enums του MT5Sugar
from pymt5.mt5_sugar import OrderType, Period

# Enums του protobuf
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Αντί για magic numbers
order_type = OrderType.BUY  # Όχι 0
period = Period.TODAY       # Όχι 0

# Properties συμβόλου
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # Όχι 1
)

# Properties λογαριασμού
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # Όχι 0
)
```

**Τεκμηρίωση:** [Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)

---

## Δείτε επίσης

- **[MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md)** - Πλήρης αναφορά API χαμηλού επιπέδου
- **[MT5Service API Overview](../MT5Service/MT5Service.Overview.md)** - API wrappers μεσαίου επιπέδου
- **[MT5Sugar API Reference](../MT5Sugar/MT5Sugar.Master.Overview.md)** - API Sugar υψηλού επιπέδου
- **[gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)** - Οδηγός για συνδρομές streaming
- **[Return Codes Reference](RETURN_CODES_REFERENCE.md)** - Πλήρης αναφορά κωδικών επιστροφής
- **[User Code Sandbox Guide](USERCODE_SANDBOX_GUIDE.md)** - Πώς να γράψετε προσαρμοσμένο κώδικα
- **[Your First Project](Your_First_Project.md)** - Οδηγός εγκατάστασης και γρήγορης εκκίνησης
- **[Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)** - Όλα τα διαθέσιμα enums
- **[Protobuf Inspector Guide](PROTOBUF_INSPECTOR_GUIDE.md)** - Εξερεύνηση τύπων protobuf

---

"Κάντε συναλλαγές με ασφάλεια, γράφτε κώδικα καθαρά, και είθε οι async συναρτήσεις σας να κάνουν πάντα await με χάρη."
