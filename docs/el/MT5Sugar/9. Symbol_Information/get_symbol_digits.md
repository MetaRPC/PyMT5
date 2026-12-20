# Λήψη των digits του συμβόλου (`get_symbol_digits`)

> **Μέθοδος Sugar:** Επιστρέφει τον αριθμό των δεκαδικών ψηφίων στην τιμή του συμβόλου.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.get_symbol_digits(symbol)`
* **Επιστρέφει:** Αριθμός ψηφίων μετά την υποδιαστολή (ακέραιος)
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def get_symbol_digits(self, symbol: str) -> int
```

---

## 🔽 Παράμετροι εισόδου

| Παράμετρος | Τύπος | Υποχρεωτική | Προεπιλογή | Περιγραφή |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ναι | - | Σύμβολο συναλλαγών (π.χ. "EURUSD") |

---

## Τιμή επιστροφής

| Τύπος | Περιγραφή |
|------|-------------|
| `int` | Αριθμός δεκαδικών ψηφίων (π.χ. 5 για EURUSD, 3 για USDJPY, 2 για XAUUSD) |

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Λαμβάνει τη δεκαδική ακρίβεια για τις τιμές του συμβόλου
- Απαραίτητο για τη μορφοποίηση τιμών
- Χρησιμοποιείται σε υπολογισμούς τιμών
- Τιμή που εξαρτάται από τον broker

**Βασικές συμπεριφορές:**

- Τα κύρια νομίσματα forex έχουν συνήθως 5 ψηφία (EURUSD: 1.08432)
- Τα ζεύγη JPY έχουν συνήθως 3 ψηφία (USDJPY: 149.385)
- Τα μέταλλα έχουν συνήθως 2 ψηφία (XAUUSD: 2043.50)
- Απαιτείται για τη σωστή εμφάνιση των τιμών
- Χρησιμοποιείται σε υπολογισμούς στρογγυλοποίησης

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.get_symbol_digits()
    ↓ calls
MT5Service.get_symbol_integer(symbol, SYMBOL_DIGITS)
    ↓ calls
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_DIGITS)
    ↓ MT5 Terminal
    ↓ returns digits value
```

**Αλυσίδα κλήσεων:**

1. Το Sugar καλεί την Service.get_symbol_integer() με την ιδιότητα SYMBOL_DIGITS
2. Η υπηρεσία προωθεί στην Account.symbol_info_integer()
3. Ο λογαριασμός στέλνει αίτημα gRPC με το enum της ιδιότητας
4. Το τερματικό ανακτά την τιμή digits για το σύμβολο
5. Επιστρέφει ακέραιο (αριθμό δεκαδικών ψηφίων)

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε την `get_symbol_digits()` όταν:**

- Μορφοποιείτε τιμές για εμφάνιση
- Στρογγυλοποιείτε τιμές σε έγκυρη ακρίβεια
- Υπολογίζετε διαφορές τιμών
- Καταγράφετε τιμές
- Δημιουργείτε επικύρωση εισόδου τιμής

**Μην το χρησιμοποιείτε όταν:**

- Έχετε ήδη SymbolInfo (χρησιμοποιήστε το info.digits)
- Με προκαθορισμένα σύμβολα με γνωστά ψηφία
- Δεν χρειάζεστε ακριβή μορφοποίηση
- Δουλεύετε με όγκους (όχι τιμές)

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Σωστή μορφοποίηση τιμών

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def format_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "USDJPY", "XAUUSD"]

    for symbol in symbols:
        # Λήψη των digits
        digits = await sugar.get_symbol_digits(symbol)

        # Λήψη της τρέχουσας τιμής
        bid = await sugar.get_bid(symbol)

        # Μορφοποίηση με τη σωστή ακρίβεια
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} ψηφία)")

# Έξοδος:
# EURUSD: 1.08432 (5 ψηφία)
# USDJPY: 149.385 (3 ψηφία)
# XAUUSD: 2043.50 (2 ψηφία)
```

### Παράδειγμα 2: Στρογγυλοποίηση τιμής σε έγκυρη ακρίβεια

```python
async def round_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Ο χρήστης υπολογίζει μια προσαρμοσμένη τιμή
    calculated_price = 1.084567890123  # Πάρα πολλά δεκαδικά

    # Λήψη της έγκυρης ακρίβειας
    digits = await sugar.get_symbol_digits(symbol)

    # Στρογγυλοποίηση σε έγκυρη ακρίβεια
    valid_price = round(calculated_price, digits)

    print(f"Υπολογισμένη: {calculated_price}")
    print(f"Στρογγυλοποιημένη ({digits} ψηφία): {valid_price:.{digits}f}")

    # Τώρα είναι ασφαλές να χρησιμοποιηθεί σε εντολή
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# Έξοδος:
# Υπολογισμένη: 1.084567890123
# Στρογγυλοποιημένη (5 ψηφία): 1.08457
```

### Παράδειγμα 3: Υπολογισμός τιμής pip

