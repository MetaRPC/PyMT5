# Έλεγχος αν το σύμβολο είναι συγχρονισμένο

> **Αίτημα:** έλεγχος αν τα δεδομένα του συμβόλου είναι συγχρονισμένα με τον διακομιστή.

**Πληροφορίες API:**

* **API χαμηλού επιπέδου:** `MT5Account.symbol_is_synchronized(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.MarketInfo`
* **Ορισμός Proto:** `SymbolIsSynchronized` (ορίζεται στο `mt5-term-api-market-info.proto`)

### RPC

* **Υπηρεσία:** `mt5_term_api.MarketInfo`
* **Μέθοδος:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **Πελάτης χαμηλού επιπέδου (generated):** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 Μόνο τα απαραίτητα

* **Τι είναι.** Ελέγχει αν τα δεδομένα αγοράς ενός συμβόλου είναι επί του παρόντος συγχρονισμένα με τον διακομιστή του broker.
* **Γιατί το χρειάζεστε.** Διασφαλίστε ότι το σύμβολο έχει έγκυρα, ενημερωμένα δεδομένα πριν την υποβολή ερωτημάτων για τιμές ή την τοποθέτηση εντολών.
* **Πότε να το χρησιμοποιείτε.** Μετά την επιλογή ενός συμβόλου, πριν την ανάγνωση δεδομένων tick, ή κατά την επικύρωση της διαθεσιμότητας ενός συμβόλου.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να επαληθεύσετε τη διαθεσιμότητα των δεδομένων του συμβόλου:

* Έλεγχος της κατάστασης συγχρονισμού του συμβόλου πριν τις συναλλαγές
* Επικύρωση των δεδομένων του συμβόλου μετά την κλήση του `symbol_select()`
* Διασφάλιση ότι τα δεδομένα tick είναι τρέχοντα και έγκυρα
* Διάγνωση ελλειπόντων ή παλιών δεδομένων αγοράς
* Υλοποίηση λογικής επανάληψης για την επιλογή συμβόλου
* Επαλήθευση της συνδεσιμότητας του συμβόλου πριν τις λειτουργίες

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**-> [symbol_is_synchronized - Πώς λειτουργεί](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## Υπογραφή μεθόδου

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**Μήνυμα αιτήματος:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**Μήνυμα απάντησης:**

```protobuf
message SymbolIsSynchronizedReply {
  oneof response {
    SymbolIsSynchronizedData data = 1;
    Error error = 2;
  }
}

message SymbolIsSynchronizedData {
  bool synchronized = 1;
}
```

---

## 🔽 Είσοδος

| Παράμετρος     | Τύπος                    | Περιγραφή                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | Όνομα συμβόλου προς έλεγχο                                    |
| `deadline`    | `datetime` (optional)   | Deadline για την κλήση gRPC (UTC datetime)               |
| `cancellation_event` | `asyncio.Event` (optional) | Συμβάν για την ακύρωση της λειτουργίας                    |

---

## ⬆️ Έξοδος

| Πεδίο          | Τύπος   | Τύπος Python | Περιγραφή                                |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool`      | True αν τα δεδομένα του συμβόλου είναι συγχρονισμένα        |

**Τιμή επιστροφής:** Η μέθοδος επιστρέφει αντικείμενο `SymbolIsSynchronizedData` με το boolean πεδίο `synchronized`.

---

## 🧩 Σημειώσεις & συμβουλές

* **Αυτόματη επανασύνδεση:** Ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC με αυτόματη επανασύνδεση μέσω `execute_with_reconnect`.
* **Προεπιλεγμένο timeout:** Αν το `deadline` είναι `None`, η μέθοδος θα περιμένει επ' αόριστον (ή μέχρι το timeout του διακομιστή).
* **Πρόσβαση στην τιμή:** Το επιστρεφόμενο αντικείμενο έχει πεδίο `.synchronized` (όχι `.is_synchronized`).
* **Επιλογή συμβόλου:** Αν το `synchronized` είναι `False`, καλέστε `symbol_select(symbol, True)` για να προσθέσετε το σύμβολο στο Market Watch.
* **Καθυστέρηση συγχρονισμού:** Μετά την επιλογή ενός συμβόλου, ο συγχρονισμός μπορεί να διαρκέσει 1-2 δευτερόλεπτα.
* **Λογική επανάληψης:** Υλοποιήστε polling με καθυστερήσεις όταν αναμένετε συγχρονισμό.
* **Εξάρτηση δεδομένων tick:** Αν δεν είναι συγχρονισμένο, το `symbol_info_tick()` μπορεί να επιστρέψει μηδενικές ή παλιές τιμές.
* **Δεν είναι σφάλμα:** Η επιστροφή `False` είναι φυσιολογική κατάσταση, όχι κατάσταση σφάλματος.

---

## 🔗 Παραδείγματα χρήσης

### 1) Έλεγχος αν το σύμβολο είναι συγχρονισμένο

```python

# Έλεγχος κατάστασης συγχρονισμού
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("Το σύμβολο είναι συγχρονισμένο")
else:
    print("Το σύμβολο ΔΕΝ είναι συγχρονισμένο")
```

### 2) Διασφάλιση ότι το σύμβολο είναι συγχρονισμένο πριν τη λήψη tick

```python

async def get_synchronized_tick(account, symbol: str):
    """Λήψη δεδομένων tick μόνο αν το σύμβολο είναι συγχρονισμένο"""

    # Έλεγχος συγχρονισμού
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"Το σύμβολο {symbol} δεν είναι συγχρονισμένο, γίνεται επιλογή...")

        # Επιλογή συμβόλου
        await account.symbol_select(symbol, True)

        # Αναμονή για λίγο για συγχρονισμό
        import asyncio
        await asyncio.sleep(1)

        # Επανέλεγχος
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"Αποτυχία συγχρονισμού {symbol}")

    # Τώρα είναι ασφαλές να ληφθεί tick
    tick = await account.symbol_info_tick(symbol)
    return tick

