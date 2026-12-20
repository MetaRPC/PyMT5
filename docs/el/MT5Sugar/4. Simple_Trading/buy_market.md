# Άνοιγμα θέσης BUY στην αγορά (`buy_market`)

> **Μέθοδος Sugar:** Ανοίγει θέση BUY στην τρέχουσα τιμή αγοράς σε μία κλήση.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.buy_market(symbol, volume, comment, magic)`
* **Επιστρέφει:** Αριθμός ticket θέσης (`int`)
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def buy_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Παράμετροι εισόδου

| Παράμετρος | Τύπος | Υποχρεωτική | Προεπιλογή | Περιγραφή |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Όχι | `None` | Σύμβολο συναλλαγών (χρησιμοποιεί την προεπιλογή αν δεν καθοριστεί) |
| `volume` | `float` | Όχι | `0.01` | Όγκος θέσης σε lots |
| `comment` | `str` | Όχι | `""` | Σχόλιο εντολής (ορατό στο τερματικό) |
| `magic` | `int` | Όχι | `0` | Magic number για την αναγνώριση της εντολής |

---

## Τιμή επιστροφής

| Τύπος | Περιγραφή |
|------|-------------|
| `int` | Αριθμός ticket θέσης (μοναδικό αναγνωριστικό) |

**Λανσάρει:**

- `ValueError` αν δεν καθοριστεί σύμβολο και δεν έχει οριστεί προεπιλογή
- `RuntimeError` αν αποτύχει η εκτέλεση της εντολής (returned_code != 10009)

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Ανακτά την τρέχουσα τιμή ASK από το τερματικό
- Δημιουργεί αίτημα εντολής BUY market
- Εκτελεί την εντολή με ανοχή slippage 10 points
- Επιστρέφει τον αριθμό ticket σε επιτυχία

**Βασικές συμπεριφορές:**

- BUY = κέρδος όταν η τιμή ΑΝΕΒΑΙΝΕΙ
- Χρησιμοποιεί την τιμή ASK (υψηλότερη τιμή)
- Προεπιλεγμένο slippage: 10 points
- Λανσάρει εξαίρεση αν αποτύχει η εντολή
- Η θέση ανοίγει αμέσως στην αγορά

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.buy_market()
    ↓ ανακτά την τιμή
MT5Service.get_symbol_tick()
    ↓ κατασκευάζει το OrderSendRequest
MT5Service.place_order()
    ↓ καλεί
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Τερματικό MT5
```

**Αλυσίδα κλήσεων:**

1. Το Sugar ανακτά το τρέχον tick μέσω του επιπέδου Service
2. Το Sugar κατασκευάζει OrderSendRequest με TMT5_ORDER_TYPE_BUY
3. Το Sugar καλεί την Service.place_order() με το αίτημα
4. Η υπηρεσία προωθεί στην Account.order_send()
5. Ο λογαριασμός στέλνει αίτημα gRPC στο τερματικό
6. Το Sugar επικυρώνει ότι returned_code == 10009 (TRADE_RETCODE_DONE)
7. Επιστρέφει τον αριθμό ticket από το result.order

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε την `buy_market()` όταν:**

- Αναμένετε ότι η τιμή θα ανέβει
- Χρειάζεστε άμεση εκτέλεση θέσης
- Δεν χρειάζεστε Stop Loss ή Take Profit (απλή είσοδος)
- Κατασκευάζετε βασικές στρατηγικές συναλλαγών

**Μην το χρησιμοποιείτε όταν:**

- Χρειάζεστε SL/TP κατά την είσοδο (χρησιμοποιήστε την `buy_market_with_sltp()`)
- Θέλετε να μπείτε σε συγκεκριμένη τιμή (χρησιμοποιήστε την `buy_limit()` ή την `buy_stop()`)
- Η αγορά είναι κλειστή ή χωρίς ρευστότητα
- Η τιμή κινείται πολύ γρήγορα (εξετάστε τις εκκρεμείς εντολές)

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Βασική θέση BUY

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Άνοιγμα θέσης BUY με προεπιλεγμένο όγκο (0.01 lot)
    ticket = await sugar.buy_market()
    print(f"Η θέση άνοιξε: #{ticket}")

# Έξοδος:
# Η θέση άνοιξε: #123456789
```

### Παράδειγμα 2: BUY με προσαρμοσμένες παραμέτρους

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Άνοιγμα θέσης BUY 0.1 lot στο GBPUSD
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Είσοδος ανοδικής τάσης",
        magic=12345
    )

    print(f"GBPUSD BUY: ticket #{ticket}")
```

