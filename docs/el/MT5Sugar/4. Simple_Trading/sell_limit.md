# Τοποθέτηση εντολής SELL LIMIT (`sell_limit`)

> **Μέθοδος Sugar:** Τοποθετεί εκκρεμή εντολή SELL LIMIT για πώληση πάνω από την τρέχουσα τιμή.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **Επιστρέφει:** Αριθμός ticket εντολής (`int`)
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def sell_limit(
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
| `price` | `float` | Ναι | `0.0` | Τιμή limit (πρέπει να είναι ΠΑΝΩ από το τρέχον BID) |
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

- Δημιουργεί εκκρεμή εντολή SELL LIMIT
- Η εντολή ενεργοποιείται όταν η τιμή BID ανέβει στο καθορισμένο επίπεδο
- Μετατρέπεται αυτόματα σε θέση SELL όταν ενεργοποιηθεί
- Η εντολή παραμένει εκκρεμής μέχρι να ενεργοποιηθεί ή να ακυρωθεί

**Βασικές συμπεριφορές:**

- Η τιμή SELL LIMIT πρέπει να είναι ΠΑΝΩ από το τρέχον BID
- Η εντολή εκτελείται μόνο στην καθορισμένη τιμή ή καλύτερα
- Χρησιμοποιείται για πώληση σε υψηλότερη τιμή (sell the rally)
- Δεν χρησιμοποιεί slippage (η εντολή limit εκτελείται στην ακριβή τιμή)

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.sell_limit()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Αλυσίδα κλήσεων:**

1. Το Sugar κατασκευάζει OrderSendRequest με TMT5_ORDER_TYPE_SELL_LIMIT
2. Το Sugar καλεί την Service.place_order() με το αίτημα
3. Η υπηρεσία προωθεί στην Account.order_send()
4. Ο λογαριασμός στέλνει αίτημα gRPC στο τερματικό
5. Το Sugar επικυρώνει ότι returned_code == 10009 (TRADE_RETCODE_DONE)
6. Επιστρέφει τον αριθμό ticket από το result.order
7. Η εντολή παραμένει εκκρεμής στο τερματικό μέχρι να επιτευχθεί η τιμή

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε την `sell_limit()` όταν:**

- Θέλετε να πουλήσετε σε υψηλότερη τιμή (περιμένετε ένα ράλι)
- Σχεδιάζετε την είσοδο πριν η τιμή φτάσει στο επίπεδο
- Αναμένετε την τιμή να ανέβει και μετά να πέσει (πώληση στην κορυφή)
- Υλοποιείτε στρατηγική sell the rally

**Μην το χρησιμοποιείτε όταν:**

- Χρειάζεστε άμεση θέση (χρησιμοποιήστε την `sell_market()`)
- Θέλετε να πουλήσετε κάτω από την τρέχουσα τιμή (χρησιμοποιήστε την `sell_stop()`)
- Η τιμή μπορεί να μην φτάσει ποτέ στο επίπεδο limit (εξετάστε μια εντολή αγοράς)

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Βασική εντολή Sell Limit

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Τρέχον BID: 1.0850
    # Τοποθέτηση SELL LIMIT στο 1.0860 (πάνω από την τρέχουσα τιμή)
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Πώληση στο ράλι στο 1.0860"
    )

    print(f"Η εντολή SELL LIMIT τοποθετήθηκε: #{ticket}")

# Έξοδος:
# Η εντολή SELL LIMIT τοποθετήθηκε: #123456792
```

### Παράδειγμα 2: Στόχοι Take Profit

```python
async def profit_targets():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Άνοιγμα θέσης BUY πρώτα
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"Θέση BUY: #{buy_ticket}")

    # Ορισμός εντολών SELL LIMIT ως στόχων take profit
    # Τρέχουσα τιμή: 1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # Take profit 30 pips: 0.1 lot
        (0.1, bid + 0.0050),  # Take profit 50 pips: 0.1 lot
        (0.1, bid + 0.0100)   # Take profit 100 pips: 0.1 lot
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP at {price}"
        )
        print(f"Στόχος κέρδους #{ticket} στο {price}")
