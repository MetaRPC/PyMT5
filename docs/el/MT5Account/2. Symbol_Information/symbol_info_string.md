# Λήψη ιδιότητας string συμβόλου

> **Αίτημα:** ανάκτηση της τιμής μιας ιδιότητας τύπου string για ένα σύμβολο.

**Πληροφορίες API:**

* **API χαμηλού επιπέδου:** `MT5Account.symbol_info_string(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.MarketInfo`
* **Ορισμός Proto:** `SymbolInfoString` (ορίζεται στο `mt5-term-api-market-info.proto`)

### RPC

* **Υπηρεσία:** `mt5_term_api.MarketInfo`
* **Μέθοδος:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **Πελάτης χαμηλού επιπέδου (generated):** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 Μόνο τα απαραίτητα

* **Τι είναι.** Ανακτά την τιμή μίας ιδιότητας τύπου string για ένα σύμβολο (DESCRIPTION, CURRENCY_BASE, PATH, κ.λπ.).
* **Γιατί το χρειάζεστε.** Λάβετε συγκεκριμένες ιδιότητες κειμένου ενός συμβόλου όπως κωδικούς νομισμάτων, περιγραφές και metadata.
* **Πότε να το χρησιμοποιείτε.** Χρησιμοποιήστε το `symbol_params_many()` για πολλαπλές ιδιότητες. Χρησιμοποιήστε αυτή τη μέθοδο για ερωτήματα μίας ιδιότητας.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να υποβάλετε ερωτήματα για συγκεκριμένες ιδιότητες string ενός συμβόλου:

* Λήψη της περιγραφής και των εμφανιζόμενων ονομάτων του συμβόλου
* Ανάκτηση κωδικών νομισμάτων (base, profit, margin)
* Έλεγχος της διαδρομής και της κατηγοριοποίησης του συμβόλου
* Λήψη πληροφοριών χρηματιστηρίου και ISIN
* Ερωτήματα για τον τύπο (formula) και τα metadata του συμβόλου
* Έλεγχος πληροφοριών τράπεζας και χώρας

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**-> [symbol_info_string - Πώς λειτουργεί](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## Υπογραφή μεθόδου

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**Μήνυμα αιτήματος:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**Μήνυμα απάντησης:**

```protobuf
message SymbolInfoStringReply {
  oneof response {
    SymbolInfoStringData data = 1;
    Error error = 2;
  }
}

message SymbolInfoStringData {
  string value = 1;
}
```

---

## 🔽 Είσοδος

| Παράμετρος   | Τύπος                             | Περιγραφή                                    |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol`    | `str` (required)                 | Όνομα συμβόλου                                    |
| `property`  | `SymbolInfoStringProperty` (enum) | Ιδιότητα προς ανάκτηση (DESCRIPTION, PATH, κ.λπ.) |
| `deadline`    | `datetime` (optional)             | Deadline για την κλήση gRPC (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | Συμβάν για την ακύρωση της λειτουργίας |

---

## ⬆️ Έξοδος

| Πεδίο   | Τύπος     | Τύπος Python | Περιγραφή                        |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str`       | Η τιμή string της ιδιότητας   |

**Τιμή επιστροφής:** Η μέθοδος επιστρέφει αντικείμενο `SymbolInfoStringData` με το πεδίο `value` που περιέχει τη ζητούμενη ιδιότητα.

---

## 🧱 Σχετικά enums (από proto)

> **Σημείωση:** Στον κώδικα Python, χρησιμοποιήστε την πλήρη διαδρομή του enum από το module market_info.

### `SymbolInfoStringProperty`

Ορίζεται στο `mt5-term-api-market-info.proto`.

| Σταθερά | Τιμή | Περιγραφή |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | Βάση συμβόλου |
| `SYMBOL_CATEGORY` | 1 | Κατηγορία συμβόλου |
| `SYMBOL_COUNTRY` | 2 | Χώρα συμβόλου |
| `SYMBOL_SECTOR_NAME` | 3 | Όνομα τομέα |
| `SYMBOL_INDUSTRY_NAME` | 4 | Όνομα κλάδου |
| `SYMBOL_CURRENCY_BASE` | 5 | Νόμισμα βάσης |
| `SYMBOL_CURRENCY_PROFIT` | 6 | Νόμισμα κέρδους |
| `SYMBOL_CURRENCY_MARGIN` | 7 | Νόμισμα περιθωρίου |
| `SYMBOL_BANK` | 8 | Τράπεζα τροφοδοσίας |
| `SYMBOL_DESCRIPTION` | 9 | Περιγραφή συμβόλου |
| `SYMBOL_EXCHANGE` | 10 | Όνομα χρηματιστηρίου |
| `SYMBOL_FORMULA` | 11 | Τύπος για προσαρμοσμένα σύμβολα |
| `SYMBOL_ISIN` | 12 | Κωδικός ISIN |
| `SYMBOL_PAGE` | 13 | URL ιστοσελίδας |
| `SYMBOL_PATH` | 14 | Διαδρομή συμβόλου στο δέντρο συμβόλων |

**Χρήση σε Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Λήψη περιγραφής συμβόλου
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"Περιγραφή: {desc.value}")