### Παράδειγμα 3: Διαχείριση σφαλμάτων

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Επιτυχία! Ticket: {ticket}")

        # Λήψη του τρέχοντος υπολοίπου μετά τη συναλλαγή
        balance = await sugar.get_balance()
        print(f"Νέο υπόλοιπο: ${balance}")

    except RuntimeError as e:
        print(f"Η εντολή απέτυχε: {e}")
        # Διαχείριση της αποτυχίας (π.χ. ανεπαρκές περιθώριο, κλειστή αγορά)
```

---

## Συνήθη λάθη

**Λάθος 1: Δεν καθορίστηκε σύμβολο**
```python
# ΣΦΑΛΜΑ: Δεν έχει οριστεί προεπιλεγμένο σύμβολο
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # Λανσάρει ValueError
```

**Λύση:** Ορίζετε πάντα προεπιλογή ή περνάτε το σύμβολο ρητά
```python
# Επιλογή 1: Ορισμός προεπιλογής
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# Επιλογή 2: Περάστε το ρητά
ticket = await sugar.buy_market(symbol="EURUSD")
```

**Λάθος 2: Ανεπαρκές περιθώριο**
```python
# ΣΦΑΛΜΑ: Προσπάθεια ανοίγματος θέσης μεγαλύτερης από ό,τι επιτρέπει το περιθώριο του λογαριασμού
try:
    ticket = await sugar.buy_market(volume=10.0)  # Πολύ μεγάλο
except RuntimeError as e:
    print(e)  # "Order failed: code=10019, comment=Insufficient margin"
```

**Λύση:** Ελέγξτε το ελεύθερο περιθώριο πριν τη συναλλαγή
```python
free_margin = await sugar.get_free_margin()
# Υπολογίστε ασφαλή όγκο βάσει του ελεύθερου περιθωρίου
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**Λάθος 3: Κλειστή αγορά**
```python
# ΣΦΑΛΜΑ: Προσπάθεια συναλλαγής κατά το σαββατοκύριακο ή τις αργίες
try:
    ticket = await sugar.buy_market()  # Η αγορά είναι κλειστή
except RuntimeError as e:
    print(e)  # "Order failed: code=10018, comment=Market is closed"
```

**Λύση:** Ελέγξτε τις ώρες της αγοράς ή διαχειριστείτε το ομαλά
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("Η αγορά είναι κλειστή, θα γίνει νέα προσπάθεια αργότερα")
    else:
        raise
```

---

## Συμβουλές

**Συμβουλή 1: Αποθηκεύστε το ticket για μετέπειτα λειτουργίες**
```python
# Άνοιγμα θέσης και αποθήκευση του ticket
ticket = await sugar.buy_market(volume=0.1)

# Αργότερα: κλείσιμο αυτής της συγκεκριμένης θέσης
await sugar.close_position(ticket)
```

**Συμβουλή 2: Χρησιμοποιήστε magic numbers για ομαδοποίηση συναλλαγών**
```python
# Οι συναλλαγές της στρατηγικής 1 χρησιμοποιούν magic 1000
ticket1 = await sugar.buy_market(magic=1000)

# Οι συναλλαγές της στρατηγικής 2 χρησιμοποιούν magic 2000
ticket2 = await sugar.buy_market(magic=2000)

# Κλείστε μόνο τις συναλλαγές της στρατηγικής 1 φιλτράροντας τον magic number
```

**Συμβουλή 3: Ελέγξτε την τιμή πριν το άνοιγμα**
```python
# Επικύρωση ότι η τιμή εισόδου είναι λογική
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# Συναλλαγή μόνο αν το spread είναι λογικό
if spread < 0.0005:  # 5 pips για το EURUSD
    ticket = await sugar.buy_market()
else:
    print(f"Το spread είναι πολύ ευρύ: {spread}")
```

---

## 📚 Δείτε επίσης

- [sell_market](sell_market.md) - Άνοιγμα θέσης SELL στην αγορά
- [buy_limit](buy_limit.md) - Τοποθέτηση εκκρεμούς εντολής BUY LIMIT
- [buy_stop](buy_stop.md) - Τοποθέτηση εκκρεμούς εντολής BUY STOP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Άνοιγμα BUY με SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - Κλείσιμο θέσης με βάση το ticket
