# Έλεγχος αν υπάρχουν θέσεις (`has_open_position`)

> **Μέθοδος Sugar:** Γρήγορος έλεγχος αν υπάρχουν ανοιχτές θέσεις (προαιρετικά με φιλτράρισμα ανά σύμβολο).

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **Επιστρέφει:** `True` αν υπάρχουν θέσεις, `False` διαφορετικά
* **Επίπεδο:** HIGH (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 Παράμετροι εισόδου

| Παράμετρος | Τύπος | Υποχρεωτικό | Προεπιλογή | Περιγραφή |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Όχι | `None` | Φιλτράρισμα ανά σύμβολο (None = έλεγχος οποιουδήποτε συμβόλου) |

---

## Τιμή επιστροφής

| Τύπος | Περιγραφή |
|------|-------------|
| `bool` | `True` αν υπάρχουν θέσεις (που ταιριάζουν στο φίλτρο), `False` διαφορετικά |

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Ελέγχει αν υπάρχουν ανοιχτές θέσεις
- Προαιρετικά φιλτράρει ανά σύμβολο
- Επιστρέφει boolean (True/False)
- Αποδοτικός έλεγχος χωρίς ανάκτηση πλήρων λεπτομερειών

**Βασικές συμπεριφορές:**

- Χωρίς σύμβολο: ελέγχει ΟΠΟΙΑΔΗΠΟΤΕ ανοιχτή θέση
- Με σύμβολο: ελέγχει μόνο τις θέσεις αυτού του συμβόλου
- Η αντιστοίχιση συμβόλου διακρίνει πεζά/κεφαλαία
- Επιστρέφει False αν δεν υπάρχουν θέσεις

---

## ⚡ Τι συμβαίνει εσωτερικά

```
MT5Sugar.has_open_position()
    ↓ καλεί
MT5Service.get_opened_orders(sort_mode=0)
    ↓ ελέγχει len(position_infos) > 0
    ↓ ή any(pos.symbol == symbol)
    ↓ επιστρέφει boolean
```

**Αλυσίδα κλήσεων:**

1. Το Sugar καλεί το Service.get_opened_orders()
2. Αν δεν υπάρχει σύμβολο: ελέγχει αν το μήκος του position_infos > 0
3. Αν δοθεί σύμβολο: ελέγχει αν κάποια θέση ταιριάζει με το σύμβολο
4. Επιστρέφει True αν βρεθεί, False διαφορετικά

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε το `has_open_position()` όταν:**

- Γρήγορος έλεγχος ύπαρξης πριν από λειτουργίες
- Επικύρωση ότι δεν υπάρχουν θέσεις πριν από μια ενέργεια
- Λογική υπό συνθήκη βάσει θέσεων
- Προκαταρκτικοί έλεγχοι (pre-flight)

**Μην το χρησιμοποιείτε όταν:**

- Χρειάζεστε το πλήθος των θέσεων (χρησιμοποιήστε το `count_open_positions()`)
- Χρειάζεστε λεπτομέρειες θέσεων (χρησιμοποιήστε το `get_open_positions()`)
- Χρειάζεστε συγκεκριμένη θέση (χρησιμοποιήστε το `get_position_by_ticket()`)

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Έλεγχος πριν το άνοιγμα

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Άνοιγμα μόνο αν δεν υπάρχουν θέσεις
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Ανοίχτηκε θέση #{ticket}")
    else:
        print("Υπάρχουν ήδη ανοιχτές θέσεις, παράλειψη")
```

### Παράδειγμα 2: Έλεγχος ανά σύμβολο

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Έλεγχος συγκεκριμένου συμβόλου
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"Θέσεις EURUSD: {'Ναι' if has_eurusd else 'Όχι'}")
    print(f"Θέσεις GBPUSD: {'Ναι' if has_gbpusd else 'Όχι'}")

    # Άνοιγμα μόνο αν δεν υπάρχει EURUSD
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### Παράδειγμα 3: Αναμονή μέχρι να κλείσουν όλες

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Κλείσιμο όλων των θέσεων
    await sugar.close_all_positions()

    print("Αναμονή για το κλείσιμο όλων των θέσεων...")

    # Αναμονή μέχρι να μην απομένουν θέσεις
    while await sugar.has_open_position():
        print("Υπάρχουν ακόμη ανοιχτές θέσεις...")
        await asyncio.sleep(2)

    print("Έκλεισαν όλες οι θέσεις")
```

---

## Συνήθη λάθη

**Λάθος 1: Σύμβολο με διάκριση πεζών/κεφαλαίων**
```python
# ΣΦΑΛΜΑ: Έχει σημασία η γραφή πεζών/κεφαλαίων του συμβόλου
has_pos = await sugar.has_open_position("eurusd")
# Επιστρέφει False αν οι θέσεις είναι "EURUSD"
```

**Λύση:** Χρησιμοποιήστε σύμβολα με κεφαλαία
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**Λάθος 2: Σύγχυση με το πλήθος**
```python
# Το has_open_position επιστρέφει bool, όχι πλήθος
if await sugar.has_open_position():
    # Δεν γνωρίζετε ΠΟΣΕΣ θέσεις
    pass
```

**Λύση:** Χρησιμοποιήστε το count αν χρειάζεστε αριθμό
```python
count = await sugar.count_open_positions()
print(f"Υπάρχουν {count} θέσεις")
```

**Λάθος 3: Παράλειψη await (ασύγχρονη μέθοδος)**
```python
# ΣΦΑΛΜΑ: Ξεχνάτε το await
if sugar.has_open_position():  # Λείπει το await
    pass
```

**Λύση:** Χρησιμοποιείτε πάντα await σε ασύγχρονες μεθόδους
```python
if await sugar.has_open_position():
    pass
```

---

## Συμβουλές

**Συμβουλή 1: Μοτίβο γρήγορου προελέγχου**
```python
# Συνηθισμένο μοτίβο: έλεγχος πριν από ενέργεια
if await sugar.has_open_position("EURUSD"):
    print("Υπάρχει ήδη συναλλαγή EURUSD")
else:
    # Ασφαλές να ανοίξετε νέα θέση
    await sugar.buy_market("EURUSD", volume=0.1)
```

**Συμβουλή 2: Έλεγχος πολλών συμβόλων**
```python
# Αποδοτικός έλεγχος πολλών συμβόλων
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: συναλλαγή σε εξέλιξη")
    else:
        print(f"{symbol}: flat")
```

**Συμβουλή 3: Χρήση ως assertion**
```python
# Εξασφάλιση ότι δεν υπάρχουν θέσεις πριν το test
assert not await sugar.has_open_position(), "Must start with no positions"

# Εκτέλεση λογικής test
ticket = await sugar.buy_market(volume=0.01)

# Επαλήθευση ότι η θέση άνοιξε
assert await sugar.has_open_position(), "Position should be open"
```

---

## 📚 Δείτε επίσης

- [count_open_positions](count_open_positions.md) - Λήψη πλήθους θέσεων
- [get_open_positions](get_open_positions.md) - Λήψη όλων των θέσεων
- [get_positions_by_symbol](get_positions_by_symbol.md) - Λήψη θέσεων ανά σύμβολο
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Κλείσιμο όλων
