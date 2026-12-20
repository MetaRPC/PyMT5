# Λήψη όλων των συμβόλων (`get_all_symbols`)

> **Μέθοδος Sugar:** Επιστρέφει την πλήρη λίστα όλων των διαθέσιμων συμβόλων trading.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.get_all_symbols()`
* **Επιστρέφει:** Λίστα ονομάτων συμβόλων (strings)
* **Επίπεδο:** HIGH (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 Παράμετροι εισόδου

Δεν απαιτούνται παράμετροι.

---

## Τιμή επιστροφής

| Τύπος | Περιγραφή |
|------|-------------|
| `List[str]` | Λίστα όλων των διαθέσιμων ονομάτων συμβόλων (π.χ. ["EURUSD", "GBPUSD", ...]) |

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Λαμβάνει την πλήρη λίστα όλων των συμβόλων που είναι διαθέσιμα στον broker
- Χρησιμοποιεί βελτιστοποιημένη μαζική λήψη με σελιδοποίηση
- Επιστρέφει 100 σύμβολα ανά σελίδα
- Πιο αποδοτικό από μεμονωμένες ερωτήσεις συμβόλων

**Βασικές συμπεριφορές:**

- Διαχειρίζεται αυτόματα τη σελιδοποίηση
- Επιστρέφει ΟΛΑ τα σύμβολα (όχι μόνο τα ορατά)
- Λαμβάνει 100 σύμβολα ανά αίτημα
- Μπορεί να επιστρέψει εκατοντάδες σύμβολα
- Επιστρέφει μόνο ονόματα συμβόλων (όχι πλήρεις πληροφορίες)

---

## ⚡ Τι συμβαίνει εσωτερικά

```
MT5Sugar.get_all_symbols()
    ↓ επαναλαμβάνει με σελιδοποίηση (100 ανά σελίδα)
    ↓ καλεί
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ καλεί
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ terminal MT5
    ↓ εξάγει τα ονόματα συμβόλων από το SymbolParams
```

**Αλυσίδα κλήσεων:**

1. Το Sugar ξεκινά βρόχο σελιδοποίησης (page=1, size=100)
2. Το Sugar καλεί το Service.get_symbol_params_many() χωρίς φίλτρο
3. Το Service προωθεί στο Account.symbol_params_many()
4. Το Account στέλνει αίτημα gRPC στο terminal
5. Το Sugar εξάγει το name από κάθε SymbolParams
6. Συνεχίζει τη σελιδοποίηση μέχρι να ληφθούν όλα τα σύμβολα
7. Επιστρέφει την πλήρη λίστα ονομάτων συμβόλων

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε το `get_all_symbols()` όταν:**

- Δημιουργείτε UI επιλογής συμβόλων
- Σαρώνετε όλα τα σύμβολα για ευκαιρίες
- Επικυρώνετε λίστες συμβόλων
- Ανακαλύπτετε διαθέσιμα εργαλεία
- Λειτουργίες αυτόματης συμπλήρωσης συμβόλων

**Μην το χρησιμοποιείτε όταν:**

- Χρειάζεστε μόνο συγκεκριμένα σύμβολα (ορίστε τα σταθερά)
- Χρειάζεστε μόνο ζεύγη forex (χρησιμοποιήστε φιλτραρισμένη προσέγγιση)
- Χρειάζεστε πλήρεις πληροφορίες συμβόλου (χρησιμοποιήστε το `get_symbol_info()`)
- Ελέγχετε αν υπάρχει ένα σύμβολο (χρησιμοποιήστε το `is_symbol_available()`)

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Εμφάνιση όλων των διαθέσιμων συμβόλων

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Λήψη όλων των συμβόλων
    symbols = await sugar.get_all_symbols()

    print(f"Σύνολο διαθέσιμων συμβόλων: {len(symbols)}")
    print(f"Πρώτα 10 σύμβολα: {symbols[:10]}")

# Έξοδος:
# Σύνολο διαθέσιμων συμβόλων: 358
# Πρώτα 10 σύμβολα: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### Παράδειγμα 2: Εύρεση μόνο ζευγών forex

```python
async def find_forex_pairs():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Λήψη όλων των συμβόλων
    all_symbols = await sugar.get_all_symbols()

    # Συνηθισμένοι κωδικοί νομισμάτων forex
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # Φιλτράρισμα ζευγών forex (και τα δύο νομίσματα στην κοινή λίστα)
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"Ζεύγη forex: {len(forex_pairs)}")
    print(forex_pairs)

