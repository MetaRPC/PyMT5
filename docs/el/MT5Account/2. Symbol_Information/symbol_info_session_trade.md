# Λήψη ωρών συνεδρίας συναλλαγών συμβόλου

> **Αίτημα:** ανάκτηση των ωρών έναρξης και λήξης της συνεδρίας συναλλαγών για ένα σύμβολο.

**Πληροφορίες API:**

* **API χαμηλού επιπέδου:** `MT5Account.symbol_info_session_trade(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.MarketInfo`
* **Ορισμός Proto:** `SymbolInfoSessionTrade` (ορίζεται στο `mt5-term-api-market-info.proto`)

### RPC

* **Υπηρεσία:** `mt5_term_api.MarketInfo`
* **Μέθοδος:** `SymbolInfoSessionTrade(SymbolInfoSessionTradeRequest) -> SymbolInfoSessionTradeReply`
* **Πελάτης χαμηλού επιπέδου (generated):** `MarketInfoStub.SymbolInfoSessionTrade(request, metadata, timeout)`

## 💬 Μόνο τα απαραίτητα

* **Τι είναι.** Ανακτά τις ώρες έναρξης και λήξης της συνεδρίας συναλλαγών για ένα σύμβολο σε μια συγκεκριμένη ημέρα της εβδομάδας.
* **Γιατί το χρειάζεστε.** Μάθετε πότε μπορείτε να τοποθετείτε συναλλαγές για σύμβολα, κατανοήστε τις ώρες συναλλαγών έναντι των ωρών τιμών.
* **Πότε να το χρησιμοποιείτε.** Χρησιμοποιήστε το για να ελέγξετε πότε επιτρέπονται οι συναλλαγές, να επικυρώσετε τους χρόνους τοποθέτησης εντολών, να προγραμματίσετε αυτοματοποιημένα χρονοδιαγράμματα συναλλαγών.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να υποβάλετε ερωτήματα σχετικά με τα χρονοδιαγράμματα συνεδριών συναλλαγών:

