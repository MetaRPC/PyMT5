# Άνοιγμα θέσης SELL με SL/TP (`sell_market_with_sltp`)

> **Μέθοδος Sugar:** Ανοίγει θέση SELL στην αγορά με Stop Loss και Take Profit σε μία κλήση.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Επιστρέφει:** Αριθμός ticket θέσης (`int`)
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def sell_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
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
| `volume` | `float` | Όχι | `0.01` | Όγκος θέσης σε lots |
| `sl` | `Optional[float]` | Όχι | `None` | Τιμή Stop Loss (απόλυτη τιμή) |
| `tp` | `Optional[float]` | Όχι | `None` | Τιμή Take Profit (απόλυτη τιμή) |
| `sl_pips` | `Optional[float]` | Όχι | `None` | Stop Loss σε pips (εναλλακτικά του sl) |
| `tp_pips` | `Optional[float]` | Όχι | `None` | Take Profit σε pips (εναλλακτικά του tp) |
| `comment` | `str` | Όχι | `""` | Σχόλιο εντολής (ορατό στο τερματικό) |
| `magic` | `int` | Όχι | `0` | Magic number για την αναγνώριση της εντολής |

---

## Τιμή επιστροφής

| Τύπος | Περιγραφή |
|------|-------------|
| `int` | Αριθμός ticket θέσης (μοναδικό αναγνωριστικό) |

**Λανσάρει:**

- `ValueError` αν δεν καθοριστεί σύμβολο και δεν έχει οριστεί προεπιλογή
- `RuntimeError` αν αποτύχει η εκτέλεση της εντολής (returned_code != 10009)

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Ανοίγει θέση SELL στην τρέχουσα τιμή BID
- Ορίζει αυτόματα Stop Loss και Take Profit
- Υποστηρίζει τόσο απόλυτες τιμές όσο και σημειογραφία σε pips
- Υπολογίζει SL/TP από pips χρησιμοποιώντας την τιμή point του συμβόλου

**Βασικές συμπεριφορές:**

- SELL: SL πάνω από την είσοδο, TP κάτω από την είσοδο
- Μπορεί να χρησιμοποιήσει απόλυτες τιμές (sl, tp) Ή pips (sl_pips, tp_pips)
- Υπολογισμός pips: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
- Ανακτά τις πληροφορίες του συμβόλου αν χρησιμοποιηθούν pips
- Προεπιλεγμένο slippage: 10 points

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.sell_market_with_sltp()
    ↓ fetches price
MT5Service.get_symbol_tick()
    ↓ if pips provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP prices
    ↓ builds OrderSendRequest with SL/TP
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Αλυσίδα κλήσεων:**

1. Το Sugar ανακτά το τρέχον tick (τιμή BID)
2. Αν δοθεί sl_pips ή tp_pips, ανακτά τις πληροφορίες του συμβόλου για την τιμή του point
3. Υπολογίζει τις τιμές SL/TP: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
4. Κατασκευάζει OrderSendRequest με τα πεδία stop_loss και take_profit
5. Στέλνει την εντολή μέσω Service → Account → gRPC
6. Επιστρέφει τον αριθμό ticket σε περίπτωση επιτυχίας

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:903`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε την `sell_market_with_sltp()` όταν:**

- Χρειάζεστε διαχείριση κινδύνου από την είσοδο (απαιτείται SL/TP)
- Θέλετε να ορίσετε SL/TP σε pips (ευκολότερο από τον υπολογισμό τιμών)
- Υλοποιείτε αυτοματοποιημένες στρατηγικές με σταθερό risk/reward
- Αναμένετε την τιμή να πέσει με καθορισμένο κίνδυνο

**Μην το χρησιμοποιείτε όταν:**

- Θέλετε να προσθέσετε SL/TP αργότερα (χρησιμοποιήστε την `sell_market()` και μετά την `modify_position_sltp()`)
- Χρειάζεστε σύνθετη λογική τροποποίησης εντολών
- Δεν απαιτείται SL/TP αρχικά

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Χρήση pips (Συνιστάται)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Άνοιγμα SELL με SL 50 pips και TP 100 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips πάνω από την είσοδο
        tp_pips=100,  # Take Profit 100 pips κάτω από την είσοδο
        comment="1:2 risk/reward"
    )

    print(f"Η θέση SELL άνοιξε: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Έξοδος:
# Η θέση SELL άνοιξε: #123456796
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### Παράδειγμα 2: Χρήση απόλυτων τιμών

```python
async def sell_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Λήψη της τρέχουσας τιμής
    bid = await sugar.get_bid()  # 1.0850

    # Άνοιγμα SELL με συγκεκριμένες τιμές SL/TP
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # Stop Loss στο 1.0900 (πάνω από την είσοδο)
        tp=1.0750,  # Take Profit στο 1.0750 (κάτω από την είσοδο)
        comment="Resistance/Support levels"
    )

    print(f"SELL στο {bid}")
    print(f"SL: 1.0900, TP: 1.0750")
