# Λήψη τρέχοντος tick συμβόλου

> **Αίτημα:** ανάκτηση των τρεχόντων δεδομένων tick για ένα σύμβολο (bid, ask, last, volume, time).

**Πληροφορίες API:**

* **API χαμηλού επιπέδου:** `MT5Account.symbol_info_tick(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.MarketInfo`
* **Ορισμός Proto:** `SymbolInfoTick` (ορίζεται στο `mt5-term-api-market-info.proto`)

### RPC

* **Υπηρεσία:** `mt5_term_api.MarketInfo`
* **Μέθοδος:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **Πελάτης χαμηλού επιπέδου (generated):** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 Μόνο τα απαραίτητα

* **Τι είναι.** Ανακτά το πιο πρόσφατο στιγμιότυπο tick για ένα σύμβολο με τιμές bid/ask, όγκο και timestamps.
* **Γιατί το χρειάζεστε.** Λάβετε δεδομένα τιμών σε πραγματικό χρόνο, υπολογισμό spread, ελέγχους φρεσκάδας πριν τις συναλλαγές.
* **Πότε να το χρησιμοποιείτε.** Χρησιμοποιήστε το για ερωτήματα ενός tick. Για συνεχείς ενημερώσεις, χρησιμοποιήστε τη μέθοδο streaming `on_symbol_tick()`.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να λάβετε τρέχοντα δεδομένα αγοράς:

