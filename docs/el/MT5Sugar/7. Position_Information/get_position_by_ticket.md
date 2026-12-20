# Λήψη θέσης ανά ticket (`get_position_by_ticket`)

> **Μέθοδος Sugar:** Επιστρέφει συγκεκριμένη θέση βάσει του αριθμού ticket.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.get_position_by_ticket(ticket)`
* **Επιστρέφει:** Αντικείμενο θέσης ή `None` αν δεν βρεθεί
* **Επίπεδο:** HIGH (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 Παράμετροι εισόδου

| Παράμετρος | Τύπος | Υποχρεωτικό | Προεπιλογή | Περιγραφή |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ναι | - | Αριθμός ticket της θέσης προς αναζήτηση |

---

## Τιμή επιστροφής

| Τύπος | Περιγραφή |
|------|-------------|
| `PositionInfo \| None` | Αντικείμενο θέσης αν βρεθεί, `None` αν δεν βρεθεί |

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Αναζητά θέση με συγκεκριμένο αριθμό ticket
- Επιστρέφει πλήρεις πληροφορίες θέσης αν βρεθεί
- Επιστρέφει `None` αν η θέση δεν βρεθεί
- Αναζητά σε όλες τις ανοιχτές θέσεις

**Βασικές συμπεριφορές:**

- Επιστρέφει None (όχι εξαίρεση) αν δεν βρεθεί
- Αναζητά μόνο ανοιχτές θέσεις (όχι κλεισμένες)
- Επιστρέφει το πρώτο αποτέλεσμα (τα tickets είναι μοναδικά)
- Πλήρες αντικείμενο θέσης με όλα τα πεδία

---

## ⚡ Τι συμβαίνει εσωτερικά

```
MT5Sugar.get_position_by_ticket()
    ↓ καλεί
MT5Service.get_opened_orders(sort_mode=0)
    ↓ επαναλαμβάνει το position_infos
    ↓ αντιστοιχίζει το ticket
    ↓ επιστρέφει τη θέση ή None
```

**Αλυσίδα κλήσεων:**

1. Το Sugar καλεί το Service.get_opened_orders()
2. Το Sugar επαναλαμβάνει τη λίστα position_infos
3. Συγκρίνει κάθε pos.ticket με το ζητούμενο ticket
4. Επιστρέφει το αντικείμενο θέσης σε περίπτωση αντιστοίχισης
5. Επιστρέφει None αν δεν βρεθεί αντιστοίχιση

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε το `get_position_by_ticket()` όταν:**

- Χρειάζεστε λεπτομέρειες συγκεκριμένης θέσης
- Έχετε αριθμό ticket από προηγούμενη λειτουργία
- Ελέγχετε αν συγκεκριμένη θέση παραμένει ανοιχτή
- Παρακολουθείτε συγκεκριμένη συναλλαγή

**Μην το χρησιμοποιείτε όταν:**

- Χρειάζεστε όλες τις θέσεις (χρησιμοποιήστε το `get_open_positions()`)
- Ελέγχετε μόνο την ύπαρξη (χρησιμοποιήστε το `has_open_position()`)
- Χρειάζεστε θέσεις ανά σύμβολο (χρησιμοποιήστε το `get_positions_by_symbol()`)

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Έλεγχος κατάστασης θέσης

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_position():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Άνοιγμα θέσης
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Ανοίχτηκε θέση #{ticket}")

    # Αργότερα: λήψη λεπτομερειών θέσης
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"Βρέθηκε θέση:")
        print(f"  Σύμβολο: {position.symbol}")
        print(f"  Όγκος: {position.volume}")
        print(f"  Κέρδος: ${position.profit:.2f}")
    else:
        print(f"Η θέση #{ticket} δεν βρέθηκε (έχει ήδη κλείσει;)")
```

### Παράδειγμα 2: Παρακολούθηση θέσης μέχρι τον στόχο