# Λήψη ζεύγους νομισμάτων
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"Ζεύγος: {base.value}/{profit.value}")
```

---

## 🧩 Σημειώσεις & συμβουλές

* **Αυτόματη επανασύνδεση:** Ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC με αυτόματη επανασύνδεση μέσω `execute_with_reconnect`.
* **Προεπιλεγμένο timeout:** Αν το `deadline` είναι `None`, η μέθοδος θα περιμένει επ' αόριστον (ή μέχρι το timeout του διακομιστή).
* **Πρόσβαση στην τιμή:** Το επιστρεφόμενο αντικείμενο `SymbolInfoStringData` έχει πεδίο `.value` που περιέχει το string.
* **Ιδιότητες νομίσματος:** Τα CURRENCY_BASE, CURRENCY_PROFIT και CURRENCY_MARGIN είναι απαραίτητα για τους υπολογισμούς περιθωρίου και κέρδους.
* **Μορφή διαδρομής:** Το SYMBOL_PATH χρησιμοποιεί διαχωριστικά backslash (π.χ. "Forex\\Majors\\EURUSD").
* **Κενές τιμές:** Ορισμένες ιδιότητες μπορεί να επιστρέψουν κενά strings αν δεν έχουν οριστεί από τον broker.
* **Κωδικοί ISIN:** Διαθέσιμοι μόνο για τίτλους όπως μετοχές και ομόλογα.

---

## 🔗 Παραδείγματα χρήσης

### 1) Λήψη περιγραφής συμβόλου

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Λήψη περιγραφής συμβόλου
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"Περιγραφή: {result.value}")  # Output: Περιγραφή: Euro vs US Dollar
```

### 2) Λήψη τριάδας νομισμάτων (base, profit, margin)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Λήψη και των τριών κωδικών νομισμάτων
base = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_BASE
)

profit = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
)

margin = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_MARGIN
)

print(f"Νομίσματα XAUUSD:")
print(f"  Βάση: {base.value}")      # XAU (Χρυσός)
print(f"  Κέρδος: {profit.value}")  # USD
print(f"  Περιθώριο: {margin.value}")  # USD
```

### 3) Λήψη διαδρομής συμβόλου και ανάλυση ιεραρχίας

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# Ανάλυση ιεραρχίας διαδρομής
path = result.value
folders = path.split("\\")

print(f"Διαδρομή συμβόλου: {path}")
print(f"Ιεραρχία: {' > '.join(folders)}")
# Output: Ιεραρχία: Forex > Majors > EURUSD
```

### 4) Λήψη κωδικού ISIN για μετοχές

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"AAPL ISIN: {result.value}")
else:
    print("Το ISIN δεν είναι διαθέσιμο")
```

### 5) Λήψη ονόματος χρηματιστηρίου

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"Χρηματιστήριο: {result.value}")
```

### 6) Εμφάνιση metadata συμβόλου

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """Εμφάνιση περιεκτικών metadata τύπου string για ένα σύμβολο"""

    # Λήψη περιγραφής
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # Λήψη διαδρομής
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # Λήψη νομισμάτων
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"Metadata συμβόλου: {symbol}")
    print(f"  Περιγραφή: {desc.value}")
    print(f"  Διαδρομή: {path.value}")
    print(f"  Νόμισμα βάσης: {base_curr.value}")
    print(f"  Νόμισμα κέρδους: {profit_curr.value}")

# Χρήση
await display_symbol_metadata(account, "EURUSD")
```

### 7) Λήψη συμβόλου με timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_info_string(
        symbol="GBPUSD",
        property=market_info_pb2.SYMBOL_DESCRIPTION,
        deadline=deadline
    )
    print(f"Περιγραφή: {result.value}")
except Exception as e:
    print(f"Timeout ή σφάλμα: {e}")
```

---

## 📚 Δείτε επίσης

* [symbol_info_double](./symbol_info_double.md) - Λήψη ιδιοτήτων double
* [symbol_info_integer](./symbol_info_integer.md) - Λήψη ιδιοτήτων integer
* [symbol_params_many](./symbol_params_many.md) - Λήψη όλων των παραμέτρων συμβόλου με μία κλήση
