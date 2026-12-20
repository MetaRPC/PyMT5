# Γρήγορη σύνδεση στο cluster MT5 (`quick_connect`)

> **Μέθοδος Sugar:** ο ευκολότερος τρόπος σύνδεσης στον διακομιστή MT5 με το όνομα του cluster.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **Επιστρέφει:** None (λανσάρει εξαίρεση σε περίπτωση αποτυχίας)
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 Παράμετροι εισόδου

| Παράμετρος | Τύπος | Υποχρεωτική | Προεπιλογή | Περιγραφή |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | Ναι | - | Αναγνωριστικό του cluster MT5 (π.χ. "FxPro-MT5 Demo") |
| `timeout_seconds` | `int` | Όχι | `30` | Δευτερόλεπτα αναμονής μέχρι να είναι έτοιμο το τερματικό |
| `**kwargs` | - | Όχι | - | Δεσμευμένο για επιλογές σύνδεσης συμβατές με μελλοντικές εκδόσεις |

---

## Τιμή επιστροφής

| Τύπος | Περιγραφή |
|------|-------------|
| `None` | Δεν επιστρέφει τίποτα σε επιτυχία, λανσάρει εξαίρεση σε αποτυχία |

**Λανσάρει:**

- `RuntimeError` αν δεν είναι προσβάσιμα τα διαπιστευτήρια στο MT5Account
- `Exception` αν αποτύχει η σύνδεση με το cluster

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Συνδέεται στον διακομιστή MT5 με το όνομα του cluster
- Χρησιμοποιεί τα διαπιστευτήρια από το MT5Account
- Επικυρώνει τη σύνδεση με το τερματικό
- Περιμένει έως 30 δευτερόλεπτα μέχρι να είναι έτοιμο το τερματικό
- Ενημερώνει το GUID της συνεδρίας από τον διακομιστή

**Βασικές συμπεριφορές:**

- Η πιο απλή μέθοδος σύνδεσης (μόνο το όνομα του cluster)
- Χρησιμοποιεί εσωτερικά την connect_by_server_name
- Μπλοκάρει μέχρι να είναι έτοιμο το τερματικό ή να λήξει το χρονικό όριο
- Ιδανική για επανασύνδεση ή εναλλαγή λογαριασμών

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.quick_connect()
    ↓ επικυρώνει τα διαπιστευτήρια
    ↓ καλεί
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ Τερματικό MT5
    ↓ περιμένει μέχρι να είναι έτοιμο το τερματικό (όριο 30 δευτ.)
    ↓ ενημερώνει το GUID της συνεδρίας
```

**Αλυσίδα κλήσεων:**

1. Το Sugar προσπελάζει το υποκείμενο MT5Account
2. Επικυρώνει ότι υπάρχουν τα attributes user και password
3. Καλεί την Account.connect_by_server_name() με το όνομα του cluster
4. Ο λογαριασμός στέλνει στο τερματικό αίτημα gRPC ConnectEx
5. Το τερματικό επικυρώνει τα διαπιστευτήρια και συνδέεται
6. Περιμένει το terminal_is_alive με χρονικό όριο 30 δευτερολέπτων
7. Ενημερώνει το GUID της συνεδρίας από την απάντηση του διακομιστή
8. Επιστρέφει σε επιτυχία ή λανσάρει εξαίρεση

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε την `quick_connect()` όταν:**

- Συνδέεστε για πρώτη φορά στον διακομιστή MT5
- Επανασυνδέεστε μετά από αποσύνδεση
- Κάνετε εναλλαγή μεταξύ cluster demo/live
- Θέλετε απλή σύνδεση χωρίς σύνθετη διαμόρφωση

**Μην το χρησιμοποιείτε όταν:**

- Χρειάζεστε προσαρμοσμένες παραμέτρους σύνδεσης
- Δεν γνωρίζετε το όνομα του cluster
- Θέλετε μη μπλοκάρουσα σύνδεση

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Βασική σύνδεση

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # Δημιουργία λογαριασμού με διαπιστευτήρια
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Σύνδεση στο demo cluster της FxPro
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("Η σύνδεση έγινε επιτυχώς")

    # Έλεγχος σύνδεσης
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Υπόλοιπο: ${balance}")
```

