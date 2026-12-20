# Λήψη ιδιότητας integer συμβόλου

> **Αίτημα:** ανάκτηση της τιμής μιας ιδιότητας τύπου integer για ένα σύμβολο.

**Πληροφορίες API:**

* **API χαμηλού επιπέδου:** `MT5Account.symbol_info_integer(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.MarketInfo`
* **Ορισμός Proto:** `SymbolInfoInteger` (ορίζεται στο `mt5-term-api-market-info.proto`)

### RPC

* **Υπηρεσία:** `mt5_term_api.MarketInfo`
* **Μέθοδος:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **Πελάτης χαμηλού επιπέδου (generated):** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 Μόνο τα απαραίτητα

* **Τι είναι.** Ανακτά την τιμή μίας ιδιότητας τύπου integer για ένα σύμβολο (DIGITS, SPREAD, TRADE_MODE, κ.λπ.).
* **Γιατί το χρειάζεστε.** Λάβετε συγκεκριμένες ακέραιες ιδιότητες συμβόλου χωρίς να ανακτήσετε όλα τα δεδομένα του συμβόλου.
* **Πότε να το χρησιμοποιείτε.** Χρησιμοποιήστε το `symbol_params_many()` για πολλαπλές ιδιότητες. Χρησιμοποιήστε αυτή τη μέθοδο για ερωτήματα μίας ιδιότητας.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να υποβάλετε ερωτήματα για συγκεκριμένες ακέραιες ιδιότητες ενός συμβόλου:

