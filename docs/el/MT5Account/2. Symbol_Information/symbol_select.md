# Προσθήκη ή αφαίρεση συμβόλου από το Market Watch

> **Αίτημα:** προσθήκη ή αφαίρεση συμβόλου από το παράθυρο Market Watch ώστε να γίνει διαθέσιμο για συναλλαγές και συνδρομές δεδομένων.

**Πληροφορίες API:**

* **API χαμηλού επιπέδου:** `MT5Account.symbol_select(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.MarketInfo`
* **Ορισμός Proto:** `SymbolSelect` (ορίζεται στο `mt5-term-api-market-info.proto`)

### RPC

* **Υπηρεσία:** `mt5_term_api.MarketInfo`
* **Μέθοδος:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **Πελάτης χαμηλού επιπέδου (generated):** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 Μόνο τα απαραίτητα

* **Τι είναι.** Προσθέτει ή αφαιρεί σύμβολο από το παράθυρο Market Watch (κάνει το σύμβολο διαθέσιμο/μη διαθέσιμο για συναλλαγές και συνδρομές).
* **Γιατί το χρειάζεστε.** Απαιτείται πριν τις συναλλαγές ή τη συνδρομή σε δεδομένα συμβόλου - το MT5 επιτρέπει λειτουργίες μόνο σε σύμβολα που βρίσκονται στο Market Watch.
* **Πότε να το χρησιμοποιείτε.** Πριν από οποιεσδήποτε λειτουργίες συναλλαγών ή συνδρομές δεδομένων για ένα σύμβολο· όταν καθαρίζετε σύμβολα που δεν χρησιμοποιούνται.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να διαχειριστείτε το Market Watch:

* Προσθήκη συμβόλου στο Market Watch πριν τις συναλλαγές
* Ενεργοποίηση συμβόλου για συνδρομές τιμών
* Αφαίρεση συμβόλων που δεν χρησιμοποιούνται για μείωση του φόρτου
* Προετοιμασία του περιβάλλοντος συναλλαγών προγραμματιστικά
* Καθαρισμός του Market Watch μετά τη συνεδρία συναλλαγών
* Επαλήθευση της διαθεσιμότητας του συμβόλου για λειτουργίες

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**-> [symbol_select - Πώς λειτουργεί](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**

---

## Υπογραφή μεθόδου

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**Μήνυμα αιτήματος:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**Μήνυμα απάντησης:**

```protobuf
message SymbolSelectReply {
  oneof response {
    SymbolSelectData data = 1;
    Error error = 2;
  }
}

message SymbolSelectData {
  bool success = 1;
}
```

---

## 🔽 Είσοδος

| Παράμετρος     | Τύπος                    | Περιγραφή                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | Όνομα συμβόλου (π.χ. "EURUSD", "BTCUSD")                  |
| `select`      | `bool` (required)       | `True` = προσθήκη στο Market Watch, `False` = αφαίρεση          |
| `deadline`    | `datetime` (optional)   | Deadline για την κλήση gRPC (UTC datetime)               |
| `cancellation_event` | `asyncio.Event` (optional) | Συμβάν για την ακύρωση της λειτουργίας                    |

---

## ⬆️ Έξοδος

| Πεδίο     | Τύπος   | Τύπος Python | Περιγραφή                                              |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool`      | `True` αν η λειτουργία πέτυχε, `False` αν απέτυχε         |

**Τιμή επιστροφής:** Η μέθοδος επιστρέφει αντικείμενο `SymbolSelectData` με την κατάσταση επιτυχίας.

---

## 🧱 Σχετικά enums

Δεν χρησιμοποιούνται enums από αυτή τη μέθοδο.

---

## 🧩 Σημειώσεις & συμβουλές

* **Απαιτείται πριν τις συναλλαγές:** Το σύμβολο ΠΡΕΠΕΙ να βρίσκεται στο Market Watch πριν μπορέσετε να το διαπραγματευτείτε ή να συνδρομήσετε στα δεδομένα του.
* **Idempotent λειτουργία:** Η προσθήκη ενός ήδη επιλεγμένου συμβόλου ή η αφαίρεση ενός ήδη αφαιρεμένου συμβόλου επιστρέφει επιτυχία.
* **Ανύπαρκτα σύμβολα:** Η επιλογή ενός ανύπαρκτου συμβόλου επιστρέφει `success=False`.
* **Διαχείριση Market Watch:** Χρησιμοποιήστε το για να διαχειρίζεστε προγραμματιστικά ποια σύμβολα είναι ορατά στο MT5.
* **Απόδοση:** Η αφαίρεση συμβόλων που δεν χρησιμοποιούνται από το Market Watch μπορεί να βελτιώσει την απόδοση και να μειώσει την κίνηση δικτύου.
* **Ομάδες συμβόλων:** Ορισμένοι brokers οργανώνουν τα σύμβολα σε ομάδες - βεβαιωθείτε ότι το όνομα του συμβόλου είναι ακριβές, συμπεριλαμβανομένων των καταλήξεων.
* **Διάκριση πεζών-κεφαλαίων:** Τα ονόματα συμβόλων κάνουν διάκριση πεζών-κεφαλαίων (συνήθως κεφαλαία).
* **Δείκτης επιτυχίας:** Ελέγχετε πάντα το `data.success` για να επαληθεύσετε ότι η λειτουργία ολοκληρώθηκε με επιτυχία.

---

## 🔗 Παραδείγματα χρήσης

### 1) Προσθήκη συμβόλου στο Market Watch (ΣΥΝΙΣΤΑΤΑΙ)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """Προσθήκη συμβόλου στο Market Watch πριν τις συναλλαγές"""

    # Προσθήκη συμβόλου
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"{symbol} προστέθηκε στο Market Watch")
        return True
    else:
        print(f"Αποτυχία προσθήκης του {symbol} στο Market Watch")
        return False

# Χρήση
success = await add_to_market_watch(account, "EURUSD")
```

### 2) Αφαίρεση συμβόλου από το Market Watch

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """Αφαίρεση συμβόλου από το Market Watch για καθαρισμό"""

    # Αφαίρεση συμβόλου
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"{symbol} αφαιρέθηκε από το Market Watch")
        return True
    else:
        print(f"Αποτυχία αφαίρεσης του {symbol}")
        return False

