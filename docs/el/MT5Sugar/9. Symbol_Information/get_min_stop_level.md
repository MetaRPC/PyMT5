# Λήψη ελάχιστου stop level (`get_min_stop_level`)

> **Μέθοδος Sugar:** Επιστρέφει την ελάχιστη επιτρεπόμενη απόσταση για Stop Loss και Take Profit σε points.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.get_min_stop_level(symbol)`
* **Επιστρέφει:** Ελάχιστο stop level σε points (ακέραιος)
* **Επίπεδο:** HIGH (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def get_min_stop_level(self, symbol: str) -> int
```

---

## 🔽 Παράμετροι εισόδου

| Παράμετρος | Τύπος | Υποχρεωτικό | Προεπιλογή | Περιγραφή |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ναι | - | Σύμβολο trading (π.χ. "EURUSD") |

---

## Τιμή επιστροφής

| Τύπος | Περιγραφή |
|------|-------------|
| `int` | Ελάχιστο stop level σε points (0 σημαίνει καμία περιοριστική τιμή) |

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Λαμβάνει την ελάχιστη επιτρεπόμενη απόσταση μεταξύ τιμής και SL/TP
- Επιστρέφει την τιμή σε points (όχι pips)
- Χρησιμοποιείται για την επικύρωση της τοποθέτησης SL/TP
- Περιορισμός που ορίζεται από τον broker

**Βασικές συμπεριφορές:**

- Επιστρέφει 0 αν δεν υπάρχει ελάχιστος περιορισμός
- Η τιμή είναι σε points (EURUSD: 1 point = 0.00001)
- Το ίδιο ελάχιστο ισχύει και για SL και για TP
- Μετριέται από την τρέχουσα τιμή, όχι την τιμή ανοίγματος
- Η παραβίασή του προκαλεί απόρριψη της συναλλαγής

---

## ⚡ Τι συμβαίνει εσωτερικά

```
MT5Sugar.get_min_stop_level()
    ↓ καλεί
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ καλεί
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ terminal MT5
    ↓ επιστρέφει το ελάχιστο stop level
```

**Αλυσίδα κλήσεων:**

1. Το Sugar καλεί το Service.get_symbol_integer() με την ιδιότητα SYMBOL_TRADE_STOPS_LEVEL
2. Το Service προωθεί στο Account.symbol_info_integer()
3. Το Account στέλνει αίτημα gRPC με το enum της ιδιότητας
4. Το terminal ανακτά το ελάχιστο stop level για το σύμβολο
5. Επιστρέφει ακέραια τιμή σε points

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε το `get_min_stop_level()` όταν:**

- Επικυρώνετε SL/TP πριν την τοποθέτηση εντολής
- Υπολογίζετε ασφαλείς αποστάσεις SL/TP
- Δημιουργείτε λογική επικύρωσης εντολών
- Πρόληψη σφαλμάτων στο αυτοματοποιημένο trading
- Προσαρμόζετε τα SL/TP στις απαιτήσεις του broker

**Μην το χρησιμοποιείτε όταν:**

- Ο broker δεν έχει περιορισμούς (επιστρέφει έτσι κι αλλιώς 0)
- Γνωρίζετε ήδη το ελάχιστο επίπεδο
- Δεν χρησιμοποιείτε SL/TP στις εντολές
- Κάνετε μόνο εντολές αγοράς χωρίς SL/TP

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Έλεγχος ελάχιστου stop level

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_min_level():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Λήψη ελάχιστου stop level
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: Κανένας περιορισμός ελάχιστου stop level")
    else:
        print(f"{symbol}: Ελάχιστο stop level = {min_level} points")

        # Λήψη πληροφοριών συμβόλου για μετατροπή points σε τιμή
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"Ελάχιστη απόσταση SL/TP: {min_distance:.{info.digits}f}")