* Λήψη των digits του συμβόλου (δεκαδικές θέσεις)
* Έλεγχος του τρέχοντος spread σε points
* Ερωτήματα για trading modes και execution modes
* Λήψη timestamps (χρόνος έναρξης, λήξη)
* Έλεγχος παραμέτρων όγκου
* Ανάκτηση trade stops και freeze levels
* Ερωτήματα για ρυθμίσεις rollover του swap
* Παρακολούθηση order και filling modes

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**-> [symbol_info_integer - Πώς λειτουργεί](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## Υπογραφή μεθόδου

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**Μήνυμα αιτήματος:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**Μήνυμα απάντησης:**

```protobuf
message SymbolInfoIntegerReply {
  oneof response {
    SymbolInfoIntegerData data = 1;
    Error error = 2;
  }
}

message SymbolInfoIntegerData {
  int64 value = 1;
}
```

---

## 🔽 Είσοδος

| Παράμετρος  | Τύπος                             | Περιγραφή                                 |
| ----------- | --------------------------------- | ----------------------------------------- |
| `symbol`    | `str` (required)                  | Όνομα συμβόλου                             |
| `property`  | `SymbolInfoIntegerProperty` (enum) | Ιδιότητα προς ανάκτηση (DIGITS, SPREAD, κ.λπ.) |
| `deadline`    | `datetime` (optional)             | Deadline για την κλήση gRPC (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | Συμβάν για την ακύρωση της λειτουργίας |

---

## ⬆️ Έξοδος

| Πεδίο   | Τύπος   | Τύπος Python | Περιγραφή                          |
| ------- | ------- | ----------- | ---------------------------------- |
| `value` | `int64` | `int`       | Η ακέραια τιμή της ιδιότητας        |

**Τιμή επιστροφής:** Η μέθοδος επιστρέφει αντικείμενο `SymbolInfoIntegerData` με το πεδίο `value` που περιέχει τη ζητούμενη ιδιότητα.

---

## 🧱 Σχετικά enums (από proto)

> **Σημείωση:** Στον κώδικα Python, χρησιμοποιήστε την πλήρη διαδρομή του enum από το module market_info.

### `SymbolInfoIntegerProperty`

Ορίζεται στο `mt5-term-api-market-info.proto`.

### Κατάσταση & εμφάνιση συμβόλου

| Σταθερά | Τιμή | Περιγραφή |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | Flag ύπαρξης συμβόλου |
| `SYMBOL_SELECT` | 7 | Σύμβολο επιλεγμένο στο MarketWatch |
| `SYMBOL_VISIBLE` | 8 | Σύμβολο ορατό στο MarketWatch |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | Καθυστέρηση συνδρομής |
| `SYMBOL_CUSTOM` | 3 | Flag προσαρμοσμένου συμβόλου |
| `SYMBOL_BACKGROUND_COLOR` | 4 | Χρώμα φόντου |
| `SYMBOL_CHART_MODE` | 5 | Chart mode |

### Ταξινόμηση

| Σταθερά | Τιμή | Περιγραφή |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | Τομέας |
| `SYMBOL_INDUSTRY` | 2 | Κλάδος |

### Χρόνος & ακρίβεια

| Σταθερά | Τιμή | Περιγραφή |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | Χρόνος τελευταίας τιμής |
| `SYMBOL_TIME_MSC` | 16 | Χρόνος τελευταίας τιμής σε milliseconds |
| `SYMBOL_DIGITS` | 17 | Ψηφία μετά την υποδιαστολή |
| `SYMBOL_START_TIME` | 23 | Χρόνος έναρξης συμβόλου |
| `SYMBOL_EXPIRATION_TIME` | 24 | Χρόνος λήξης συμβόλου |

### Spread & όγκος

| Σταθερά | Τιμή | Περιγραφή |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | Τιμή spread σε points |
| `SYMBOL_SPREAD_FLOAT` | 18 | Flag κυμαινόμενου spread |
| `SYMBOL_VOLUME` | 12 | Όγκος τελευταίας συναλλαγής |
| `SYMBOL_VOLUMEHIGH` | 13 | Μέγιστος όγκος της ημέρας |
| `SYMBOL_VOLUMELOW` | 14 | Ελάχιστος όγκος της ημέρας |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | Μέγιστος αριθμός αιτημάτων που εμφανίζονται στο DOM |

### Δεδομένα συνεδρίας

| Σταθερά | Τιμή | Περιγραφή |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | Αριθμός συναλλαγών στην τρέχουσα συνεδρία |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | Αριθμός εντολών αγοράς |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | Αριθμός εντολών πώλησης |

### Ιδιότητες συναλλαγών

| Σταθερά | Τιμή | Περιγραφή |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | Λειτουργία υπολογισμού τιμής συμβολαίου |
| `SYMBOL_TRADE_MODE` | 22 | Επιτρεπόμενη λειτουργία συναλλαγών για το σύμβολο |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | Ελάχιστη απόσταση των stops |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | Απόσταση παγώματος λειτουργιών συναλλαγών |
| `SYMBOL_TRADE_EXEMODE` | 27 | Λειτουργία εκτέλεσης συναλλαγών |

### Λειτουργίες εντολών & λήξης

| Σταθερά | Τιμή | Περιγραφή |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | Flags επιτρεπόμενων λειτουργιών λήξης |
| `SYMBOL_FILLING_MODE` | 32 | Flags επιτρεπόμενων λειτουργιών filling |
| `SYMBOL_ORDER_MODE` | 33 | Flags επιτρεπόμενων τύπων εντολών |
| `SYMBOL_ORDER_GTC_MODE` | 34 | Λήξη των pending εντολών σε λειτουργία GTC |

### Swap & περιθώριο

| Σταθερά | Τιμή | Περιγραφή |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | Μοντέλο υπολογισμού swap |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | Ημέρα της εβδομάδας για χρέωση swap 3 ημερών |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | Υπολογισμός περιθωρίου αντιστάθμισης με χρήση του μεγαλύτερου leg |

### Options

| Σταθερά | Τιμή | Περιγραφή |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | Τύπος option |
| `SYMBOL_OPTION_RIGHT` | 36 | Δικαίωμα option (Call/Put) |

**Χρήση σε Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Λήψη των digits του συμβόλου
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"Digits: {digits_data.value}")

# Έλεγχος spread
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread: {spread_data.value} points")
```

---

## 🧩 Σημειώσεις & συμβουλές

* **Αυτόματη επανασύνδεση:** Ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC με αυτόματη επανασύνδεση μέσω `execute_with_reconnect`.
* **Προεπιλεγμένο timeout:** Αν το `deadline` είναι `None`, η μέθοδος θα περιμένει επ' αόριστον (ή μέχρι το timeout του διακομιστή).
* **Πρόσβαση στην τιμή:** Το επιστρεφόμενο αντικείμενο `SymbolInfoIntegerData` έχει πεδίο `.value` που περιέχει τον ακέραιο.
* **Trading modes:** Οι ιδιότητες mode επιστρέφουν ακέραια flags - ανατρέξτε στην τεκμηρίωση του MT5 για τη σημασία των flags.
* **Timestamps:** Οι ιδιότητες TIME και TIME_MSC επιστρέφουν Unix timestamps (δευτερόλεπτα ή milliseconds).
* **Μονάδες spread:** Το SYMBOL_SPREAD επιστρέφει το spread σε points, όχι σε pips.
* **Boolean flags:** Ιδιότητες όπως SYMBOL_EXIST, SYMBOL_SELECT, SYMBOL_VISIBLE επιστρέφουν 0 ή 1.

---

## 🔗 Παραδείγματα χρήσης

### 1) Λήψη digits και spread συμβόλου

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Λήψη digits (δεκαδικές θέσεις)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Digits: {result.value}")  # Output: Digits: 5

# Λήψη spread σε points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")  # Output: Spread: 10 points
```

### 2) Έλεγχος αν το σύμβολο είναι επιλεγμένο στο MarketWatch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("Το σύμβολο είναι στο MarketWatch")
else:
    print("Το σύμβολο ΔΕΝ είναι στο MarketWatch")
```

### 3) Λήψη trade mode

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# Αντιστοίχιση σε ονόματα trade mode
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"Trade mode: {mode_name} (value: {result.value})")
```

### 4) Λήψη timestamp της τελευταίας τιμής

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# Λήψη timestamp σε δευτερόλεπτα
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# Μετατροπή σε datetime
quote_time = datetime.utcfromtimestamp(result.value)
print(f"Last quote time: {quote_time}")

# Ή λήψη timestamp σε milliseconds
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"Last quote time (ms precision): {quote_time_msc}")
```

### 5) Έλεγχος stops level πριν την τοποθέτηση εντολής

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"Ελάχιστο επίπεδο stops: {stops_level} points")
print(f"Τα SL/TP πρέπει να απέχουν τουλάχιστον {stops_level} points από την τρέχουσα τιμή")
```

### 6) Λήψη freeze level

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"Επίπεδο freeze: {freeze_level} points")
    print(f"Οι εντολές δεν μπορούν να τροποποιηθούν όταν η τιμή βρίσκεται εντός {freeze_level} points")
else:
    print("Δεν έχει οριστεί επίπεδο freeze")
```

### 7) Έλεγχος επιτρεπόμενων τύπων εντολών

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# Το ORDER_MODE είναι bitfield
order_flags = result.value

# Έλεγχος συγκεκριμένων τύπων εντολών (παράδειγμα τιμών flag)
if order_flags & 1:
    print("Επιτρέπονται εντολές Market")
if order_flags & 2:
    print("Επιτρέπονται εντολές Limit")
if order_flags & 4:
    print("Επιτρέπονται εντολές Stop")
if order_flags & 8:
    print("Επιτρέπονται εντολές Stop Limit")
```

---

## 📚 Δείτε επίσης

* [symbol_info_double](./symbol_info_double.md) - Λήψη ιδιοτήτων τύπου double
* [symbol_info_string](./symbol_info_string.md) - Λήψη ιδιοτήτων τύπου string
* [symbol_params_many](./symbol_params_many.md) - Λήψη όλων των παραμέτρων συμβόλου με μία κλήση
