# Έλεγχος κατάστασης σύνδεσης (`is_connected`)

> **Μέθοδος Sugar:** ελέγχει αν η σύνδεση gRPC με τον διακομιστή MT5 είναι ενεργή.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.is_connected()`
* **Επιστρέφει:** `True` αν υπάρχει σύνδεση, `False` διαφορετικά
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)
* **Τύπος:** Σύγχρονη μέθοδος (χωρίς async/await)

---

## Υπογραφή μεθόδου

```python
def is_connected(self) -> bool
```

---

## 🔽 Παράμετροι εισόδου

Καμία

---

## Τιμή επιστροφής

| Τύπος | Περιγραφή |
|------|-------------|
| `bool` | `True` αν το κανάλι gRPC είναι READY ή IDLE, `False` διαφορετικά |

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Ελέγχει την κατάσταση συνδεσιμότητας του καναλιού gRPC
- Επιστρέφει True για τις καταστάσεις READY ή IDLE
- Επιστρέφει False αν το κανάλι δεν είναι διαθέσιμο ή βρίσκεται σε κατάσταση σφάλματος
- Δεν επιχειρεί σύνδεση (μη μπλοκάρων έλεγχος)

**Βασικές συμπεριφορές:**

- Σύγχρονη μέθοδος (δεν χρειάζεται await)
- Ασφαλής κλήση ανά πάσα στιγμή (πιάνει τις εξαιρέσεις)
- Δεν τροποποιεί την κατάσταση σύνδεσης
- Επιστρέφει False σε οποιαδήποτε εξαίρεση

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.is_connected()
    ↓ προσπελάζει
MT5Service.get_account()
    ↓ ελέγχει την κατάσταση του καναλιού
grpc.Channel.get_state(try_to_connect=False)
    ↓ επιστρέφει
ChannelConnectivity enum (READY/IDLE/...)
```

**Αλυσίδα κλήσεων:**

1. Το Sugar προσπελάζει το υποκείμενο MT5Account από την υπηρεσία
2. Ελέγχει αν ο λογαριασμός έχει το attribute channel
3. Καλεί την channel.get_state() με try_to_connect=False
4. Συγκρίνει την κατάσταση με READY ή IDLE
5. Επιστρέφει True αν υπάρχει σύνδεση, False διαφορετικά
6. Πιάνει όλες τις εξαιρέσεις και επιστρέφει False

**Σχετικά αρχεία:**
- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε την `is_connected()` όταν:**

- Ελέγχετε τη σύνδεση πριν από λειτουργίες
- Υλοποιείτε παρακολούθηση της υγείας της σύνδεσης
- Επικυρώνετε την κατάσταση πριν από κρίσιμες λειτουργίες
- Κατασκευάζετε λογική επανάληψης σύνδεσης

**Μην το χρησιμοποιείτε όταν:**

- Θέλετε να κάνετε ping στον διακομιστή (χρησιμοποιήστε την `ping()`)
- Χρειάζεται να δοκιμάσετε την πραγματική απόκριση του διακομιστή
- Θέλετε να αποκαταστήσετε σύνδεση (χρησιμοποιήστε την quick_connect())

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Βασικός έλεγχος σύνδεσης

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# Δημιουργία στιγμιότυπου MT5Sugar
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# Έλεγχος σύνδεσης (δεν χρειάζεται await - σύγχρονη)
if sugar.is_connected():
    print("Συνδεδεμένο στον διακομιστή MT5")
else:
    print("Δεν υπάρχει σύνδεση")

# Έξοδος:
# Συνδεδεμένο στον διακομιστή MT5
```

### Παράδειγμα 2: Υπό συνθήκη λειτουργίες

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Σύνδεση πρώτα
    await sugar.quick_connect("FxPro-MT5 Demo")

    # Έλεγχος πριν τη λειτουργία
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Υπόλοιπο: ${balance}")
    else:
        print("Δεν είναι δυνατή η λήψη υπολοίπου - δεν υπάρχει σύνδεση")
```

### Παράδειγμα 3: Βρόχος παρακολούθησης σύνδεσης

```python
import asyncio

async def monitor_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Παρακολούθηση της σύνδεσης κάθε 10 δευτερόλεπτα
    while True:
        if sugar.is_connected():
            print("Σύνδεση OK")
        else:
            print("Η σύνδεση χάθηκε - επανασύνδεση...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## Συνήθη λάθη

**Λάθος 1: Σύγχυση με το ping**
```python
# η is_connected() ελέγχει μόνο την κατάσταση του καναλιού, όχι την υγεία του διακομιστή
if sugar.is_connected():
    # Το κανάλι είναι ανοιχτό, αλλά ο διακομιστής ίσως να μην αποκρίνεται
    pass
```

**Λύση:** Χρησιμοποιήστε την ping() για πραγματικό έλεγχο της υγείας του διακομιστή
```python
# Έλεγχος κατάστασης καναλιού
channel_ok = sugar.is_connected()

# Έλεγχος απόκρισης διακομιστή
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("Πλήρως συνδεδεμένο και αποκρίνεται")
```

**Λάθος 2: Χρήση await (είναι σύγχρονη)**
```python
# ΣΦΑΛΜΑ: η is_connected() ΔΕΝ είναι ασύγχρονη
connected = await sugar.is_connected()  # SyntaxError
```

**Λύση:** Καλέστε την χωρίς await
```python
# Σωστό: σύγχρονη κλήση
connected = sugar.is_connected()
```

**Λάθος 3: Υπόθεση ότι το False σημαίνει μόνιμη αποτυχία**
```python
if not sugar.is_connected():
    print("Η σύνδεση χάθηκε οριστικά")
    # Όχι απαραίτητα - ίσως απλώς αρχικοποιείται
```

**Λύση:** Συνδυάστε το με λογική επανάληψης
```python
if not sugar.is_connected():
    print("Δεν υπάρχει σύνδεση - γίνεται προσπάθεια σύνδεσης")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## Συμβουλές

**Συμβουλή 1: Γρήγορος προκαταρκτικός έλεγχος**
```python
# Έλεγχος πριν από κρίσιμες λειτουργίες
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Συνέχεια με τις λειτουργίες
balance = await sugar.get_balance()
```

**Συμβουλή 2: Χρήση σε assertion για αποσφαλμάτωση**
```python
# Διασφάλιση σύνδεσης στις δοκιμές
assert sugar.is_connected(), "Πρέπει να υπάρχει σύνδεση πριν τη δοκιμή"

# Εκτέλεση των λειτουργιών δοκιμής
await sugar.buy_market(volume=0.01)
```

**Συμβουλή 3: Καταγραφή αλλαγών στην κατάσταση σύνδεσης**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("Η σύνδεση αποκαταστάθηκε")
        else:
            print("Η σύνδεση χάθηκε")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 Δείτε επίσης

- [ping](ping.md) - Δοκιμή απόκρισης διακομιστή
- [quick_connect](quick_connect.md) - Σύνδεση στο cluster MT5
