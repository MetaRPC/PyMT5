# Λήψη ιστορικών συναλλαγών (`get_deals`)

> **Μέθοδος Sugar:** Ανακτά τις κλεισμένες θέσεις (deals) για καθορισμένη χρονική περίοδο.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.get_deals(period, from_date, to_date)`
* **Επιστρέφει:** Λίστα αντικειμένων κλεισμένων θέσεων
* **Επίπεδο:** HIGH (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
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
| `List` | Λίστα αντικειμένων κλεισμένων θέσεων (κενή λίστα αν δεν υπάρχουν συναλλαγές) |

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Λαμβάνει τις κλεισμένες θέσεις από το ιστορικό
- Υποστηρίζει προκαθορισμένες περιόδους μέσω του enum Period
- Επιστρέφει πλήρεις λεπτομέρειες θέσης (ticket, symbol, profit, commission, swap κ.λπ.)
- Λαμβάνει έως 10.000 θέσεις ανά αίτημα

**Βασικές συμπεριφορές:**

- Χρησιμοποιεί το positions_history (περιλαμβάνει profit/commission/swap)
- Ταξινομημένο κατά αύξουσα ώρα ανοίγματος
- Επιστρέφει κενή λίστα αν δεν υπάρχουν συναλλαγές
- Η περίοδος CUSTOM απαιτεί from_date και to_date

---

## ⚡ Τι συμβαίνει εσωτερικά

```
MT5Sugar.get_deals()
    ↓ μετατρέπει την περίοδο σε εύρος datetime
MT5Sugar._get_period_range()
    ↓ καλεί
MT5Service.get_positions_history()
    ↓ καλεί
MT5Account.positions_history()
    ↓ gRPC protobuf
AccountHelperService.PositionsHistory()
    ↓ terminal MT5
```

**Αλυσίδα κλήσεων:**

1. Το Sugar μετατρέπει το enum Period σε εύρος datetime
2. Το Sugar καλεί το Service.get_positions_history() με το εύρος ημερομηνιών
3. Το Service προωθεί στο Account.positions_history()
4. Το Account στέλνει αίτημα gRPC στο terminal
5. Επιστρέφει λίστα history_positions (έως 10.000)

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## Βοηθητικές μέθοδοι

Όλες αυτές οι μέθοδοι καλούν εσωτερικά το `get_deals()` με διαφορετικές περιόδους:

```python
# Συναλλαγές της σημερινής ημέρας
deals = await sugar.get_deals_today()
# Ίδιο με: await sugar.get_deals(Period.TODAY)

# Συναλλαγές της χθεσινής ημέρας
deals = await sugar.get_deals_yesterday()
# Ίδιο με: await sugar.get_deals(Period.YESTERDAY)

# Συναλλαγές αυτής της εβδομάδας (Δευτέρα έως σήμερα)
deals = await sugar.get_deals_this_week()
# Ίδιο με: await sugar.get_deals(Period.THIS_WEEK)

# Συναλλαγές αυτού του μήνα
deals = await sugar.get_deals_this_month()
# Ίδιο με: await sugar.get_deals(Period.THIS_MONTH)

# Προσαρμοσμένο εύρος ημερομηνιών
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# Ίδιο με: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε το `get_deals()` όταν:**

- Αναλύετε το ιστορικό trading
- Υπολογίζετε στατιστικά (win rate, μέσο κέρδος κ.λπ.)
- Εξετάζετε παλιές συναλλαγές
- Δημιουργείτε ημερολόγιο trading

**Μην το χρησιμοποιείτε όταν:**

- Χρειάζεστε μόνο το σύνολο κέρδους (χρησιμοποιήστε το `get_profit()`)
- Χρειάζεστε τρέχουσες ανοιχτές θέσεις (χρησιμοποιήστε το `get_open_positions()`)
- Χρειάζεστε δεδομένα σε πραγματικό χρόνο (αυτό είναι ιστορικό)

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Συναλλαγές της σημερινής ημέρας

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def todays_deals():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Λήψη των συναλλαγών της σημερινής ημέρας
    deals = await sugar.get_deals(Period.TODAY)
    # Ή: deals = await sugar.get_deals_today()

    print(f"Συναλλαγές σήμερα: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lots, "
              f"Κέρδος: ${deal.profit:.2f}")

