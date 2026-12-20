# Τοποθέτηση εντολής SELL STOP (`sell_stop`)

> **Μέθοδος Sugar:** Τοποθετεί εκκρεμή εντολή SELL STOP για πώληση κάτω από την τρέχουσα τιμή (είσοδος σε breakdown).

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **Επιστρέφει:** Αριθμός ticket εντολής (`int`)
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def sell_stop(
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
| `price` | `float` | Ναι | `0.0` | Τιμή stop (πρέπει να είναι ΚΑΤΩ από το τρέχον BID) |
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

- Δημιουργεί εκκρεμή εντολή SELL STOP
- Η εντολή ενεργοποιείται όταν η τιμή BID πέσει στο καθορισμένο επίπεδο
- Μετατρέπεται αυτόματα σε θέση SELL όταν ενεργοποιηθεί
- Η εντολή παραμένει εκκρεμής μέχρι να ενεργοποιηθεί ή να ακυρωθεί

**Βασικές συμπεριφορές:**

- Η τιμή SELL STOP πρέπει να είναι ΚΑΤΩ από το τρέχον BID
- Χρησιμοποιείται για συναλλαγές breakdown (πώληση όταν η τιμή σπάει τη στήριξη)
- Εκτελείται στην αγορά μόλις επιτευχθεί η τιμή stop (όχι στην ακριβή τιμή)
- Χρήσιμη για στρατηγικές παρακολούθησης τάσης και breakdown στηρίξεων

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.sell_stop()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Αλυσίδα κλήσεων:**

1. Το Sugar κατασκευάζει OrderSendRequest με TMT5_ORDER_TYPE_SELL_STOP
2. Το Sugar καλεί την Service.place_order() με το αίτημα
3. Η υπηρεσία προωθεί στην Account.order_send()
4. Ο λογαριασμός στέλνει αίτημα gRPC στο τερματικό
5. Το Sugar επικυρώνει ότι returned_code == 10009 (TRADE_RETCODE_DONE)
6. Επιστρέφει τον αριθμό ticket από το result.order
7. Η εντολή παραμένει εκκρεμής μέχρι η τιμή να φτάσει στο επίπεδο stop

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε την `sell_stop()` όταν:**

- Κάνετε trading breakdown κάτω από τη στήριξη
- Ακολουθείτε πτωτική τάση (πώληση με τη δυναμική)
- Θέλετε να μπείτε μόνο αν η τιμή επιβεβαιώσει την κατεύθυνση
- Υλοποιείτε στρατηγικές breakdown

**Μην το χρησιμοποιείτε όταν:**

- Χρειάζεστε άμεση θέση (χρησιμοποιήστε την `sell_market()`)
- Θέλετε να πουλήσετε σε υψηλότερη τιμή (χρησιμοποιήστε την `sell_limit()`)
- Η τιμή μπορεί να αντιστραφεί πριν φτάσει στο stop
- Σε αγορά σε εύρος (ψευδή breakdowns)

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Βασική είσοδος σε breakdown

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakdown_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Τρέχον BID: 1.0850
    # Στήριξη στο 1.0830
    # Τοποθέτηση SELL STOP κάτω από τη στήριξη
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell at 1.0825"
    )

    print(f"Η εντολή SELL STOP τοποθετήθηκε: #{ticket}")

# Έξοδος:
# Η εντολή SELL STOP τοποθετήθηκε: #123456794
```

### Παράδειγμα 2: Πολλαπλά επίπεδα στήριξης

```python
async def tiered_breakdown():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Τρέχουσα τιμή: 1.0850
    # Βασικά επίπεδα στήριξης
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # Τοποθέτηση SELL STOP λίγο κάτω από κάθε στήριξη
        stop_price = support - 0.0005  # 5 pips χαμηλότερα

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"SELL STOP στο {stop_price}: #{ticket}")

    print(f"Σύνολο εντολών breakdown: {len(tickets)}")
