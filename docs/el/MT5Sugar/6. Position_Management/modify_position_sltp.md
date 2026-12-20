# Τροποποίηση SL/TP θέσης (`modify_position_sltp`)

> **Μέθοδος Sugar:** Τροποποιεί το Stop Loss και/ή το Take Profit μιας ανοιχτής θέσης.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **Επιστρέφει:** `True` αν τροποποιήθηκε με επιτυχία, `False` διαφορετικά
* **Επίπεδο:** HIGH (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 Παράμετροι εισόδου

| Παράμετρος | Τύπος | Υποχρεωτικό | Προεπιλογή | Περιγραφή |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ναι | - | Αριθμός ticket της θέσης |
| `sl` | `Optional[float]` | Όχι | `None` | Νέα τιμή Stop Loss (None για διατήρηση της τρέχουσας) |
| `tp` | `Optional[float]` | Όχι | `None` | Νέα τιμή Take Profit (None για διατήρηση της τρέχουσας) |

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

- Λαμβάνει την τρέχουσα θέση βάσει του ticket
- Τροποποιεί το Stop Loss και/ή το Take Profit
- Διατηρεί τις μη τροποποιημένες τιμές
- Επικυρώνει την τροποποίηση με το terminal

**Βασικές συμπεριφορές:**

- Περάστε `None` για να διατηρήσετε το τρέχον SL ή TP αμετάβλητο
- Πρέπει να τηρεί το ελάχιστο stop level του broker
- Τα SL/TP πρέπει να είναι έγκυρα για την κατεύθυνση της θέσης
- Επιστρέφει False αν η τροποποίηση αποτύχει

---

## ⚡ Τι συμβαίνει εσωτερικά

```
MT5Sugar.modify_position_sltp()
    ↓ λαμβάνει τη θέση
MT5Service.get_opened_orders()
    ↓ βρίσκει τη θέση, διατηρεί τα τρέχοντα SL/TP
    ↓ δημιουργεί OrderModifyRequest
MT5Service.modify_order()
    ↓ καλεί
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ terminal MT5
```

**Αλυσίδα κλήσεων:**

1. Το Sugar λαμβάνει όλες τις θέσεις μέσω του Service.get_opened_orders()
2. Το Sugar αναζητά τη θέση με το αντίστοιχο ticket
3. Αν δεν βρεθεί, προκαλεί ValueError
4. Το Sugar διατηρεί τα τρέχοντα SL/TP αν οι νέες τιμές είναι None
5. Το Sugar δημιουργεί OrderModifyRequest με το ticket και τα νέα SL/TP
6. Το Sugar καλεί το Service.modify_order()
7. Το Service προωθεί στο Account.order_modify()
8. Επιστρέφει True αν returned_code == 10009, διαφορετικά False

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε το `modify_position_sltp()` όταν:**

- Προσαρμόζετε το Stop Loss αφού η θέση κινηθεί σε κέρδος
- Ορίζετε Take Profit μετά το άνοιγμα της θέσης
- Υλοποιείτε στρατηγικές trailing stop
- Κάνετε προσαρμογές διαχείρισης κινδύνου

**Μην το χρησιμοποιείτε όταν:**

- Θέλετε να τροποποιήσετε μόνο το SL (χρησιμοποιήστε το `modify_position_sl()` για σαφήνεια)
- Θέλετε να τροποποιήσετε μόνο το TP (χρησιμοποιήστε το `modify_position_tp()` για σαφήνεια)
- Η θέση έχει ήδη κλείσει

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Προσθήκη SL/TP σε υπάρχουσα θέση

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Άνοιγμα θέσης χωρίς SL/TP
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Θέση ανοίχτηκε: #{ticket}")

    # Προσθήκη SL/TP μετά το άνοιγμα
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # Stop Loss στα 1.0800
        tp=1.0950   # Take Profit στα 1.0950
    )

    if success:
        print("Τα SL/TP προστέθηκαν με επιτυχία")
    else:
        print("Απέτυχε η προσθήκη SL/TP")

