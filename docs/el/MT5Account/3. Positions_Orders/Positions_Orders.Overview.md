# MT5Account - Θέσεις & Εντολές - Επισκόπηση

> Διαχειριστείτε ανοιχτές θέσεις, εκκρεμείς εντολές και ιστορικά δεδομένα συναλλαγών. Αναζητήστε τιμές tick και αναλύστε την απόδοση των συναλλαγών.

## 📁 Τι βρίσκεται εδώ

* **[positions_total](./positions_total.md)** - **μόνο το πλήθος** των ανοιχτών θέσεων (ελαφρύς έλεγχος).
* **[opened_orders](./opened_orders.md)** - **πλήρεις λεπτομέρειες** όλων των εκκρεμών εντολών και ανοιχτών θέσεων.
* **[opened_orders_tickets](./opened_orders_tickets.md)** - **μόνο τα αναγνωριστικά ticket** των ανοιχτών εντολών/θέσεων (ελαφρύτερο από τις πλήρεις λεπτομέρειες).
* **[order_history](./order_history.md)** - **ιστορικές εντολές και συναλλαγές** εντός χρονικού διαστήματος με σελιδοποίηση.
* **[positions_history](./positions_history.md)** - **ιστορικές κλειστές θέσεις** φιλτραρισμένες κατά χρόνο ανοίγματος.
* **[tick_value_with_size](./tick_value_with_size.md)** - **τιμές tick και μεγέθη συμβολαίου** για πολλαπλά σύμβολα (για υπολογισμό P&L).

---

## 📚 Βήμα προς βήμα οδηγοί

Θέλετε λεπτομερείς εξηγήσεις με ανάλυση του κώδικα γραμμή προς γραμμή; Δείτε αυτούς τους οδηγούς:

* **[positions_total - Πώς λειτουργεί](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - Πώς λειτουργεί](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - Πώς λειτουργεί](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - Πώς λειτουργεί](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history - Πώς λειτουργεί](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - Πώς λειτουργεί](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 Με απλά λόγια

* **positions_total** - γρήγορη **καταμέτρηση** του πόσες θέσεις είναι ανοιχτές (χωρίς λεπτομέρειες).
* **opened_orders** - λάβετε **πλήρες στιγμιότυπο** όλων των εκκρεμών εντολών και ανοιχτών θέσεων.
* **opened_orders_tickets** - λάβετε **μόνο τα αναγνωριστικά ticket** (πιο αποδοτικό από τις πλήρεις λεπτομέρειες).
* **order_history** - λάβετε **παλαιότερες εντολές/συναλλαγές** εντός ενός διαστήματος ημερομηνιών.
* **positions_history** - λάβετε **κλειστές θέσεις** με δεδομένα κέρδους/ζημίας.
* **tick_value_with_size** - λάβετε **τιμές tick** για τον υπολογισμό του κέρδους ανά pip.

> Πρακτικός κανόνας: χρειάζεστε **μόνο το πλήθος** - `positions_total()`; χρειάζεστε **αναγνωριστικά ticket** - `opened_orders_tickets()`; χρειάζεστε **πλήρεις λεπτομέρειες** - `opened_orders()`; χρειάζεστε **ιστορικό** - `order_history()` ή `positions_history()`.

---

## Γρήγορη επιλογή

| Αν χρειάζεστε                                         | Χρησιμοποιήστε            | Επιστρέφει                 | Βασικά δεδομένα εισόδου              |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Πλήθος ανοιχτών θέσεων                                | `positions_total`         | PositionsTotalData (πλήθος)| *(κανένα)*                          |
| Πλήρεις λεπτομέρειες ανοιχτών εντολών/θέσεων          | `opened_orders`           | OpenedOrdersData (λίστες)  | Λειτουργία ταξινόμησης (προαιρετικό)|
| Μόνο τα αναγνωριστικά ticket των ανοιχτών στοιχείων   | `opened_orders_tickets`   | Λίστες αναγνωριστικών ticket| *(κανένα)*                         |
| Ιστορικές εντολές εντός χρονικού διαστήματος          | `order_history`           | OrdersHistoryData          | from_dt, to_dt, λειτουργία ταξινόμησης, σελίδα |
| Ιστορικές κλειστές θέσεις                             | `positions_history`       | PositionsHistoryData       | sort_type, διάστημα χρόνου ανοίγματος, σελίδα |
| Τιμές tick και μεγέθη συμβολαίου                      | `tick_value_with_size`    | TickValueWithSizeData      | Λίστα ονομάτων συμβόλων              |

---

## ℹ️ Διασταυρούμενες αναφορές & παγίδες

* **positions_total** - ο ταχύτερος τρόπος να ελέγξετε αν υπάρχουν θέσεις (μόνο πλήθος, χωρίς λεπτομέρειες).
* **opened_orders vs opened_orders_tickets** - χρησιμοποιήστε την έκδοση με tickets για ελαφρύτερο φορτίο όταν χρειάζεστε μόνο τα IDs.
* **order_history vs positions_history** - το order_history λαμβάνει εντολές/συναλλαγές· το positions_history λαμβάνει κλειστές θέσεις.
* **Σελιδοποίηση** - τα order_history και positions_history υποστηρίζουν σελιδοποίηση για μεγάλα σύνολα δεδομένων (χρησιμοποιήστε τις παραμέτρους page και size).
* **Φίλτρα χρόνου** - το order_history χρησιμοποιεί τον χρόνο κλεισίματος· το positions_history χρησιμοποιεί τον χρόνο ανοίγματος.
* **Τιμή tick** - απαιτείται για τον υπολογισμό του P&L ανά pip/tick· πολλαπλασιάστε την με την κίνηση σε pips και το μέγεθος του lot.
* **Μέγεθος συμβολαίου** - συνήθως 100.000 για τα κύρια ζεύγη forex, 100 για τα μέταλλα (ποικίλλει ανά σύμβολο).

---

## 🟢 Ελάχιστα αποσπάσματα

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Λήψη του πλήθους των ανοιχτών θέσεων
data = await account.positions_total()
print(f"Ανοιχτές θέσεις: {data.total_positions}")
```

```python
# Λήψη όλων των ανοιχτών εντολών και θέσεων
data = await account.opened_orders()

print(f"Εκκρεμείς εντολές: {len(data.opened_orders)}")
print(f"Ανοιχτές θέσεις: {len(data.position_infos)}")

# Εμφάνιση των θέσεων
for pos in data.position_infos:
    print(f"Θέση #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# Λήψη μόνο των αναγνωριστικών ticket (ελαφρύ)
data = await account.opened_orders_tickets()

print(f"Tickets εντολών: {data.opened_orders_tickets}")
print(f"Tickets θέσεων: {data.opened_position_tickets}")
```

```python
# Λήψη του ιστορικού εντολών των τελευταίων 7 ημερών
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"Συνολικές εντολές: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"Συναλλαγή: ${item.history_deal.profit:.2f}")
```

```python
# Λήψη των κλειστών θέσεων των τελευταίων 30 ημερών
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"Κλειστές θέσεις: {len(data.history_positions)}")
print(f"Συνολικό κέρδος: ${total_profit:+.2f}")
```

```python
# Λήψη των τιμών tick για σύμβολα
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: Τιμή tick=${info.TradeTickValue:.2f}, "
          f"Μέγεθος συμβολαίου={info.TradeContractSize:.0f}")