```

### Παράδειγμα 3: Παρακολούθηση τάσης με SELL STOP

```python
async def downtrend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Λήψη του τρέχοντος χαμηλού
    bid = await sugar.get_bid()

    # Τοποθέτηση SELL STOP 20 pips κάτω από την τρέχουσα τιμή
    # (μπαίνει μόνο αν συνεχιστεί η πτωτική τάση)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # 20 pips χαμηλότερα

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Downtrend confirmation"
    )

    print(f"SELL STOP στο {stop_price} (επιβεβαιώνει την πτωτική τάση)")
    print(f"Εντολή: #{ticket}")
```

---

## Συνήθη λάθη

**Λάθος 1: Τιμή πάνω από το τρέχον BID**
```python
# ΣΦΑΛΜΑ: Το SELL STOP πρέπει να είναι ΚΑΤΩ από την τρέχουσα τιμή
# Τρέχον BID: 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # Πάνω από την τρέχουσα τιμή
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL STOP"
```

**Λύση:** Βεβαιωθείτε ότι η τιμή stop είναι κάτω από το τρέχον BID
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830 (κάτω από την τρέχουσα)
ticket = await sugar.sell_stop(price=stop_price)
```

**Λάθος 2: Σύγχυση του SELL STOP με το SELL LIMIT**
```python
# SELL LIMIT: Πώληση ΠΑΝΩ από την τρέχουσα τιμή (καλύτερη τιμή)
# SELL STOP: Πώληση ΚΑΤΩ από την τρέχουσα τιμή (breakdown)

# Τρέχουσα τιμή: 1.0850

# LIMIT: Πώληση αν η τιμή ανέβει στο 1.0870
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP: Πώληση αν η τιμή πέσει στο 1.0830
sell_stop = await sugar.sell_stop(price=1.0830)
```

**Λάθος 3: Ψευδή breakdowns**
```python
# Η τιμή αγγίζει το επίπεδο stop και μετά αντιστρέφεται
# Η εντολή ενεργοποιείται στο 1.0830 και μετά η τιμή ανεβαίνει στο 1.0850
# Αποτέλεσμα: Άμεση ζημία

# Εντολή stop τοποθετημένη στο 1.0830
ticket = await sugar.sell_stop(price=1.0830)
# Η τιμή κάνει spike στο 1.0829 (ενεργοποιεί την εντολή)
# Η τιμή επιστρέφει στο 1.0850 (ζημία)
```

**Λύση:** Τοποθετήστε το stop πέρα από σημαντικό επίπεδο με buffer
```python
# Προσθέστε buffer πέρα από τη στήριξη
support = 1.0830
buffer = 0.0005  # buffer 5 pips

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## Συμβουλές

**Συμβουλή 1: Χρησιμοποιήστε με το ημερήσιο χαμηλό**
```python
# Στρατηγική breakdown: πώληση κάτω από το χθεσινό χαμηλό
yesterday_low = 1.0835

# Τοποθέτηση SELL STOP 5 pips χαμηλότερα
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Below yesterday low"
)
```

**Συμβουλή 2: Συνδυάστε με πολλαπλά χρονικά πλαίσια**
```python
# Τοποθέτηση SELL STOP κάτω από τη στήριξη σε πολλαπλά χρονικά πλαίσια
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# Χρησιμοποιήστε την ισχυρότερη (χαμηλότερη) στήριξη
main_support = min(h4_support, h1_support, m15_support)

# Τοποθέτηση κάτω από την ισχυρότερη στήριξη
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Multi-timeframe breakdown"
)
```

---

## 📚 Δείτε επίσης

- [buy_stop](buy_stop.md) - Τοποθέτηση εκκρεμούς εντολής BUY STOP
- [sell_limit](sell_limit.md) - Τοποθέτηση εκκρεμούς εντολής SELL LIMIT
- [sell_market](sell_market.md) - Άμεσο άνοιγμα θέσης SELL