* Λήψη των ωρών συνεδρίας συναλλαγών ενός συμβόλου για κάθε ημέρα
* Έλεγχος του πότε επιτρέπεται η τοποθέτηση εντολών
* Επικύρωση των ωρών συναλλαγών έναντι των ωρών τιμών
* Σχεδιασμός αυτοματοποιημένων χρονοδιαγραμμάτων συναλλαγών
* Κατανόηση των διαλειμμάτων συνεδρίας
* Συντονισμός με τις ώρες της αγοράς

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**-> [symbol_info_session_trade - Πώς λειτουργεί](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**

---

## Υπογραφή μεθόδου

```python
async def symbol_info_session_trade(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionTradeData
```

**Μήνυμα αιτήματος:**

```protobuf
message SymbolInfoSessionTradeRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Μήνυμα απάντησης:**

```protobuf
message SymbolInfoSessionTradeReply {
  oneof response {
    SymbolInfoSessionTradeData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionTradeData {
  google.protobuf.Timestamp from = 1;
  google.protobuf.Timestamp to = 2;
}
```

---

## 🔽 Είσοδος

| Παράμετρος       | Τύπος                      | Περιγραφή                  |
| --------------- | ------------------------- | ---------------------------- |
| `symbol`        | `str` (required)          | Όνομα συμβόλου                  |
| `day_of_week`   | `DayOfWeek` (enum)        | Ημέρα της εβδομάδας (SUNDAY, MONDAY, κ.λπ.) |
| `session_index` | `int` (required)          | Δείκτης συνεδρίας (συνήθως 0 για την κύρια συνεδρία) |
| `deadline`    | `datetime` (optional)     | Deadline για την κλήση gRPC (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | Συμβάν για την ακύρωση της λειτουργίας |

---

## ⬆️ Έξοδος

| Πεδίο   | Τύπος        | Τύπος Python | Περιγραφή           |
| ------- | ----------- | ----------- | --------------------- |
| `from`  | `Timestamp` | `Timestamp` | Χρόνος έναρξης συνεδρίας (google.protobuf.Timestamp) |
| `to`    | `Timestamp` | `Timestamp` | Χρόνος λήξης συνεδρίας (google.protobuf.Timestamp)   |

**Τιμή επιστροφής:** Η μέθοδος επιστρέφει αντικείμενο `SymbolInfoSessionTradeData` με τα πεδία Timestamp `from` και `to`.

---

## 🧱 Σχετικά enums (από proto)

> **Σημείωση:** Στον κώδικα Python, χρησιμοποιήστε τις σταθερές απευθείας από το module market_info.

### `DayOfWeek`

Ορίζεται στο `mt5-term-api-market-info.proto`.

| Σταθερά | Τιμή | Περιγραφή |
|----------|-------|-------------|
| `SUNDAY` | 0 | Κυριακή |
| `MONDAY` | 1 | Δευτέρα |
| `TUESDAY` | 2 | Τρίτη |
| `WEDNESDAY` | 3 | Τετάρτη |
| `THURSDAY` | 4 | Πέμπτη |
| `FRIDAY` | 5 | Παρασκευή |
| `SATURDAY` | 6 | Σάββατο |

**Χρήση σε Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Λήψη συνεδρίας συναλλαγών Δευτέρας
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"Ώρες συναλλαγών: {getattr(session, 'from').seconds}s - {session.to.seconds}s")
```

---

## 🧩 Σημειώσεις & συμβουλές

* **Αυτόματη επανασύνδεση:** Ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC με αυτόματη επανασύνδεση μέσω `execute_with_reconnect`.
* **Προεπιλεγμένο timeout:** Αν το `deadline` είναι `None`, η μέθοδος θα περιμένει επ' αόριστον (ή μέχρι το timeout του διακομιστή).
* **Μορφή Timestamp:** Τα πεδία `from` και `to` είναι αντικείμενα `google.protobuf.Timestamp` με χαρακτηριστικά `seconds` και `nanos`.
* **Ερμηνεία χρόνου:** Οι ώρες αντιπροσωπεύουν δευτερόλεπτα από τα μεσάνυχτα (00:00) για τη συγκεκριμένη ημέρα.
* **Δείκτης συνεδρίας:** Τα περισσότερα σύμβολα έχουν μία κύρια συνεδρία (δείκτης 0). Ορισμένα μπορεί να έχουν πολλαπλές συνεδρίες (διαλείμματα, κ.λπ.).
* **Πολλαπλές συνεδρίες:** Αν ένα σύμβολο έχει πολλαπλές συνεδρίες συναλλαγών ανά ημέρα, χρησιμοποιήστε διαφορετικές τιμές session_index (0, 1, 2...).
* **Ζώνη ώρας:** Οι ώρες είναι στη ζώνη ώρας του διακομιστή του broker, όχι σε UTC.
* **Χωρίς συνεδρία:** Αν μια συνεδρία δεν υπάρχει, η μέθοδος μπορεί να επιστρέψει σφάλμα ή μηδενικά timestamps.
* **Συνεδρίες συναλλαγών vs τιμών:** Οι συνεδρίες συναλλαγών (όταν μπορούν να τοποθετηθούν εντολές) μπορεί να διαφέρουν από τις συνεδρίες τιμών (όταν ενημερώνονται οι τιμές). Χρησιμοποιήστε και τις δύο μεθόδους για να κατανοήσετε το πλήρες χρονοδιάγραμμα της αγοράς.

---

## 🔗 Παραδείγματα χρήσης

### 1) Λήψη συνεδρίας συναλλαγών Δευτέρας

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Λήψη συνεδρίας συναλλαγών Δευτέρας
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Συνεδρία συναλλαγών Δευτέρας:")
print(f"  Από: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  Έως: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Λήψη όλων των εβδομαδιαίων συνεδριών συναλλαγών

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

days = {
    market_info_pb2.SUNDAY: "Κυριακή",
    market_info_pb2.MONDAY: "Δευτέρα",
    market_info_pb2.TUESDAY: "Τρίτη",
    market_info_pb2.WEDNESDAY: "Τετάρτη",
    market_info_pb2.THURSDAY: "Πέμπτη",
    market_info_pb2.FRIDAY: "Παρασκευή",
    market_info_pb2.SATURDAY: "Σάββατο"
}

print("Συνεδρίες συναλλαγών EURUSD:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_trade(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, 'from').seconds // 3600
        from_mins = (getattr(session, 'from').seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception as e:
        print(f"  {day_name:10s} Χωρίς συνεδρία")
```

### 3) Σύγκριση συνεδριών συναλλαγών και τιμών

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Λήψη συνεδρίας συναλλαγών
trade_session = await account.symbol_info_session_trade(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Λήψη συνεδρίας τιμών
quote_session = await account.symbol_info_session_quote(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Συνεδρίες Δευτέρας XAUUSD:")
print(f"  Συναλλαγές: {getattr(trade_session, "from").seconds // 3600:02d}:{(getattr(trade_session, "from").seconds % 3600) // 60:02d} - {trade_session.to.seconds // 3600:02d}:{(trade_session.to.seconds % 3600) // 60:02d}")
print(f"  Τιμές: {getattr(quote_session, "from").seconds // 3600:02d}:{(getattr(quote_session, "from").seconds % 3600) // 60:02d} - {quote_session.to.seconds // 3600:02d}:{(quote_session.to.seconds % 3600) // 60:02d}")

if getattr(trade_session, "from").seconds != getattr(quote_session, "from").seconds:
    print("  Οι συνεδρίες συναλλαγών και τιμών διαφέρουν!")
```

### 4) Έλεγχος αν επιτρέπονται συναλλαγές τώρα

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def is_trading_allowed(account, symbol: str) -> bool:
    """Έλεγχος αν επιτρέπονται συναλλαγές την τρέχουσα στιγμή"""
    now = datetime.now(timezone.utc)
    day_of_week = now.weekday() + 1  # Δευτέρα=1 σε datetime, Δευτέρα=1 σε enum
    if day_of_week == 7:  # Κυριακή
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Τρέχουσα ώρα σε δευτερόλεπτα από τα μεσάνυχτα
        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        # Έλεγχος αν βρίσκεται εντός της συνεδρίας συναλλαγών
        if getattr(session, 'from').seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False

# Χρήση
if await is_trading_allowed(account, "EURUSD"):
    print("Οι συναλλαγές ΕΠΙΤΡΕΠΟΝΤΑΙ")
else:
    print("Οι συναλλαγές είναι ΚΛΕΙΣΤΕΣ")
```

### 5) Λήψη όλων των συνεδριών για μία ημέρα (πολλαπλές συνεδρίες)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_trade_sessions(account, symbol: str, day_of_week: int):
    """Λήψη όλων των συνεδριών συναλλαγών για ένα σύμβολο σε μια συγκεκριμένη ημέρα"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Μέγιστο 10 συνεδρίες
        try:
            session = await account.symbol_info_session_trade(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # Έλεγχος αν η συνεδρία είναι έγκυρη
            if getattr(session, 'from').seconds == 0 and session.to.seconds == 0:
                break

            sessions.append({
                'index': session_index,
                'from': getattr(session, 'from').seconds,
                'to': session.to.seconds
            })
            session_index += 1
        except Exception:
            break

    return sessions

# Χρήση
sessions = await get_all_trade_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"Βρέθηκαν {len(sessions)} συνεδρία(ες) συναλλαγών:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Συνεδρία {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

### 6) Λήψη συνεδρίας με timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_trade(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"Η συνεδρία ανακτήθηκε επιτυχώς")
except Exception as e:
    print(f"Timeout ή σφάλμα: {e}")
```

---

## 📚 Δείτε επίσης

* [symbol_info_session_quote](./symbol_info_session_quote.md) - Λήψη ωρών συνεδρίας τιμών
* [symbol_info_integer](./symbol_info_integer.md) - Λήψη άλλων ιδιοτήτων integer του συμβόλου
* [symbol_info_double](./symbol_info_double.md) - Λήψη ιδιοτήτων double του συμβόλου
