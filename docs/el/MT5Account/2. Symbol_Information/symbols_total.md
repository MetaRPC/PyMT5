# Λήψη συνολικού αριθμού συμβόλων

> **Αίτημα:** συνολικό πλήθος διαθέσιμων συμβόλων στην πλατφόρμα συναλλαγών.

**Πληροφορίες API:**

* **API χαμηλού επιπέδου:** `MT5Account.symbols_total(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.MarketInfo`
* **Ορισμός Proto:** `SymbolsTotal` (ορίζεται στο `mt5-term-api-market-info.proto`)

### RPC

* **Υπηρεσία:** `mt5_term_api.MarketInfo`
* **Μέθοδος:** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **Πελάτης χαμηλού επιπέδου (generated):** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 Μόνο τα απαραίτητα

* **Τι είναι.** Λάβετε το συνολικό πλήθος συμβόλων που είναι διαθέσιμα στην πλατφόρμα.
* **Γιατί το χρειάζεστε.** Ελέγξτε πόσα σύμβολα είναι διαθέσιμα, είτε όλα τα σύμβολα είτε μόνο τα σύμβολα του Market Watch.
* **Πότε να το χρησιμοποιείτε.** Χρησιμοποιήστε το για γρήγορη καταμέτρηση συμβόλων. Για επανάληψη σε σύμβολα, προτιμήστε `symbol_params_many()` (μία κλήση) αντί για πολλαπλές κλήσεις `symbol_name()`.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να λάβετε το πλήθος συμβόλων:

