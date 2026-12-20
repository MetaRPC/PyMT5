# Διαθεσιμότητα συμβόλου (`is_symbol_available`)

> **Μέθοδος Sugar:** Ελέγχει αν ένα σύμβολο συναλλαγών υπάρχει και είναι διαθέσιμο.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.is_symbol_available(symbol)`
* **Επιστρέφει:** Boolean που δηλώνει αν το σύμβολο υπάρχει
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 Παράμετροι εισόδου

| Παράμετρος | Τύπος | Υποχρεωτική | Προεπιλογή | Περιγραφή |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ναι | - | Σύμβολο συναλλαγών προς έλεγχο (π.χ. "EURUSD") |

---

## Τιμή επιστροφής

| Τύπος | Περιγραφή |
|------|-------------|
| `bool` | `True` αν το σύμβολο υπάρχει και είναι διαθέσιμο, `False` διαφορετικά |

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Ελέγχει αν το σύμβολο υπάρχει στον broker
- Επαληθεύει ότι το σύμβολο είναι επί του παρόντος διαθέσιμο
- Γρήγορη επικύρωση πριν τη συναλλαγή
- Επιστρέφει boolean (True/False)

**Βασικές συμπεριφορές:**

- Επιστρέφει False αν το σύμβολο δεν υπάρχει
- Επιστρέφει False αν το σύμβολο είναι απενεργοποιημένο
- Το όνομα του συμβόλου διακρίνει πεζά/κεφαλαία
- Γρήγορο μεμονωμένο ερώτημα (όχι batch)
- ΔΕΝ ελέγχει αν το σύμβολο είναι διαπραγματεύσιμο (μόνο αν υπάρχει)

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.is_symbol_available()
    ↓ calls
MT5Service.symbol_exist(symbol)
    ↓ calls
MT5Account.symbol_exist()
    ↓ gRPC protobuf
MarketInfoService.SymbolExist()
    ↓ MT5 Terminal
    ↓ returns (exists: bool, _)
```

**Αλυσίδα κλήσεων:**

1. Το Sugar καλεί την Service.symbol_exist() με το όνομα του συμβόλου
2. Η υπηρεσία προωθεί στην Account.symbol_exist()
3. Ο λογαριασμός στέλνει αίτημα gRPC στο τερματικό
4. Το τερματικό ελέγχει αν το σύμβολο υπάρχει
5. Επιστρέφει tuple (exists: bool, unknown)
6. Το Sugar εξάγει και επιστρέφει το boolean exists

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε την `is_symbol_available()` όταν:**

- Επικυρώνετε την είσοδο του χρήστη πριν τη συναλλαγή
- Ελέγχετε την ύπαρξη συμβόλου πριν ανακτήσετε πληροφορίες
- Προλαμβάνετε σφάλματα σε βρόχους συναλλαγών
- Επικυρώνετε σύμβολα στη διαμόρφωση
- Δημιουργείτε ασφαλείς εφαρμογές συναλλαγών

**Μην το χρησιμοποιείτε όταν:**

- Γνωρίζετε ήδη ότι το σύμβολο υπάρχει (παραλείψτε τον έλεγχο)
- Χρειάζεστε πλήρεις πληροφορίες συμβόλου (χρησιμοποιήστε την `get_symbol_info()`)
- Παραθέτετε όλα τα σύμβολα (χρησιμοποιήστε την `get_all_symbols()`)
- Το σύμβολο είναι προκαθορισμένο και γνωστά έγκυρο

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Επικύρωση συμβόλου πριν τη συναλλαγή

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Έλεγχος αν το σύμβολο υπάρχει
    if await sugar.is_symbol_available(symbol):
        print(f"Το {symbol} είναι διαθέσιμο")

        # Ασφαλές για συναλλαγή
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Η εντολή τοποθετήθηκε: {ticket}")
    else:
        print(f"Το {symbol} δεν είναι διαθέσιμο σε αυτόν τον broker")

