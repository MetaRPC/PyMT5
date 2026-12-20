# Λήψη πληροφοριών συμβόλου (`get_symbol_info`)

> **Μέθοδος Sugar:** Επιστρέφει τις πλήρεις παραμέτρους συναλλαγών για ένα σύμβολο.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.get_symbol_info(symbol)`
* **Επιστρέφει:** dataclass `SymbolInfo` με παραμέτρους συναλλαγών
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 Παράμετροι εισόδου

| Παράμετρος | Τύπος | Υποχρεωτική | Προεπιλογή | Περιγραφή |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ναι | - | Σύμβολο συναλλαγών (π.χ. "EURUSD") |

---

## Τιμή επιστροφής

dataclass `SymbolInfo` με τα ακόλουθα πεδία:

| Πεδίο | Τύπος | Περιγραφή |
|-------|------|-------------|
| `name` | `str` | Όνομα συμβόλου |
| `bid` | `float` | Τρέχουσα τιμή BID |
| `ask` | `float` | Τρέχουσα τιμή ASK |
| `spread` | `int` | Τρέχον spread σε points |
| `digits` | `int` | Δεκαδικά ψηφία στην τιμή |
| `point` | `float` | Ελάχιστη μεταβολή τιμής (0.00001 για EURUSD) |
| `volume_min` | `float` | Ελάχιστος όγκος σε lots |
| `volume_max` | `float` | Μέγιστος όγκος σε lots |
| `volume_step` | `float` | Βήμα όγκου (π.χ. 0.01) |
| `contract_size` | `float` | Μέγεθος συμβολαίου (100.000 για το standard forex) |

**Λανσάρει:**

- `ValueError` αν το σύμβολο δεν βρεθεί

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Ανακτά τις πλήρεις παραμέτρους του συμβόλου σε μία κλήση
- Επιστρέφει δομημένο αντικείμενο SymbolInfo
- Πιο αποδοτικό από πολλαπλές ξεχωριστές κλήσεις
- Περιλαμβάνει τις τρέχουσες τιμές και τους περιορισμούς συναλλαγών

**Βασικές συμπεριφορές:**

- Λανσάρει ValueError αν το σύμβολο δεν υπάρχει
- Επιστρέφει τις τρέχουσες τιμές (bid/ask)
- Περιλαμβάνει περιορισμούς όγκου για επικύρωση
- Μέγεθος συμβολαίου για υπολογισμούς περιθωρίου/pip

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.get_symbol_info()
    ↓ calls
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ calls
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extracts 10 key fields into SymbolInfo
```

**Αλυσίδα κλήσεων:**

1. Το Sugar καλεί την Service.get_symbol_params_many() με το φίλτρο συμβόλου
2. Η υπηρεσία προωθεί στην Account.symbol_params_many()
3. Ο λογαριασμός στέλνει αίτημα gRPC στο τερματικό
4. Το Sugar εξάγει 10 βασικά πεδία από το SymbolParams
5. Επιστρέφει dataclass SymbolInfo

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- dataclass SymbolInfo: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε την `get_symbol_info()` όταν:**

- Χρειάζεστε πολλαπλές παραμέτρους συμβόλου
- Επικυρώνετε τον όγκο πριν τη συναλλαγή
- Υπολογίζετε τιμές pip
- Μορφοποιείτε τιμές με τα σωστά digits
- Ελέγχετε τους περιορισμούς συναλλαγών

**Μην το χρησιμοποιείτε όταν:**

- Χρειάζεστε μόνο την τρέχουσα τιμή (χρησιμοποιήστε την `get_bid()`/`get_ask()`)
- Χρειάζεστε μόνο μία παράμετρο (χρησιμοποιήστε συγκεκριμένες μεθόδους)
- Χρειάζεστε όλα τα σύμβολα (χρησιμοποιήστε την `get_all_symbols()`)

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Βασικές πληροφορίες συμβόλου

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_details():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Λήψη πληροφοριών EURUSD
    info = await sugar.get_symbol_info("EURUSD")

    print(f"Σύμβολο: {info.name}")
    print(f"BID: {info.bid:.{info.digits}f}")
    print(f"ASK: {info.ask:.{info.digits}f}")
    print(f"Spread: {info.spread} points")
    print(f"Digits: {info.digits}")
    print(f"Point: {info.point}")
    print(f"Όρια όγκου: {info.volume_min} - {info.volume_max}")
    print(f"Βήμα όγκου: {info.volume_step}")
    print(f"Μέγεθος συμβολαίου: {info.contract_size}")

