# Πλήρες κλείσιμο θέσης (`close_position`)

> **Μέθοδος Sugar:** Κλείνει μια ανοιχτή θέση βάσει του αριθμού ticket με μία κλήση.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.close_position(ticket: int)`
* **Επιστρέφει:** `True` αν έκλεισε με επιτυχία, `False` διαφορετικά
* **Επίπεδο:** HIGH (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 Παράμετροι εισόδου

| Παράμετρος | Τύπος | Υποχρεωτικό | Προεπιλογή | Περιγραφή |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ναι | - | Αριθμός ticket της θέσης προς κλείσιμο |

---

## Τιμή επιστροφής

| Τύπος | Περιγραφή |
|------|-------------|
| `bool` | `True` αν η θέση έκλεισε (return_code == 10009), `False` διαφορετικά |

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Κλείνει ολόκληρη τη θέση βάσει του αριθμού ticket
- Δημιουργεί αυτόματα αντίθετη εντολή αγοράς (BUY→SELL, SELL→BUY)
- Επιστρέφει boolean κατάσταση επιτυχίας
- Επικυρώνει τον κωδικό επιστροφής από το terminal

**Βασικές συμπεριφορές:**

- Οι θέσεις BUY κλείνουν με SELL στην τιμή BID
- Οι θέσεις SELL κλείνουν με BUY στην τιμή ASK
- Επιστρέφει False αν το κλείσιμο αποτύχει (χωρίς εξαίρεση)
- Η θέση αφαιρείται από το terminal σε περίπτωση επιτυχίας

---

## ⚡ Τι συμβαίνει εσωτερικά

```
MT5Sugar.close_position()
    ↓ δημιουργεί OrderCloseRequest
MT5Service.close_order()
    ↓ καλεί
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ terminal MT5
```

**Αλυσίδα κλήσεων:**

1. Το Sugar δημιουργεί OrderCloseRequest με το ticket
2. Το Sugar καλεί το Service.close_order()
3. Το Service προωθεί στο Account.order_close()
4. Το Account στέλνει αίτημα gRPC στο terminal
5. Το terminal δημιουργεί αντίθετη εντολή αγοράς για να κλείσει τη θέση
6. Το Sugar ελέγχει αν return_code == 10009 (TRADE_RETCODE_DONE)
7. Επιστρέφει True σε επιτυχία, False σε αποτυχία

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε το `close_position()` όταν:**

- Χρειάζεται να κλείσετε πλήρως μια θέση
- Θέλετε να κατοχυρώσετε κέρδος ή να περιορίσετε ζημίες χειροκίνητα
- Έκτακτο κλείσιμο θέσης
- Εκκαθάριση στο τέλος μιας συνεδρίας trading

**Μην το χρησιμοποιείτε όταν:**

- Θέλετε μερικό κλείσιμο (χρησιμοποιήστε το `close_position_partial()`)
- Θέλετε να κλείσετε όλες τις θέσεις (χρησιμοποιήστε το `close_all_positions()`)
- Η θέση έχει ήδη κλείσει

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Βασικό κλείσιμο θέσης

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Άνοιγμα θέσης
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Θέση ανοίχτηκε: #{ticket}")

    # Κλείσιμο θέσης
    success = await sugar.close_position(ticket)

    if success:
        print(f"Η θέση #{ticket} έκλεισε με επιτυχία")
    else:
        print(f"Απέτυχε το κλείσιμο της θέσης #{ticket}")
```

### Παράδειγμα 2: Κλείσιμο με έλεγχο κέρδους

```python
async def close_with_profit_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Άνοιγμα θέσης
    ticket = await sugar.buy_market(volume=0.1)

    # Παρακολούθηση κέρδους
    while True:
        profit = await sugar.get_floating_profit()
        print(f"Τρέχον κέρδος: ${profit:.2f}")

        # Κλείσιμο αν κέρδος >= $50 ή ζημία >= $20
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"Η θέση έκλεισε στα ${profit:.2f}")
                break
            else:
                print("Το κλείσιμο απέτυχε, επανάληψη...")

        await asyncio.sleep(5)
```

### Παράδειγμα 3: Κλείσιμο πολλών θέσεων

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Άνοιγμα πολλών θέσεων
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"Θέση {i+1}: #{ticket}")

    # Κλείσιμο κάθε θέσης
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"Έκλεισε η #{ticket}")
        else:
            print(f"Απέτυχε η #{ticket}")
```

---

## Συνήθη λάθη

**Λάθος 1: Μη έλεγχος της τιμής επιστροφής**
```python
# ΚΑΚΟ: Υπόθεση ότι το κλείσιμο πάντα πετυχαίνει
await sugar.close_position(ticket)
# Η θέση μπορεί να παραμένει ανοιχτή αν το κλείσιμο απέτυχε!
```

**Λύση:** Ελέγχετε πάντα την τιμή επιστροφής
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"Η θέση {ticket} απέτυχε να κλείσει")
    # Διαχειριστείτε την αποτυχία (επανάληψη, ειδοποίηση κ.λπ.)
```

**Λάθος 2: Προσπάθεια κλεισίματος ήδη κλεισμένης θέσης**
```python
# Κλείσιμο θέσης
await sugar.close_position(ticket)

# ΣΦΑΛΜΑ: Προσπάθεια επανακλεισίματος
await sugar.close_position(ticket)  # Επιστρέφει False
```

**Λύση:** Παρακολουθείτε τις κλεισμένες θέσεις
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# Αργότερα: ελέγξτε πριν το κλείσιμο
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**Λάθος 3: Αγνόηση των συνθηκών της αγοράς**
```python
# Η αγορά είναι κλειστή το Σαββατοκύριακο
success = await sugar.close_position(ticket)  # Επιστρέφει False
```

**Λύση:** Ελέγξτε τις ώρες της αγοράς ή διαχειριστείτε το ομαλά
```python
success = await sugar.close_position(ticket)

if not success:
    # Μπορεί να είναι κλειστή η αγορά, πρόβλημα σύνδεσης κ.λπ.
    print("Το κλείσιμο απέτυχε - ελέγξτε την κατάσταση της αγοράς")
```

---

## Συμβουλές

**Συμβουλή 1: Χρησιμοποιήστε try-except για αξιοπιστία**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("Η θέση έκλεισε")
    else:
        print("Το κλείσιμο επέστρεψε False")

except Exception as e:
    print(f"Εξαίρεση κατά το κλείσιμο: {e}")
```

**Συμβουλή 2: Συνδυάστε με έλεγχο κέρδους θέσης**
```python
# Λήψη τελικού κέρδους πριν το κλείσιμο
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"Έκλεισε με κέρδος: ${profit:.2f}")
```

**Συμβουλή 3: Κλείσιμο θέσεων ανά magic number**
```python
# Λήψη όλων των θέσεων
positions_data = await sugar._service.get_opened_orders()

# Κλείσιμο μόνο των θέσεων με συγκεκριμένο magic
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"Έκλεισε το magic {magic_to_close}: #{pos.ticket}")
```

---

## 📚 Δείτε επίσης

- [close_all_positions](close_all_positions.md) - Κλείσιμο όλων των ανοιχτών θέσεων
- [close_position_partial](close_position_partial.md) - Μερικό κλείσιμο θέσης
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Άνοιγμα θέσης BUY
- [sell_market](../4.%20Simple_Trading/sell_market.md) - Άνοιγμα θέσης SELL