```

### Παράδειγμα 2: Μετακίνηση Stop Loss στο breakeven

```python
async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Άνοιγμα θέσης BUY στα 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Αρχικό SL 50 pips
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Παρακολούθηση θέσης
    while True:
        current_price = await sugar.get_bid()

        # Μετακίνηση SL στο breakeven όταν υπάρχει κέρδος 30 pips
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # Μετακίνηση SL στην είσοδο (breakeven)
                tp=None          # Διατήρηση του TP αμετάβλητου
            )

            if success:
                print("Το Stop Loss μετακινήθηκε στο breakeven")
                break

        await asyncio.sleep(5)

```

### Παράδειγμα 3: Trailing stop

```python
async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Άνοιγμα θέσης BUY
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pips

    best_price = entry_price
    current_sl = entry_price - 0.0050  # Αρχικό SL 50 pips

    # Ορισμός αρχικού SL
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # Παρακολούθηση του stop (trailing)
    while True:
        current_price = await sugar.get_bid()

        # Ενημέρωση της καλύτερης τιμής
        if current_price > best_price:
            best_price = current_price

            # Υπολογισμός νέου SL
            new_sl = best_price - trailing_distance

            # Μετακίνηση SL μόνο προς τα πάνω, ποτέ προς τα κάτω
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"Το SL μετακινήθηκε (trailed) στα {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Συνήθη λάθη

**Λάθος 1: Λάθος κατεύθυνση SL/TP**
```python
# Θέση BUY ανοιγμένη στα 1.0850
ticket = await sugar.buy_market()

# ΣΦΑΛΜΑ: SL πάνω από την είσοδο, TP κάτω από την είσοδο (ανάποδα!)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # ΛΑΘΟΣ: SL πάνω από την είσοδο
    tp=1.0800   # ΛΑΘΟΣ: TP κάτω από την είσοδο
)
# Η τροποποίηση πιθανότατα θα αποτύχει
```

**Λύση:** Θυμηθείτε BUY: SL κάτω, TP πάνω
```python
# Θέση BUY στα 1.0850
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # Σωστό: SL κάτω από την είσοδο
    tp=1.0950   # Σωστό: TP πάνω από την είσοδο
)
```

**Λάθος 2: Μη διαχείριση της περίπτωσης μη εύρεσης θέσης**
```python
# Η θέση έχει ήδη κλείσει ή το ticket είναι άκυρο
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**Λύση:** Ελέγξτε πρώτα αν υπάρχει η θέση
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"Η θέση {ticket} δεν βρέθηκε")
```

**Λάθος 3: SL/TP πολύ κοντά στην τρέχουσα τιμή**
```python
# Ο broker απαιτεί ελάχιστο stop level 10 pips
bid = await sugar.get_bid()  # 1.0850

# ΣΦΑΛΜΑ: SL μόνο 2 pips μακριά (ελάχιστο broker είναι 10)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # Πολύ κοντά!
)
# Επιστρέφει False
```

**Λύση:** Τηρήστε το ελάχιστο stop level του broker
```python
bid = await sugar.get_bid()

# Χρησιμοποιήστε τουλάχιστον το ελάχιστο του broker (π.χ. 10 pips)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # 10 pips μακριά
)
```

---

## Συμβουλές

**Συμβουλή 1: Τροποποιήστε μόνο ό,τι χρειάζεστε**
```python
# Τροποποίηση μόνο του SL, διατήρηση του TP αμετάβλητου
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# Τροποποίηση μόνο του TP, διατήρηση του SL αμετάβλητου
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# Τροποποίηση και των δύο
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Συμβουλή 2: Αφαίρεση SL/TP ορίζοντάς τα σε 0**
```python
# Αφαίρεση Stop Loss και Take Profit
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**Συμβουλή 3: Μαζική τροποποίηση πολλών θέσεων**
```python
# Τροποποίηση SL για όλες τις θέσεις
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # Μετακίνηση SL στο breakeven για όλες τις κερδοφόρες θέσεις
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # Τιμή εισόδου
            tp=None
        )
        print(f"Η θέση #{pos.ticket} μετακινήθηκε στο breakeven")
```

---

## 📚 Δείτε επίσης

- [modify_position_sl](modify_position_sl.md) - Τροποποίηση μόνο του Stop Loss
- [modify_position_tp](modify_position_tp.md) - Τροποποίηση μόνο του Take Profit
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Άνοιγμα με SL/TP
- [close_position](close_position.md) - Πλήρες κλείσιμο θέσης