# Χρήση
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid: {tick.bid}, Ask: {tick.ask}")
```

### 3) Αναμονή για συγχρονισμό με timeout

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """Αναμονή για τον συγχρονισμό του συμβόλου με timeout"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # Έλεγχος τρέχουσας κατάστασης
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} συγχρονισμένο")
            return True

        # Έλεγχος timeout
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"Timeout κατά την αναμονή για συγχρονισμό του {symbol}")
            return False

        # Αναμονή πριν τον επόμενο έλεγχο
        await asyncio.sleep(check_interval)

# Χρήση
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("Έτοιμο για συναλλαγές")
else:
    print("Το σύμβολο δεν είναι διαθέσιμο")
```

### 4) Μαζικός έλεγχος πολλαπλών συμβόλων

```python

async def check_symbols_sync(account, symbols: list[str]):
    """Έλεγχος κατάστασης συγχρονισμού για πολλαπλά σύμβολα"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"Σφάλμα κατά τον έλεγχο του {symbol}: {e}")
            results[symbol] = False

    # Εμφάνιση αποτελεσμάτων
    print(f"{'Σύμβολο':<10} {'Κατάσταση':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "Συγχρονισμένο" if is_synced else "Μη συγχρονισμένο"
        print(f"{symbol:<10} {status:<15}")

    return results

# Χρήση
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) Επιλογή και αναμονή για συγχρονισμό

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """Επιλογή συμβόλου και αναμονή για συγχρονισμό"""

    # Πρώτα έλεγχος αν είναι ήδη συγχρονισμένο
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} ήδη συγχρονισμένο")
        return True

    # Επιλογή συμβόλου
    print(f"Γίνεται επιλογή του {symbol}...")
    await account.symbol_select(symbol, True)

    # Επανάληψη με exponential backoff
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5s, 1s, 1.5s, 2s, 2.5s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} συγχρονισμένο μετά από {attempt + 1} προσπάθεια(ες)")
            return True

        print(f"Προσπάθεια {attempt + 1}/{max_retries}: αναμονή ακόμη...")

    print(f"Αποτυχία συγχρονισμού του {symbol} μετά από {max_retries} προσπάθειες")
    return False

# Χρήση
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Tick: {tick.bid}/{tick.ask}")
```

### 6) Έλεγχος συγχρονισμού με παράμετρο timeout

```python
from datetime import datetime, timedelta, timezone

# Ορισμός deadline για την κλήση
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("Το σύμβολο είναι συγχρονισμένο")
    else:
        print("Το σύμβολο χρειάζεται συγχρονισμό")
except Exception as e:
    print(f"Timeout ή σφάλμα: {e}")
```

### 7) Επικύρωση πριν από λειτουργία συναλλαγής

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    Περιεκτικός έλεγχος ότι το σύμβολο είναι έτοιμο για συναλλαγές.
    Επιστρέφει True μόνο αν το σύμβολο υπάρχει, είναι επιλεγμένο και συγχρονισμένο.
    """

    # Βήμα 1: Έλεγχος αν το σύμβολο υπάρχει
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"Το σύμβολο {symbol} δεν υπάρχει")
        return False
    print(f"Το σύμβολο υπάρχει")

    # Βήμα 2: Έλεγχος αν είναι επιλεγμένο
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"Το σύμβολο δεν είναι επιλεγμένο, προστίθεται στο Market Watch...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # Βήμα 3: Έλεγχος συγχρονισμού
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"Αναμονή για συγχρονισμό...")

        # Αναμονή έως 5 δευτερόλεπτα
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"Το σύμβολο {symbol} απέτυχε να συγχρονιστεί")
            return False

    print(f"Το σύμβολο {symbol} είναι έτοιμο για συναλλαγές")
    return True

# Χρήση
if await validate_symbol_ready(account, "EURUSD"):
    # Ασφαλές για τοποθέτηση εντολών
    print("Συνέχεια με τη συναλλαγή...")
else:
    print("Αδυναμία συναλλαγής - το σύμβολο δεν είναι έτοιμο")
```

---

## 📚 Δείτε επίσης

* [symbol_select](./symbol_select.md) - Επιλογή/αποεπιλογή συμβόλου στο Market Watch
* [symbol_exist](./symbol_exist.md) - Έλεγχος αν το σύμβολο υπάρχει
* [symbol_info_tick](./symbol_info_tick.md) - Λήψη τρεχόντων δεδομένων tick (απαιτεί συγχρονισμένο σύμβολο)
* [symbol_info_integer](./symbol_info_integer.md) - Λήψη ιδιοτήτων integer του συμβόλου
