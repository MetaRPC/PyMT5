# Καταμέτρηση ανοιχτών θέσεων (`count_open_positions`)

> **Μέθοδος Sugar:** Επιστρέφει τον αριθμό των ανοιχτών θέσεων (προαιρετικά με φιλτράρισμα ανά σύμβολο).

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **Επιστρέφει:** Αριθμός θέσεων ως ακέραιος
* **Επίπεδο:** HIGH (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Παράμετροι εισόδου

| Παράμετρος | Τύπος | Υποχρεωτικό | Προεπιλογή | Περιγραφή |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Όχι | `None` | Φιλτράρισμα ανά σύμβολο (None = καταμέτρηση όλων) |

---

## Τιμή επιστροφής

| Τύπος | Περιγραφή |
|------|-------------|
| `int` | Αριθμός ανοιχτών θέσεων (0 αν δεν υπάρχει καμία) |

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Μετρά τις ανοιχτές θέσεις
- Προαιρετικά φιλτράρει ανά σύμβολο
- Επιστρέφει ακέραιο πλήθος
- Επιστρέφει 0 αν δεν υπάρχουν θέσεις

**Βασικές συμπεριφορές:**

- Χωρίς σύμβολο: μετρά ΟΛΕΣ τις θέσεις
- Με σύμβολο: μετρά μόνο αυτό το σύμβολο
- Η αντιστοίχιση συμβόλου διακρίνει πεζά/κεφαλαία
- Επιστρέφει πάντα ακέραιο (ποτέ None)

---

## ⚡ Τι συμβαίνει εσωτερικά

```
MT5Sugar.count_open_positions()
    ↓ καλεί
MT5Service.get_opened_orders(sort_mode=0)
    ↓ μετρά len(position_infos)
    ↓ ή sum(1 for pos if pos.symbol == symbol)
    ↓ επιστρέφει το πλήθος
```

**Αλυσίδα κλήσεων:**

1. Το Sugar καλεί το Service.get_opened_orders()
2. Αν δεν υπάρχει σύμβολο: επιστρέφει len(position_infos)
3. Αν δοθεί σύμβολο: μετρά τις θέσεις που ταιριάζουν
4. Επιστρέφει ακέραιο πλήθος

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε το `count_open_positions()` όταν:**

- Χρειάζεστε τον αριθμό των θέσεων
- Περιορίζετε τον μέγιστο αριθμό θέσεων
- Παρακολουθείτε το πλήθος των θέσεων
- Στατιστικά και αναφορές

**Μην το χρησιμοποιείτε όταν:**

- Ελέγχετε μόνο την ύπαρξη (χρησιμοποιήστε το `has_open_position()`)
- Χρειάζεστε λεπτομέρειες θέσης (χρησιμοποιήστε το `get_open_positions()`)
- Χρειάζεστε συγκεκριμένη θέση (χρησιμοποιήστε το `get_position_by_ticket()`)

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Βασική καταμέτρηση θέσεων

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Καταμέτρηση όλων των θέσεων
    total = await sugar.count_open_positions()
    print(f"Σύνολο ανοιχτών θέσεων: {total}")

    # Καταμέτρηση ανά σύμβολο
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### Παράδειγμα 2: Περιορισμός μέγιστου αριθμού θέσεων

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5

    # Έλεγχος πριν το άνοιγμα
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Ανοίχτηκε θέση #{ticket} ({current_count + 1}/{max_positions})")
    else:
        print(f"Επιτεύχθηκε ο μέγιστος αριθμός θέσεων ({max_positions})")
```

### Παράδειγμα 3: Όρια ανά σύμβολο

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    # Καταμέτρηση θέσεων EURUSD
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Ανοίχτηκε θέση {symbol} ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"Επιτεύχθηκε ο μέγιστος αριθμός θέσεων {symbol}")
```

---

## Συνήθη λάθη

**Λάθος 1: Σύμβολο με διάκριση πεζών/κεφαλαίων**
```python
# ΣΦΑΛΜΑ: Έχει σημασία η γραφή πεζών/κεφαλαίων του συμβόλου
count = await sugar.count_open_positions("eurusd")
# Επιστρέφει 0 αν οι θέσεις είναι "EURUSD"
```

**Λύση:** Χρησιμοποιήστε σύμβολα με κεφαλαία
```python
count = await sugar.count_open_positions("EURUSD")
```

**Λάθος 2: Αναμονή None αντί για 0**
```python
# Το count_open_positions επιστρέφει 0, όχι None
count = await sugar.count_open_positions()

if count:  # Αυτό λειτουργεί (το 0 είναι falsy)
    print("Υπάρχουν θέσεις")
```

**Λύση:** Συγκρίνετε ρητά ή χρησιμοποιήστε την αληθοτιμή
```python
# Και τα δύο λειτουργούν
if count > 0:
    print("Υπάρχουν θέσεις")

if count:
    print("Υπάρχουν θέσεις")
```

**Λάθος 3: Μη προσωρινή αποθήκευση του πλήθους**
```python
# Αναποτελεσματικό: επαναλαμβανόμενη καταμέτρηση σε βρόχο
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # Λαμβάνει όλες τις θέσεις σε κάθε επανάληψη
        pass
```

**Λύση:** Αποθηκεύστε προσωρινά το πλήθος αν ελέγχετε πολλές φορές
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # Χρήση της αποθηκευμένης τιμής
        pass
```

---

## Συμβουλές

**Συμβουλή 1: Έλεγχος χωρητικότητας θέσεων**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """Λήψη του πόσες ακόμη θέσεις μπορούν να ανοιχτούν."""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# Χρήση
remaining = await get_remaining_capacity(sugar)
print(f"Μπορούν να ανοιχτούν {remaining} ακόμη θέσεις")
```

**Συμβουλή 2: Ανάλυση κατανομής ανά σύμβολο**
```python
# Ανάλυση της κατανομής των θέσεων στα σύμβολα
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} θέσεις")
```

**Συμβουλή 3: Αναμονή μέχρι το πλήθος να φτάσει τον στόχο**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """Αναμονή μέχρι το πλήθος των θέσεων να φτάσει το αναμενόμενο."""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"Επιτεύχθηκαν {current} θέσεις")
            break

        print(f"Αναμονή... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 Δείτε επίσης

- [has_open_position](has_open_position.md) - Έλεγχος αν υπάρχουν θέσεις
- [get_open_positions](get_open_positions.md) - Λήψη όλων των θέσεων
- [get_positions_by_symbol](get_positions_by_symbol.md) - Λήψη θέσεων ανά σύμβολο
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Κλείσιμο όλων