```

### Παράδειγμα 3: Στρατηγική πτωτικής τάσης

```python
async def downtrend_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Έλεγχος αν βρισκόμαστε σε πτωτική τάση (απλοποιημένα)
    bid = await sugar.get_bid()

    # Άνοιγμα SELL αναμένοντας συνέχιση
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # Στενό stop
        tp_pips=120,  # 3x reward
        comment="Downtrend continuation"
    )

    print(f"Θέση SELL: #{ticket}")
    print(f"Risk/Reward: 1:3")

    # Παρακολούθηση θέσης
    floating_profit = await sugar.get_floating_profit()
    print(f"Τρέχον P&L: ${floating_profit:.2f}")
```

---

## Συνήθη λάθη

**Λάθος 1: Λάθος κατεύθυνση SL/TP για SELL**
```python
# ΣΦΑΛΜΑ: SL κάτω από την είσοδο, TP πάνω από την είσοδο (ανάποδα!)
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # ΛΑΘΟΣ: SL κάτω από την είσοδο
    tp=1.0900   # ΛΑΘΟΣ: TP πάνω από την είσοδο
)
# Η εντολή πιθανότατα θα αποτύχει ή θα ενεργοποιηθεί αμέσως
```

**Λύση:** Θυμηθείτε SELL: SL πάνω, TP κάτω
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Σωστό: SL πάνω από την είσοδο (50 pips)
    tp=1.0750   # Σωστό: TP κάτω από την είσοδο (100 pips)
)
```

**Λάθος 2: Σύγχυση της λογικής SL/TP μεταξύ BUY και SELL**
```python
# BUY: SL κάτω, TP πάνω
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # 50 pips ΚΑΤΩ από την είσοδο
    tp_pips=100  # 100 pips ΠΑΝΩ από την είσοδο
)

# SELL: SL πάνω, TP κάτω (αντίθετα!)
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # 50 pips ΠΑΝΩ από την είσοδο
    tp_pips=100  # 100 pips ΚΑΤΩ από την είσοδο
)
```

**Λάθος 3: Χρήση των ίδιων απόλυτων τιμών για πολλαπλές συναλλαγές**
```python
# ΣΦΑΛΜΑ: Η αγορά κινήθηκε, οι παλιές τιμές SL/TP δεν ισχύουν
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# 1 ώρα αργότερα, η τιμή στο 1.0800
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Ακόμη έγκυρη αλλά πολύ μακριά (100 pips!)
    tp=1.0750   # Ήδη χτυπημένη! Η εντολή αποτυγχάνει
)
```

**Λύση:** Χρησιμοποιήστε pips για σταθερή συμπεριφορά
```python
# Λειτουργεί ανεξάρτητα από την τρέχουσα τιμή
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# Αργότερα, εξακολουθεί να λειτουργεί σωστά
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## Συμβουλές

**Συμβουλή 1: Trailing SELL με βελτίωση της εισόδου**
```python
# Αν η τιμή κινείται προς τα κάτω, περιμένετε καλύτερη είσοδο
initial_bid = await sugar.get_bid()  # 1.0850

# Αναμονή 60 δευτερολέπτων
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# Καλύτερη είσοδος (η τιμή έπεσε)
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Improved entry"
    )
```

**Συμβουλή 2: Συνδυάστε με επίπεδα αντίστασης**
```python
# Πώληση στην αντίσταση με SL πάνω από την αντίσταση
resistance = 1.0900
bid = await sugar.get_bid()

# Συναλλαγή μόνο αν είναι κοντά στην αντίσταση
if abs(bid - resistance) < 0.0010:  # Εντός 10 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # SL 10 pips πάνω από την αντίσταση
        tp=resistance - 0.0100,  # TP 100 pips κάτω
        comment="Sell at resistance"
    )
```

**Συμβουλή 3: Κλιμακωτή είσοδος με πολλαπλές θέσεις**
```python
# Άνοιγμα πολλαπλών θέσεων SELL με διαφορετικά επίπεδα TP
base_sl_pips = 50

tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25)  # TP 50, 75, 100 pips

    ticket = await sugar.sell_market_with_sltp(
        volume=0.01,
        sl_pips=base_sl_pips,
        tp_pips=tp_pips,
        comment=f"Scaled TP {tp_pips}"
    )
    tickets.append(ticket)

print(f"Άνοιξαν {len(tickets)} κλιμακωτές θέσεις")
```

---

## 📚 Δείτε επίσης

- [buy_market_with_sltp](buy_market_with_sltp.md) - Άνοιγμα BUY με SL/TP
- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT με SL/TP
- [sell_market](../4.%20Simple_Trading/sell_market.md) - Άνοιγμα SELL χωρίς SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Τροποποίηση SL/TP μετά το άνοιγμα