```python
async def calculate_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Λήψη δύο τιμών
    price1 = 1.08432
    price2 = 1.08567

    # Λήψη των digits για τον προσδιορισμό του μεγέθους του pip
    digits = await sugar.get_symbol_digits(symbol)

    # Υπολογισμός της διαφοράς
    diff = abs(price2 - price1)

    # Μετατροπή σε pips με βάση τα digits
    if digits == 5 or digits == 3:
        # Τιμολόγηση 5 ψηφίων: 1 pip = 10 points
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # Τιμολόγηση 4 ψηφίων: 1 pip = 1 point
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} ψηφία):")
    print(f"Τιμή 1: {price1:.{digits}f}")
    print(f"Τιμή 2: {price2:.{digits}f}")
    print(f"Διαφορά: {pips:.1f} pips")

# Έξοδος:
# EURUSD (5 ψηφία):
# Τιμή 1: 1.08432
# Τιμή 2: 1.08567
# Διαφορά: 13.5 pips
```

---

## Συνήθη λάθη

**Λάθος 1: Σταθερή τιμή για τα digits**
```python
# ΣΦΑΛΜΑ: Τα digits μπορεί να διαφέρουν ανά broker
price = 1.08432
formatted = f"{price:.5f}"  # Υποθέτει 5 ψηφία

# Λειτουργεί για ορισμένους brokers, αποτυγχάνει για άλλους
```

**Λύση:** Πάντα ανακτήστε τα δυναμικά
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**Λάθος 2: Σύγχυση των digits με το point**
```python
# ΣΦΑΛΜΑ: digits != τιμή point
digits = await sugar.get_symbol_digits("EURUSD")  # Επιστρέφει 5

# Αυτό ΔΕΝ είναι το ίδιο με το point (0.00001)
point = 10 ** -digits  # 0.00001 ✓
```

**Λύση:** Χρησιμοποιήστε το SymbolInfo για το point
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**Λάθος 3: Χρήση λάθος διαχωριστικού δεκαδικών**
```python
# Το locale του συστήματος μπορεί να χρησιμοποιεί κόμμα
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # Μπορεί να εκτυπώσει "1,08432" σε ορισμένα locales

# Το MT5 αναμένει τελεία, όχι κόμμα
```

**Λύση:** Επιβάλετε διαχωριστικό τελείας
```python
# Πάντα χρησιμοποιήστε τελεία για το MT5
formatted = f"{price:.{digits}f}".replace(',', '.')

# Ή χρησιμοποιήστε ρητή μορφοποίηση
formatted = "{:.{}f}".format(price, digits)
```

---

## Συμβουλές

**Συμβουλή 1: Βοηθητική συνάρτηση μορφοποίησης τιμών**
```python
async def format_price(sugar, symbol, price):
    """Μορφοποιεί την τιμή με τη σωστή ακρίβεια για το σύμβολο."""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# Χρήση
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"BID: {formatted}")
```

**Συμβουλή 2: Επικυρωτής τιμής**
```python
async def validate_price_precision(sugar, symbol, price):
    """Ελέγχει αν η τιμή έχει έγκυρη ακρίβεια."""
    digits = await sugar.get_symbol_digits(symbol)

    # Στρογγυλοποίηση σε έγκυρη ακρίβεια
    rounded = round(price, digits)

    # Έλεγχος αν άλλαξε
    if rounded != price:
        print(f"Προειδοποίηση: Η τιμή {price} στρογγυλοποιήθηκε σε {rounded:.{digits}f}")
        return rounded

    return price

# Χρήση
price = 1.084567890  # Πάρα πολλά δεκαδικά
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**Συμβουλή 3: Πίνακας τιμών πολλαπλών συμβόλων**
```python
async def price_table(sugar, symbols):
    """Εμφανίζει μορφοποιημένες τιμές για πολλαπλά σύμβολα."""
    print(f"{'Σύμβολο':<10} {'BID':<12} {'ASK':<12} {'Spread'}")
    print("-" * 50)

    for symbol in symbols:
        digits = await sugar.get_symbol_digits(symbol)
        bid = await sugar.get_bid(symbol)
        ask = await sugar.get_ask(symbol)
        spread = ask - bid

        print(f"{symbol:<10} "
              f"{bid:<12.{digits}f} "
              f"{ask:<12.{digits}f} "
              f"{spread:.{digits}f}")

# Χρήση
await price_table(sugar, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])

# Έξοδος:
# Σύμβολο    BID          ASK          Spread
# --------------------------------------------------
# EURUSD     1.08432      1.08445      0.00013
# GBPUSD     1.26789      1.26805      0.00016
# USDJPY     149.385      149.398      0.013
# XAUUSD     2043.50      2043.80      0.30
```

---

## 📚 Δείτε επίσης

- [get_symbol_info](get_symbol_info.md) - Λήψη πλήρων πληροφοριών συμβόλου (περιλαμβάνει τα digits)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) - Λήψη της τρέχουσας τιμής BID
- [get_ask](../3.%20Prices_Quotes/get_ask.md) - Λήψη της τρέχουσας τιμής ASK
