# Τροποποίηση μόνο του Stop Loss θέσης (`modify_position_sl`)

> **Μέθοδος Sugar:** Βοηθητική μέθοδος για την τροποποίηση μόνο του Stop Loss μιας θέσης.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.modify_position_sl(ticket, sl)`
* **Επιστρέφει:** `True` αν τροποποιήθηκε με επιτυχία, `False` διαφορετικά
* **Επίπεδο:** HIGH (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 Παράμετροι εισόδου

| Παράμετρος | Τύπος | Υποχρεωτικό | Προεπιλογή | Περιγραφή |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ναι | - | Αριθμός ticket της θέσης |
| `sl` | `float` | Ναι | - | Νέα τιμή Stop Loss |

---

## Τιμή επιστροφής

| Τύπος | Περιγραφή |
|------|-------------|
| `bool` | `True` αν η τροποποίηση ήταν επιτυχής (return_code == 10009), `False` διαφορετικά |

**Προκαλεί:**
- `ValueError` αν δεν βρεθεί θέση με το δοσμένο ticket

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Τροποποιεί μόνο την τιμή Stop Loss
- Διατηρεί αμετάβλητο το Take Profit
- Βοηθητικό wrapper γύρω από το `modify_position_sltp()`
- Καθαρότερη σύνταξη για τροποποιήσεις μόνο του SL

**Βασικές συμπεριφορές:**

- Το Take Profit παραμένει αμετάβλητο
- Πρέπει να τηρεί το ελάχιστο stop level του broker
- Το SL πρέπει να είναι έγκυρο για την κατεύθυνση της θέσης
- Καλεί εσωτερικά το `modify_position_sltp(ticket, sl=sl, tp=None)`

---

## ⚡ Τι συμβαίνει εσωτερικά

```
MT5Sugar.modify_position_sl()
    ↓ καλεί
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ λαμβάνει τη θέση
MT5Service.get_opened_orders()
    ↓ δημιουργεί OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ terminal MT5
```

**Αλυσίδα κλήσεων:**

1. Το Sugar καλεί το modify_position_sltp() με την παράμετρο sl και tp=None
2. Δείτε το [modify_position_sltp](modify_position_sltp.md) για την πλήρη αλυσίδα
3. Η τιμή του Take Profit διατηρείται από την τρέχουσα θέση

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- Εσωτερική κλήση: `src/pymt5/mt5_sugar.py:1196`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε το `modify_position_sl()` όταν:**

- Χρειάζεται να αλλάξετε μόνο το Stop Loss
- Υλοποιείτε trailing stops
- Μετακινείτε το SL στο breakeven
- Το Take Profit πρέπει να παραμείνει αμετάβλητο

**Μην το χρησιμοποιείτε όταν:**

- Χρειάζεται να τροποποιήσετε και SL και TP (χρησιμοποιήστε το `modify_position_sltp()`)
- Θέλετε να τροποποιήσετε μόνο το TP (χρησιμοποιήστε το `modify_position_tp()`)

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Μετακίνηση SL στο breakeven

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Άνοιγμα θέσης στα 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Αναμονή για κέρδος 30 pips
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # Μετακίνηση SL στο breakeven (το TP παραμένει στον αρχικό στόχο)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"Το SL μετακινήθηκε στο breakeven: {entry_price}")
                break

        await asyncio.sleep(5)

```

### Παράδειγμα 2: Σφίξιμο του Stop Loss

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Άνοιγμα με SL 50 pip
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pips

    print(f"Αρχικό SL: {initial_sl}")

    # Μετά από λίγο, σφίξιμο στα 30 pips
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pips
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"Το SL σφίχτηκε στα: {new_sl}")

```

### Παράδειγμα 3: Απλό trailing stop

```python
async def simple_trailing():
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

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pips

    current_sl = entry - 0.0050  # Αρχικό SL
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # Παρακολούθηση του stop (trailing)
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # Μετακίνηση SL μόνο προς τα πάνω
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"Το SL μετακινήθηκε (trailed) στα: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Συνήθη λάθη

**Λάθος 1: Ξεχνάτε ότι το TP παραμένει αμετάβλητο**
```python
# Αν η θέση είχε TP στα 1.0950, παραμένει στα 1.0950
await sugar.modify_position_sl(ticket, sl=1.0800)

# Το TP εξακολουθεί να είναι 1.0950, δεν αφαιρείται
```

**Λύση:** Για να τροποποιήσετε και το TP, χρησιμοποιήστε το modify_position_sltp()
```python
# Τροποποίηση και των δύο
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**Λάθος 2: Λάθος κατεύθυνση SL**
```python
# Θέση BUY στα 1.0850
ticket = await sugar.buy_market()

# ΣΦΑΛΜΑ: SL πάνω από την τιμή εισόδου
await sugar.modify_position_sl(ticket, sl=1.0900)  # Λάθος κατεύθυνση
```

**Λύση:** Θυμηθείτε BUY: SL κάτω από την είσοδο
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # Σωστό
```

**Λάθος 3: Μη έλεγχος της τιμής επιστροφής**
```python
# Η τροποποίηση μπορεί να αποτύχει (όρια broker κ.λπ.)
await sugar.modify_position_sl(ticket, sl=1.0800)
# Το SL μπορεί να μην άλλαξε αν απέτυχε
```

**Λύση:** Ελέγξτε την τιμή επιστροφής
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("Η τροποποίηση του SL απέτυχε")
```

---

## Συμβουλές

**Συμβουλή 1: Αφαίρεση του SL ορίζοντάς το σε 0**
```python
# Αφαίρεση του Stop Loss (διατήρηση του TP)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**Συμβουλή 2: Μαζική τροποποίηση SL για όλες τις θέσεις**
```python
# Μετακίνηση όλων των θέσεων στο breakeven
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # Μετακίνηση SL στην τιμή εισόδου
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"Η θέση #{pos.ticket} μετακινήθηκε στο breakeven")
```

**Συμβουλή 3: Σταδιακό σφίξιμο του SL**
```python
# Σταδιακό σφίξιμο του SL καθώς κινείται η τιμή
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # Προοδευτικά στενότερο

for new_sl in stops:
    # Αναμονή μέχρι η τιμή να δικαιολογεί στενότερο SL
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"Το SL σφίχτηκε στα {new_sl}")
```

---

## 📚 Δείτε επίσης

- [modify_position_tp](modify_position_tp.md) - Τροποποίηση μόνο του Take Profit
- [modify_position_sltp](modify_position_sltp.md) - Τροποποίηση και SL και TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Άνοιγμα με SL/TP
- [close_position](close_position.md) - Κλείσιμο θέσης
