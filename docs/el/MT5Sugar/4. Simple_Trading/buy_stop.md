# Τοποθέτηση εντολής BUY STOP (`buy_stop`)

> **Μέθοδος Sugar:** Τοποθετεί εκκρεμή εντολή BUY STOP για αγορά πάνω από την τρέχουσα τιμή (είσοδος σε breakout).

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **Επιστρέφει:** Αριθμός ticket εντολής (`int`)
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def buy_stop(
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
| `price` | `float` | Ναι | `0.0` | Τιμή stop (πρέπει να είναι ΠΑΝΩ από το τρέχον ASK) |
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

- Δημιουργεί εκκρεμή εντολή BUY STOP
- Η εντολή ενεργοποιείται όταν η τιμή ASK ανέβει στο καθορισμένο επίπεδο
- Μετατρέπεται αυτόματα σε θέση BUY όταν ενεργοποιηθεί
- Η εντολή παραμένει εκκρεμής μέχρι να ενεργοποιηθεί ή να ακυρωθεί

**Βασικές συμπεριφορές:**

- Η τιμή BUY STOP πρέπει να είναι ΠΑΝΩ από το τρέχον ASK
- Χρησιμοποιείται για συναλλαγές breakout (αγορά όταν η τιμή σπάει την αντίσταση)
- Εκτελείται στην αγορά μόλις επιτευχθεί η τιμή stop (όχι στην ακριβή τιμή)
- Χρήσιμη για στρατηγικές παρακολούθησης τάσης

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.buy_stop()
    ↓ κατασκευάζει το OrderSendRequest
MT5Service.place_order()
    ↓ καλεί
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Τερματικό MT5
```

**Αλυσίδα κλήσεων:**

1. Το Sugar κατασκευάζει OrderSendRequest με TMT5_ORDER_TYPE_BUY_STOP
2. Το Sugar καλεί την Service.place_order() με το αίτημα
3. Η υπηρεσία προωθεί στην Account.order_send()
4. Ο λογαριασμός στέλνει αίτημα gRPC στο τερματικό
5. Το Sugar επικυρώνει ότι returned_code == 10009 (TRADE_RETCODE_DONE)
6. Επιστρέφει τον αριθμό ticket από το result.order
7. Η εντολή παραμένει εκκρεμής μέχρι η τιμή να φτάσει στο επίπεδο stop

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε την `buy_stop()` όταν:**

- Κάνετε συναλλαγές breakout πάνω από αντίσταση
- Ακολουθείτε ανοδική τάση (αγορά momentum)
- Θέλετε να μπείτε μόνο αν η τιμή επιβεβαιώσει την κατεύθυνση
- Υλοποιείτε στρατηγικές breakout

**Μην το χρησιμοποιείτε όταν:**

- Χρειάζεστε άμεση θέση (χρησιμοποιήστε την `buy_market()`)
- Θέλετε να αγοράσετε σε χαμηλότερη τιμή (χρησιμοποιήστε την `buy_limit()`)
- Η τιμή μπορεί να αντιστραφεί πριν φτάσει στο stop
- Σε αγορά χωρίς τάση (ψευδή breakouts)

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Βασική είσοδος σε breakout

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakout_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Τρέχον ASK: 1.0850
    # Αντίσταση στο 1.0870
    # Τοποθέτηση BUY STOP πάνω από την αντίσταση
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Αγορά breakout στο 1.0875"
    )

    print(f"Η εντολή BUY STOP τοποθετήθηκε: #{ticket}")

# Έξοδος:
# Η εντολή BUY STOP τοποθετήθηκε: #123456793
```

### Παράδειγμα 2: Πολλαπλά επίπεδα breakout

```python
async def tiered_breakout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Τρέχουσα τιμή: 1.0850
    # Βασικά επίπεδα αντίστασης
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # Τοποθέτηση BUY STOP λίγο πάνω από κάθε αντίσταση
        stop_price = resistance + 0.0005  # 5 pips υψηλότερα

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"BUY STOP στο {stop_price}: #{ticket}")

    print(f"Σύνολο εντολών breakout: {len(tickets)}")
```

### Παράδειγμα 3: Παρακολούθηση τάσης με BUY STOP

```python
async def trend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Λήψη του τρέχοντος υψηλού
    ask = await sugar.get_ask()

    # Τοποθέτηση BUY STOP 20 pips πάνω από την τρέχουσα τιμή
    # (μπαίνει μόνο αν συνεχιστεί η ανοδική τάση)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # 20 pips υψηλότερα

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Επιβεβαίωση τάσης"
    )

    print(f"BUY STOP στο {stop_price} (επιβεβαιώνει ανοδική τάση)")
    print(f"Εντολή: #{ticket}")
```

---

## Συνήθη λάθη

**Λάθος 1: Τιμή κάτω από το τρέχον ASK**
```python
# ΣΦΑΛΜΑ: Το BUY STOP πρέπει να είναι ΠΑΝΩ από την τρέχουσα τιμή
# Τρέχον ASK: 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # Κάτω από την τρέχουσα τιμή
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY STOP"
```

**Λύση:** Βεβαιωθείτε ότι η τιμή stop είναι πάνω από το τρέχον ASK
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870 (πάνω από την τρέχουσα)
ticket = await sugar.buy_stop(price=stop_price)
```

**Λάθος 2: Σύγχυση του BUY STOP με το BUY LIMIT**
```python
# BUY LIMIT: Αγορά ΚΑΤΩ από την τρέχουσα τιμή (καλύτερη τιμή)
# BUY STOP: Αγορά ΠΑΝΩ από την τρέχουσα τιμή (breakout)

# Τρέχουσα τιμή: 1.0850

# LIMIT: Αγορά αν η τιμή πέσει στο 1.0840
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP: Αγορά αν η τιμή ανέβει στο 1.0870
buy_stop = await sugar.buy_stop(price=1.0870)
```

**Λάθος 3: Ψευδή breakouts**
```python
# Η τιμή αγγίζει το επίπεδο stop και κατόπιν αντιστρέφεται
# Η εντολή ενεργοποιείται στο 1.0870, κατόπιν η τιμή πέφτει στο 1.0850
# Αποτέλεσμα: Άμεση ζημία

# Εντολή stop τοποθετημένη στο 1.0870
ticket = await sugar.buy_stop(price=1.0870)
# Η τιμή εκτινάσσεται στο 1.0871 (ενεργοποιεί την εντολή)
# Η τιμή πέφτει πίσω στο 1.0850 (ζημία)
```

**Λύση:** Τοποθετήστε το stop πέρα από σημαντικό επίπεδο με buffer
```python
# Προσθέστε buffer πέρα από την αντίσταση
resistance = 1.0870
buffer = 0.0005  # buffer 5 pips

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## Συμβουλές

**Συμβουλή 1: Συνδυάστε με Stop Loss**
```python
# Τοποθέτηση BUY STOP με άμεσο πλάνο SL
stop_price = 1.0870
stop_loss = 1.0850  # 20 pips κάτω από την είσοδο

# Τοποθέτηση εντολής
ticket = await sugar.buy_stop(price=stop_price)

# Μετά την εκτέλεση της εντολής (να γίνει θέση), προσθέστε SL
# Παρακολουθήστε και τροποποιήστε μόλις ανοίξει η θέση
```

**Συμβουλή 2: Χρήση με το ημερήσιο υψηλό**
```python
# Στρατηγική breakout: αγορά πάνω από το χθεσινό υψηλό
yesterday_high = 1.0865

# Τοποθέτηση BUY STOP 5 pips υψηλότερα
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Πάνω από το χθεσινό υψηλό"
)
```

---

## 📚 Δείτε επίσης

- [sell_stop](sell_stop.md) - Τοποθέτηση εκκρεμούς εντολής SELL STOP
- [buy_limit](buy_limit.md) - Τοποθέτηση εκκρεμούς εντολής BUY LIMIT
- [buy_market](buy_market.md) - Άμεσο άνοιγμα θέσης BUY