# Έξοδος:
# Ζεύγη forex: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### Παράδειγμα 3: Αναζήτηση συγκεκριμένων συμβόλων

```python
async def search_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Λήψη όλων των συμβόλων
    all_symbols = await sugar.get_all_symbols()

    # Εύρεση συμβόλων χρυσού
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"Σύμβολα χρυσού: {gold_symbols}")

    # Εύρεση ζευγών EUR
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"Ζεύγη EUR ({len(eur_pairs)}): {eur_pairs}")

    # Εύρεση crypto
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"Crypto: {crypto}")
```

---

## Συνήθη λάθη

**Λάθος 1: Αναμονή ταξινομημένων αποτελεσμάτων**
```python
# Τα σύμβολα μπορεί να μην είναι με αλφαβητική σειρά
symbols = await sugar.get_all_symbols()
# Η σειρά εξαρτάται από την απάντηση του broker
```

**Λύση:** Ταξινομήστε χειροκίνητα αν χρειάζεται
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**Λάθος 2: Μη προσωρινή αποθήκευση των αποτελεσμάτων**
```python
# Η επαναλαμβανόμενη λήψη όλων των συμβόλων είναι αργή
for i in range(10):
    symbols = await sugar.get_all_symbols()  # Αργό!
    # Κάνε κάτι με τα σύμβολα
```

**Λύση:** Αποθηκεύστε προσωρινά τη λίστα
```python
# Λήψη μία φορά
symbols_cache = await sugar.get_all_symbols()

# Χρήση της αποθηκευμένης λίστας
for i in range(10):
    # Χρήση του symbols_cache
    pass
```

**Λάθος 3: Υπόθεση ότι όλα τα σύμβολα είναι διαπραγματεύσιμα**
```python
# Δεν είναι όλα τα σύμβολα διαπραγματεύσιμα εκείνη τη στιγμή
symbols = await sugar.get_all_symbols()

# Κάποια μπορεί να είναι απενεργοποιημένα ή περιορισμένα
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # Μπορεί να αποτύχει!
```

**Λύση:** Ελέγξτε πρώτα αν το σύμβολο είναι διαπραγματεύσιμο
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # Έλεγχος διαθεσιμότητας
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # Τώρα είναι ασφαλές να διαπραγματευτείτε
        pass
```

---

## Συμβουλές

**Συμβουλή 1: Προσωρινή αποθήκευση συμβόλων με TTL**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """Λήψη συμβόλων με cache 1 ώρας."""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# Χρήση
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**Συμβουλή 2: Ομαδοποίηση συμβόλων ανά τύπο**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """Ομαδοποίηση συμβόλων σε κατηγορίες."""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['Metals'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['Crypto'].append(symbol)
        elif len(symbol) == 6:  # Πιθανότατα forex
            groups['Forex'].append(symbol)
        else:
            groups['Other'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}: {len(syms)} σύμβολα")
```

**Συμβουλή 3: Δημιουργία αυτόματης συμπλήρωσης συμβόλων**
```python
async def autocomplete_symbol(prefix: str):
    """Αυτόματη συμπλήρωση ονομάτων συμβόλων."""
    all_symbols = await sugar.get_all_symbols()

    # Εύρεση αντιστοιχίσεων
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # Επιστροφή των 10 κορυφαίων αντιστοιχίσεων

# Χρήση
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 Δείτε επίσης

- [get_symbol_info](get_symbol_info.md) - Λήψη πλήρων παραμέτρων συμβόλου
- [is_symbol_available](is_symbol_available.md) - Έλεγχος αν υπάρχει σύμβολο
- [get_symbol_digits](get_symbol_digits.md) - Λήψη δεκαδικών ψηφίων για σύμβολο