```python
import asyncio

async def monitor_until_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Άνοιγμα θέσης
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"Παρακολούθηση θέσης #{ticket} μέχρι κέρδος ${target_profit}")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("Η θέση έκλεισε (χτυπήθηκε SL/TP ή έκλεισε χειροκίνητα)")
            break

        print(f"Τρέχον κέρδος: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("Ο στόχος επιτεύχθηκε, κλείσιμο θέσης")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### Παράδειγμα 3: Επαλήθευση πολλών θέσεων

```python
async def verify_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Άνοιγμα αρκετών θέσεων
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # Αργότερα: επαλήθευση ότι όλες παραμένουν ανοιχτές
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"Ακόμη ανοιχτές: {len(still_open)}")
    print(f"Κλεισμένες: {len(closed)}")
```

---

## Συνήθη λάθη

**Λάθος 1: Μη έλεγχος για None**
```python
# ΣΦΑΛΜΑ: Καταρρέει αν η θέση έχει κλείσει
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # AttributeError αν είναι None
```

**Λύση:** Ελέγχετε πάντα για None
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("Η θέση δεν βρέθηκε")
```

**Λάθος 2: Χρήση λάθος ticket**
```python
# Ticket από την τοποθέτηση εντολής (εκκρεμής εντολή)
order_ticket = await sugar.buy_limit(price=1.0840)

# ΣΦΑΛΜΑ: Το ticket της εκκρεμούς εντολής != ticket της θέσης
position = await sugar.get_position_by_ticket(order_ticket)
# Επιστρέφει None μέχρι να εκτελεστεί η εντολή
```

**Λύση:** Διακρίνετε μεταξύ ticket εντολής και θέσης
```python
# Όταν εκτελεστεί η εντολή limit, γίνεται θέση με το ΙΔΙΟ ticket
order_ticket = await sugar.buy_limit(price=1.0840)

# Αναμονή για εκτέλεση της εντολής...
# Στη συνέχεια γίνεται θέση
position = await sugar.get_position_by_ticket(order_ticket)
```

**Λάθος 3: Επαναλαμβανόμενες κλήσεις σε σφιχτό βρόχο**
```python
# Αναποτελεσματικό: επαναλαμβανόμενη λήψη όλων των θέσεων
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # Λαμβάνει ΟΛΕΣ τις θέσεις σε κάθε επανάληψη
    await asyncio.sleep(0.1)  # 10 φορές ανά δευτερόλεπτο!
```

**Λύση:** Χρησιμοποιήστε λογικό διάστημα polling
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # Μία φορά κάθε 5 δευτερόλεπτα
```

---

## Συμβουλές

**Συμβουλή 1: Προσωρινή αποθήκευση δεδομένων θέσης**

```python
# Αποφυγή επαναλαμβανόμενων αναζητήσεων
position = await sugar.get_position_by_ticket(ticket)

if position:
    # Χρήση των αποθηκευμένων δεδομένων για πολλές λειτουργίες
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lots = ${profit:.2f}")
```

**Συμβουλή 2: Παρακολούθηση θέσης σε όλες τις λειτουργίες**
```python
# Άνοιγμα και παρακολούθηση θέσης
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# Μετά από λίγο
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"Κινήθηκε {pips_moved:.1f} pips από την είσοδο")
```

**Συμβουλή 3: Μαζικός έλεγχος πολλών tickets**

```python
async def check_tickets(sugar, tickets):
    """Έλεγχος πολλών tickets αποδοτικά."""
    # Λήψη όλων των θέσεων μία φορά
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # Φιλτράρισμα στη μνήμη
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# Χρήση
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"Βρέθηκαν {len(positions)} από {len(tickets)} θέσεις")
```

---

## 📚 Δείτε επίσης

- [get_open_positions](get_open_positions.md) - Λήψη όλων των θέσεων
- [get_positions_by_symbol](get_positions_by_symbol.md) - Φιλτράρισμα ανά σύμβολο
- [has_open_position](has_open_position.md) - Έλεγχος αν υπάρχουν θέσεις
- [close_position](../6.%20Position_Management/close_position.md) - Κλείσιμο θέσης