### Παράδειγμα 2: Σύνδεση με προσαρμοσμένο χρονικό όριο

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Επιτρέψτε έως 60 δευτερόλεπτα μέχρι να είναι έτοιμο το τερματικό
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("Συνδέθηκε")
```

### Παράδειγμα 3: Αυτόματη επανασύνδεση σε αποτυχία

```python
import asyncio

async def connect_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    max_retries = 3
    cluster = "FxPro-MT5 Demo"

    for attempt in range(1, max_retries + 1):
        try:
            print(f"Προσπάθεια σύνδεσης {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("Η σύνδεση έγινε επιτυχώς")
            break

        except Exception as e:
            print(f"Η προσπάθεια {attempt} απέτυχε: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2, 4, 6 δευτερόλεπτα
                print(f"Νέα προσπάθεια σε {wait_time} δευτερόλεπτα...")
                await asyncio.sleep(wait_time)
            else:
                print("Όλες οι προσπάθειες σύνδεσης απέτυχαν")
                raise

    # Επαλήθευση σύνδεσης
    if await sugar.ping():
        print("Ο διακομιστής αποκρίνεται")
```

---

## Συνήθη λάθη

**Λάθος 1: Λανθασμένο όνομα cluster**
```python
# ΣΦΑΛΜΑ: το cluster δεν υπάρχει ή έχει τυπογραφικό λάθος
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # Λάθος παύλα
except Exception as e:
    print(e)  # Η σύνδεση απέτυχε
```

**Λύση:** Χρησιμοποιήστε το ακριβές όνομα cluster από τον broker
```python
# Λάβετε το όνομα του cluster από την τεκμηρίωση του broker σας
await sugar.quick_connect("FxPro-MT5 Demo")  # Σωστό
```

**Λάθος 2: Μη ορισμένα διαπιστευτήρια**
```python
# ΣΦΑΛΜΑ: το MT5Account δημιουργήθηκε χωρίς διαπιστευτήρια
account = MT5Account(id_=uuid4())  # Χωρίς user/password
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "Cannot connect: credentials not accessible"
```

**Λύση:** Χρησιμοποιείτε πάντα την create() με διαπιστευτήρια
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**Λάθος 3: Μη διαχείριση αποτυχίας σύνδεσης**

```python
# Χωρίς διαχείριση σφαλμάτων
await sugar.quick_connect("FxPro-MT5 Demo")
# Αν αποτύχει, το πρόγραμμα καταρρέει
```

**Λύση:** Περικλείστε σε try-except
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("Συνδέθηκε")
except Exception as e:
    print(f"Η σύνδεση απέτυχε: {e}")
    # Διαχειριστείτε το ομαλά
```

---

## Συμβουλές

**Συμβουλή 1: Αποθηκεύστε το όνομα του cluster στη διαμόρφωση**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**Συμβουλή 2: Επαληθεύστε τη σύνδεση μετά τη σύνδεση**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# Επαλήθευση τόσο του καναλιού όσο και του διακομιστή
assert sugar.is_connected(), "Το κανάλι δεν είναι συνδεδεμένο"
assert await sugar.ping(), "Ο διακομιστής δεν αποκρίνεται"

print("Πλήρως συνδεδεμένο και επαληθευμένο")
```

**Συμβουλή 3: Εναλλαγή μεταξύ demo και live**
```python
# Σύνδεση στο demo
await sugar.quick_connect("FxPro-MT5 Demo")
print("Συναλλαγές σε DEMO")

# Αργότερα: εναλλαγή σε live (αν χρησιμοποιείτε διαφορετικό λογαριασμό)
# Σημείωση: Πρέπει να δημιουργήσετε νέο MT5Account με διαπιστευτήρια live
# η quick_connect() χρησιμοποιεί τα υπάρχοντα διαπιστευτήρια
```

**Συμβουλή 4: Χρησιμοποιήστε context για αυτόματο καθαρισμό**

```python
async def trade_session():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    try:
        await sugar.quick_connect("FxPro-MT5 Demo")

        # Εκτέλεση λειτουργιών συναλλαγών
        balance = await sugar.get_balance()
        print(f"Υπόλοιπο: ${balance}")

    finally:
        # Καθαρισμός αν χρειάζεται
        print("Η συνεδρία τερματίστηκε")
```

---

## 📚 Δείτε επίσης

- [is_connected](is_connected.md) - Έλεγχος κατάστασης σύνδεσης
- [ping](ping.md) - Δοκιμή απόκρισης διακομιστή