* Έλεγχος συνολικού αριθμού συμβόλων στην πλατφόρμα
* Καταμέτρηση συμβόλων στο Market Watch
* Επικύρωση διαθεσιμότητας συμβόλων
* Γρήγορος έλεγχος πριν την επανάληψη σε σύμβολα
* Παρακολούθηση αλλαγών στη λίστα συμβόλων

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**-> [symbols_total - Πώς λειτουργεί](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**

---

## Υπογραφή μεθόδου

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**Μήνυμα αιτήματος:**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**Μήνυμα απάντησης:**

```protobuf
message SymbolsTotalReply {
  oneof response {
    SymbolsTotalData data = 1;
    Error error = 2;
  }
}

message SymbolsTotalData {
  int32 total = 1;
}
```

**Αντιστοίχιση παραμέτρων:**
- Η παράμετρος Python `selected_only` αντιστοιχεί στο πεδίο protobuf `mode`

---

## 🔽 Είσοδος

| Παράμετρος    | Τύπος                   | Περιγραφή                                               |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool` (required)     | True = καταμέτρηση μόνο συμβόλων Market Watch, False = καταμέτρηση όλων |
| `deadline`    | `datetime` (optional)   | Deadline για την κλήση gRPC (UTC datetime)             |
| `cancellation_event` | `asyncio.Event` (optional) | Συμβάν για την ακύρωση της λειτουργίας            |

**Χρήση:**

```python
from datetime import datetime, timedelta

# Καταμέτρηση όλων των συμβόλων
data = await account.symbols_total(selected_only=False)

# Καταμέτρηση μόνο συμβόλων Market Watch
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ Έξοδος - `SymbolsTotalData`

| Πεδίο   | Τύπος   | Τύπος Python | Περιγραφή                                        |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int`       | Συνολικός αριθμός συμβόλων                        |

**Επιστρεφόμενη τιμή:** Η μέθοδος επιστρέφει αντικείμενο `SymbolsTotalData` με το πεδίο `total`.

---

## 🧱 Σχετικά enums (από proto)

Δεν χρησιμοποιούνται enums από αυτή τη μέθοδο.

---

## 🧩 Σημειώσεις & συμβουλές

* **Αυτόματη επανασύνδεση:** Ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC.
* **Market Watch έναντι όλων:** Το `selected_only=True` καταμετρά μόνο σύμβολα ορατά στο Market Watch· το `False` καταμετρά όλα τα διαθέσιμα σύμβολα.
* **Απαιτείται σύνδεση:** Καλέστε πρώτα `connect_by_host_port()` ή `connect_by_server_name()`.
* **Ασφάλεια νημάτων:** Μπορεί να κληθεί με ασφάλεια ταυτόχρονα από πολλαπλά asyncio tasks.
* **Απόδοση:** Αυτή είναι μια ελαφριά κλήση - χρησιμοποιήστε την ελεύθερα για επικύρωση πριν από λειτουργίες.
* **Τύπος επιστροφής:** Η μέθοδος επιστρέφει αντικείμενο protobuf `SymbolsTotalData` (ο τύπος Python ταιριάζει με τους τύπους των πεδίων).

---

## 🔗 Παραδείγματα χρήσης

### 1) Λήψη συνολικού πλήθους συμβόλων

```python
import asyncio
from datetime import datetime, timedelta
from MetaRpcMT5.mt5_account import MT5Account

async def main():
    account = MT5Account(
        account_number=12345678,
        password="your_password",
        host="your-server.com:443"
    )

    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Καταμέτρηση όλων των συμβόλων
        data_all = await account.symbols_total(selected_only=False)
        print(f"Συνολικά διαθέσιμα σύμβολα: {data_all.total}")

        # Καταμέτρηση συμβόλων Market Watch
        data_mw = await account.symbols_total(selected_only=True)
        print(f"Σύμβολα Market Watch: {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Σύγκριση Market Watch έναντι όλων των συμβόλων

```python
async def compare_symbol_counts(account: MT5Account):
    """Συγκρίνει το Market Watch έναντι όλων των διαθέσιμων συμβόλων"""
    # Λήψη πλήθους
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\nΣτατιστικά συμβόλων:")
    print(f"  Όλα τα διαθέσιμα: {all_symbols.total}")
    print(f"  Market Watch: {mw_symbols.total}")
    print(f"  Εκτός Market Watch: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# Χρήση:
stats = await compare_symbol_counts(account)
```

### 3) Έλεγχος αν υπάρχουν διαθέσιμα σύμβολα

```python
async def has_symbols(account: MT5Account) -> bool:
    """Ελέγχει αν υπάρχουν διαθέσιμα σύμβολα"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] {data.total} διαθέσιμα σύμβολα")
        return True
    else:
        print("[WARNING] Δεν υπάρχουν διαθέσιμα σύμβολα")
        return False

# Χρήση:
if await has_symbols(account):
    print("Έτοιμο για συναλλαγές")
```

### 4) Παρακολούθηση αλλαγών πλήθους συμβόλων

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """Παρακολουθεί για αλλαγές στο πλήθος συμβόλων"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Σύμβολο προστέθηκε στο Market Watch: {count} συνολικά")
                else:
                    print(f"[-] Σύμβολο αφαιρέθηκε από το Market Watch: {count} συνολικά")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch: {count} σύμβολα")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Χρήση:
# await monitor_symbol_count(account, interval=60.0)
```

### 5) Επικύρωση πριν την επανάληψη

```python
async def iterate_symbols_safe(account: MT5Account):
    """Επαναλαμβάνει με ασφάλεια στα σύμβολα με επικύρωση"""
    # Έλεγχος πλήθους πρώτα
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[WARNING] Δεν υπάρχουν σύμβολα στο Market Watch")
        return []

    print(f"[OK] Βρέθηκαν {data.total} σύμβολα")

    # Τώρα είναι ασφαλές να επαναλάβετε
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# Χρήση:
symbols = await iterate_symbols_safe(account)
print(f"Σύμβολα: {symbols}")
```

### 6) Υπολογισμός χρήσης Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """Υπολογίζει στατιστικά χρήσης του Market Watch"""
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"\nΧρήση Market Watch:")
    print(f"  Χρήση {used} από {total} σύμβολα ({usage_pct:.1f}%)")

    return result

# Χρήση:
usage = await calculate_mw_usage(account)
```

### 7) Αναμονή για φόρτωση συμβόλων

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """Περιμένει μέχρι να είναι διαθέσιμος ο ελάχιστος αριθμός συμβόλων"""
    import time
    start_time = time.time()

    print(f"Αναμονή για τουλάχιστον {min_symbols} σύμβολο(α)...")

    while True:
        # Έλεγχος timeout
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"Timeout: τα σύμβολα δεν φορτώθηκαν μετά από {timeout_seconds}s")

        # Έλεγχος πλήθους συμβόλων
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] {count} σύμβολα φορτώθηκαν")
            return count

        print(f"[INFO] Αναμονή... ({count} σύμβολα)")
        await asyncio.sleep(check_interval)

# Χρήση:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 8) Καταγραφή στατιστικών συμβόλων

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """Καταγράφει πλήρη στατιστικά συμβόλων"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("ΣΤΑΤΙΣΤΙΚΑ ΣΥΜΒΟΛΩΝ")
    logging.info("=" * 60)
    logging.info(f"Συνολικά διαθέσιμα σύμβολα: {all_data.total}")
    logging.info(f"Σύμβολα Market Watch: {mw_data.total}")
    logging.info(f"Κρυφά σύμβολα: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# Χρήση:
await log_symbol_statistics(account)
```

---

## Συνήθη μοτίβα

### Γρήγορος έλεγχος πλήθους

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """Λαμβάνει το πλήθος συμβόλων του Market Watch"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### Επικύρωση φόρτωσης συμβόλων

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """Ελέγχει αν τα σύμβολα έχουν φορτωθεί"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 Δείτε επίσης

* [symbol_params_many](./symbol_params_many.md) - Λήψη πλήρων παραμέτρων για όλα τα σύμβολα (ΣΥΝΙΣΤΑΤΑΙ για επανάληψη)
* [symbol_name](./symbol_name.md) - Λήψη ονόματος συμβόλου με βάση το index
* [symbol_exist](./symbol_exist.md) - Έλεγχος αν υπάρχει συγκεκριμένο σύμβολο
* [symbol_select](./symbol_select.md) - Προσθήκη/αφαίρεση συμβόλου από το Market Watch
