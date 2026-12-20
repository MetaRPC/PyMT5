# Λήψη μέγιστου μεγέθους lot (`get_max_lot_size`)

> **Μέθοδος Sugar:** Επιστρέφει το μέγιστο επιτρεπόμενο μέγεθος θέσης για ένα σύμβολο συναλλαγών.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.get_max_lot_size(symbol)`
* **Επιστρέφει:** Μέγιστος όγκος σε lots (float)
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def get_max_lot_size(self, symbol: str) -> float
```

---

## 🔽 Παράμετροι εισόδου

| Παράμετρος | Τύπος | Υποχρεωτική | Προεπιλογή | Περιγραφή |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ναι | - | Σύμβολο συναλλαγών (π.χ. "EURUSD") |

---

## Τιμή επιστροφής

| Τύπος | Περιγραφή |
|------|-------------|
| `float` | Μέγιστος όγκος σε lots (π.χ. 100.0 για τα περισσότερα ζεύγη forex) |

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Ανακτά το μέγιστο επιτρεπόμενο μέγεθος lot του broker
- Περιορισμός ανά σύμβολο
- Απαραίτητο για την επικύρωση όγκου
- Μέρος των παραμέτρων συναλλαγών του συμβόλου

**Βασικές συμπεριφορές:**

- Επιστρέφει το μέγιστο που ορίζει ο broker
- Συνήθως 100.0 lots για τα κύρια νομίσματα forex
- Μπορεί να διαφέρει ανά τύπο συμβόλου
- Η υπέρβαση αυτού του ορίου προκαλεί απόρριψη της εντολής
- Ίδιο με το SymbolInfo.volume_max

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.get_max_lot_size()
    ↓ calls
MT5Service.get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ calls
MT5Account.symbol_info_double()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoDouble(property=SYMBOL_VOLUME_MAX)
    ↓ MT5 Terminal
    ↓ returns maximum volume
```

**Αλυσίδα κλήσεων:**

1. Το Sugar καλεί την Service.get_symbol_double() με την ιδιότητα SYMBOL_VOLUME_MAX
2. Η υπηρεσία προωθεί στην Account.symbol_info_double()
3. Ο λογαριασμός στέλνει αίτημα gRPC με το enum της ιδιότητας
4. Το τερματικό ανακτά τον μέγιστο όγκο για το σύμβολο
5. Επιστρέφει τιμή float (μέγιστα lots)

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:1821`
- Service: `src/pymt5/mt5_service.py:474`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε την `get_max_lot_size()` όταν:**

- Επικυρώνετε μεγάλα μεγέθη θέσεων
- Δημιουργείτε επικυρωτές μεγέθους θέσης
- Ελέγχετε τα όρια συναλλαγών
- Περιορίζετε υπολογισμένους όγκους
- Δημιουργείτε συστήματα διαχείρισης κινδύνου

**Μην το χρησιμοποιείτε όταν:**

- Έχετε ήδη SymbolInfo (χρησιμοποιήστε το info.volume_max)
- Κάνετε συναλλαγές μικρών θέσεων (απίθανο να φτάσετε το όριο)
- Το μέγιστο είναι προκαθορισμένο και γνωστό
- Δεν επικυρώνετε όγκους

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Έλεγχος μέγιστου μεγέθους lot

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_max_lots():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "XAUUSD", "BTCUSD"]

    print("Μέγιστα μεγέθη lot:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lots")

# Έξοδος:
# Μέγιστα μεγέθη lot:
#   EURUSD: 100.0 lots
#   XAUUSD: 50.0 lots
#   BTCUSD: 10.0 lots
```

### Παράδειγμα 2: Επικύρωση όγκου πριν τη συναλλαγή

```python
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
    desired_volume = 150.0  # Πολύ μεγάλο

    # Λήψη του μέγιστου
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"ΣΦΑΛΜΑ: τα {desired_volume} lots υπερβαίνουν το μέγιστο των {max_volume}")
        print(f"Μείωση στο μέγιστο: {max_volume}")
        desired_volume = max_volume

    # Τώρα είναι ασφαλές για συναλλαγή
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"Η εντολή τοποθετήθηκε: {ticket} ({desired_volume} lots)")

# Έξοδος:
# ΣΦΑΛΜΑ: τα 150.0 lots υπερβαίνουν το μέγιστο των 100.0
# Μείωση στο μέγιστο: 100.0
# Η εντολή τοποθετήθηκε: 123456789 (100.0 lots)
```

### Παράδειγμα 3: Περιορισμός υπολογισμένου όγκου

```python
async def calculate_and_clamp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Υπολογισμός του μεγέθους θέσης με βάση τον κίνδυνο
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # Υψηλός κίνδυνος
        sl_pips=10  # Στενό SL
    )

    print(f"Υπολογισμένος όγκος: {calculated_volume} lots")

    # Λήψη των ορίων
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # Περιορισμός στο εύρος
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"Ο όγκος περιορίστηκε σε: {final_volume} lots")

    # Συναλλαγή με ασφαλή όγκο
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"Η εντολή τοποθετήθηκε: {ticket}")