* Εμφάνιση ζωντανών τιμών bid/ask στο UI
* Υπολογισμός του τρέχοντος spread
* Έλεγχος της φρεσκάδας της τιμής (ηλικία tick)
* Λήψη της τιμής της τελευταίας συναλλαγής και των όγκων
* Επικύρωση των δεδομένων αγοράς πριν την τοποθέτηση εντολής
* Παρακολούθηση των timestamps των tick για latency

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**-> [symbol_info_tick - Πώς λειτουργεί](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## Υπογραφή μεθόδου

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**Μήνυμα αιτήματος:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**Μήνυμα απάντησης:**

```protobuf
message SymbolInfoTickRequestReply {
  oneof response {
    MrpcMqlTick data = 1;
    Error error = 2;
  }
}

message MrpcMqlTick {
  int64 time = 1;
  double bid = 2;
  double ask = 3;
  double last = 4;
  uint64 volume = 5;
  int64 time_msc = 6;
  uint32 flags = 7;
  double volume_real = 8;
}
```

---

## 🔽 Είσοδος

| Παράμετρος   | Τύπος                    | Περιγραφή          |
| ----------- | ----------------------- | -------------------- |
| `symbol`    | `str` (required)        | Όνομα συμβόλου          |
| `deadline`    | `datetime` (optional)             | Deadline για την κλήση gRPC (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | Συμβάν για την ακύρωση της λειτουργίας |

---

## ⬆️ Έξοδος

| Πεδίο         | Τύπος     | Τύπος Python | Περιγραφή                                      |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time`        | `int64`  | `int`       | Χρόνος tick, Unix timestamp στη ζώνη ώρας του διακομιστή του broker (δευτερόλεπτα)           |
| `time_utc`    | `int64`  | `int`       | Το `time` εκφρασμένο σε UTC (ίδια στιγμή)    |
| `bid`         | `double` | `float`     | Τρέχουσα καλύτερη τιμή bid                           |
| `ask`         | `double` | `float`     | Τρέχουσα καλύτερη τιμή ask                           |
| `last`        | `double` | `float`     | Τιμή τελευταίας συναλλαγής (αν ισχύει)                  |
| `volume`      | `uint64` | `int`       | Όγκος tick (αριθμός ticks)                    |
| `time_msc`    | `int64`  | `int`       | Χρόνος tick στη ζώνη ώρας του διακομιστή του broker (milliseconds)      |
| `time_msc_utc`| `int64`  | `int`       | Το `time_msc` εκφρασμένο σε UTC (ίδια στιγμή)|
| `flags`       | `uint32` | `int`       | Bitmask των flags του tick (MT5 tick flags)              |
| `volume_real` | `double` | `float`     | Πραγματικός όγκος (αν παρέχεται από τον broker)              |

**Τιμή επιστροφής:** Η μέθοδος επιστρέφει αντικείμενο `MrpcMqlTick` με όλα τα πεδία δεδομένων tick.

---

## 🧩 Σημειώσεις & συμβουλές

* **Αυτόματη επανασύνδεση:** Ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC με αυτόματη επανασύνδεση μέσω `execute_with_reconnect`.
* **Προεπιλεγμένο timeout:** Αν το `deadline` είναι `None`, η μέθοδος θα περιμένει επ' αόριστον (ή μέχρι το timeout του διακομιστή).
* **Συγχρονισμός συμβόλου:** Το σύμβολο πρέπει να είναι επιλεγμένο και συγχρονισμένο για έγκυρα δεδομένα. Αν τα bid/ask είναι μηδέν, καλέστε πρώτα `symbol_select()` και `symbol_is_synchronized()`.
* **Πεδία χρόνου:** Τα `time` (δευτερόλεπτα) και `time_msc` (milliseconds) είναι Unix timestamps στη ζώνη ώρας του διακομιστή του broker. Χρησιμοποιήστε τα `time_utc` / `time_msc_utc` για τις ίδιες στιγμές σε UTC.
* **Υπολογισμός spread:** Spread = `ask - bid`. Μέση τιμή = `(ask + bid) / 2`.
* **Πεδία όγκου:** Το `volume` είναι ο αριθμός των ticks (uint64), το `volume_real` είναι ο πραγματικός όγκος συναλλαγών (double).
* **Πεδίο flags:** Bitmask που υποδεικνύει τις ιδιότητες του tick (αλλαγή bid, αλλαγή ask, αλλαγή last, αλλαγή volume).
* **Έλεγχος φρεσκάδας:** Συγκρίνετε το `time` με το τρέχον timestamp για να εντοπίσετε παλιά δεδομένα.
* **Μηδενικές τιμές:** Αν τα δεδομένα tick είναι μηδενικά, το σύμβολο μπορεί να μην είναι συγχρονισμένο ή επιλεγμένο.

---

## 🔗 Παραδείγματα χρήσης

### 1) Λήψη τρέχοντος bid/ask και spread

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Λήψη τρέχοντος tick
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Σύμβολο: EURUSD")
print(f"  Bid: {tick.bid}")
print(f"  Ask: {tick.ask}")
print(f"  Spread: {tick.ask - tick.bid}")
print(f"  Μέση τιμή: {(tick.bid + tick.ask) / 2}")
```

### 2) Έλεγχος φρεσκάδας tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Λήψη tick και έλεγχος ηλικίας
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"Ηλικία tick: {age_seconds} δευτερόλεπτα")

    if age_seconds > 5:
        print("Προειδοποίηση: Τα δεδομένα tick μπορεί να είναι παλιά!")
    else:
        print("Τα δεδομένα tick είναι φρέσκα")
else:
    print("Δεν υπάρχει διαθέσιμος χρόνος tick")
```

### 3) Διασφάλιση ότι το σύμβολο είναι συγχρονισμένο πριν τη λήψη tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# Έλεγχος αν το σύμβολο είναι συγχρονισμένο
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"Το σύμβολο {symbol} δεν είναι συγχρονισμένο, γίνεται επιλογή...")

    # Επιλογή συμβόλου
    await account.symbol_select(symbol, True)

    # Αναμονή για συγχρονισμό
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"Συγχρονισμένο: {sync_status.is_synchronized}")

# Τώρα λήψη tick
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - Bid: {tick.bid}, Ask: {tick.ask}")
```

### 4) Εμφάνιση πληροφοριών όγκου

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Λήψη tick με δεδομένα όγκου
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Πληροφορίες όγκου:")
print(f"  Όγκος tick (πλήθος): {tick.volume}")
print(f"  Πραγματικός όγκος: {tick.volume_real}")
print(f"  Τιμή τελευταίας συναλλαγής: {tick.last}")
```

### 5) Μετατροπή timestamps σε αναγνώσιμη μορφή

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Λήψη tick
tick = await account.symbol_info_tick(symbol="GBPUSD")

# Μετατροπή timestamps
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"Χρόνος tick: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"Χρόνος tick (ms): {time_msc_dt.isoformat()}")
    print(f"Ακρίβεια milliseconds: {tick.time_msc_utc % 1000}ms")
```

### 6) Λήψη tick με timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Δημιουργία cancellation event
cancel_event = asyncio.Event()

# Ορισμός deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"Το tick ανακτήθηκε: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"Timeout ή σφάλμα: {e}")
```

### 7) Επικύρωση δεδομένων tick πριν τη συναλλαγή

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """Επικύρωση ότι τα δεδομένα tick είναι φρέσκα και έγκυρα για συναλλαγές"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # Έλεγχος ότι τα bid/ask δεν είναι μηδενικά
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Μη έγκυρες τιμές: bid={tick.bid}, ask={tick.ask}")
            return False

        # Έλεγχος ότι το spread είναι λογικό (όχι μηδέν, όχι πολύ ευρύ)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Μη έγκυρο spread: {spread}")
            return False

        # Έλεγχος φρεσκάδας tick (ηλικία μικρότερη από 10 δευτερόλεπτα)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Το tick είναι πολύ παλιό: {age} δευτερόλεπτα")
                return False

        print(f"Η επικύρωση του tick πέρασε")
        return True

    except Exception as e:
        print(f"Σφάλμα επικύρωσης: {e}")
        return False

# Χρήση
if await validate_tick(account, "EURUSD"):
    print("Έτοιμο για τοποθέτηση εντολής")
else:
    print("Η επικύρωση του tick απέτυχε, δεν μπορεί να γίνει συναλλαγή")
```

---

## 📚 Δείτε επίσης

* [symbol_is_synchronized](./symbol_is_synchronized.md) - Έλεγχος κατάστασης συγχρονισμού συμβόλου
* [symbol_select](./symbol_select.md) - Επιλογή/αποεπιλογή συμβόλου στο Market Watch
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) - Συνδρομή σε ενημερώσεις tick σε πραγματικό χρόνο
* [symbol_info_double](./symbol_info_double.md) - Λήψη ιδιοτήτων double του συμβόλου
