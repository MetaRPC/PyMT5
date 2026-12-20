# Ping στον διακομιστή MT5 (`ping`)

> **Μέθοδος Sugar:** δοκιμάζει την απόκριση του διακομιστή με ένα ελαφρύ αίτημα.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.ping(timeout: float = 5.0)`
* **Επιστρέφει:** `True` αν ο διακομιστής αποκρίνεται, `False` διαφορετικά
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 Παράμετροι εισόδου

| Παράμετρος | Τύπος | Υποχρεωτική | Προεπιλογή | Περιγραφή |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | Όχι | `5.0` | Χρονικό όριο σε δευτερόλεπτα για την προσπάθεια ping |

---

## Τιμή επιστροφής

| Τύπος | Περιγραφή |
|------|-------------|
| `bool` | `True` αν ο διακομιστής αποκριθεί εντός του χρονικού ορίου, `False` διαφορετικά |

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Στέλνει ένα ελαφρύ αίτημα στον διακομιστή MT5
- Περιμένει απάντηση εντός της περιόδου του χρονικού ορίου
- Δοκιμάζει την πραγματική υγεία του διακομιστή (όχι μόνο την κατάσταση του καναλιού)
- Επιστρέφει False σε λήξη χρονικού ορίου ή οποιοδήποτε σφάλμα

**Βασικές συμπεριφορές:**

- Χρησιμοποιεί την get_symbols_total() ως αίτημα ping
- Προεπιλεγμένο χρονικό όριο 5 δευτερολέπτων
- Πιάνει το TimeoutError και όλες τις εξαιρέσεις
- Δεν τροποποιεί καμία κατάσταση

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.ping()
    ↓ περικλείει με asyncio.timeout
MT5Service.get_symbols_total(selected_only=True)
    ↓ καλεί
MT5Account.symbols_total()
    ↓ gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ Τερματικό MT5
```

**Αλυσίδα κλήσεων:**

1. Το Sugar περικλείει το αίτημα σε ένα context asyncio.timeout
2. Καλεί την Service.get_symbols_total() με selected_only=True
3. Η υπηρεσία προωθεί στην Account.symbols_total()
4. Ο λογαριασμός στέλνει αίτημα gRPC στο τερματικό
5. Αν η απάντηση έρθει εντός του χρονικού ορίου, επιστρέφει True
6. Σε λήξη χρονικού ορίου ή εξαίρεση, επιστρέφει False

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε την `ping()` όταν:**

- Δοκιμάζετε την πραγματική απόκριση του διακομιστή
- Επικυρώνετε τη σύνδεση μετά από λήξη χρονικού ορίου
- Εκτελείτε ελέγχους υγείας σε συστήματα παρακολούθησης
- Προηγείστε κρίσιμων λειτουργιών

**Μην το χρησιμοποιείτε όταν:**

- Χρειάζεστε μόνο την κατάσταση του καναλιού (χρησιμοποιήστε την `is_connected()`)
- Εκτελείτε πραγματικές λειτουργίες (δεν χρειάζεται ping πρώτα)
- Κάνετε ελέγχους υψηλής συχνότητας (πολύ μεγάλη επιβάρυνση)

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Βασικό ping στον διακομιστή

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def test_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ping στον διακομιστή
    responsive = await sugar.ping()

    if responsive:
        print("Ο διακομιστής αποκρίνεται")
    else:
        print("Ο διακομιστής δεν αποκρίνεται")

# Έξοδος:
# Ο διακομιστής αποκρίνεται
```

### Παράδειγμα 2: Ping με προσαρμοσμένο χρονικό όριο

```python
async def quick_ping():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Γρήγορο ping με χρονικό όριο 2 δευτερολέπτων
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("Ο διακομιστής αποκρίθηκε εντός 2 δευτερολέπτων")
    else:
        print("Ο διακομιστής είναι αργός ή δεν αποκρίνεται")
```

### Παράδειγμα 3: Παρακολούθηση υγείας σύνδεσης

```python
import asyncio

async def health_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    consecutive_failures = 0
    max_failures = 3

    while True:
        # Έλεγχος τόσο του καναλιού όσο και του διακομιστή
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("Υγεία: OK")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"Υγεία: FAIL ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("Επανασύνδεση...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## Συνήθη λάθη

**Λάθος 1: Χρήση σε κάθε λειτουργία**
```python
# ΚΑΚΟ: ping πριν από κάθε λειτουργία
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # Πολύ μεγάλη επιβάρυνση!
```

**Λύση:** Κάντε ping περιοδικά, όχι πριν από κάθε λειτουργία
```python
# Ping μία φορά στην αρχή
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Στη συνέχεια εκτελέστε λειτουργίες χωρίς ping
for _ in range(100):
    balance = await sugar.get_balance()
```

**Λάθος 2: Πολύ μικρό χρονικό όριο**
```python
# ΣΦΑΛΜΑ: το χρονικό όριο 0.1 δευτερολέπτου είναι πολύ μικρό
responsive = await sugar.ping(timeout=0.1)
# Μπορεί να αποτύχει ακόμα και με καλή σύνδεση
```

**Λύση:** Χρησιμοποιήστε λογικό χρονικό όριο (2-5 δευτερόλεπτα)
```python
# Δώστε αρκετό χρόνο για τον κύκλο μετ' επιστροφής στο δίκτυο
responsive = await sugar.ping(timeout=3.0)
```

**Λάθος 3: Μη διαχείριση του αποτελέσματος False**
```python
# Καμία ενέργεια όταν αποτυγχάνει το ping
if not await sugar.ping():
    pass  # Και τώρα τι;
```

**Λύση:** Υλοποιήστε λογική ανάκαμψης
```python
if not await sugar.ping():
    print("Το ping απέτυχε - γίνεται προσπάθεια επανασύνδεσης")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"Η επανασύνδεση απέτυχε: {e}")
```

---

## Συμβουλές

**Συμβουλή 1: Συνδυασμός με το is_connected για πλήρη έλεγχο**

```python
# Πλήρης έλεγχος σύνδεσης
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # Γρήγορος έλεγχος καναλιού
    server_ok = await sugar.ping()     # Πραγματική δοκιμή διακομιστή

    return channel_ok and server_ok

# Χρήση πριν από κρίσιμες λειτουργίες
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**Συμβουλή 2: Χρήση προοδευτικών χρονικών ορίων**
```python
# Δοκιμάστε πρώτα γρήγορο ping και μετά μεγαλύτερο
async def smart_ping(sugar):
    # Γρήγορη προσπάθεια (1 δευτερόλεπτο)
    if await sugar.ping(timeout=1.0):
        return True

    # Πιο αργή προσπάθεια (5 δευτερόλεπτα)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**Συμβουλή 3: Καταγραφή της καθυστέρησης ping**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # ms

    if responsive:
        print(f"Ping: {latency:.1f}ms")
    else:
        print("Ping: λήξη χρονικού ορίου")

    return responsive
```

---

## 📚 Δείτε επίσης

- [is_connected](is_connected.md) - Έλεγχος κατάστασης καναλιού
- [quick_connect](quick_connect.md) - Σύνδεση στο cluster MT5