# Έξοδος:
# Υπολογισμένος όγκος: 200.0 lots
# Ο όγκος περιορίστηκε σε: 100.0 lots
# Η εντολή τοποθετήθηκε: 123456789
```

---

## Συνήθη λάθη

**Λάθος 1: Να θεωρείτε ίδιο το μέγιστο για όλα τα σύμβολα**
```python
# ΣΦΑΛΜΑ: Το μέγιστο διαφέρει ανά σύμβολο
max_forex = 100.0  # Σταθερή τιμή για το forex

# Τα crypto μπορεί να έχουν διαφορετικό μέγιστο
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # Μπορεί να αποτύχει
```

**Λύση:** Πάντα ανακτήστε το δυναμικά
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**Λάθος 2: Μη έλεγχος και του ελάχιστου**
```python
# Έλεγχος μόνο του μέγιστου
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# Αλλά το ελάχιστο μπορεί να είναι 0.01
await sugar.buy_market("EURUSD", volume=volume)  # Αποτυγχάνει
```

**Λύση:** Ελέγξτε τόσο το min όσο και το max
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**Λάθος 3: Υπέρβαση λόγω μικρού σφάλματος στρογγυλοποίησης**
```python
# Ο υπολογισμός μπορεί να υπερβεί ελαφρώς λόγω floating point
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# Η αυστηρή σύγκριση αποτυγχάνει
if calculated > max_vol:
    # Στρογγυλοποιεί προς τα κάτω χωρίς λόγο
```

**Λύση:** Στρογγυλοποιήστε πρώτα στο βήμα όγκου
```python
info = await sugar.get_symbol_info("EURUSD")

# Στρογγυλοποίηση στο βήμα
volume = round(calculated / info.volume_step) * info.volume_step

# Μετά περιορισμός
volume = min(volume, info.volume_max)
```

---

## Συμβουλές

**Συμβουλή 1: Βοηθητική συνάρτηση επικύρωσης όγκου**
```python
async def validate_volume(sugar, symbol, volume):
    """Επικυρώνει και προσαρμόζει τον όγκο στους περιορισμούς."""
    info = await sugar.get_symbol_info(symbol)

    # Στρογγυλοποίηση στο βήμα
    volume = round(volume / info.volume_step) * info.volume_step

    # Περιορισμός στο εύρος
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# Χρήση
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"Προσαρμόστηκε από {desired} σε {safe_volume}")
```

**Συμβουλή 2: Λήψη όλων των περιορισμών όγκου**
```python
async def get_volume_constraints(sugar, symbol):
    """Λαμβάνει όλους τους περιορισμούς που σχετίζονται με τον όγκο."""
    info = await sugar.get_symbol_info(symbol)

    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# Χρήση
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"Εύρος όγκου: {constraints['range']}")
print(f"Βήμα: {constraints['step']}")
print(f"Πιθανές τιμές: {constraints['step_count']}")

# Έξοδος:
# Εύρος όγκου: 0.01 - 100.0
# Βήμα: 0.01
# Πιθανές τιμές: 9991
```

**Συμβουλή 3: Ασφαλής υπολογιστής όγκου**
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """Υπολογίζει τον όγκο διασφαλίζοντας όλους τους περιορισμούς."""
    info = await sugar.get_symbol_info(symbol)

    # Στρογγυλοποίηση στο βήμα
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # Περιορισμός στο εύρος
    if volume < info.volume_min:
        print(f"Ο όγκος {desired_volume} είναι κάτω από το ελάχιστο {info.volume_min}, χρήση του ελάχιστου")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"Ο όγκος {desired_volume} είναι πάνω από το μέγιστο {info.volume_max}, χρήση του μέγιστου")
        volume = info.volume_max

    # Τελική επικύρωση
    if volume != desired_volume:
        print(f"Προσαρμοσμένος όγκος: {desired_volume} → {volume}")

    return volume

# Χρήση
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# Έξοδος: Ο όγκος 150.0 είναι πάνω από το μέγιστο 100.0, χρήση του μέγιστου
# Έξοδος: Προσαρμοσμένος όγκος: 150.0 → 100.0
```

---

## 📚 Δείτε επίσης

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Λήψη πλήρων πληροφοριών συμβόλου (περιλαμβάνει το volume_max)
- [calculate_position_size](calculate_position_size.md) - Υπολογισμός μεγέθους θέσης με κίνδυνο
- [can_open_position](can_open_position.md) - Επικύρωση αν μπορεί να ανοίξει μια θέση
