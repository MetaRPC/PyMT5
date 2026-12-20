# Λήψη ιστορικού κέρδους (`get_profit`)

> **Μέθοδος Sugar:** Υπολογίζει το συνολικό πραγματοποιημένο κέρδος/ζημία για καθορισμένη χρονική περίοδο.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.get_profit(period, from_date, to_date)`
* **Επιστρέφει:** Συνολικό κέρδος ως float
* **Επίπεδο:** HIGH (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
```

---

## 🔽 Παράμετροι εισόδου

| Παράμετρος | Τύπος | Υποχρεωτικό | Προεπιλογή | Περιγραφή |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | Όχι | `Period.TODAY` | Enum χρονικής περιόδου (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | Όχι | `None` | Ημερομηνία έναρξης (απαιτείται αν period=CUSTOM) |
| `to_date` | `Optional[date]` | Όχι | `None` | Ημερομηνία λήξης (απαιτείται αν period=CUSTOM) |

---

## Τιμή επιστροφής

| Τύπος | Περιγραφή |
|------|-------------|
| `float` | Συνολικό πραγματοποιημένο κέρδος/ζημία στο νόμισμα του λογαριασμού (θετικό = κέρδος, αρνητικό = ζημία) |

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Λαμβάνει τις κλεισμένες θέσεις για την περίοδο
- Αθροίζει το πεδίο profit από όλες τις συναλλαγές
- Επιστρέφει το συνολικό πραγματοποιημένο P&L
- Επιστρέφει 0.0 αν δεν υπάρχουν συναλλαγές

**Βασικές συμπεριφορές:**

- Μόνο κλεισμένες θέσεις (πραγματοποιημένο κέρδος)
- Περιλαμβάνει κέρδη και ζημίες
- ΔΕΝ αφαιρεί προμήθεια/swap (χρησιμοποιήστε το `get_daily_stats` για καθαρό)
- Επιστρέφει 0.0 αν δεν υπάρχουν συναλλαγές (όχι None)

---

## ⚡ Τι συμβαίνει εσωτερικά

```
MT5Sugar.get_profit()
    ↓ καλεί
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ αθροίζει order.profit για όλες τις συναλλαγές
    ↓ επιστρέφει το σύνολο
```

**Αλυσίδα κλήσεων:**

1. Το Sugar καλεί το get_deals() για να λάβει τις θέσεις
2. Το Sugar αθροίζει το πεδίο order.profit από όλες τις θέσεις
3. Επιστρέφει το συνολικό άθροισμα

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- Καλεί το get_deals: `src/pymt5/mt5_sugar.py:1437`

---

## Βοηθητικές μέθοδοι

Όλες αυτές οι μέθοδοι καλούν εσωτερικά το `get_profit()` με διαφορετικές περιόδους:

```python
# Κέρδος της σημερινής ημέρας
profit = await sugar.get_profit_today()
# Ίδιο με: await sugar.get_profit(Period.TODAY)

# Κέρδος αυτής της εβδομάδας (Δευτέρα έως σήμερα)
profit = await sugar.get_profit_this_week()
# Ίδιο με: await sugar.get_profit(Period.THIS_WEEK)

# Κέρδος αυτού του μήνα
profit = await sugar.get_profit_this_month()
# Ίδιο με: await sugar.get_profit(Period.THIS_MONTH)

# Προσαρμοσμένο εύρος ημερομηνιών
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε το `get_profit()` όταν:**

- Γρήγορος έλεγχος κέρδους για περίοδο
- Παρακολούθηση ημερήσιας/εβδομαδιαίας/μηνιαίας απόδοσης
- Σύγκριση κερδοφορίας μεταξύ περιόδων
- Αναφορές απόδοσης

**Μην το χρησιμοποιείτε όταν:**

- Χρειάζεστε λεπτομέρειες συναλλαγών (χρησιμοποιήστε το `get_deals()`)
- Χρειάζεστε ανάλυση προμήθειας/swap (χρησιμοποιήστε το `get_daily_stats()`)
- Χρειάζεστε floating κέρδος (χρησιμοποιήστε το `get_total_profit()`)

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Απόδοση της σημερινής ημέρας

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def daily_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Λήψη του κέρδους της σημερινής ημέρας
    profit = await sugar.get_profit(Period.TODAY)
    # Ή: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"Κέρδος σήμερα: ${profit:.2f}")
    elif profit < 0:
        print(f"Ζημία σήμερα: ${abs(profit):.2f}")
    else:
        print("Breakeven ή καμία συναλλαγή σήμερα")

# Έξοδος:
# Κέρδος σήμερα: $125.50
```

### Παράδειγμα 2: Παρακολούθηση εβδομαδιαίας προόδου

```python
async def weekly_progress():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Λήψη του κέρδους αυτής της εβδομάδας
    weekly = await sugar.get_profit_this_week()

    # Λήψη υπολοίπου για υπολογισμό ποσοστού
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"Απόδοση αυτής της εβδομάδας:")
    print(f"  Κέρδος: ${weekly:.2f}")
    print(f"  Απόδοση: {weekly_pct:+.2f}%")
```

### Παράδειγμα 3: Μηνιαία σύγκριση

```python
from datetime import date

async def compare_months():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Σύγκριση των τελευταίων 3 μηνών
    months = [
        ("Ιανουάριος", date(2024, 1, 1), date(2024, 1, 31)),
        ("Φεβρουάριος", date(2024, 2, 1), date(2024, 2, 29)),
        ("Μάρτιος", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("Μηνιαία απόδοση:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")

# Έξοδος:
# Μηνιαία απόδοση:
#   Ιανουάριος: $+250.30
#   Φεβρουάριος: $-45.20
#   Μάρτιος: $+180.50
```

---

## Συνήθη λάθη

**Λάθος 1: Σύγχυση με το floating κέρδος**
```python
# get_profit() = ΠΡΑΓΜΑΤΟΠΟΙΗΜΕΝΟ κέρδος (κλεισμένες θέσεις)
realized = await sugar.get_profit_today()

# get_total_profit() = FLOATING κέρδος (ανοιχτές θέσεις)
floating = await sugar.get_total_profit()

# Είναι διαφορετικά!
print(f"Πραγματοποιημένο: ${realized:.2f}")
print(f"Floating: ${floating:.2f}")
```

**Λάθος 2: Αναμονή None αντί για 0**
```python
# Επιστρέφει 0.0 αν δεν υπάρχουν συναλλαγές, όχι None
profit = await sugar.get_profit_today()

if profit:  # το 0.0 είναι falsy, αλλά έγκυρο
    print("Υπήρξε κέρδος/ζημία")
```

**Λύση:** Συγκρίνετε ρητά
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"Κέρδος: ${profit:.2f}")
elif profit < 0:
    print(f"Ζημία: ${abs(profit):.2f}")