```

### Παράδειγμα 3: Πώληση σε επίπεδο αντίστασης

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Γνωστό επίπεδο αντίστασης
    resistance = 1.0900

    # Τρέχουσα τιμή
    bid = await sugar.get_bid()

    # Τοποθέτηση εντολής μόνο αν είναι κάτω από την αντίσταση
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Πώληση στην αντίσταση"
        )
        print(f"SELL LIMIT στην αντίσταση {resistance}: #{ticket}")

        # Απόσταση έως την αντίσταση
        pips_away = (resistance - bid) / 0.0001
        print(f"Η αντίσταση απέχει {pips_away:.1f} pips")
    else:
        print("Ήδη πάνω από το επίπεδο αντίστασης")
```

---

## Συνήθη λάθη

**Λάθος 1: Τιμή κάτω από το τρέχον BID**
```python
# ΣΦΑΛΜΑ: Το SELL LIMIT πρέπει να είναι ΠΑΝΩ από την τρέχουσα τιμή
# Τρέχον BID: 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # Κάτω από την τρέχουσα τιμή
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL LIMIT"
```

**Λύση:** Βεβαιωθείτε ότι η τιμή limit είναι πάνω από το τρέχον BID
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860 (πάνω από την τρέχουσα)
ticket = await sugar.sell_limit(price=limit_price)
```

**Λάθος 2: Σύγχυση με το κλείσιμο μιας BUY**
```python
# ΛΑΘΟΣ: Να νομίζετε ότι το SELL LIMIT θα κλείσει μια θέση BUY
buy_ticket = await sugar.buy_market()

# Αυτό ΔΕΝ κλείνει τη θέση BUY
# Δημιουργεί μια ΝΕΑ εκκρεμή εντολή SELL LIMIT
sell_ticket = await sugar.sell_limit(price=1.0870)

# Για να κλείσετε τη θέση BUY, χρησιμοποιήστε:
await sugar.close_position(buy_ticket)
```

**Λάθος 3: Πολύ μακριά από την τρέχουσα τιμή**
```python
# Η εντολή μπορεί να μην εκτελεστεί ποτέ αν η τιμή είναι πολύ μακριά
bid = await sugar.get_bid()  # 1.0850

# Τοποθέτηση 500 pips πάνω (μπορεί να μην φτάσει ποτέ)
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# Η εντολή παραμένει εκκρεμής επ' αόριστον
```

**Λύση:** Χρησιμοποιήστε ρεαλιστικούς στόχους τιμής
```python
bid = await sugar.get_bid()

# Λογικός στόχος: 20-50 pips πάνω
realistic_target = bid + 0.0030  # 30 pips
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## Συμβουλές

**Συμβουλή 1: Στρατηγική πώλησης σε grid**
```python
# Τοποθέτηση πολλαπλών εντολών SELL LIMIT πάνω από την τρέχουσα τιμή
bid = await sugar.get_bid()

# Δημιουργία grid κάθε 10 pips
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10, +20, +30, +40, +50 pips
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Grid sell {i}"
    )
    print(f"Επίπεδο grid {i}: {price}")
```

**Συμβουλή 2: Συνδυάστε με support/resistance**
```python
# Τεχνική ανάλυση: τοποθετήστε εντολή στην αντίσταση
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# Τοποθέτηση SELL LIMIT στην πλησιέστερη αντίσταση από πάνω
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Resistance at {level}"
        )
        print(f"Η εντολή τοποθετήθηκε στην αντίσταση: {level}")
        break
```

---

## 📚 Δείτε επίσης

- [buy_limit](buy_limit.md) - Τοποθέτηση εκκρεμούς εντολής BUY LIMIT
- [sell_stop](sell_stop.md) - Τοποθέτηση εκκρεμούς εντολής SELL STOP
- [sell_market](sell_market.md) - Άμεσο άνοιγμα θέσης SELL
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) - SELL LIMIT με SL/TP
