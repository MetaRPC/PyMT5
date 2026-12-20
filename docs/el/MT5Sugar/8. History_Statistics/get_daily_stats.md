# Λήψη ημερήσιων στατιστικών (`get_daily_stats`)

> **Μέθοδος Sugar:** Επιστρέφει πλήρη στατιστικά trading για συγκεκριμένη ημέρα.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.get_daily_stats(target_date)`
* **Επιστρέφει:** Dataclass `DailyStats` με πλήρη στατιστικά
* **Επίπεδο:** HIGH (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 Παράμετροι εισόδου

| Παράμετρος | Τύπος | Υποχρεωτικό | Προεπιλογή | Περιγραφή |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | Όχι | `None` | Ημερομηνία για λήψη στατιστικών (None = σήμερα) |

---

## Τιμή επιστροφής

Dataclass `DailyStats` με τα ακόλουθα πεδία:

| Πεδίο | Τύπος | Περιγραφή |
|-------|------|-------------|
| `date` | `date` | Η ημερομηνία αυτών των στατιστικών |
| `deals_count` | `int` | Αριθμός κλεισμένων θέσεων |
| `profit` | `float` | Συνολικό μικτό κέρδος/ζημία |
| `commission` | `float` | Συνολική προμήθεια που καταβλήθηκε |
| `swap` | `float` | Συνολικό swap (rollover) |
| `volume` | `float` | Συνολικός όγκος που διαπραγματεύτηκε σε lots |

**Υπολογιζόμενο πεδίο:**

- `net_profit = profit + commission + swap` (υπολογίζεται χειροκίνητα)

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Λαμβάνει όλες τις κλεισμένες θέσεις για την καθορισμένη ημέρα
- Υπολογίζει πλήρη στατιστικά
- Επιστρέφει δομημένο αντικείμενο DailyStats
- Περιλαμβάνει ανάλυση προμήθειας και swap

**Βασικές συμπεριφορές:**

- Προεπιλογή το σήμερα αν δεν οριστεί ημερομηνία
- Λαμβάνει έως 10.000 θέσεις
- Η προμήθεια είναι συνήθως αρνητική
- Το swap μπορεί να είναι θετικό ή αρνητικό
- Επιστρέφει στατιστικά ακόμη κι αν δεν υπάρχουν συναλλαγές (όλα μηδενικά)

---

## ⚡ Τι συμβαίνει εσωτερικά

```
MT5Sugar.get_daily_stats()
    ↓ μετατρέπει την ημερομηνία σε εύρος datetime
    ↓ καλεί
MT5Service.get_positions_history()
    ↓ επαναλαμβάνει τις θέσεις
    ↓ αθροίζει profit, commission, swap, volume
    ↓ επιστρέφει dataclass DailyStats
```

**Αλυσίδα κλήσεων:**

1. Το Sugar μετατρέπει την ημερομηνία σε εύρος datetime (00:00:00 έως 23:59:59)
2. Το Sugar καλεί το Service.get_positions_history() για την ημέρα
3. Το Sugar επαναλαμβάνει τα history_positions
4. Το Sugar αθροίζει: profit, commission, swap, volume
5. Επιστρέφει dataclass DailyStats με τα αποτελέσματα

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε το `get_daily_stats()` όταν:**

- Χρειάζεστε πλήρη ημερήσια ανάλυση
- Παρακολουθείτε το κόστος προμηθειών
- Αναλύετε το καθαρό κέρδος μετά τις χρεώσεις
- Αναφορές ημερήσιας απόδοσης
- Ανάλυση όγκου

**Μην το χρησιμοποιείτε όταν:**

- Χρειάζεστε μόνο το μικτό κέρδος (χρησιμοποιήστε το `get_profit()`)
- Χρειάζεστε λεπτομέρειες συναλλαγών (χρησιμοποιήστε το `get_deals()`)
- Χρειάζεστε στατιστικά πολλών ημερών (καλέστε το πολλές φορές)

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Πλήρη στατιστικά της σημερινής ημέρας

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def daily_report():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Λήψη στατιστικών της σημερινής ημέρας
    stats = await sugar.get_daily_stats()

    # Υπολογισμός καθαρού κέρδους
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"Ημερήσια αναφορά για {stats.date}:")
    print(f"  Συναλλαγές: {stats.deals_count}")
    print(f"  Όγκος: {stats.volume} lots")
    print(f"  Μικτό κέρδος: ${stats.profit:.2f}")
    print(f"  Προμήθεια: ${stats.commission:.2f}")
    print(f"  Swap: ${stats.swap:.2f}")
    print(f"  Καθαρό κέρδος: ${net_profit:.2f}")

# Έξοδος:
# Ημερήσια αναφορά για 2026-02-03:
#   Συναλλαγές: 12
#   Όγκος: 1.5 lots
#   Μικτό κέρδος: $180.50
#   Προμήθεια: $-15.30
#   Swap: $-2.10
#   Καθαρό κέρδος: $163.10
```