# Έξοδος:
# EURUSD: Ελάχιστο stop level = 20 points
# Ελάχιστη απόσταση SL/TP: 0.00020
```

### Παράδειγμα 2: Επικύρωση SL/TP πριν την εντολή

```python
async def validate_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Λήψη τρέχουσας τιμής και ελάχιστου επιπέδου
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # Επιθυμητό SL 10 points από την τιμή
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # Επικύρωση
    if min_level > 0 and desired_sl_points < min_level:
        print(f"ΣΦΑΛΜΑ: SL πολύ κοντά στην τιμή")
        print(f"Επιθυμητό: {desired_sl_points} points")
        print(f"Ελάχιστο: {min_level} points")

        # Προσαρμογή στο ελάχιστο
        adjusted_sl = bid - (min_level * info.point)
        print(f"Προσαρμοσμένο SL: {adjusted_sl:.{info.digits}f}")
    else:
        print(f"Η επικύρωση του SL πέρασε")

        # Ασφαλές να τοποθετηθεί η εντολή
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# Έξοδος:
# ΣΦΑΛΜΑ: SL πολύ κοντά στην τιμή
# Επιθυμητό: 10 points
# Ελάχιστο: 20 points
# Προσαρμοσμένο SL: 1.08412
```

### Παράδειγμα 3: Υπολογιστής ασφαλούς SL/TP

```python
async def calculate_safe_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Λήψη απαιτήσεων
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # Ο χρήστης θέλει SL/TP 50 pips
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 points

    # Έλεγχος σε σχέση με το ελάχιστο
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Προσαρμόστηκε από {desired_pips} σε {actual_points/10} pips (ελάχιστο broker)")

    # Υπολογισμός SL/TP για εντολή BUY
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"Είσοδος: {ask:.{info.digits}f}")
    print(f"SL: {sl_price:.{info.digits}f} ({actual_points} points)")
    print(f"TP: {tp_price:.{info.digits}f} ({actual_points} points)")

    # Τοποθέτηση εντολής
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"Η εντολή τοποθετήθηκε: {ticket}")
```

---

## Συνήθη λάθη

**Λάθος 1: Σύγχυση points και pips**
```python
# ΣΦΑΛΜΑ: το min_level είναι σε points, όχι pips
min_level = await sugar.get_min_stop_level("EURUSD")
# Επιστρέφει 20 (points), όχι 2 (pips)

# Ορισμός SL 20 pips μακριά αντί για 20 points
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # ΛΑΘΟΣ! Πολύ μακριά
```

**Λύση:** Χρησιμοποιήστε τα points απευθείας
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# Σωστό: το min_level είναι ήδη σε points
sl = bid - (min_level * info.point)
```

**Λάθος 2: Μη έλεγχος για μηδέν**
```python
# Υπόθεση ότι το ελάχιστο υπάρχει πάντα
min_level = await sugar.get_min_stop_level("EURUSD")

# Αν επιστρέψει 0, δεν απαιτείται ελάχιστο
# Η λογική επικύρωσης μπορεί να αποτύχει
if desired_points < min_level:  # Πάντα False αν min_level=0
    print("Πολύ κοντά")
```

**Λύση:** Ελέγξτε ρητά για μηδέν
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"Πολύ κοντά, το ελάχιστο είναι {min_level} points")
```

**Λάθος 3: Χρήση τιμής ανοίγματος αντί για τρέχουσα τιμή**
```python
# ΣΦΑΛΜΑ: Το ελάχιστο είναι από την ΤΡΕΧΟΥΣΑ τιμή, όχι την τιμή ανοίγματος
open_price = 1.08500
sl = open_price - (min_level * info.point)

# Αν η τρέχουσα τιμή κινήθηκε, αυτό το SL μπορεί να παραβιάζει το ελάχιστο
```

**Λύση:** Χρησιμοποιείτε πάντα την τρέχουσα τιμή αγοράς
```python
# Για θέση BUY (έλεγχος σε σχέση με το BID)
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# Για θέση SELL (έλεγχος σε σχέση με το ASK)
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## Συμβουλές

**Συμβουλή 1: Βοηθητική συνάρτηση επικύρωσης SL/TP**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """Επικύρωση ότι τα SL/TP πληρούν την απαίτηση ελάχιστης απόστασης."""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # Κανένας περιορισμός

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # Έλεγχος SL
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL πολύ κοντά: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # Έλεγχος TP
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP πολύ κοντά: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# Χρήση
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 points

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**Συμβουλή 2: Αυτόματη προσαρμογή στο ελάχιστο**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """Εξασφάλιση ότι το SL/TP πληροί την ελάχιστη απαίτηση."""
    min_level = await sugar.get_min_stop_level(symbol)

    # Χρήση του μεγαλύτερου μεταξύ επιθυμητού και ελάχιστου
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Προσαρμόστηκε από {desired_points} σε {actual_points} points (ελάχιστο broker)")

    return actual_points

# Χρήση
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**Συμβουλή 3: Βοηθητική συνάρτηση μετατροπής points σε τιμή**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """Υπολογισμός τιμών SL/TP εξασφαλίζοντας την ελάχιστη απόσταση."""
    # Λήψη ελάχιστου και προσαρμογή
    min_level = await sugar.get_min_stop_level(symbol)
    actual_points = max(distance_points, min_level)

    info = await sugar.get_symbol_info(symbol)
    distance = actual_points * info.point

    if order_type == "BUY":
        price = info.ask
        sl = price - distance
        tp = price + distance
    else:  # SELL
        price = info.bid
        sl = price + distance
        tp = price - distance

    return {
        "entry": price,
        "sl": sl,
        "tp": tp,
        "distance_points": actual_points
    }

# Χρήση
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"Είσοδος: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 Δείτε επίσης

- [get_symbol_info](get_symbol_info.md) - Λήψη παραμέτρων συμβόλου συμπεριλαμβανομένης της τιμής point
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Άνοιγμα BUY με SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Τροποποίηση SL/TP σε θέση
