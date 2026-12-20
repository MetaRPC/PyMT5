# Κλείσιμο όλων των θέσεων (`close_all_positions`)

> **Μέθοδος Sugar:** Κλείνει όλες τις ανοιχτές θέσεις, προαιρετικά με φιλτράρισμα ανά σύμβολο.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **Επιστρέφει:** Αριθμός θέσεων που έκλεισαν (`int`)
* **Επίπεδο:** HIGH (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Παράμετροι εισόδου

| Παράμετρος | Τύπος | Υποχρεωτικό | Προεπιλογή | Περιγραφή |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Όχι | `None` | Αν οριστεί, κλείνει μόνο τις θέσεις αυτού του συμβόλου |

---

## Τιμή επιστροφής

| Τύπος | Περιγραφή |
|------|-------------|
| `int` | Αριθμός θέσεων που έκλεισαν με επιτυχία |

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Λαμβάνει όλες τις ανοιχτές θέσεις από το terminal
- Κλείνει κάθε θέση μία προς μία
- Προαιρετικά φιλτράρει ανά σύμβολο
- Συνεχίζει το κλείσιμο ακόμη κι αν κάποιες αποτύχουν

**Βασικές συμπεριφορές:**

- Επιστρέφει το πλήθος των θέσεων που έκλεισαν με επιτυχία
- Φιλτράρει ανά σύμβολο αν δοθεί
- Συνεχίζει σε μεμονωμένες αποτυχίες (το σφάλμα καταγράφεται)
- Ασφαλές για κενή λίστα θέσεων (επιστρέφει 0)

---

## ⚡ Τι συμβαίνει εσωτερικά

```
MT5Sugar.close_all_positions()
    ↓ λαμβάνει όλες τις θέσεις
MT5Service.get_opened_orders()
    ↓ επαναλαμβάνει και κλείνει κάθε μία
MT5Sugar.close_position() (για κάθε μία)
    ↓ καλεί
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ terminal MT5
```

**Αλυσίδα κλήσεων:**

1. Το Sugar καλεί το Service.get_opened_orders() για να λάβει όλες τις θέσεις
2. Το Sugar επαναλαμβάνει τη λίστα position_infos
3. Αν δοθεί φίλτρο συμβόλου, παραλείπει τις θέσεις που δεν ταιριάζουν με το σύμβολο
4. Για κάθε θέση, καλεί εσωτερικά το close_position()
5. Μετρά τα επιτυχή κλεισίματα (όπου το close_position επέστρεψε True)
6. Συνεχίζει ακόμη κι αν κάποια κλεισίματα αποτύχουν (καταγράφει το σφάλμα)
7. Επιστρέφει το συνολικό πλήθος των επιτυχών κλεισιμάτων

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- Εσωτερικό κλείσιμο: `src/pymt5/mt5_sugar.py:1141`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε το `close_all_positions()` όταν:**

- Εκκαθάριση στο τέλος της ημέρας/συνεδρίας trading
- Έκτακτη έξοδος από όλες τις θέσεις
- Επαναφορά ή επανεκκίνηση στρατηγικής
- Διαχείριση κινδύνου σε επίπεδο λογαριασμού

**Μην το χρησιμοποιείτε όταν:**

- Θέλετε να κλείσετε συγκεκριμένη θέση (χρησιμοποιήστε το `close_position()`)
- Χρειάζεστε μερικά κλεισίματα (χρησιμοποιήστε το `close_position_partial()`)
- Θέλετε να κρατήσετε κάποιες θέσεις ανοιχτές

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Κλείσιμο όλων των θέσεων (χωρίς φίλτρο)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Άνοιγμα αρκετών θέσεων
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"Ανοιχτές θέσεις: #{ticket1}, #{ticket2}, #{ticket3}")

    # Κλείσιμο όλων των θέσεων
    closed_count = await sugar.close_all_positions()

    print(f"Έκλεισαν {closed_count} θέσεις")

# Έξοδος:
# Ανοιχτές θέσεις: #123456, #123457, #123458
# Έκλεισαν 3 θέσεις
```

### Παράδειγμα 2: Κλείσιμο θέσεων συγκεκριμένου συμβόλου

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Άνοιγμα θέσεων σε διαφορετικά σύμβολα
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # Κλείσιμο μόνο των θέσεων EURUSD
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"Έκλεισαν {eurusd_closed} θέσεις EURUSD")
    print("Η θέση GBPUSD παραμένει ανοιχτή")

# Έξοδος:
# Έκλεισαν 2 θέσεις EURUSD
# Η θέση GBPUSD παραμένει ανοιχτή
```

