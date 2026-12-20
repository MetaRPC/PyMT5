# Τοποθέτηση εντολής BUY LIMIT (`buy_limit`)

> **Μέθοδος Sugar:** Τοποθετεί εκκρεμή εντολή BUY LIMIT για αγορά κάτω από την τρέχουσα τιμή.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **Επιστρέφει:** Αριθμός ticket εντολής (`int`)
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def buy_limit(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Παράμετροι εισόδου

| Παράμετρος | Τύπος | Υποχρεωτική | Προεπιλογή | Περιγραφή |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Όχι | `None` | Σύμβολο συναλλαγών (χρησιμοποιεί την προεπιλογή αν δεν καθοριστεί) |
| `volume` | `float` | Όχι | `0.01` | Όγκος εντολής σε lots |
| `price` | `float` | Ναι | `0.0` | Τιμή limit (πρέπει να είναι ΚΑΤΩ από το τρέχον ASK) |
| `comment` | `str` | Όχι | `""` | Σχόλιο εντολής (ορατό στο τερματικό) |
| `magic` | `int` | Όχι | `0` | Magic number για την αναγνώριση της εντολής |

---

## Τιμή επιστροφής

| Τύπος | Περιγραφή |
|------|-------------|
| `int` | Αριθμός ticket εντολής (μοναδικό αναγνωριστικό) |

**Λανσάρει:**

- `ValueError` αν δεν καθοριστεί σύμβολο και δεν έχει οριστεί προεπιλογή
- `RuntimeError` αν αποτύχει η τοποθέτηση της εντολής (returned_code != 10009)

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Δημιουργεί εκκρεμή εντολή BUY LIMIT
- Η εντολή ενεργοποιείται όταν η τιμή ASK πέσει στο καθορισμένο επίπεδο
- Μετατρέπεται αυτόματα σε θέση BUY όταν ενεργοποιηθεί
- Η εντολή παραμένει εκκρεμής μέχρι να ενεργοποιηθεί ή να ακυρωθεί

**Βασικές συμπεριφορές:**

- Η τιμή BUY LIMIT πρέπει να είναι ΚΑΤΩ από το τρέχον ASK
- Η εντολή εκτελείται μόνο στην καθορισμένη τιμή ή καλύτερα
- Χρησιμοποιείται για αγορά σε χαμηλότερη τιμή (buy the dip)
- Δεν χρησιμοποιεί slippage (η εντολή limit εκτελείται στην ακριβή τιμή)

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.buy_limit()
    ↓ κατασκευάζει το OrderSendRequest
MT5Service.place_order()
    ↓ καλεί
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Τερματικό MT5
```

**Αλυσίδα κλήσεων:**

1. Το Sugar κατασκευάζει OrderSendRequest με TMT5_ORDER_TYPE_BUY_LIMIT
2. Το Sugar καλεί την Service.place_order() με το αίτημα
3. Η υπηρεσία προωθεί στην Account.order_send()
4. Ο λογαριασμός στέλνει αίτημα gRPC στο τερματικό
5. Το Sugar επικυρώνει ότι returned_code == 10009 (TRADE_RETCODE_DONE)
6. Επιστρέφει τον αριθμό ticket από το result.order
7. Η εντολή παραμένει εκκρεμής στο τερματικό μέχρι να επιτευχθεί η τιμή

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε την `buy_limit()` όταν:**

- Θέλετε να αγοράσετε σε χαμηλότερη τιμή (περιμένετε μια υποχώρηση)
- Σχεδιάζετε την είσοδο πριν η τιμή φτάσει στο επίπεδο
- Αποφεύγετε την πληρωμή του spread σε άμεση εκτέλεση
- Υλοποιείτε στρατηγική buy the dip

**Μην το χρησιμοποιείτε όταν:**

- Χρειάζεστε άμεση θέση (χρησιμοποιήστε την `buy_market()`)
- Θέλετε να αγοράσετε πάνω από την τρέχουσα τιμή (χρησιμοποιήστε την `buy_stop()`)
- Η τιμή μπορεί να μην φτάσει ποτέ στο επίπεδο limit (εξετάστε μια εντολή αγοράς)

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Βασική εντολή Buy Limit

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_the_dip():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Τρέχον ASK: 1.0850
    # Τοποθέτηση BUY LIMIT στο 1.0840 (κάτω από την τρέχουσα τιμή)
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Αγορά στην πτώση στο 1.0840"
    )

    print(f"Η εντολή BUY LIMIT τοποθετήθηκε: #{ticket}")

# Έξοδος:
# Η εντολή BUY LIMIT τοποθετήθηκε: #123456791
```

### Παράδειγμα 2: Πολλαπλές εντολές limit (grid trading)

```python
async def buy_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Τρέχουσα τιμή: 1.0850
    # Τοποθέτηση εντολών BUY LIMIT σε πολλαπλά επίπεδα
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Αγορά grid στο {price}"
        )
        tickets.append(ticket)
        print(f"Εντολή #{ticket} στο {price}")

    print(f"Σύνολο εντολών που τοποθετήθηκαν: {len(tickets)}")
```

### Παράδειγμα 3: Εντολή limit υπό συνθήκη

```python
async def smart_limit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Λήψη της τρέχουσας τιμής
    ask = await sugar.get_ask()

    # Τοποθέτηση limit 20 pips κάτω από την τρέχουσα τιμή
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # 20 pips χαμηλότερα

    # Βεβαιωθείτε ότι η τιμή είναι λογική
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limit 20 pips χαμηλότερα"
        )
        print(f"Το BUY LIMIT ορίστηκε στο {limit_price}")
    else:
        print("Υπολογίστηκε μη έγκυρη τιμή limit")
```

---

## Συνήθη λάθη

**Λάθος 1: Τιμή πάνω από το τρέχον ASK**
```python
# ΣΦΑΛΜΑ: Το BUY LIMIT πρέπει να είναι ΚΑΤΩ από την τρέχουσα τιμή
# Τρέχον ASK: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # Πάνω από την τρέχουσα τιμή
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY LIMIT"
```

**Λύση:** Βεβαιωθείτε ότι η τιμή limit είναι κάτω από το τρέχον ASK
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (κάτω από την τρέχουσα)
ticket = await sugar.buy_limit(price=limit_price)
```

**Λάθος 2: Λάθος μορφή τιμής**
```python
# ΣΦΑΛΜΑ: Χρήση pips αντί για τιμή
ticket = await sugar.buy_limit(price=20)  # ΛΑΘΟΣ: το 20 δεν είναι τιμή
```

**Λύση:** Χρησιμοποιήστε πραγματική τιμή, όχι pips
```python
# Λήψη πρώτα της τρέχουσας τιμής
ask = await sugar.get_ask()  # 1.0850

# Υπολογισμός τιμής-στόχου
target = ask - 0.0020  # 20 pips χαμηλότερα για το EURUSD

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## Συμβουλές

**Συμβουλή 1: Χρησιμοποιήστε τα digits του συμβόλου για ακρίβεια τιμής**
```python
# Βεβαιωθείτε ότι η τιμή έχει τα σωστά δεκαδικά ψηφία
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# Στρογγυλοποίηση της τιμής limit στα digits του συμβόλου
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**Συμβουλή 2: Παρακολουθήστε τις εκκρεμείς εντολές**
```python
# Τοποθέτηση εντολής limit
ticket = await sugar.buy_limit(price=1.0840)

# Ελέγξτε αν η εντολή είναι ακόμη εκκρεμής ή αν εκτελέστηκε
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"Η εντολή {ticket} είναι ακόμη εκκρεμής")
        break
else:
    print(f"Η εντολή {ticket} εκτελέστηκε (έγινε θέση)")
```

**Συμβουλή 3: Συνδυάστε με Stop Loss**
```python
# Τοποθέτηση εντολής limit, κατόπιν τροποποίηση με SL μόλις εκτελεστεί
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# Περιμένετε να εκτελεστεί η εντολή (να γίνει θέση)
# Κατόπιν προσθέστε stop loss
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # SL 20 pips
    )
except ValueError:
    print("Η εντολή δεν έχει εκτελεστεί ακόμη")
```

---

## 📚 Δείτε επίσης

- [sell_limit](sell_limit.md) - Τοποθέτηση εκκρεμούς εντολής SELL LIMIT
- [buy_stop](buy_stop.md) - Τοποθέτηση εκκρεμούς εντολής BUY STOP
- [buy_market](buy_market.md) - Άμεσο άνοιγμα θέσης BUY
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) - BUY LIMIT με SL/TP
