# Υπολογισμός απαιτούμενου περιθωρίου (`calculate_required_margin`)

> **Μέθοδος Sugar:** Υπολογίζει το περιθώριο που απαιτείται για το άνοιγμα μιας θέσης με καθορισμένες παραμέτρους.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **Επιστρέφει:** Απαιτούμενο περιθώριο στο νόμισμα του λογαριασμού (float)
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 Παράμετροι εισόδου

| Παράμετρος | Τύπος | Υποχρεωτική | Προεπιλογή | Περιγραφή |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ναι | - | Σύμβολο συναλλαγών (π.χ. "EURUSD") |
| `volume` | `float` | Ναι | - | Όγκος θέσης σε lots |
| `order_type` | `Optional[int]` | Όχι | `None` | Enum τύπου εντολής (προεπιλογή BUY) |

---

## Τιμή επιστροφής

| Τύπος | Περιγραφή |
|------|-------------|
| `float` | Απαιτούμενο περιθώριο στο νόμισμα του λογαριασμού (π.χ. USD) |

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Υπολογίζει το περιθώριο που χρειάζεται για το άνοιγμα μιας θέσης
- Χρησιμοποιεί τον ενσωματωμένο υπολογισμό περιθωρίου του MT5
- Λαμβάνει υπόψη τη μόχλευση και τις προδιαγραφές του συμβόλου
- Επιστρέφει το ποσό στο νόμισμα του λογαριασμού

**Βασικές συμπεριφορές:**

- Προεπιλογή σε εντολή BUY αν δεν καθοριστεί ο τύπος
- Χρησιμοποιεί την τρέχουσα τιμή αγοράς (ASK για BUY, BID για SELL)
- Υπολογισμός: `margin = (volume × contract_size × price) / leverage`
- Παρακάμπτει το επίπεδο Service, καλεί απευθείας το Account
- Επιστρέφει την πραγματική απαίτηση περιθωρίου από το MT5

**Φόρμουλα:**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.calculate_required_margin()
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ creates OrderCalcMarginRequest
    ↓ calls
MT5Account.order_calc_margin(request)
    ↓ gRPC protobuf
TradingService.OrderCalcMargin()
    ↓ MT5 Terminal calculates margin
    ↓ returns result.margin
```

**Αλυσίδα κλήσεων:**

1. Το Sugar καλεί την Service.get_symbol_tick() για την τρέχουσα τιμή
2. Το Sugar προσδιορίζει την τιμή με βάση το order_type (ASK για BUY, BID για SELL)
3. Το Sugar δημιουργεί OrderCalcMarginRequest με symbol, type, volume, price
4. Το Sugar λαμβάνει το instance Account από το Service
5. Το Sugar καλεί απευθείας την Account.order_calc_margin()
6. Ο λογαριασμός στέλνει αίτημα υπολογισμού περιθωρίου μέσω gRPC
7. Το τερματικό υπολογίζει την ακριβή απαίτηση περιθωρίου
8. Επιστρέφει την τιμή του περιθωρίου ως float

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:1841`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε την `calculate_required_margin()` όταν:**

- Ελέγχετε αν υπάρχει επαρκές περιθώριο πριν τη συναλλαγή
- Υπολογίζετε το μέγιστο προσιτό μέγεθος θέσης
- Κάνετε υπολογισμούς διαχείρισης κινδύνου
- Κάνετε επικύρωση πριν τη συναλλαγή
- Παρακολουθείτε το επίπεδο περιθωρίου

**Μην το χρησιμοποιείτε όταν:**

- Δεν χρειάζεστε ακριβές περιθώριο (χρησιμοποιήστε εκτίμηση)
- Γνωρίζετε ήδη το κατά προσέγγιση περιθώριο
- Δεν περιορίζεστε από το περιθώριο
- Η απόδοση είναι κρίσιμη

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Έλεγχος περιθωρίου πριν τη συναλλαγή

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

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
    volume = 1.0

    # Υπολογισμός του απαιτούμενου περιθωρίου
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # Λήψη του διαθέσιμου περιθωρίου
    free_margin = await sugar.get_free_margin()

    print(f"Απαιτούμενο περιθώριο: ${margin_needed:.2f}")
    print(f"Διαθέσιμο περιθώριο: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("Επαρκές περιθώριο - άνοιγμα θέσης")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Η εντολή άνοιξε: {ticket}")
    else:
        print("Ανεπαρκές περιθώριο")
        shortage = margin_needed - free_margin
        print(f"Έλλειμμα: ${shortage:.2f}")

# Έξοδος:
# Απαιτούμενο περιθώριο: $1084.32
# Διαθέσιμο περιθώριο: $5000.00
# Επαρκές περιθώριο - άνοιγμα θέσης
# Η εντολή άνοιξε: 123456789
```

### Παράδειγμα 2: Υπολογισμός του μέγιστου προσιτού όγκου

```python
async def max_affordable_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Λήψη του διαθέσιμου περιθωρίου
    free_margin = await sugar.get_free_margin()

    print(f"Διαθέσιμο περιθώριο: ${free_margin:.2f}")

    # Δυαδική αναζήτηση για τον μέγιστο όγκο
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= free_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Στρογγυλοποίηση στο βήμα του συμβόλου
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"Μέγιστος προσιτός όγκος: {best_volume} lots")
    print(f"Απαιτούμενο περιθώριο: ${margin_for_best:.2f}")

