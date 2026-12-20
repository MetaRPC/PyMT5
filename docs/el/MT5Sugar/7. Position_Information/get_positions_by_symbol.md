# Λήψη θέσεων ανά σύμβολο (`get_positions_by_symbol`)

> **Μέθοδος Sugar:** Επιστρέφει όλες τις θέσεις για συγκεκριμένο σύμβολο.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.get_positions_by_symbol(symbol)`
* **Επιστρέφει:** Λίστα θέσεων για το σύμβολο (μπορεί να είναι κενή)
* **Επίπεδο:** HIGH (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def get_positions_by_symbol(self, symbol: str)
```

---

## 🔽 Παράμετροι εισόδου

| Παράμετρος | Τύπος | Υποχρεωτικό | Προεπιλογή | Περιγραφή |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ναι | - | Σύμβολο trading (π.χ. "EURUSD") |

---

## Τιμή επιστροφής

| Τύπος | Περιγραφή |
|------|-------------|
| `list[PositionInfo]` | Λίστα θέσεων για το σύμβολο (κενή λίστα αν δεν υπάρχει καμία) |

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Φιλτράρει όλες τις ανοιχτές θέσεις ανά σύμβολο
- Επιστρέφει λίστα με τις θέσεις που ταιριάζουν
- Επιστρέφει κενή λίστα αν δεν υπάρχουν αντιστοιχίσεις
- Η αντιστοίχιση συμβόλου διακρίνει πεζά/κεφαλαία

**Βασικές συμπεριφορές:**

- Επιστρέφει λίστα (μπορεί να είναι κενή)
- Απαιτείται ακριβής αντιστοίχιση συμβόλου
- Περιλαμβάνει θέσεις BUY και SELL
- Υποστηρίζονται πολλές θέσεις για το ίδιο σύμβολο

---

## ⚡ Τι συμβαίνει εσωτερικά

```
MT5Sugar.get_positions_by_symbol()
    ↓ καλεί
MT5Service.get_opened_orders(sort_mode=0)
    ↓ φιλτράρει το position_infos
    ↓ pos.symbol == symbol
    ↓ επιστρέφει τη φιλτραρισμένη λίστα
```

**Αλυσίδα κλήσεων:**

1. Το Sugar καλεί το Service.get_opened_orders()
2. Το Sugar φιλτράρει το position_infos ανά σύμβολο
3. Επιστρέφει λίστα με τις θέσεις που ταιριάζουν
4. Επιστρέφει κενή λίστα αν δεν υπάρχουν αντιστοιχίσεις

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε το `get_positions_by_symbol()` όταν:**

- Διαχειρίζεστε θέσεις για συγκεκριμένο σύμβολο
- Υπολογίζετε την έκθεση ανά σύμβολο
- Κλείνετε όλες τις θέσεις ενός συμβόλου
- Στρατηγικές εστιασμένες σε σύμβολο

**Μην το χρησιμοποιείτε όταν:**

- Χρειάζεστε όλες τις θέσεις (χρησιμοποιήστε το `get_open_positions()`)
- Χρειάζεστε μόνο το πλήθος (χρησιμοποιήστε το `count_open_positions(symbol)`)
- Ελέγχετε μόνο την ύπαρξη (χρησιμοποιήστε το `has_open_position(symbol)`)

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Λήψη θέσεων EURUSD

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def eurusd_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Λήψη όλων των θέσεων EURUSD
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("Δεν υπάρχουν θέσεις EURUSD")
    else:
        print(f"Θέσεις EURUSD: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lots, "
                  f"${pos.profit:.2f}")

# Έξοδος:
# Θέσεις EURUSD: 2
#   #123456: BUY 0.1 lots, $12.50
#   #123457: SELL 0.05 lots, -$3.20
```

### Παράδειγμα 2: Κλείσιμο όλων των θέσεων ενός συμβόλου

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "GBPUSD"

    # Λήψη όλων των θέσεων GBPUSD
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"Κλείσιμο {len(positions)} θέσεων {symbol}...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"Έκλεισε η #{pos.ticket}")

    print(f"Έκλεισαν {closed}/{len(positions)} θέσεις")
```

### Παράδειγμα 3: Ανάλυση έκθεσης συμβόλου

```python
async def symbol_exposure():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    positions = await sugar.get_positions_by_symbol(symbol)

    if positions:
        # Υπολογισμός καθαρής έκθεσης
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # Υπολογισμός P&L
        total_profit = sum(p.profit for p in positions)

        print(f"Έκθεση {symbol}:")
        print(f"  BUY: {buy_volume} lots")
        print(f"  SELL: {sell_volume} lots")
        print(f"  NET: {net_volume:+.2f} lots")
        print(f"  P&L: ${total_profit:.2f}")
```

---

## Συνήθη λάθη

**Λάθος 1: Διάκριση πεζών/κεφαλαίων**
```python
# ΣΦΑΛΜΑ: Έχει σημασία η γραφή πεζών/κεφαλαίων του συμβόλου
positions = await sugar.get_positions_by_symbol("eurusd")
# Επιστρέφει [] αν οι θέσεις είναι "EURUSD"
```

**Λύση:** Χρησιμοποιήστε ονόματα συμβόλων με κεφαλαία
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# ή
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**Λάθος 2: Υπόθεση ότι η λίστα δεν είναι ποτέ κενή**
```python
# ΣΦΑΛΜΑ: Καταρρέει αν δεν υπάρχουν θέσεις
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # IndexError αν είναι κενή
```

**Λύση:** Ελέγξτε αν η λίστα είναι κενή
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("Δεν υπάρχουν θέσεις EURUSD")
```

**Λάθος 3: Τροποποίηση κατά την επανάληψη**
```python
# ΣΦΑΛΜΑ: Κλείσιμο θέσεων κατά την επανάληψη
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # Η λίστα δεν ενημερώνεται κατά την επανάληψη
```

**Λύση:** Συλλέξτε πρώτα τα tickets
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## Συμβουλές

**Συμβουλή 1: Υπολογισμός καθαρής θέσης**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# Υπολογισμός καθαρής έκθεσης (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"Καθαρά LONG: {net} lots")
elif net < 0:
    print(f"Καθαρά SHORT: {abs(net)} lots")
else:
    print("Flat (hedged)")
```

**Συμβουλή 2: Εύρεση της μεγαλύτερης θέσης**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"Μεγαλύτερη θέση: #{largest.ticket} ({largest.volume} lots)")
```

**Συμβουλή 3: Έλεγχος όλων των συμβόλων ταυτόχρονα**
```python
async def analyze_all_symbols(sugar):
    """Ανάλυση έκθεσης για όλα τα διαπραγματευόμενα σύμβολα."""
    all_positions = await sugar.get_open_positions()

    # Ομαδοποίηση ανά σύμβολο
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} θέσεις, "
              f"{total_volume} lots, ${total_profit:.2f}")
```

---

## 📚 Δείτε επίσης

- [get_open_positions](get_open_positions.md) - Λήψη όλων των θέσεων
- [get_position_by_ticket](get_position_by_ticket.md) - Λήψη συγκεκριμένης θέσης
- [count_open_positions](count_open_positions.md) - Καταμέτρηση ανά σύμβολο
- [get_profit_by_symbol](get_profit_by_symbol.md) - Κέρδος ανά σύμβολο
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Κλείσιμο όλων για ένα σύμβολο
