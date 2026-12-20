# Τοποθέτηση SELL LIMIT με SL/TP (`sell_limit_with_sltp`)

> **Μέθοδος Sugar:** Τοποθετεί εκκρεμή εντολή SELL LIMIT με Stop Loss και Take Profit.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Επιστρέφει:** Αριθμός ticket εντολής (`int`)
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def sell_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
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
| `sl` | `Optional[float]` | Όχι | `None` | Τιμή Stop Loss (απόλυτη τιμή) |
| `tp` | `Optional[float]` | Όχι | `None` | Τιμή Take Profit (απόλυτη τιμή) |
| `sl_pips` | `Optional[float]` | Όχι | `None` | Stop Loss σε pips από την είσοδο (εναλλακτικά του sl) |
| `tp_pips` | `Optional[float]` | Όχι | `None` | Take Profit σε pips από την είσοδο (εναλλακτικά του tp) |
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

- Τοποθετεί εντολή SELL LIMIT πάνω από την τρέχουσα τιμή
- Ορίζει SL/TP στην εκκρεμή εντολή
- Όταν η εντολή εκτελεστεί, το SL/TP ενεργοποιείται αυτόματα
- Υποστηρίζει τόσο απόλυτες τιμές όσο και pips από την είσοδο

**Βασικές συμπεριφορές:**

- Η τιμή SELL LIMIT πρέπει να είναι ΠΑΝΩ από το τρέχον BID
- Το SL/TP υπολογίζεται από την τιμή εισόδου (όχι από την τρέχουσα τιμή)
- SELL: SL πάνω από την είσοδο, TP κάτω από την είσοδο
- Ο υπολογισμός των pips χρησιμοποιεί την τιμή εισόδου ως αναφορά
- Η εντολή παραμένει εκκρεμής μέχρι να επιτευχθεί η τιμή

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.sell_limit_with_sltp()
    ↓ if pips provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP from entry price
    ↓ builds OrderSendRequest with SL/TP
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Αλυσίδα κλήσεων:**

1. Το Sugar επικυρώνει την παράμετρο της τιμής εισόδου
2. Αν δοθεί sl_pips ή tp_pips, ανακτά τις πληροφορίες του συμβόλου για την τιμή του point
3. Υπολογίζει SL/TP από την τιμή εισόδου: SL = price + (pips × point × 10), TP = price - (pips × point × 10)
4. Κατασκευάζει OrderSendRequest με TMT5_ORDER_TYPE_SELL_LIMIT και SL/TP
5. Στέλνει την εντολή μέσω Service → Account → gRPC
6. Επιστρέφει τον αριθμό ticket, η εντολή παραμένει εκκρεμής

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:1059`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε την `sell_limit_with_sltp()` όταν:**

- Θέλετε να πουλήσετε σε υψηλότερη τιμή με αυτόματη διαχείριση κινδύνου
- Σχεδιάζετε είσοδο με προκαθορισμένα SL/TP
- Στρατηγική sell the rally με προστασία
- Ρυθμίζετε εντολές πριν κινηθεί η αγορά

**Μην το χρησιμοποιείτε όταν:**

- Χρειάζεστε άμεση είσοδο (χρησιμοποιήστε την `sell_market_with_sltp()`)
- Θέλετε να τροποποιήσετε το SL/TP μετά την εκτέλεση της εντολής
- Η τιμή μπορεί να μην φτάσει ποτέ στο επίπεδο limit

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Πώληση σε ράλι με προστασία σε pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Τρέχον BID: 1.0850
    # Τοποθέτηση SELL LIMIT στο 1.0870 με SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # 50 pips πάνω από την είσοδο 1.0870
        tp_pips=100,  # 100 pips κάτω από την είσοδο 1.0870
        comment="Sell rally protected"
    )

    print(f"Εντολή SELL LIMIT: #{ticket} στο 1.0870")
    print(f"Όταν εκτελεστεί: SL=1.0920, TP=1.0770")
```

### Παράδειγμα 2: Είσοδος σε επίπεδο αντίστασης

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

    # Αντίσταση στο 1.0900
    resistance = 1.0900

    # Τοποθέτηση SELL LIMIT στην αντίσταση με απόλυτα SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL 30 pips πάνω από την αντίσταση
        tp=resistance - 0.0100,  # TP 100 pips κάτω
        comment="Resistance rejection"
    )

    print(f"Εντολή στην αντίσταση {resistance}: #{ticket}")
