# Λήψη όλων των ανοιχτών θέσεων (`get_open_positions`)

> **Μέθοδος Sugar:** Επιστρέφει λίστα με όλες τις ανοιχτές θέσεις εκείνη τη στιγμή.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.get_open_positions()`
* **Επιστρέφει:** Λίστα αντικειμένων θέσης
* **Επίπεδο:** HIGH (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def get_open_positions(self)
```

---

## 🔽 Παράμετροι εισόδου

Καμία

---

## Τιμή επιστροφής

| Τύπος | Περιγραφή |
|------|-------------|
| `list[PositionInfo]` | Λίστα όλων των ανοιχτών θέσεων (κενή λίστα αν δεν υπάρχει καμία) |

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Λαμβάνει όλες τις ανοιχτές θέσεις εκείνη τη στιγμή από το terminal
- Επιστρέφει ως λίστα Python
- Κάθε θέση περιέχει πλήρεις πληροφορίες (ticket, symbol, volume, profit κ.λπ.)
- Επιστρέφει κενή λίστα αν δεν υπάρχουν ανοιχτές θέσεις

**Βασικές συμπεριφορές:**

- Επιστρέφει πραγματικά αντικείμενα θέσης (όχι σύνοψη)
- Η λίστα μπορεί να είναι κενή (καμία θέση)
- Κάθε θέση έχει: ticket, symbol, type, volume, price_open, profit, sl, tp κ.λπ.
- Ταξινομημένη με το προεπιλεγμένο sort mode (0)

---

## ⚡ Τι συμβαίνει εσωτερικά

```
MT5Sugar.get_open_positions()
    ↓ καλεί
MT5Service.get_opened_orders(sort_mode=0)
    ↓ καλεί
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ terminal MT5
    ↓ επιστρέφει τη λίστα position_infos
```

**Αλυσίδα κλήσεων:**

1. Το Sugar καλεί το Service.get_opened_orders() με sort_mode=0
2. Το Service προωθεί στο Account.opened_orders()
3. Το Account στέλνει αίτημα gRPC στο terminal
4. Το terminal επιστρέφει όλες τις ανοιχτές θέσεις
5. Το Sugar μετατρέπει σε λίστα Python από το position_infos
6. Επιστρέφει λίστα (μπορεί να είναι κενή)

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε το `get_open_positions()` όταν:**

- Χρειάζεται να επαναλάβετε όλες τις θέσεις
- Ελέγχετε λεπτομέρειες θέσεων
- Δημιουργείτε προσαρμοσμένα φίλτρα θέσεων
- Παρακολουθείτε όλες τις ενεργές συναλλαγές

**Μην το χρησιμοποιείτε όταν:**

- Χρειάζεστε μόνο το πλήθος των θέσεων (χρησιμοποιήστε το `count_open_positions()`)
- Ελέγχετε μόνο αν υπάρχουν θέσεις (χρησιμοποιήστε το `has_open_position()`)
- Χρειάζεστε μόνο συγκεκριμένη θέση (χρησιμοποιήστε το `get_position_by_ticket()`)

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Εμφάνιση όλων των θέσεων

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Λήψη όλων των θέσεων
    positions = await sugar.get_open_positions()

    if not positions:
        print("Δεν υπάρχουν ανοιχτές θέσεις")
    else:
        print(f"Ανοιχτές θέσεις: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lots, "
                  f"Κέρδος: ${pos.profit:.2f}")

# Έξοδος:
# Ανοιχτές θέσεις: 3
# #123456: EURUSD 0.1 lots, Κέρδος: $12.50
# #123457: GBPUSD 0.05 lots, Κέρδος: -$5.30
# #123458: USDJPY 0.2 lots, Κέρδος: $25.80
```

### Παράδειγμα 2: Υπολογισμός στατιστικών

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        # Υπολογισμός στατιστικών
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"Σύνολο θέσεων: {len(positions)}")
        print(f"Συνολικός όγκος: {total_volume} lots")
        print(f"Συνολικό κέρδος: ${total_profit:.2f}")
        print(f"Κερδοφόρες: {profitable}, Ζημιογόνες: {losing}")
```

### Παράδειγμα 3: Κλείσιμο όλων των κερδοφόρων θέσεων

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"Έκλεισε η #{pos.ticket} με κέρδος ${pos.profit:.2f}")

    print(f"Έκλεισαν {closed_count} κερδοφόρες θέσεις")
```

---

## Συνήθη λάθη

**Λάθος 1: Υπόθεση ότι η λίστα θέσεων δεν είναι ποτέ κενή**
```python
# ΣΦΑΛΜΑ: Καταρρέει αν δεν υπάρχουν θέσεις
positions = await sugar.get_open_positions()
first_position = positions[0]  # IndexError αν είναι κενή
```

**Λύση:** Ελέγχετε πάντα αν η λίστα είναι κενή
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("Δεν υπάρχουν ανοιχτές θέσεις")
```

**Λάθος 2: Τροποποίηση κατά την επανάληψη**
```python
# ΣΦΑΛΜΑ: Τροποποίηση της λίστας κατά την επανάληψη
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # Η λίστα μπορεί να αλλάξει κατά την επανάληψη
```

**Λύση:** Επαναλάβετε σε αντίγραφο ή συλλέξτε πρώτα τα tickets
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**Λάθος 3: Μη διαχείριση των τύπων θέσεων**
```python
# Αντιμετώπιση όλων των θέσεων ως BUY
for pos in positions:
    # το pos.type μπορεί να είναι SELL!
    pass
```

**Λύση:** Ελέγξτε τον τύπο της θέσης
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"Θέση BUY: {pos.symbol}")
    else:  # SELL
        print(f"Θέση SELL: {pos.symbol}")
```

---

## Συμβουλές

**Συμβουλή 1: Φιλτράρισμα με πολλαπλά κριτήρια**
```python
positions = await sugar.get_open_positions()

# Λήψη μεγάλων κερδοφόρων θέσεων EUR
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"Βρέθηκαν {len(eur_profitable)} μεγάλες κερδοφόρες θέσεις EUR")
```

**Συμβουλή 2: Ομαδοποίηση ανά σύμβολο**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# Ομαδοποίηση θέσεων ανά σύμβολο
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} θέσεις, "
          f"{total_volume} lots, ${total_profit:.2f}")
```

**Συμβουλή 3: Ταξινόμηση κατά κέρδος**

```python
positions = await sugar.get_open_positions()

# Ταξινόμηση κατά κέρδος (φθίνουσα)
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("Καλύτερες επιδόσεις:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 Δείτε επίσης

- [get_position_by_ticket](get_position_by_ticket.md) - Λήψη συγκεκριμένης θέσης
- [get_positions_by_symbol](get_positions_by_symbol.md) - Φιλτράρισμα ανά σύμβολο
- [count_open_positions](count_open_positions.md) - Λήψη πλήθους θέσεων
- [has_open_position](has_open_position.md) - Έλεγχος αν υπάρχουν θέσεις
