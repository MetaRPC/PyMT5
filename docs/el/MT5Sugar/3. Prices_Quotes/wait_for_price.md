# Αναμονή για ενημέρωση τιμής (`wait_for_price`)

> **Μέθοδος Sugar:** Περιμένει για έγκυρη ενημέρωση τιμής με παραμετροποιήσιμο χρονικό όριο.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **Επιστρέφει:** dataclass `PriceInfo` όταν ληφθεί η τιμή
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 Παράμετροι εισόδου

| Παράμετρος | Τύπος | Υποχρεωτική | Προεπιλογή | Περιγραφή |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Όχι | `None` | Όνομα συμβόλου (χρησιμοποιεί την προεπιλογή αν δεν καθοριστεί) |
| `timeout` | `float` | Όχι | `5.0` | Μέγιστος χρόνος αναμονής σε δευτερόλεπτα |

---

## Τιμή επιστροφής

| Πεδίο | Τύπος | Περιγραφή |
|-------|------|-------------|
| `symbol` | `str` | Όνομα συμβόλου |
| `bid` | `float` | Τρέχουσα τιμή BID (τιμή πώλησης) |
| `ask` | `float` | Τρέχουσα τιμή ASK (τιμή αγοράς) |
| `spread` | `float` | Τρέχον spread (ask - bid) |
| `time` | `datetime` | Timestamp τιμής |

---

## 🏛️ Βασικά στοιχεία

**Τι κάνει:**

- Επιχειρεί να ανακτήσει την τιμή εντός της περιόδου του χρονικού ορίου
- Χρησιμοποιεί το asyncio.timeout για λειτουργία με χρονικό περιορισμό
- Λανσάρει TimeoutError αν δεν ληφθεί τιμή εγκαίρως
- Επιστρέφει PriceInfo σε επιτυχία

**Βασικές συμπεριφορές:**

- Λανσάρει `ValueError` αν δεν καθοριστεί σύμβολο και δεν έχει οριστεί προεπιλογή
- Λανσάρει `TimeoutError` αν λήξει το χρονικό όριο πριν ληφθεί η τιμή
- Το προεπιλεγμένο χρονικό όριο είναι 5 δευτερόλεπτα
- Εσωτερικά καλεί την `get_price_info()`

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.wait_for_price()
    ↓ περικλείει με timeout
MT5Sugar.get_price_info()
    ↓ καλεί
MT5Service.get_symbol_tick()
    ↓ καλεί
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ Τερματικό MT5
```

**Αλυσίδα κλήσεων:**

1. Το Sugar περικλείει την get_price_info() σε context asyncio.timeout
2. Αν η τιμή ληφθεί εντός του χρονικού ορίου, επιστρέφει PriceInfo
3. Αν λήξει το χρονικό όριο, λανσάρει TimeoutError με περιγραφικό μήνυμα
4. Ο μηχανισμός χρονικού ορίου αποτρέπει το επ' αόριστον κρέμασμα

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- Εσωτερική κλήση στην get_price_info: `src/pymt5/mt5_sugar.py:530`

---

## Πότε να το χρησιμοποιείτε

**Χρησιμοποιήστε την `wait_for_price()` όταν:**

- Ξεκινάτε και χρειάζεται να διασφαλίσετε τη σύνδεση με την αγορά
- Επικυρώνετε ότι το σύμβολο έχει ζωντανές τιμές
- Χρειάζεστε τιμή με εγγύηση χρονικού ορίου
- Κατασκευάζετε ανθεκτικές ακολουθίες εκκίνησης

**Μην το χρησιμοποιείτε όταν:**

- Γνωρίζετε ότι η αγορά είναι ανοιχτή (χρησιμοποιήστε την `get_price_info()`)
- Χρειάζεστε ενημερώσεις streaming (χρησιμοποιήστε το streaming κέρδους θέσεων)
- Το χρονικό όριο δεν είναι σημαντικό (χρησιμοποιήστε την `get_price_info()`)

---

## 🔗 Παραδείγματα

### Παράδειγμα 1: Ασφαλής εκκίνηση σύνδεσης

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Αναμονή έως 10 δευτερόλεπτα για έγκυρη τιμή
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"Η σύνδεση επικυρώθηκε! BID: {price.bid}")

    except TimeoutError as e:
        print(f"Αποτυχία λήψης τιμής: {e}")
        await sugar.disconnect()
        return

    # Συνέχεια με τη λογική συναλλαγών
    await sugar.disconnect()
```