# Έξοδος:
# Σύμβολο: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 13 points
# Digits: 5
# Point: 0.00001
# Όρια όγκου: 0.01 - 100.0
# Βήμα όγκου: 0.01
# Μέγεθος συμβολαίου: 100000.0
```

### Παράδειγμα 2: Επικύρωση όγκου

```python
async def validate_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 0.15

    # Λήψη πληροφοριών συμβόλου
    info = await sugar.get_symbol_info(symbol)

    # Επικύρωση όγκου
    if desired_volume < info.volume_min:
        print(f"Ο όγκος είναι πολύ μικρός (ελάχιστο: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"Ο όγκος είναι πολύ μεγάλος (μέγιστο: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # Στρογγυλοποίηση στο πλησιέστερο βήμα
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"Ο όγκος προσαρμόστηκε: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # Τώρα είναι ασφαλές για συναλλαγή
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### Παράδειγμα 3: Υπολογισμός τιμής pip

```python
async def calculate_pip_value():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    info = await sugar.get_symbol_info(symbol)

    # Υπολογισμός της τιμής pip για 1 lot
    # Για το forex: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"{symbol} Τιμή pip (1 lot):")
    print(f"  Point: {info.point}")
    print(f"  Μέγεθος συμβολαίου: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # Για 0.1 lot
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot: ${pip_value_mini:.2f} ανά pip")

# Έξοδος:
# EURUSD Τιμή pip (1 lot):
#   Point: 1e-05
#   Μέγεθος συμβολαίου: 100000.0
#   1 pip = $10.00
#   0.1 lot: $1.00 ανά pip
```

---

## Συνήθη λάθη

**Λάθος 1: Μη διαχείριση του ValueError**
```python
# ΣΦΑΛΜΑ: Το σύμβολο δεν υπάρχει
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```

**Λύση:** Τυλίξτε σε try-except ή ελέγξτε πρώτα
```python
# Ελέγξτε πρώτα αν υπάρχει
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**Λάθος 2: Χρήση παλιών τιμών**
```python
# Οι τιμές στο SymbolInfo είναι στιγμιότυπο
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# Τα info.bid και info.ask είναι πλέον 60 δευτερολέπτων πριν!
```

**Λύση:** Ανανεώστε τις πληροφορίες ή χρησιμοποιήστε get_bid()/get_ask()
```python
# Για την τρέχουσα τιμή, χρησιμοποιήστε τις ειδικές μεθόδους
current_bid = await sugar.get_bid("EURUSD")

# Ή ανανεώστε τις πληροφορίες του συμβόλου
info = await sugar.get_symbol_info("EURUSD")
```

**Λάθος 3: Σύγχυση του point με το pip**
```python
# Point != Pip
info = await sugar.get_symbol_info("EURUSD")

# Point = ελάχιστη μεταβολή τιμής (0.00001)
# Pip = 10 points (0.0001)

# Υπολογισμός pips από points
spread_pips = info.spread / 10  # Μετατροπή points σε pips
```

---

## Συμβουλές

**Συμβουλή 1: Σωστή μορφοποίηση τιμών**
```python
info = await sugar.get_symbol_info("EURUSD")

# Χρησιμοποιήστε τα digits για τη μορφοποίηση
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"Τιμή: {formatted}")  # 1.08432 (5 δεκαδικά)
```

**Συμβουλή 2: Επικυρώστε και προσαρμόστε τον όγκο**
```python
def adjust_volume(desired, info):
    """Προσαρμόζει τον όγκο στους περιορισμούς του συμβόλου."""
    # Περιορισμός στο min/max
    volume = max(info.volume_min, min(desired, info.volume_max))

    # Στρογγυλοποίηση στο βήμα
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**Συμβουλή 3: Αποθηκεύστε στην cache τις πληροφορίες συμβόλου**
```python
# Αποθήκευση στην cache των συχνά χρησιμοποιούμενων συμβόλων
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """Λαμβάνει τις πληροφορίες συμβόλου με cache."""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# Χρήση των πληροφοριών από την cache
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 Δείτε επίσης

- [get_all_symbols](get_all_symbols.md) - Λίστα όλων των διαθέσιμων συμβόλων
- [is_symbol_available](is_symbol_available.md) - Έλεγχος αν υπάρχει σύμβολο
- [get_symbol_digits](get_symbol_digits.md) - Λήψη μόνο των δεκαδικών ψηφίων
- [get_min_stop_level](get_min_stop_level.md) - Λήψη της ελάχιστης απόστασης SL/TP