```

```python
# Έλεγχος αν μπορεί να ανοιχτεί νέα θέση (όριο θέσεων)
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[WARNING] Επιτεύχθηκε το όριο θέσεων!")
else:
    print(f"[OK] Μπορείτε να ανοίξετε {max_positions - data.total_positions} ακόμη θέση(εις)")
```

```python
# Υπολογισμός του συνολικού κυμαινόμενου P&L
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"Συνολικό κυμαινόμενο P&L: ${total_profit:+.2f}")

if total_profit < 0:
    print("[WARNING] Ο λογαριασμός βρίσκεται σε drawdown")
```

```python
# Παρακολούθηση για νέες θέσεις
async def monitor_positions(interval: float = 5.0):
    """Παρακολούθηση των αλλαγών στις θέσεις"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] Νέα θέση: #{ticket}")
        for ticket in closed:
            print(f"[-] Κλειστή θέση: #{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# Ανάλυση της απόδοσης των συναλλαγών
async def analyze_performance(days: int = 30):
    """Ανάλυση της απόδοσης των συναλλαγών για τις τελευταίες N ημέρες"""
    to_dt = datetime.now(timezone.utc)
    from_dt = to_dt - timedelta(days=days)

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = sum(1 for pos in data.history_positions if pos.profit > 0)
    losses = sum(1 for pos in data.history_positions if pos.profit < 0)
    total = wins + losses

    win_rate = (wins / total * 100) if total > 0 else 0
    total_profit = sum(pos.profit for pos in data.history_positions)

    print(f"\nΑπόδοση (τελευταίες {days} ημέρες):")
    print(f"  Σύνολο συναλλαγών: {total}")
    print(f"  Κερδοφόρες: {wins} ({win_rate:.1f}%)")
    print(f"  Ζημιογόνες: {losses}")
    print(f"  Καθαρό κέρδος: ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# Υπολογισμός του κέρδους ανά pip για τον καθορισμό του μεγέθους της θέσης
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """Υπολογισμός του μεγέθους της θέσης με βάση τον κίνδυνο"""
    # Λήψη της τιμής tick
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"Το σύμβολο {symbol} δεν βρέθηκε")

    info = data.symbol_tick_size_infos[0]

    # Υποθέτοντας 1 lot
    profit_per_pip = info.TradeTickValue * 10  # 10 ticks ανά pip

    # Υπολογισμός του μεγέθους του lot
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"Καθορισμός μεγέθους θέσης για {symbol}:")
    print(f"  Κίνδυνος: ${risk_amount:.2f}")
    print(f"  SL: {sl_pips} pips")
    print(f"  Μέγεθος lot: {lots:.2f}")

    return lots

# Χρήση:
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 Δείτε επίσης

* **Πληροφορίες λογαριασμού:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - λήψη υπολοίπου, equity και μόχλευσης λογαριασμού
* **Πληροφορίες συμβόλων:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - λήψη τιμών και παραμέτρων συμβόλων
* **Λειτουργίες συναλλαγών:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - τοποθέτηση και διαχείριση συναλλαγών