# Έξοδος:
# Το EURUSD είναι διαθέσιμο
# Η εντολή τοποθετήθηκε: 123456789
```

### Παράδειγμα 2: Επικύρωση εισόδου χρήστη

```python
async def validate_user_symbol():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ο χρήστης παρέχει το σύμβολο
    user_symbol = input("Εισαγάγετε σύμβολο: ").upper()

    # Επικύρωση
    if not await sugar.is_symbol_available(user_symbol):
        print(f"Σφάλμα: το '{user_symbol}' δεν είναι διαθέσιμο")
        print("Ελέγξτε το όνομα του συμβόλου και δοκιμάστε ξανά")
        return

    # Συνέχεια με έγκυρο σύμβολο
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# Παράδειγμα αλληλεπίδρασης:
# Εισαγάγετε σύμβολο: FAKEUSD
# Σφάλμα: το 'FAKEUSD' δεν είναι διαθέσιμο
# Ελέγξτε το όνομα του συμβόλου και δοκιμάστε ξανά
```

### Παράδειγμα 3: Επικύρωση λίστας συμβόλων

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Η watchlist του χρήστη
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # Επικύρωση όλων των συμβόλων
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"Έγκυρα σύμβολα ({len(valid_symbols)}): {valid_symbols}")
    print(f"Μη έγκυρα σύμβολα ({len(invalid_symbols)}): {invalid_symbols}")

# Έξοδος:
# Έγκυρα σύμβολα (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# Μη έγκυρα σύμβολα (1): ['FAKEUSD']
```

---

## Συνήθη λάθη

**Λάθος 1: Διάκριση πεζών/κεφαλαίων**
```python
# ΣΦΑΛΜΑ: Η γραφή του συμβόλου έχει σημασία
exists = await sugar.is_symbol_available("eurusd")
# Επιστρέφει False αν ο broker χρησιμοποιεί "EURUSD"
```

**Λύση:** Πάντα χρησιμοποιήστε κεφαλαία
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**Λάθος 2: Να θεωρείτε ότι διαθέσιμο σημαίνει διαπραγματεύσιμο**
```python
# Το σύμβολο υπάρχει αλλά μπορεί να μην είναι διαπραγματεύσιμο αυτήν τη στιγμή
if await sugar.is_symbol_available("EURUSD"):
    # Το σύμβολο υπάρχει, αλλά μπορεί να ισχύει:
    # - Κλειστή αγορά
    # - Απενεργοποιημένες συναλλαγές
    # - Ανεπαρκές περιθώριο
    await sugar.buy_market("EURUSD", volume=0.1)  # Μπορεί και πάλι να αποτύχει
```

**Λύση:** Διαχειριστείτε τα σφάλματα συναλλαγών ξεχωριστά
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"Η συναλλαγή απέτυχε: {e}")
```

**Λάθος 3: Έλεγχος πριν από κάθε λειτουργία**
```python
# Περιττοί έλεγχοι
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # Επικυρώνει ήδη

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # Επικυρώνει επίσης
```

**Λύση:** Ελέγξτε μία φορά και μετά προχωρήστε
```python
# Μία επικύρωση
if await sugar.is_symbol_available("EURUSD"):
    # Όλες οι επόμενες κλήσεις θα λειτουργήσουν
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## Συμβουλές

**Συμβουλή 1: Επικύρωση με εφεδρική επιλογή**
```python
async def get_symbol_with_fallback(primary, fallback):
    """Δοκιμάζει το κύριο σύμβολο, καταφεύγει στο εφεδρικό αν δεν είναι διαθέσιμο."""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"Το {primary} δεν είναι διαθέσιμο, χρήση του {fallback}")
        return fallback
    else:
        raise ValueError(f"Neither {primary} nor {fallback} available")

# Χρήση
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**Συμβουλή 2: Βοηθητική συνάρτηση batch επικύρωσης**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """Επικυρώνει πολλαπλά σύμβολα αποδοτικά."""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# Χρήση
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"Έγκυρα: {valid}")
print(f"Μη έγκυρα: {invalid}")
```

**Συμβουλή 3: Ασφαλής getter συμβόλου**
```python
async def get_symbol_info_safe(symbol: str):
    """Λαμβάνει τις πληροφορίες συμβόλου με έλεγχο ύπαρξης."""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"Symbol '{symbol}' not available")

    return await sugar.get_symbol_info(symbol)

# Χρήση
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"Ελήφθησαν πληροφορίες: {info.name}")
except ValueError as e:
    print(f"Σφάλμα: {e}")
```

---

## 📚 Δείτε επίσης

- [get_symbol_info](get_symbol_info.md) - Λήψη πλήρων πληροφοριών συμβόλου
- [get_all_symbols](get_all_symbols.md) - Λίστα όλων των διαθέσιμων συμβόλων
- [get_symbol_digits](get_symbol_digits.md) - Λήψη των δεκαδικών ψηφίων
