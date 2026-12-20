# Λήψη κέρδους ανά σύμβολο (`get_profit_by_symbol`)

> **Μέθοδος Sugar:** Επιστρέφει το συνολικό μη πραγματοποιημένο κέρδος/ζημία για συγκεκριμένο σύμβολο.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.get_profit_by_symbol(symbol)`
* **Επιστρέφει:** Συνολικό floating P&L για το σύμβολο ως float
* **Επίπεδο:** HIGH (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def get_profit_by_symbol(self, symbol: str) -> float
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
| `float` | Συνολικό floating P&L για το σύμβολο στο νόμισμα του λογαριασμού (θετικό = κέρδος, αρνητικό = ζημία) |

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Αθροίζει το κέρδος/ζημία όλων των θέσεων του καθορισμένου συμβόλου
- Επιστρέφει το συνολικό μη πραγματοποιημένο P&L για αυτό το σύμβολο
- Επιστρέφει 0.0 αν δεν υπάρχουν θέσεις για το σύμβολο
- Υπολογίζεται στο νόμισμα του λογαριασμού

**Βασικές συμπεριφορές:**

- Η αντιστοίχιση συμβόλου διακρίνει πεζά/κεφαλαία
- Περιλαμβάνει θέσεις BUY και SELL
- Επιστρέφει 0.0 αν δεν υπάρχουν θέσεις που ταιριάζουν
- Μόνο floating (μη πραγματοποιημένο) P&L

---

## ⚡ Τι συμβαίνει εσωτερικά

```
MT5Sugar.get_profit_by_symbol()
    ↓ καλεί
MT5Service.get_opened_orders(sort_mode=0)
    ↓ φιλτράρει ανά σύμβολο
    ↓ αθροίζει pos.profit όπου pos.symbol == symbol
    ↓ επιστρέφει το σύνολο
```

**Αλυσίδα κλήσεων:**

1. Το Sugar καλεί το Service.get_opened_orders()
2. Το Sugar φιλτράρει το position_infos ανά σύμβολο
3. Αθροίζει το pos.profit για τις θέσεις που ταιριάζουν
4. Επιστρέφει το συνολικό άθροισμα (0.0 αν δεν υπάρχουν αντιστοιχίσεις)

**Σχετικά αρχεία:**
- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε το `get_profit_by_symbol()` όταν:**

- Παρακολουθείτε την απόδοση ανά σύμβολο
- Διαχείριση κινδύνου βάσει συμβόλου
- Συγκρίνετε την κερδοφορία μεταξύ συμβόλων
- Στρατηγικές εστιασμένες σε σύμβολο

**Μην το χρησιμοποιείτε όταν:**

- Χρειάζεστε το συνολικό κέρδος για όλα τα σύμβολα (χρησιμοποιήστε το `get_total_profit()`)
- Χρειάζεστε κέρδος για συγκεκριμένη θέση (χρησιμοποιήστε το position.profit)
- Χρειάζεστε πραγματοποιημένο κέρδος (χρησιμοποιήστε τις μεθόδους ιστορικού)

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Βασικό P&L συμβόλου

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Λήψη κέρδους για EURUSD
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"Κέρδος EURUSD: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"Ζημία EURUSD: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD breakeven ή χωρίς θέσεις")
```

### Παράδειγμα 2: Σύγκριση απόδοσης συμβόλων

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    print("Απόδοση συμβόλων:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "κέρδος" if profit > 0 else "ζημία"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: χωρίς θέσεις")
```

### Παράδειγμα 3: Stop Loss ανά σύμβολο

```python
import asyncio

async def symbol_stop_loss():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_loss = -50.0  # Κλείσιμο EURUSD αν η ζημία ξεπεράσει τα $50

    # Άνοιγμα θέσεων EURUSD
    await sugar.buy_market(symbol, volume=0.1)

    print(f"Παρακολούθηση {symbol} για μέγιστη ζημία ${max_loss}...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"{symbol} P&L: ${profit:.2f}")

        if profit <= max_loss:
            print(f"Επιτεύχθηκε η μέγιστη ζημία, κλείσιμο όλων των θέσεων {symbol}")

            # Κλείσιμο όλων των θέσεων του συμβόλου
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Έκλεισαν {closed} θέσεις {symbol}")
            break

        await asyncio.sleep(5)
```

---

## Συνήθη λάθη

**Λάθος 1: Σύμβολο με διάκριση πεζών/κεφαλαίων**
```python
# ΣΦΑΛΜΑ: Έχει σημασία η γραφή πεζών/κεφαλαίων του συμβόλου
profit = await sugar.get_profit_by_symbol("eurusd")
# Επιστρέφει 0.0 αν οι θέσεις είναι "EURUSD"
```

**Λύση:** Χρησιμοποιήστε σύμβολα με κεφαλαία
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**Λάθος 2: Αναμονή None αντί για 0**
```python
# Επιστρέφει 0.0 αν δεν υπάρχουν θέσεις, όχι None
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # το 0.0 είναι falsy
    print("Υπάρχει κέρδος/ζημία")
```

**Λύση:** Συγκρίνετε ρητά
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"EURUSD P&L: ${profit:.2f}")
else:
    print("EURUSD flat ή χωρίς θέσεις")
```

**Λάθος 3: Μη έλεγχος αν υπάρχουν θέσεις**
```python
# Λήψη κέρδους για σύμβολο χωρίς θέσεις
profit = await sugar.get_profit_by_symbol("XAUUSD")
# Επιστρέφει 0.0, δεν μπορεί να διακρίνει μεταξύ:
# 1. Καμία θέση
# 2. Θέσεις στο breakeven
```

**Λύση:** Ελέγξτε πρώτα το πλήθος των θέσεων
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD {count} θέσεις: ${profit:.2f}")
else:
    print("Δεν υπάρχουν θέσεις XAUUSD")
```

---

## Συμβουλές

**Συμβουλή 1: Εύρεση του συμβόλου με την καλύτερη/χειρότερη απόδοση**
```python
# Λήψη όλων των διαπραγματευόμενων συμβόλων
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# Εύρεση της καλύτερης απόδοσης
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"Καλύτερο: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"Χειρότερο: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**Συμβουλή 2: Έκθεση συμβόλου με P&L**
```python
async def symbol_exposure(sugar, symbol):
    """Λήψη πλήρων πληροφοριών έκθεσης συμβόλου."""
    count = await sugar.count_open_positions(symbol)
    profit = await sugar.get_profit_by_symbol(symbol)

    positions = await sugar.get_positions_by_symbol(symbol)
    total_volume = sum(p.volume for p in positions)

    return {
        "symbol": symbol,
        "count": count,
        "volume": total_volume,
        "profit": profit
    }

# Χρήση
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']} θέσεις, "
      f"{exposure['volume']} lots, ${exposure['profit']:.2f}")
```

**Συμβουλή 3: Κλείσιμο συμβόλου αν δεν είναι κερδοφόρο**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """Κλείσιμο θέσεων για σύμβολα με ζημία > κατωφλίου."""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Έκλεισαν {closed} θέσεις {symbol} (ζημία: ${profit:.2f})")
```

---

## 📚 Δείτε επίσης

- [get_total_profit](get_total_profit.md) - Συνολικό κέρδος όλων των συμβόλων
- [get_positions_by_symbol](get_positions_by_symbol.md) - Λήψη θέσεων συμβόλου
- [count_open_positions](count_open_positions.md) - Καταμέτρηση ανά σύμβολο
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Κλείσιμο όλων για ένα σύμβολο
