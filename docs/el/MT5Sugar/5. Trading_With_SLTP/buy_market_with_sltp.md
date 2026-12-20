# Άνοιγμα θέσης BUY με SL/TP (`buy_market_with_sltp`)

> **Μέθοδος Sugar:** Ανοίγει θέση BUY στην αγορά με Stop Loss και Take Profit σε μία κλήση.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Επιστρέφει:** Αριθμός ticket θέσης (`int`)
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def buy_market_with_sltp(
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

- Ανοίγει θέση BUY στην τρέχουσα τιμή ASK
- Ορίζει αυτόματα Stop Loss και Take Profit
- Υποστηρίζει τόσο απόλυτες τιμές όσο και σημειογραφία σε pips
- Υπολογίζει SL/TP από pips χρησιμοποιώντας την τιμή point του συμβόλου

**Βασικές συμπεριφορές:**

- BUY: SL κάτω από την είσοδο, TP πάνω από την είσοδο
- Μπορεί να χρησιμοποιήσει απόλυτες τιμές (sl, tp) Ή pips (sl_pips, tp_pips)
- Υπολογισμός pips: `price ± (pips × point × 10)`
- Ανακτά τις πληροφορίες του συμβόλου αν χρησιμοποιηθούν pips
- Προεπιλεγμένο slippage: 10 points

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.buy_market_with_sltp()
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

1. Το Sugar ανακτά το τρέχον tick (τιμή ASK)
2. Αν δοθεί sl_pips ή tp_pips, ανακτά τις πληροφορίες του συμβόλου για την τιμή του point
3. Υπολογίζει τις τιμές SL/TP: SL = ask - (pips × point × 10), TP = ask + (pips × point × 10)
4. Κατασκευάζει OrderSendRequest με τα πεδία stop_loss και take_profit
5. Στέλνει την εντολή μέσω Service → Account → gRPC
6. Επιστρέφει τον αριθμό ticket σε περίπτωση επιτυχίας

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε την `buy_market_with_sltp()` όταν:**

- Χρειάζεστε διαχείριση κινδύνου από την είσοδο (απαιτείται SL/TP)
- Θέλετε να ορίσετε SL/TP σε pips (ευκολότερο από τον υπολογισμό τιμών)
- Υλοποιείτε αυτοματοποιημένες στρατηγικές με σταθερό risk/reward
- Χρειάζεστε η θέση να ανοίξει με προστασία αμέσως

**Μην το χρησιμοποιείτε όταν:**

- Θέλετε να προσθέσετε SL/TP αργότερα (χρησιμοποιήστε την `buy_market()` και μετά την `modify_position_sltp()`)
- Χρειάζεστε σύνθετη λογική τροποποίησης εντολών
- Δεν απαιτείται SL/TP αρχικά

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Χρήση pips (Συνιστάται)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Άνοιγμα BUY με SL 50 pips και TP 100 pips
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips κάτω από την είσοδο
        tp_pips=100,  # Take Profit 100 pips πάνω από την είσοδο
        comment="1:2 risk/reward"
    )

    print(f"Η θέση BUY άνοιξε: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Έξοδος:
# Η θέση BUY άνοιξε: #123456795
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### Παράδειγμα 2: Χρήση απόλυτων τιμών

```python
async def buy_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Λήψη της τρέχουσας τιμής
    ask = await sugar.get_ask()  # 1.0850

    # Άνοιγμα BUY με συγκεκριμένες τιμές SL/TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # Stop Loss στο 1.0800
        tp=1.0950,  # Take Profit στο 1.0950
        comment="Support/Resistance levels"
    )

    print(f"BUY στο {ask}")
    print(f"SL: 1.0800, TP: 1.0950")
```

### Παράδειγμα 3: Στρατηγική διαχείρισης κινδύνου

```python
async def fixed_risk_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Σταθερός κίνδυνος: 1% του υπολοίπου του λογαριασμού
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # κίνδυνος 1%

    # Υπολογισμός όγκου με βάση SL 50 pips
    # Για το EURUSD: 1 pip = $1 ανά 0.1 lot
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # Απλοποιημένο

    # Άνοιγμα με risk/reward 1:2
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # 2x reward
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"Θέση: #{ticket}")
    print(f"Κίνδυνος: ${risk_amount:.2f} (1% από ${balance})")
    print(f"Όγκος: {volume:.2f} lots")
```

---

## Συνήθη λάθη

**Λάθος 1: Ανάμειξη pips και τιμών**
```python
# ΣΦΑΛΜΑ: Μην αναμειγνύετε sl/tp με sl_pips/tp_pips
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # Απόλυτη τιμή
    tp_pips=100     # Pips
)
# Και τα δύο θα χρησιμοποιηθούν, το tp_pips υπερισχύει του tp
```

**Λύση:** Χρησιμοποιήστε είτε απόλυτες τιμές Ή pips, όχι και τα δύο
```python
# Επιλογή 1: Όλα σε pips
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# Επιλογή 2: Όλα απόλυτα
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**Λάθος 2: Λάθος κατεύθυνση SL/TP για BUY**
```python
# ΣΦΑΛΜΑ: SL πάνω από την είσοδο, TP κάτω από την είσοδο (ανάποδα!)
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # ΛΑΘΟΣ: SL πάνω από την είσοδο
    tp=1.0800   # ΛΑΘΟΣ: TP κάτω από την είσοδο
)
# Η εντολή πιθανότατα θα αποτύχει ή θα ενεργοποιηθεί αμέσως
```

**Λύση:** Θυμηθείτε BUY: SL κάτω, TP πάνω
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # Σωστό: SL κάτω από την είσοδο (50 pips)
    tp=1.0950   # Σωστό: TP πάνω από την είσοδο (100 pips)
)
```

**Λάθος 3: SL/TP πολύ κοντά στην είσοδο**
```python
# ΣΦΑΛΜΑ: Δεν τηρείται το ελάχιστο επίπεδο stop του broker
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # Πολύ κοντά (το ελάχιστο του broker είναι 10 pips)
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid stops"
```

**Λύση:** Ελέγξτε το ελάχιστο επίπεδο stop του broker
```python
# Χρησιμοποιήστε λογικές αποστάσεις SL/TP
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # Πάνω από το ελάχιστο του broker
    tp_pips=40
)
```

---

## Συμβουλές

**Συμβουλή 1: Γρήγορη αναλογία risk/reward 1:2**
```python
# Ορίστε το TP σε 2x του SL για R/R 1:2
sl_pips = 50
tp_pips = sl_pips * 2  # 100 pips

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**Συμβουλή 2: Χρησιμοποιήστε pips για σταθερό κίνδυνο σε όλα τα σύμβολα**
```python
# Οι ίδιες τιμές pip λειτουργούν σε διαφορετικά σύμβολα
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"Θέση {symbol}: #{ticket}")
```

**Συμβουλή 3: Υπολογίστε το πραγματικό ποσό κινδύνου**
```python
# Ελέγξτε τον πραγματικό κίνδυνο σε δολάρια πριν τη συναλλαγή
sl_pips = 50
volume = 0.1

# Για το EURUSD: 1 pip ≈ $1 ανά 0.1 lot
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"Κίνδυνος: ${risk_dollars} για {volume} lots με SL {sl_pips} pip")

if risk_dollars <= 100:  # Έλεγχος μέγιστου κινδύνου
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 Δείτε επίσης

- [sell_market_with_sltp](sell_market_with_sltp.md) - Άνοιγμα SELL με SL/TP
- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT με SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Άνοιγμα BUY χωρίς SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Τροποποίηση SL/TP μετά το άνοιγμα
