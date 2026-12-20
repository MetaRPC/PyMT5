# Δυνατότητα ανοίγματος θέσης (`can_open_position`)

> **Μέθοδος Sugar:** Επικυρώνει αν μπορεί να ανοίξει μια θέση με καθορισμένες παραμέτρους.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.can_open_position(symbol, volume)`
* **Επιστρέφει:** Tuple (can_open: bool, reason: str)
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 Παράμετροι εισόδου

| Παράμετρος | Τύπος | Υποχρεωτική | Προεπιλογή | Περιγραφή |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ναι | - | Σύμβολο συναλλαγών (π.χ. "EURUSD") |
| `volume` | `float` | Ναι | - | Όγκος θέσης σε lots |

---

## Τιμή επιστροφής

| Τύπος | Περιγραφή |
|------|-------------|
| `Tuple[bool, str]` | Πρώτο στοιχείο: True αν μπορεί να ανοίξει, False διαφορετικά. Δεύτερο στοιχείο: reason string ("OK" ή περιγραφή σφάλματος) |

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Επικυρώνει την εντολή πριν την πραγματική τοποθέτηση
- Ελέγχει τις απαιτήσεις περιθωρίου
- Ελέγχει τη διαθεσιμότητα του συμβόλου
- Ελέγχει τους περιορισμούς όγκου
- Επιστρέφει το αποτέλεσμα επικύρωσης με αιτιολογία

**Βασικές συμπεριφορές:**

- Προσομοιώνει εντολή BUY στην τρέχουσα τιμή ASK
- ΔΕΝ τοποθετεί πραγματικά την εντολή
- Χρησιμοποιεί τη συνάρτηση order_check του MT5
- Επιστρέφει tuple (success, message)
- Κωδικός επιστροφής 0 = OK
- Μη μηδενικός κωδικός = η επικύρωση απέτυχε

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.can_open_position()
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ creates MrpcMqlTradeRequest (BUY at ASK)
    ↓ wraps in OrderCheckRequest
    ↓ calls
MT5Service.check_order(request)
    ↓ calls
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ MT5 Terminal validates order
    ↓ returns (returned_code, comment)
```

**Αλυσίδα κλήσεων:**

1. Το Sugar καλεί την Service.get_symbol_tick() για την τρέχουσα τιμή
2. Το Sugar δημιουργεί MrpcMqlTradeRequest με εντολή BUY
3. Το Sugar τυλίγει το αίτημα σε OrderCheckRequest
4. Το Sugar καλεί την Service.check_order()
5. Η υπηρεσία προωθεί στην Account.order_check()
6. Ο λογαριασμός στέλνει αίτημα ελέγχου εντολής μέσω gRPC
7. Το τερματικό επικυρώνει τις παραμέτρους της εντολής
8. Επιστρέφει αποτέλεσμα με κωδικό και σχόλιο
9. Το Sugar επιστρέφει tuple (success: bool, reason: str)

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε την `can_open_position()` όταν:**
- Επικυρώνετε εντολές πριν την τοποθέτηση
- Ελέγχετε τη διαθεσιμότητα περιθωρίου
- Κάνετε ελέγχους pre-flight σε συστήματα συναλλαγών
- Προλαμβάνετε σφάλματα
- Δημιουργείτε ασφαλείς εφαρμογές συναλλαγών

**Μην το χρησιμοποιείτε όταν:**
- Είστε ήδη βέβαιοι ότι η εντολή θα επιτύχει
- Η απόδοση είναι κρίσιμη (προσθέτει επιπλέον κλήση)
- Η επικύρωση εντολής είναι περιττή
- Κάνετε δοκιμές με demo λογαριασμό

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Επικύρωση πριν το άνοιγμα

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

    symbol = "EURUSD"
    volume = 1.0

    # Έλεγχος αν μπορεί να ανοίξει
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"Η επικύρωση πέρασε: {reason}")

        # Ασφαλές για άνοιγμα
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Η εντολή άνοιξε: {ticket}")
    else:
        print(f"Δεν είναι δυνατό το άνοιγμα θέσης: {reason}")

# Έξοδος:
# Η επικύρωση πέρασε: OK
# Η εντολή άνοιξε: 123456789
```

### Παράδειγμα 2: Έλεγχος περιθωρίου πριν τη συναλλαγή

```python
async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Θέλουμε να ανοίξουμε μεγάλη θέση
    desired_volume = 10.0

    # Έλεγχος αν είναι δυνατό
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"Δεν είναι δυνατό το άνοιγμα {desired_volume} lots: {reason}")

        # Δοκιμή μικρότερου μεγέθους
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"Μπορεί να ανοίξει {volume} lots")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"Άνοιξε: {ticket}")
                break
    else:
        print(f"Μπορεί να ανοίξει πλήρως {desired_volume} lots")

