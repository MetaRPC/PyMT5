# Τροποποίηση μόνο του Take Profit θέσης (`modify_position_tp`)

> **Μέθοδος Sugar:** Βοηθητική μέθοδος για την τροποποίηση μόνο του Take Profit μιας θέσης.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.modify_position_tp(ticket, tp)`
* **Επιστρέφει:** `True` αν τροποποιήθηκε με επιτυχία, `False` διαφορετικά
* **Επίπεδο:** HIGH (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 Παράμετροι εισόδου

| Παράμετρος | Τύπος | Υποχρεωτικό | Προεπιλογή | Περιγραφή |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ναι | - | Αριθμός ticket της θέσης |
| `tp` | `float` | Ναι | - | Νέα τιμή Take Profit |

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

- Τροποποιεί μόνο την τιμή Take Profit
- Διατηρεί αμετάβλητο το Stop Loss
- Βοηθητικό wrapper γύρω από το `modify_position_sltp()`
- Καθαρότερη σύνταξη για τροποποιήσεις μόνο του TP

**Βασικές συμπεριφορές:**

- Το Stop Loss παραμένει αμετάβλητο
- Πρέπει να τηρεί το ελάχιστο stop level του broker
- Το TP πρέπει να είναι έγκυρο για την κατεύθυνση της θέσης
- Καλεί εσωτερικά το `modify_position_sltp(ticket, sl=None, tp=tp)`

---

## ⚡ Τι συμβαίνει εσωτερικά

```
MT5Sugar.modify_position_tp()
    ↓ καλεί
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ λαμβάνει τη θέση
MT5Service.get_opened_orders()
    ↓ δημιουργεί OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ terminal MT5
```

**Αλυσίδα κλήσεων:**

1. Το Sugar καλεί το modify_position_sltp() με την παράμετρο tp και sl=None
2. Δείτε το [modify_position_sltp](modify_position_sltp.md) για την πλήρη αλυσίδα
3. Η τιμή του Stop Loss διατηρείται από την τρέχουσα θέση

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- Εσωτερική κλήση: `src/pymt5/mt5_sugar.py:1196`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε το `modify_position_tp()` όταν:**

- Χρειάζεται να αλλάξετε μόνο το Take Profit
- Επεκτείνετε τον στόχο κέρδους
- Προσθέτετε TP σε θέση χωρίς TP
- Το Stop Loss πρέπει να παραμείνει αμετάβλητο

**Μην το χρησιμοποιείτε όταν:**

- Χρειάζεται να τροποποιήσετε και SL και TP (χρησιμοποιήστε το `modify_position_sltp()`)
- Θέλετε να τροποποιήσετε μόνο το SL (χρησιμοποιήστε το `modify_position_sl()`)

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Προσθήκη TP σε θέση

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Άνοιγμα θέσης χωρίς TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # Χωρίς TP αρχικά
    )

    print(f"Θέση ανοίχτηκε: #{ticket} μόνο με SL")

    # Αργότερα, προσθήκη Take Profit
    entry = 1.0850
    tp_price = entry + 0.0100  # TP 100 pips

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"Το TP προστέθηκε στα {tp_price}")

```

### Παράδειγμα 2: Επέκταση στόχου κέρδους

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Άνοιγμα με συντηρητικό TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # Συντηρητικό 1:1 R/R
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"Αρχικό TP: {initial_tp} (50 pips)")

    # Αν η τάση συνεχιστεί, επέκταση του TP
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # Επέκταση TP στα 100 pips
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"Το TP επεκτάθηκε στα {new_tp} (100 pips)")

```

### Παράδειγμα 3: Δυναμικό TP βάσει μεταβλητότητας

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Άνοιγμα θέσης
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # Υπολογισμός TP βάσει της πρόσφατης κίνησης της τιμής (απλοποιημένο)
    # Σε πραγματικό σενάριο, χρησιμοποιήστε ATR ή άλλο μέτρο μεταβλητότητας
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # Ορισμός TP στο 3x του τρέχοντος spread
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"Δυναμικό TP ορίστηκε στα {tp_price}")
        print(f"Απόσταση TP: {tp_distance:.5f}")

```

---

## Συνήθη λάθη

**Λάθος 1: Ξεχνάτε ότι το SL παραμένει αμετάβλητο**
```python
# Αν η θέση είχε SL στα 1.0800, παραμένει στα 1.0800
await sugar.modify_position_tp(ticket, tp=1.0950)

# Το SL εξακολουθεί να είναι 1.0800, δεν αφαιρείται
```

**Λύση:** Για να τροποποιήσετε και το SL, χρησιμοποιήστε το modify_position_sltp()
```python
# Τροποποίηση και των δύο
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Λάθος 2: Λάθος κατεύθυνση TP**
```python
# Θέση BUY στα 1.0850
ticket = await sugar.buy_market()

# ΣΦΑΛΜΑ: TP κάτω από την τιμή εισόδου
await sugar.modify_position_tp(ticket, tp=1.0800)  # Λάθος κατεύθυνση
```

**Λύση:** Θυμηθείτε BUY: TP πάνω από την είσοδο
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # Σωστό
```

**Λάθος 3: Ορισμός TP πολύ κοντά**
```python
# Ο broker απαιτεί ελάχιστη απόσταση
bid = await sugar.get_bid()  # 1.0850

# ΣΦΑΛΜΑ: TP μόνο 2 pips μακριά (ελάχιστο broker είναι 10)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# Επιστρέφει False
```

**Λύση:** Τηρήστε το ελάχιστο stop level του broker
```python
bid = await sugar.get_bid()

# Χρησιμοποιήστε τουλάχιστον το ελάχιστο του broker (π.χ. 10 pips)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## Συμβουλές

**Συμβουλή 1: Αφαίρεση του TP ορίζοντάς το σε 0**
```python
# Αφαίρεση του Take Profit (διατήρηση του SL)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**Συμβουλή 2: Κλιμάκωση του TP βάσει μεγέθους θέσης**
```python
# Μεγαλύτερες θέσεις = πιο κοντινό TP (λιγότερος κίνδυνος)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # Μεγάλη θέση: συντηρητικό TP (50 pips)
        tp = pos.price_open + 0.0050
    else:
        # Μικρή θέση: επιθετικό TP (100 pips)
        tp = pos.price_open + 0.0100

    # Για θέσεις BUY
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**Συμβουλή 3: Προοδευτική προσαρμογή TP**
```python
# Επέκταση του TP καθώς η θέση κινείται σε κέρδος
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # Προοδευτικοί στόχοι

for new_tp in tps:
    # Αναμονή μέχρι η τιμή να κινηθεί πιο κοντά στο τρέχον TP
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"Το TP επεκτάθηκε στα {new_tp}")
```

---

## 📚 Δείτε επίσης

- [modify_position_sl](modify_position_sl.md) - Τροποποίηση μόνο του Stop Loss
- [modify_position_sltp](modify_position_sltp.md) - Τροποποίηση και SL και TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Άνοιγμα με SL/TP
- [close_position](close_position.md) - Κλείσιμο θέσης
