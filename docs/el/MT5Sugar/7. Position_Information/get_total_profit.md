# Λήψη συνολικού floating κέρδους (`get_total_profit`)

> **Μέθοδος Sugar:** Επιστρέφει το συνολικό μη πραγματοποιημένο κέρδος/ζημία για όλες τις ανοιχτές θέσεις.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.get_total_profit()`
* **Επιστρέφει:** Συνολικό floating P&L ως float
* **Επίπεδο:** HIGH (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def get_total_profit(self) -> float
```

---

## 🔽 Παράμετροι εισόδου

Καμία

---

## Τιμή επιστροφής

| Τύπος | Περιγραφή |
|------|-------------|
| `float` | Συνολικό floating κέρδος/ζημία στο νόμισμα του λογαριασμού (θετικό = κέρδος, αρνητικό = ζημία) |

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Αθροίζει το κέρδος/ζημία από όλες τις ανοιχτές θέσεις
- Επιστρέφει το συνολικό μη πραγματοποιημένο P&L
- Επιστρέφει 0.0 αν δεν υπάρχουν θέσεις
- Υπολογίζεται στο νόμισμα του λογαριασμού (USD, EUR κ.λπ.)

**Βασικές συμπεριφορές:**

- Περιλαμβάνει ΟΛΕΣ τις ανοιχτές θέσεις
- Θετικό = συνολικό κέρδος
- Αρνητικό = συνολική ζημία
- Επιστρέφει 0.0 αν δεν υπάρχουν θέσεις (όχι None)
- Μόνο floating (μη πραγματοποιημένο) P&L

---

## ⚡ Τι συμβαίνει εσωτερικά

```
MT5Sugar.get_total_profit()
    ↓ καλεί
MT5Service.get_opened_orders(sort_mode=0)
    ↓ αθροίζει όλες τις τιμές pos.profit
    ↓ επιστρέφει το σύνολο
```

**Αλυσίδα κλήσεων:**

1. Το Sugar καλεί το Service.get_opened_orders()
2. Το Sugar επαναλαμβάνει το position_infos
3. Αθροίζει το pos.profit για κάθε θέση
4. Επιστρέφει το συνολικό άθροισμα

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε το `get_total_profit()` όταν:**

- Παρακολουθείτε τη συνολική απόδοση του λογαριασμού
- Διαχείριση κινδύνου (κλείσιμο όλων αν η ζημία είναι πολύ υψηλή)
- Καθημερινή παρακολούθηση κέρδους/ζημίας
- Όρια P&L σε επίπεδο λογαριασμού

**Μην το χρησιμοποιείτε όταν:**

- Χρειάζεστε κέρδος για συγκεκριμένο σύμβολο (χρησιμοποιήστε το `get_profit_by_symbol()`)
- Χρειάζεστε πραγματοποιημένο κέρδος (χρησιμοποιήστε τις μεθόδους ιστορικού)
- Χρειάζεστε την ιδιότητα floating profit (χρησιμοποιήστε το `get_floating_profit()`)

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Βασικός έλεγχος P&L

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Λήψη συνολικού κέρδους
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"Συνολικό κέρδος: ${total:.2f}")
    elif total < 0:
        print(f"Συνολική ζημία: ${abs(total):.2f}")
    else:
        print("Breakeven ή χωρίς θέσεις")
```

### Παράδειγμα 2: Stop Loss για όλες τις θέσεις

```python
import asyncio

async def stop_loss_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_loss = -100.0  # Κλείσιμο όλων αν η ζημία ξεπεράσει τα $100

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"Τρέχον P&L: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"Επιτεύχθηκε η μέγιστη ζημία (${total_profit:.2f}), κλείσιμο όλων των θέσεων")
            closed = await sugar.close_all_positions()
            print(f"Έκλεισαν {closed} θέσεις")
            break

        await asyncio.sleep(5)
```

### Παράδειγμα 3: Στόχος κέρδους

```python
async def profit_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Άνοιγμα πολλών θέσεων
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"Παρακολούθηση για συνολικό κέρδος ${target_profit}...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"Ο στόχος επιτεύχθηκε: ${total:.2f}")

            # Κλείσιμο όλων και κατοχύρωση κέρδους
            await sugar.close_all_positions()
            break

        print(f"Τρέχον: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## Συνήθη λάθη

**Λάθος 1: Σύγχυση με την ιδιότητα floating_profit**
```python
# Και τα δύο κάνουν το ίδιο, αλλά με διαφορετική σύνταξη
total1 = await sugar.get_total_profit()      # Μέθοδος
total2 = await sugar.get_floating_profit()   # Επίσης μέθοδος (Account_Properties)

# Χρησιμοποιήστε το get_floating_profit() από την ομάδα Account_Properties
```

**Λάθος 2: Αναμονή None αντί για 0**
```python
# Επιστρέφει 0.0 αν δεν υπάρχουν θέσεις, όχι None
profit = await sugar.get_total_profit()

if profit:  # το 0.0 είναι falsy, αλλά έγκυρο
    print("Υπάρχει κέρδος/ζημία")
```

**Λύση:** Συγκρίνετε ρητά
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
else:
    print("Χωρίς P&L ή χωρίς θέσεις")
```

**Λάθος 3: Χρήση για πραγματοποιημένο κέρδος**
```python
# ΣΦΑΛΜΑ: το get_total_profit() εμφανίζει μόνο ΑΝΟΙΧΤΕΣ θέσεις
# Το κέρδος των κλεισμένων θέσεων δεν περιλαμβάνεται
profit = await sugar.get_total_profit()
# Αυτό είναι μόνο floating (μη πραγματοποιημένο) κέρδος
```

**Λύση:** Χρησιμοποιήστε τις μεθόδους ιστορικού για πραγματοποιημένο κέρδος
```python
# Floating κέρδος (ανοιχτές θέσεις)
floating = await sugar.get_total_profit()

# Πραγματοποιημένο κέρδος (έκλεισαν σήμερα)
# realized = await sugar.get_profit_today()

print(f"Floating: ${floating:.2f}")
# print(f"Πραγματοποιημένο: ${realized:.2f}")
```

---

## Συμβουλές

**Συμβουλή 1: Υπολογισμός ποσοστού κέρδους**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"Floating P&L: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**Συμβουλή 2: Σύγκριση με το χρησιμοποιημένο περιθώριο**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"Απόδοση επί του περιθωρίου: {return_on_margin:+.2f}%")
```

**Συμβουλή 3: Καταγραφή μεταβολών κέρδους**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # Καταγραφή αν η μεταβολή >= $1
            print(f"Το P&L άλλαξε: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 Δείτε επίσης

- [get_profit_by_symbol](get_profit_by_symbol.md) - Κέρδος για συγκεκριμένο σύμβολο
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - Ίδιο με το get_total_profit
- [get_open_positions](get_open_positions.md) - Λήψη όλων των θέσεων
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Κλείσιμο όλων