else:
    print("Καμία συναλλαγή ή breakeven")
```

**Λάθος 3: Μη συνυπολογισμός προμήθειας/swap**
```python
# Το get_profit() αθροίζει μόνο το πεδίο order.profit
# Δεν αφαιρεί ξεχωριστά την προμήθεια και το swap
profit = await sugar.get_profit_today()
# Αυτό είναι μικτό κέρδος, όχι καθαρό
```

**Λύση:** Χρησιμοποιήστε το get_daily_stats για ανάλυση
```python
stats = await sugar.get_daily_stats()
print(f"Μικτό κέρδος: ${stats.total_profit:.2f}")
print(f"Προμήθεια: ${stats.total_commission:.2f}")
print(f"Swap: ${stats.total_swap:.2f}")
print(f"Καθαρό κέρδος: ${stats.net_profit:.2f}")
```

---

## Συμβουλές

**Συμβουλή 1: Ημερήσιος στόχος κέρδους**
```python
# Ορισμός ημερήσιου στόχου κέρδους
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"Ο στόχος επιτεύχθηκε: ${profit:.2f}")

    # Διακοπή του trading για την ημέρα
    await sugar.close_all_positions()
```

**Συμβουλή 2: Σύγκριση σήμερα με χθες**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"Σήμερα: ${today:.2f}")
print(f"Χθες: ${yesterday:.2f}")
print(f"Μεταβολή: ${change:+.2f}")
```

**Συμβουλή 3: Κέρδος ανά ημέρα της εβδομάδας**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """Υπολογισμός μέσου κέρδους ανά ημέρα της εβδομάδας."""
    from collections import defaultdict

    # Λήψη των δεδομένων του τελευταίου μήνα
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.time_open.weekday()  # 0=Δευ, 6=Κυρ
        by_weekday[weekday].append(deal.profit)

    days = ['Δευ', 'Τρί', 'Τετ', 'Πέμ', 'Παρ', 'Σάβ', 'Κυρ']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day}: ${avg:.2f} μέσος όρος")
```

---

## 📚 Δείτε επίσης

- [get_deals](get_deals.md) - Λήψη ιστορικών συναλλαγών (θέσεων)
- [get_daily_stats](get_daily_stats.md) - Πλήρη ημερήσια στατιστικά με προμήθεια/swap
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Floating κέρδος (ανοιχτές θέσεις)
