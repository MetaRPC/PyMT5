# Τοποθέτηση BUY LIMIT με SL/TP (`buy_limit_with_sltp`)

> **Μέθοδος Sugar:** Τοποθετεί εκκρεμή εντολή BUY LIMIT με Stop Loss και Take Profit.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Επιστρέφει:** Αριθμός ticket εντολής (`int`)
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def buy_limit_with_sltp(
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
| `price` | `float` | Ναι | `0.0` | Τιμή limit (πρέπει να είναι ΚΑΤΩ από το τρέχον ASK) |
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

- Τοποθετεί εντολή BUY LIMIT κάτω από την τρέχουσα τιμή
- Ορίζει SL/TP στην εκκρεμή εντολή
- Όταν η εντολή εκτελεστεί, το SL/TP ενεργοποιείται αυτόματα
- Υποστηρίζει τόσο απόλυτες τιμές όσο και pips από την είσοδο

**Βασικές συμπεριφορές:**

- Η τιμή BUY LIMIT πρέπει να είναι ΚΑΤΩ από το τρέχον ASK
- Το SL/TP υπολογίζεται από την τιμή εισόδου (όχι από την τρέχουσα τιμή)
- BUY: SL κάτω από την είσοδο, TP πάνω από την είσοδο
- Ο υπολογισμός των pips χρησιμοποιεί την τιμή εισόδου ως αναφορά
- Η εντολή παραμένει εκκρεμής μέχρι να επιτευχθεί η τιμή

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.buy_limit_with_sltp()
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
3. Υπολογίζει SL/TP από την τιμή εισόδου: SL = price - (pips × point × 10), TP = price + (pips × point × 10)
4. Κατασκευάζει OrderSendRequest με TMT5_ORDER_TYPE_BUY_LIMIT και SL/TP
5. Στέλνει την εντολή μέσω Service → Account → gRPC
6. Επιστρέφει τον αριθμό ticket, η εντολή παραμένει εκκρεμής

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:984`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε την `buy_limit_with_sltp()` όταν:**

- Θέλετε να αγοράσετε σε χαμηλότερη τιμή με αυτόματη διαχείριση κινδύνου
- Σχεδιάζετε είσοδο με προκαθορισμένα SL/TP
- Στρατηγική buy the dip με προστασία
- Ρυθμίζετε εντολές πριν κινηθεί η αγορά

**Μην το χρησιμοποιείτε όταν:**

- Χρειάζεστε άμεση είσοδο (χρησιμοποιήστε την `buy_market_with_sltp()`)
- Θέλετε να τροποποιήσετε το SL/TP μετά την εκτέλεση της εντολής
- Η τιμή μπορεί να μην φτάσει ποτέ στο επίπεδο limit

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Αγορά στην πτώση με προστασία σε pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_dip_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Τρέχον ASK: 1.0850
    # Τοποθέτηση BUY LIMIT στο 1.0840 με SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # 50 pips κάτω από την είσοδο 1.0840
        tp_pips=100,  # 100 pips πάνω από την είσοδο 1.0840
        comment="Buy dip protected"
    )

    print(f"Εντολή BUY LIMIT: #{ticket} στο 1.0840")
    print(f"Όταν εκτελεστεί: SL=1.0790, TP=1.0940")
```

### Παράδειγμα 2: Είσοδος σε επίπεδο στήριξης

```python
async def buy_at_support():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Στήριξη στο 1.0820
    support = 1.0820

    # Τοποθέτηση BUY LIMIT στη στήριξη με απόλυτα SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL 30 pips κάτω από τη στήριξη
        tp=support + 0.0100,  # TP 100 pips πάνω
        comment="Support bounce"
    )

    print(f"Εντολή στη στήριξη {support}: #{ticket}")
```

### Παράδειγμα 3: Grid trading με προστασία

```python
async def protected_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Τρέχον ASK: 1.0850
    # Τοποθέτηση grid εντολών BUY LIMIT από κάτω
    base_price = 1.0840
    grid_step = 0.0010  # 10 pips

    tickets = []
    for i in range(5):
        entry_price = base_price - (i * grid_step)

        ticket = await sugar.buy_limit_with_sltp(
            price=entry_price,
            volume=0.01,
            sl_pips=50,
            tp_pips=100,
            comment=f"Grid {i+1} at {entry_price}"
        )
        tickets.append(ticket)
        print(f"Εντολή grid #{ticket} στο {entry_price}")

    print(f"Σύνολο εντολών grid: {len(tickets)}")
```

---

## Συνήθη λάθη

**Λάθος 1: Χρήση της τρέχουσας τιμής για τον υπολογισμό SL/TP**
```python
# ΛΑΘΟΣ: Υπολογισμός SL/TP από την τρέχουσα τιμή
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# ΣΦΑΛΜΑ: Το SL/TP πρέπει να είναι σχετικό με την είσοδο (1.0840), όχι με την τρέχουσα (1.0850)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # ΛΑΘΟΣ: Βασισμένο στην τρέχουσα τιμή
    tp=ask + 0.0100   # ΛΑΘΟΣ: Βασισμένο στην τρέχουσα τιμή
)
```

**Λύση:** Υπολογίστε το SL/TP από την τιμή εισόδου ή χρησιμοποιήστε pips
```python
entry_price = 1.0840

# Επιλογή 1: Χρήση pips (αυτόματος υπολογισμός από την είσοδο)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# Επιλογή 2: Υπολογισμός από την τιμή εισόδου
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # Από την είσοδο
    tp=entry_price + 0.0100   # Από την είσοδο
)
```

**Λάθος 2: Τιμή εισόδου πάνω από το τρέχον ASK**
```python
# ΣΦΑΛΜΑ: Το BUY LIMIT πρέπει να είναι ΚΑΤΩ από την τρέχουσα τιμή
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # Πάνω από το τρέχον ASK
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**Λύση:** Βεβαιωθείτε ότι η τιμή limit είναι κάτω από το τρέχον ASK
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840 (κάτω)

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Λάθος 3: Λησμονείτε την κατεύθυνση του SL/TP**
```python
# ΣΦΑΛΜΑ: SL πάνω από την είσοδο, TP κάτω από την είσοδο (ανάποδα!)
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # ΛΑΘΟΣ: Πάνω από την είσοδο
    tp=1.0830   # ΛΑΘΟΣ: Κάτω από την είσοδο
)
```

**Λύση:** BUY = SL κάτω, TP πάνω
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # Κάτω από την είσοδο
    tp=entry + 0.0100   # Πάνω από την είσοδο
)
```