### Παράδειγμα 2: Επικύρωση πολλαπλών συμβόλων

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}: OK (BID: {price.bid})")

        except TimeoutError:
            print(f"{symbol}: Δεν υπάρχουν διαθέσιμες τιμές")

    await sugar.disconnect()
```

### Παράδειγμα 3: Επανάληψη με εκθετική υποχώρηση

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"Επιτυχία στην προσπάθεια {attempt + 1}")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"Η προσπάθεια {attempt + 1} απέτυχε, νέα προσπάθεια...")
            timeout *= 2  # Εκθετική υποχώρηση

            if attempt == max_attempts - 1:
                print("Όλες οι προσπάθειες απέτυχαν")

    await sugar.disconnect()
```

---

## Συνήθη λάθη

**Λάθος 1: Πολύ μικρό χρονικό όριο**
```python
# ΣΦΑΛΜΑ: Πολύ μικρό χρονικό όριο για αργές συνδέσεις
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # Αποτυγχάνει ακόμα και με έγκυρη σύνδεση
    pass
```

**Λύση:** Χρησιμοποιήστε λογικό χρονικό όριο (5-10 δευτερόλεπτα)
```python
# Δώστε αρκετό χρόνο για το δίκτυο και το τερματικό
price = await sugar.wait_for_price(timeout=10.0)
```

**Λάθος 2: Χρήση κατά το κλείσιμο της αγοράς**
```python
# Η αγορά είναι κλειστή, θα λήγει πάντα το χρονικό όριο
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # Αναμενόμενο τα σαββατοκύριακα/αργίες
    pass
```

**Λύση:** Ελέγξτε πρώτα τις ώρες της αγοράς ή διαχειριστείτε τη λήξη ομαλά
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("Η αγορά μπορεί να είναι κλειστή ή το σύμβολο μη διαθέσιμο")
```

**Λάθος 3: Μη διαχείριση του TimeoutError**
```python
# ΣΦΑΛΜΑ: Η μη διαχειρισμένη εξαίρεση καταρρίπτει το πρόγραμμα
price = await sugar.wait_for_price(timeout=3.0)  # Μπορεί να λανσάρει!
```

**Λύση:** Περικλείετε πάντα σε try-except
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # Διαχείριση της λήξης ομαλά
    logger.error(f"Λήξη χρονικού ορίου τιμής: {e}")
```

---

## Συμβουλές

**Συμβουλή 1: Επικύρωση σύνδεσης μετά τη σύνδεση**
```python
await sugar.quick_connect("YourBroker-Demo")

# Διασφάλιση ότι η σύνδεση είναι πλήρως λειτουργική
try:
    await sugar.wait_for_price(timeout=10.0)
    print("Η σύνδεση είναι έτοιμη")
except TimeoutError:
    print("Η σύνδεση δημιουργήθηκε αλλά δεν υπάρχουν δεδομένα αγοράς")
```

**Συμβουλή 2: Χρήση για ανίχνευση ωρών αγοράς**
```python
# Γρήγορος έλεγχος διαθεσιμότητας αγοράς
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"Αγορά {'ανοιχτή' if market_open else 'κλειστή'}")
```

**Συμβουλή 3: Συνδυασμός με επιλογή συμβόλου**
```python
# Διασφάλιση ότι το σύμβολο είναι επιλεγμένο και έχει τιμές
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# Αναμονή για τιμή ώστε να επιβεβαιωθεί ότι η επιλογή λειτούργησε
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"Το {symbol} επιλέχθηκε και λαμβάνει τιμές")
except TimeoutError:
    print(f"Η επιλογή του {symbol} απέτυχε ή δεν υπάρχουν τιμές")
```

---

## 📚 Δείτε επίσης

- [get_price_info](get_price_info.md) - Λήψη τιμής χωρίς χρονικό όριο
- [get_bid](get_bid.md) - Λήψη μόνο της τιμής BID
- [get_ask](get_ask.md) - Λήψη μόνο της τιμής ASK
- [get_spread](get_spread.md) - Λήψη μόνο του spread