### Παράδειγμα 2: Σύγκριση πολλών ημερών

```python
from datetime import date, timedelta

async def compare_days():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Λήψη των τελευταίων 5 ημερών
    print("Απόδοση τελευταίων 5 ημερών:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: {stats.deals_count} συναλλαγές, "
              f"${net:+.2f} καθαρό P&L")

# Έξοδος:
# Απόδοση τελευταίων 5 ημερών:
# 2026-02-03: 12 συναλλαγές, $+163.10 καθαρό P&L
# 2026-02-02: 8 συναλλαγές, $-45.20 καθαρό P&L
# 2026-02-01: 15 συναλλαγές, $+220.50 καθαρό P&L
```

### Παράδειγμα 3: Ανάλυση κόστους

```python
async def cost_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    stats = await sugar.get_daily_stats()

    if stats.deals_count > 0:
        # Υπολογισμός κόστους ανά συναλλαγή
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"Ανάλυση κόστους:")
        print(f"  Μέση προμήθεια ανά συναλλαγή: ${avg_commission:.2f}")
        print(f"  Συνολικό κόστος trading: ${total_costs:.2f}")
        print(f"  Κόστος ως % του μικτού κέρδους: {costs_pct:.1f}%")
```

---

## Συνήθη λάθη

**Λάθος 1: Ξεχνάτε ότι η προμήθεια είναι αρνητική**
```python
stats = await sugar.get_daily_stats()

# ΣΦΑΛΜΑ: Η προμήθεια είναι ήδη αρνητική, μην την αφαιρείτε ξανά
net_profit = stats.profit - stats.commission  # ΛΑΘΟΣ!

# ΣΩΣΤΟ: Η προμήθεια είναι αρνητική, οπότε προσθέστε την
net_profit = stats.profit + stats.commission  # ΣΩΣΤΟ
```

**Λάθος 2: Μη έλεγχος του deals_count**
```python
stats = await sugar.get_daily_stats()

# Υπολογισμός μέσου όρου χωρίς έλεγχο για μηδέν
avg_profit = stats.profit / stats.deals_count  # ZeroDivisionError αν δεν υπάρχουν συναλλαγές
```

**Λύση:** Ελέγχετε πάντα πρώτα το deals_count
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**Λάθος 3: Αναμονή ότι υπάρχουν ιστορικά δεδομένα**
```python
# Ερώτηση για ημερομηνία πριν την ύπαρξη του λογαριασμού
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# Επιστρέφει όλα μηδενικά, όχι σφάλμα
```

**Λύση:** Ελέγξτε αν υπάρχουν δεδομένα
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("Καμία συναλλαγή αυτή την ημερομηνία")
```

---

## Συμβουλές

**Συμβουλή 1: Βοηθητική συνάρτηση υπολογισμού καθαρού κέρδους**
```python
def calculate_net(stats):
    """Υπολογισμός καθαρού κέρδους από το DailyStats."""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"Καθαρό κέρδος: ${net:.2f}")
```

**Συμβουλή 2: Εβδομαδιαία σύνοψη**
```python
from datetime import date, timedelta

async def weekly_summary():
    """Συγκέντρωση εβδομαδιαίων στατιστικών."""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # Λήψη των τελευταίων 7 ημερών
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print(f"Εβδομαδιαία σύνοψη:")
    print(f"  Σύνολο συναλλαγών: {total_deals}")
    print(f"  Συνολικός όγκος: {total_volume} lots")
    print(f"  Καθαρό κέρδος: ${net_profit:.2f}")
```

**Συμβουλή 3: Υπολογισμός profit factor**
```python
async def profit_factor():
    """Υπολογισμός του profit factor (μικτό κέρδος / μικτή ζημία)."""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # Λήψη αυτού του μήνα
    for i in range(30):
        target = date.today() - timedelta(days=i)
        deals = await sugar.get_deals(Period.CUSTOM, target, target)

        for deal in deals:
            if deal.profit > 0:
                gross_profit += deal.profit
            else:
                gross_loss += abs(deal.profit)

    if gross_loss > 0:
        pf = gross_profit / gross_loss
        print(f"Profit Factor: {pf:.2f}")
    else:
        print("Καμία ζημιογόνα συναλλαγή")
```

---

## 📚 Δείτε επίσης

- [get_deals](get_deals.md) - Λήψη ιστορικών συναλλαγών
- [get_profit](get_profit.md) - Λήψη μικτού κέρδους για περίοδο
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Floating κέρδος