# Έξοδος:
# Δεν είναι δυνατό το άνοιγμα 10.0 lots: Check failed: code=1
# Μπορεί να ανοίξει 2.0 lots
# Άνοιξε: 123456789
```

### Παράδειγμα 3: Επικύρωση πολλαπλών συμβόλων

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

    # Έλεγχος πολλαπλών συμβόλων
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("Έλεγχος ποια σύμβολα μπορούν να διαπραγματευτούν:")

    tradable = []
    not_tradable = []

    for symbol in symbols:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            tradable.append(symbol)
            print(f"  {symbol}: OK")
        else:
            not_tradable.append(symbol)
            print(f"  {symbol}: {reason}")

    print(f"\nΔιαπραγματεύσιμα ({len(tradable)}): {tradable}")
    print(f"Μη διαπραγματεύσιμα ({len(not_tradable)}): {not_tradable}")
```

---

## Συνήθη λάθη

**Λάθος 1: Αναμονή λεπτομερών μηνυμάτων σφάλματος**
```python
# ΣΦΑΛΜΑ: Το reason string μπορεί να μην είναι πολύ περιγραφικό
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # Μπορεί να είναι απλώς "Check failed: code=1"
```

**Λύση:** Ελέγξτε συγκεκριμένες συνθήκες ξεχωριστά
```python
# Ελέγξτε το περιθώριο ξεχωριστά
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"Ανεπαρκές περιθώριο: χρειάζονται ${margin_needed:.2f}, διαθέσιμα ${free_margin:.2f}")
```

**Λάθος 2: Να θεωρείτε ότι η επικύρωση εγγυάται επιτυχία**
```python
# Η επικύρωση πέρασε αλλά η εντολή μπορεί και πάλι να αποτύχει
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Οι συνθήκες αγοράς μπορεί να αλλάξουν μεταξύ ελέγχου και εκτέλεσης
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # Μπορεί και πάλι να αποτύχει
```

**Λύση:** Διαχειριστείτε τα σφάλματα εντολών
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"Η εντολή απέτυχε παρά την επικύρωση: {e}")
```

**Λάθος 3: Επικύρωση μόνο εντολών BUY**
```python
# Η can_open_position ελέγχει μόνο εντολές BUY
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# Αλλά μπορεί να θέλετε να ανοίξετε SELL
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**Λύση:** Η επικύρωση είναι ανεξάρτητη κατεύθυνσης για το περιθώριο
```python
# Για σκοπούς περιθωρίου, η επικύρωση BUY/SELL είναι παρόμοια
# Οι απαιτήσεις όγκου και περιθωρίου είναι ίδιες
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Οποιαδήποτε κατεύθυνση θα πρέπει να λειτουργήσει
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## Συμβουλές

**Συμβουλή 1: Ασφαλές wrapper συναλλαγών**
```python
async def safe_buy_market(sugar, symbol, volume):
    """Ανοίγει θέση BUY με επικύρωση."""
    # Επικύρωση πρώτα
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"Cannot open position: {reason}")

    # Άνοιγμα θέσης
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# Χρήση
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"Άνοιξε: {ticket}")
except ValueError as e:
    print(f"Σφάλμα: {e}")
```

**Συμβουλή 2: Βρείτε τον μέγιστο διαπραγματεύσιμο όγκο**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """Βρίσκει τον μέγιστο όγκο που μπορεί να ανοίξει."""
    volume = start_volume

    # Δυαδική αναζήτηση για το μέγιστο
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # Δοκιμή του μισού
        volume = volume / 2

    return 0.01  # Ελάχιστο

# Χρήση
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"Μέγιστος όγκος: {max_vol} lots")
```

**Συμβουλή 3: Λίστα ελέγχου επικύρωσης πριν τη συναλλαγή**
```python
async def validate_trade(sugar, symbol, volume):
    """Πλήρης επικύρωση συναλλαγής."""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # Έλεγχος 1: Το σύμβολο υπάρχει
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "Το σύμβολο δεν είναι διαθέσιμο"

    # Έλεγχος 2: Δυνατότητα ανοίγματος θέσης
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"Η επικύρωση απέτυχε: {reason}"

    # Έλεγχος 3: Έλεγχος περιθωρίου
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"Ανεπαρκές περιθώριο: χρειάζονται ${margin_needed:.2f}, διαθέσιμα ${free_margin:.2f}"

    return checks, "Όλοι οι έλεγχοι πέρασαν"

# Χρήση
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"Επικύρωση: {message}")
print(f"Έλεγχοι: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 Δείτε επίσης

- [calculate_required_margin](calculate_required_margin.md) - Υπολογισμός του απαιτούμενου περιθωρίου
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Έλεγχος του διαθέσιμου περιθωρίου
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Άνοιγμα θέσης BUY
- [calculate_position_size](calculate_position_size.md) - Υπολογισμός ασφαλούς μεγέθους θέσης