# Χρήση
await remove_from_market_watch(account, "GBPJPY")
```

### 3) Προσθήκη πολλαπλών συμβόλων με διαχείριση σφαλμάτων

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """Προσθήκη πολλαπλών συμβόλων στο Market Watch"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\nΠροστέθηκαν: {len(results['added'])}, Απέτυχαν: {len(results['failed'])}")
    return results

# Χρήση
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) Ρύθμιση του περιβάλλοντος συναλλαγών

```python
async def setup_trading_symbols(account: MT5Account):
    """Ρύθμιση συμβόλων πριν τη συνεδρία συναλλαγών"""

    # Ορισμός των απαιτούμενων συμβόλων
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("Ρύθμιση του περιβάλλοντος συναλλαγών...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} έτοιμο")
        else:
            print(f"  {symbol} ΑΠΕΤΥΧΕ - ελέγξτε το όνομα του συμβόλου")
            return False

    print("Όλα τα σύμβολα έτοιμα για συναλλαγές!")
    return True

# Χρήση
if await setup_trading_symbols(account):
    print("Έναρξη στρατηγικής συναλλαγών...")
```

### 5) Καθαρισμός συμβόλων που δεν χρησιμοποιούνται

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """Αφαίρεση όλων των συμβόλων εκτός από τα καθορισμένα"""

    # Λήψη όλων των συμβόλων που βρίσκονται αυτή τη στιγμή στο Market Watch

    # Λήψη του συνόλου συμβόλων
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # Πρώτα συλλογή όλων των ονομάτων: οι δείκτες μετατοπίζονται όταν αφαιρούνται σύμβολα,
    # οπότε μην αφαιρείτε κατά τη διάτρεξη της λίστας με βάση τον δείκτη.
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # Στη συνέχεια αφαιρέστε, σε ξεχωριστό loop, εκείνα που δεν βρίσκονται στη λίστα διατήρησης
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Αφαιρέθηκε: {symbol}")

    print(f"\nΑφαιρέθηκαν {len(removed)} σύμβολα από το Market Watch")
    return removed

# Χρήση
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) Επαλήθευση επιλογής συμβόλου με timeout

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """Επιλογή συμβόλου με timeout"""

    # Υπολογισμός deadline
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "προστέθηκε στο" if select else "αφαιρέθηκε από το"
        verb = "προσθήκης" if select else "αφαίρεσης"
        if data.success:
            print(f"{symbol} {action} Market Watch")
        else:
            print(f"Αποτυχία {verb} του {symbol}")

        return data.success

    except Exception as e:
        print(f"Timeout ή σφάλμα κατά την επιλογή του {symbol}: {e}")
        return False

# Χρήση
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) Προετοιμασία συμβόλων για στρατηγική

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    Προετοιμασία του Market Watch για στρατηγική συναλλαγών

    Args:
        strategy_symbols: Λεξικό της μορφής {symbol: should_select}
    """

    print("Διαμόρφωση του Market Watch για τη στρατηγική...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "Προσθήκη" if should_select else "Αφαίρεση"

        data = await account.symbol_select(
            symbol=symbol,
            select=should_select
        )

        if data.success:
            status = "[OK]"
            success_count += 1
        else:
            status = "[FAIL]"
            fail_count += 1

        action_word = "στο" if should_select else "από το"
        print(f"{status} {action} {symbol} {action_word} Market Watch")

    print(f"\nΑποτελέσματα: {success_count} πέτυχαν, {fail_count} απέτυχαν")

    if fail_count > 0:
        print("ΠΡΟΕΙΔΟΠΟΙΗΣΗ: Ορισμένα σύμβολα απέτυχαν - ελέγξτε τα ονόματα των συμβόλων")
        return False

    return True

# Χρήση
strategy_config = {
    "EURUSD": True,   # Προσθήκη
    "GBPUSD": True,   # Προσθήκη
    "USDJPY": True,   # Προσθήκη
    "XAUUSD": False,  # Αφαίρεση
    "BTCUSD": False   # Αφαίρεση
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("Το Market Watch διαμορφώθηκε με επιτυχία!")
```

---

## 📚 Δείτε επίσης

* [symbol_exist](./symbol_exist.md) - Έλεγχος αν το σύμβολο υπάρχει στον διακομιστή
* [symbol_name](./symbol_name.md) - Λήψη ονόματος συμβόλου με βάση τον δείκτη
* [symbols_total](./symbols_total.md) - Λήψη του συνολικού αριθμού συμβόλων
* [symbol_info_tick](./symbol_info_tick.md) - Λήψη δεδομένων tick συμβόλου (απαιτεί το σύμβολο να έχει επιλεγεί πρώτα)