---

## Συμβουλές

**Συμβουλή 1: Χρησιμοποιήστε pips για καθαρές εντολές**
```python
# Τα pips υπολογίζουν αυτόματα το σωστό SL/TP από την είσοδο
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # Θα είναι 1.0790
    tp_pips=100,  # Θα είναι 1.0940
    comment="Clean setup"
)
```

**Συμβουλή 2: Τοποθετήστε εντολές πριν από γνωστά επίπεδα**
```python
# Οικονομικό ημερολόγιο: στήριξη στο 1.0820
# Τοποθέτηση εντολής πριν η αγορά φτάσει στο επίπεδο
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-placed at support"
)
# Η εντολή περιμένει μέχρι η τιμή να πέσει στο 1.0820
```

**Συμβουλή 3: Ελέγξτε την κατάσταση της εντολής αργότερα**
```python
# Τοποθέτηση εντολής
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# Αργότερα: ελέγξτε αν εκτελέστηκε
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"Η εντολή #{ticket} εκτελέστηκε και είναι πλέον θέση")
        break

if not filled:
    print(f"Η εντολή #{ticket} είναι ακόμη εκκρεμής")
```

---

## 📚 Δείτε επίσης

- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT με SL/TP
- [buy_market_with_sltp](buy_market_with_sltp.md) - Αγορά στην αγορά με SL/TP
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) - BUY LIMIT χωρίς SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Τροποποίηση SL/TP μετά την εκτέλεση