# Έξοδος:
# Συναλλαγές σήμερα: 5
# #123456: EURUSD 0.1 lots, Κέρδος: $12.50
# #123457: GBPUSD 0.05 lots, Κέρδος: -$3.20
```

### Παράδειγμα 2: Απόδοση αυτής της εβδομάδας

```python
from datetime import date

async def weekly_performance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Λήψη των συναλλαγών αυτής της εβδομάδας
    deals = await sugar.get_deals_this_week()

    if deals:
        # Υπολογισμός στατιστικών
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print(f"Απόδοση αυτής της εβδομάδας:")
        print(f"  Σύνολο συναλλαγών: {total_trades}")
        print(f"  Win rate: {win_rate:.1f}%")
        print(f"  Συνολικό P&L: ${total_profit:.2f}")
```

### Παράδειγμα 3: Ανάλυση προσαρμοσμένου εύρους ημερομηνιών

```python
from datetime import date

async def january_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Λήψη συναλλαγών Ιανουαρίου 2024
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # Ή: deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # Ανάλυση ανά σύμβολο
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("Ιανουάριος 2024 ανά σύμβολο:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: {len(symbol_deals)} συναλλαγές, ${profit:.2f}")
```

---

## Συνήθη λάθη

**Λάθος 1: Λείπουν τα from_date/to_date για την περίοδο CUSTOM**
```python
# ΣΦΑΛΜΑ: Το CUSTOM απαιτεί ημερομηνίες
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```

**Λύση:** Παρέχετε πάντα ημερομηνίες για το CUSTOM
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**Λάθος 2: Υπόθεση ότι η λίστα δεν είναι ποτέ κενή**
```python
# ΣΦΑΛΜΑ: Καταρρέει αν δεν υπάρχουν συναλλαγές
deals = await sugar.get_deals_today()
first_deal = deals[0]  # IndexError αν είναι κενή
```

**Λύση:** Ελέγξτε αν η λίστα είναι κενή
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("Καμία συναλλαγή σήμερα")
```

**Λάθος 3: Υπέρβαση του ορίου των 10.000 θέσεων**
```python
# Λήψη συναλλαγών για ολόκληρο το έτος
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# Επιστρέφει έως 10.000 θέσεις
```

**Λύση:** Διαιρέστε τα μεγάλα εύρη ημερομηνιών
```python
# Λήψη συναλλαγών μήνα προς μήνα για μεγάλα εύρη
from datetime import date, timedelta

all_deals = []
start = date(2023, 1, 1)
end = date(2023, 12, 31)

current = start
while current <= end:
    month_end = min(current.replace(day=28) + timedelta(days=4), end)
    month_end = month_end.replace(day=1) - timedelta(days=1)

    deals = await sugar.get_deals(Period.CUSTOM, current, month_end)
    all_deals.extend(deals)

    current = month_end + timedelta(days=1)
```

---

## Συμβουλές

**Συμβουλή 1: Υπολογισμός win rate**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"Win rate: {win_rate:.1f}%")
```

**Συμβουλή 2: Εύρεση της καλύτερης/χειρότερης συναλλαγής**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"Καλύτερη συναλλαγή: #{best.ticket} ${best.profit:.2f}")
    print(f"Χειρότερη συναλλαγή: #{worst.ticket} ${worst.profit:.2f}")
```

**Συμβουλή 3: Μέσο κέρδος ανά συναλλαγή**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"Μέσος όρος ανά συναλλαγή: ${avg_profit:.2f}")
```

---

## 📚 Δείτε επίσης

- [get_profit](get_profit.md) - Λήψη συνολικού κέρδους για περίοδο
- [get_daily_stats](get_daily_stats.md) - Πλήρη ημερήσια στατιστικά
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) - Τρέχουσες θέσεις