### Παράδειγμα 3: Εκκαθάριση στο τέλος της ημέρας

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Λογική trading κατά τη διάρκεια της ημέρας...
    # (άνοιγμα θέσεων, παρακολούθηση κ.λπ.)

    # Στις 5 μ.μ., κλείσιμο όλων των θέσεων
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 5:00 μ.μ.

        if now >= close_time:
            print("Τέλος ημέρας - κλείσιμο όλων των θέσεων")

            closed_count = await sugar.close_all_positions()
            print(f"Έκλεισαν {closed_count} θέσεις")

            # Εμφάνιση τελικού υπολοίπου
            balance = await sugar.get_balance()
            print(f"Τελικό υπόλοιπο: ${balance}")

            break

        await asyncio.sleep(60)  # Έλεγχος κάθε λεπτό
```

---

## Συνήθη λάθη

**Λάθος 1: Αναμονή ότι θα κλείσουν όλες οι θέσεις**
```python
# Κάποιες θέσεις μπορεί να μην κλείσουν
closed = await sugar.close_all_positions()

# Αν είχατε 5 θέσεις, το closed μπορεί να είναι 4 ή 3
# (κάποιες μπορεί να αποτύχουν λόγω συνθηκών αγοράς κ.λπ.)
```

**Λύση:** Ελέγξτε την τιμή επιστροφής και επιβεβαιώστε
```python
# Λήψη πλήθους πριν το κλείσιμο
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# Κλείσιμο όλων
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"Προσοχή: Έκλεισαν μόνο {closed_count}/{initial_count}")
    # Επανάληψη ή διερεύνηση
```

**Λάθος 2: Κλείσιμο θέσεων με εκκρεμείς εντολές**
```python
# Το close_all_positions() κλείνει μόνο ΘΕΣΕΙΣ, όχι ΕΚΚΡΕΜΕΙΣ ΕΝΤΟΛΕΣ
await sugar.buy_limit(price=1.0840)  # Εκκρεμής εντολή
await sugar.buy_market()              # Ανοιχτή θέση

closed = await sugar.close_all_positions()  # Κλείνει μόνο τη θέση
# Η εκκρεμής εντολή παραμένει ενεργή!
```

**Λύση:** Ακυρώστε τις εκκρεμείς εντολές ξεχωριστά
```python
# Κλείσιμο θέσεων
await sugar.close_all_positions()

# Σημείωση: το close_all_positions() κλείνει μόνο ανοιχτές θέσεις· οι εκκρεμείς εντολές
# δεν επηρεάζονται και πρέπει να ακυρωθούν μέσω του επιπέδου service/account.
```

**Λάθος 3: Μη διαχείριση μερικών αποτυχιών**
```python
# Αν αποτύχει 1 στις 5, μπορεί να μην το προσέξετε
closed = await sugar.close_all_positions()
# Συνεχίζει σιωπηλά, επιστρέφει 4 αντί για 5
```

**Λύση:** Καταγράψτε και ελέγξτε
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"Απέτυχε το κλείσιμο {initial - closed} θέσεων")

    # Ελέγξτε ποιες θέσεις παραμένουν
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"Η θέση #{pos.ticket} παραμένει ανοιχτή")
```

---

## Συμβουλές

**Συμβουλή 1: Λάβετε το συνολικό κέρδος πριν το κλείσιμο**
```python
# Έλεγχος συνολικού κέρδους/ζημίας πριν το κλείσιμο όλων
total_profit = await sugar.get_floating_profit()

print(f"Συνολικό P&L: ${total_profit:.2f}")

# Κλείσιμο όλων των θέσεων
closed = await sugar.close_all_positions()

print(f"Έκλεισαν {closed} θέσεις με P&L ${total_profit:.2f}")
```

**Συμβουλή 2: Κλείσιμο ανά σύμβολο με τη σειρά**
```python
# Κλείσιμο θέσεων ανά σύμβολο για καλύτερο έλεγχο
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: έκλεισαν {count} θέσεις")
    total_closed += count

print(f"Σύνολο που έκλεισαν: {total_closed}")
```

**Συμβουλή 3: Επανάληψη σε μερική αποτυχία**
```python
# Επανάληψη κλεισίματος των υπόλοιπων θέσεων
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("Έκλεισαν όλες οι θέσεις")
        break

    print(f"Προσπάθεια {attempt + 1}: Κλείσιμο {remaining} θέσεων")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("Έκλεισαν όλες οι θέσεις")
        break

    await asyncio.sleep(2)  # Αναμονή πριν την επανάληψη
```

---

## 📚 Δείτε επίσης

- [close_position](close_position.md) - Κλείσιμο συγκεκριμένης θέσης ανά ticket
- [close_position_partial](close_position_partial.md) - Μερικό κλείσιμο θέσης
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - Λήψη συνολικού μη πραγματοποιημένου κέρδους