```

### Παράδειγμα 3: Κλίμακα στόχων κέρδους

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Άνοιγμα θέσης SELL πρώτα
    sell_ticket = await sugar.sell_market(volume=0.3)

    # Στη συνέχεια τοποθέτηση εντολών SELL LIMIT ως στόχων κέρδους
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # +30 pips: κλείσιμο 0.1, SL 50
        (0.1, bid + 0.0050, 30),   # +50 pips: κλείσιμο 0.1, SL 30
        (0.1, bid + 0.0100, 20)    # +100 pips: κλείσιμο 0.1, SL 20
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"Target at {entry}"
        )
        tickets.append(ticket)
        print(f"Στόχος κέρδους #{ticket} στο {entry}")
```

---

## Συνήθη λάθη

**Λάθος 1: Τιμή εισόδου κάτω από το τρέχον BID**
```python
# ΣΦΑΛΜΑ: Το SELL LIMIT πρέπει να είναι ΠΑΝΩ από την τρέχουσα τιμή
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # Κάτω από το τρέχον BID
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Λύση:** Βεβαιωθείτε ότι η τιμή limit είναι πάνω από το τρέχον BID
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870 (πάνω)

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Λάθος 2: Λάθος κατεύθυνση SL/TP για SELL**
```python
# ΣΦΑΛΜΑ: SL κάτω από την είσοδο, TP πάνω από την είσοδο (ανάποδα!)
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # ΛΑΘΟΣ: Κάτω από την είσοδο
    tp=1.0900   # ΛΑΘΟΣ: Πάνω από την είσοδο
)
```

**Λύση:** SELL = SL πάνω, TP κάτω
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Πάνω από την είσοδο (1.0920)
    tp=entry - 0.0100   # Κάτω από την είσοδο (1.0770)
)
```

**Λάθος 3: Υπολογισμός από την τρέχουσα τιμή αντί της εισόδου**
```python
# ΛΑΘΟΣ: SL/TP σχετικά με την τρέχουσα τιμή, όχι με την είσοδο
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # ΛΑΘΟΣ: Από την τρέχουσα (1.0900)
    tp=bid - 0.0100   # ΛΑΘΟΣ: Από την τρέχουσα (1.0750)
)
# Όταν η εντολή εκτελεστεί στο 1.0870, το SL απέχει μόνο 30 pips!
```

**Λύση:** Χρησιμοποιήστε pips ή υπολογίστε από την τιμή εισόδου
```python
entry = 1.0870

# Επιλογή 1: Χρήση pips (αυτόματο)
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # 50 pips από την είσοδο
    tp_pips=100   # 100 pips από την είσοδο
)

# Επιλογή 2: Υπολογισμός από την είσοδο
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Από την είσοδο
    tp=entry - 0.0100   # Από την είσοδο
)
```

---

## Συμβουλές

**Συμβουλή 1: Προτοποθετήστε εντολές σε βασικά επίπεδα**
```python
# Τοποθέτηση εντολών πριν η αγορά φτάσει στην αντίσταση
resistances = [1.0900, 1.0950, 1.1000]

tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"R at {resistance}"
    )
    tickets.append(ticket)

print(f"Τοποθετήθηκαν {len(tickets)} εντολές αντίστασης")
```

**Συμβουλή 2: Δυναμικό SL με βάση την απόσταση εισόδου**
```python
# Στενότερο SL για πιο κοντινούς στόχους
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # Κοντινός στόχος = στενό SL
    (1.0880, 40),  # Μεσαίος στόχος = μεσαίο SL
    (1.0900, 50)   # Μακρινός στόχος = ευρύτερο SL
]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"Entry {entry}, SL {sl_pips}"
    )
```

**Συμβουλή 3: Συνδυάστε με κλιμάκωση θέσης**
```python
# Άνοιγμα μικρής θέσης, προσθήκη περισσότερων με limits
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# Προσθέστε περισσότερα αν η τιμή κάνει ράλι στην αντίσταση
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # 20 pips πάνω
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Add-on position"
)

print(f"Αρχική: #{initial}, Προσθήκη: #{add_on}")
```

---

## 📚 Δείτε επίσης

- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT με SL/TP
- [sell_market_with_sltp](sell_market_with_sltp.md) - Πώληση στην αγορά με SL/TP
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) - SELL LIMIT χωρίς SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Τροποποίηση SL/TP μετά την εκτέλεση