# Έξοδος:
# Διαθέσιμο περιθώριο: $5000.00
# Μέγιστος προσιτός όγκος: 4.61 lots
# Απαιτούμενο περιθώριο: $4998.23
```

### Παράδειγμα 3: Σύγκριση περιθωρίου για διαφορετικά σύμβολα

```python
async def compare_margin_requirements():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 1.0

    print(f"Απαιτούμενο περιθώριο για {volume} lot:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    # Λήψη του διαθέσιμου περιθωρίου
    free_margin = await sugar.get_free_margin()
    print(f"\nΔιαθέσιμο περιθώριο: ${free_margin:.2f}")

    # Εύρεση του φθηνότερου συμβόλου
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\nΦθηνότερο για συναλλαγή: {cheapest} (${margins[cheapest]:.2f})")

# Έξοδος:
# Απαιτούμενο περιθώριο για 1.0 lot:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# Διαθέσιμο περιθώριο: $5000.00
#
# Φθηνότερο για συναλλαγή: EURUSD ($1084.32)
```

---

## Συνήθη λάθη

**Λάθος 1: Μη συνυπολογισμός των υπαρχουσών θέσεων**
```python
# ΣΦΑΛΜΑ: Το ελεύθερο περιθώριο λαμβάνει ήδη υπόψη τις ανοιχτές θέσεις
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# Αυτό είναι σωστό - το free_margin είναι ήδη μειωμένο από τις ανοιχτές θέσεις
if margin_needed <= free_margin:
    # Ασφαλές για άνοιγμα
```

**Λάθος 2: Χρήση παλιού υπολογισμού περιθωρίου**
```python
# ΣΦΑΛΜΑ: Η τιμή αλλάζει, το περιθώριο αλλάζει
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# Ο υπολογισμός περιθωρίου είναι πλέον παλιός
if margin <= free_margin:  # Παλιά τιμή περιθωρίου
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Λύση:** Υπολογίστε αμέσως πριν τη συναλλαγή
```python
# Υπολογισμός νέου περιθωρίου ακριβώς πριν τη συναλλαγή
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # Άμεση εκτέλεση
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Λάθος 3: Αγνόηση της παραμέτρου order_type**
```python
# Στις περισσότερες περιπτώσεις, το περιθώριο BUY/SELL είναι ίδιο
# Αλλά ορισμένα σύμβολα μπορεί να έχουν διαφορές περιθωρίου ανά κατεύθυνση

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# Προεπιλογή σε BUY
```

**Λύση:** Καθορίστε τον τύπο εντολής αν χρειάζεται
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Για BUY
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# Για SELL
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## Συμβουλές

**Συμβουλή 1: Βοηθητική συνάρτηση ελέγχου περιθωρίου**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """Ελέγχει αν υπάρχει επαρκές περιθώριο για τη θέση."""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"Insufficient margin: need ${margin_needed:.2f}, "
            f"have ${free_margin:.2f}, short ${shortage:.2f}"
        )

    return True

# Χρήση
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"Δεν είναι δυνατό το άνοιγμα: {e}")
```

**Συμβουλή 2: Υπολογίστε το επίπεδο περιθωρίου μετά τη συναλλαγή**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """Δείχνει πώς θα άλλαζε το επίπεδο περιθωρίου μετά τη συναλλαγή."""
    # Τρέχουσα κατάσταση
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # Υπολογισμός του επιπλέον περιθωρίου που χρειάζεται
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # Προσομοιωμένη κατάσταση μετά τη συναλλαγή
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("Τρέχουσα κατάσταση:")
    print(f"  Περιθώριο: ${margin:.2f}")
    print(f"  Ελεύθερο περιθώριο: ${free_margin:.2f}")
    print(f"  Επίπεδο περιθωρίου: {margin_level:.2f}%")

    print(f"\nΜετά το άνοιγμα {volume} lots του {symbol}:")
    print(f"  Περιθώριο: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  Ελεύθερο περιθώριο: ${new_free_margin:.2f}")
    print(f"  Επίπεδο περιθωρίου: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\nΠΡΟΕΙΔΟΠΟΙΗΣΗ: Το επίπεδο περιθωρίου θα έπεφτε κάτω από 100%!")

# Χρήση
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**Συμβουλή 3: Βρείτε τον βέλτιστο όγκο για ένα επίπεδο περιθωρίου-στόχο**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """Υπολογίζει τον όγκο που διατηρεί το επίπεδο περιθωρίου-στόχο."""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # Υπολογισμός του μέγιστου επιτρεπόμενου επιπλέον περιθωρίου
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print(f"Ήδη κάτω από το επίπεδο περιθωρίου-στόχο")
        return 0.0

    # Δυαδική αναζήτηση για τον όγκο
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= max_additional_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Στρογγυλοποίηση στο βήμα του συμβόλου
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# Χρήση
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"Ασφαλής όγκος για διατήρηση επιπέδου περιθωρίου 200%: {volume} lots")
```

---

## 📚 Δείτε επίσης

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Λήψη του διαθέσιμου περιθωρίου
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) - Λήψη του ποσοστού επιπέδου περιθωρίου
- [can_open_position](can_open_position.md) - Επικύρωση αν μπορεί να ανοίξει μια θέση
- [calculate_position_size](calculate_position_size.md) - Υπολογισμός μεγέθους θέσης βάσει κινδύνου
