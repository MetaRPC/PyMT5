# Λήψη ποσοστών περιθωρίου συμβόλου

> **Αίτημα:** ανάκτηση των ποσοστών περιθωρίου για ένα σύμβολο και τύπο εντολής.

**Πληροφορίες API:**

* **API χαμηλού επιπέδου:** `MT5Account.symbol_info_margin_rate(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.MarketInfo`
* **Ορισμός Proto:** `SymbolInfoMarginRate` (ορίζεται στο `mt5-term-api-market-info.proto`)

### RPC

* **Υπηρεσία:** `mt5_term_api.MarketInfo`
* **Μέθοδος:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **Πελάτης χαμηλού επιπέδου (generated):** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 Μόνο τα απαραίτητα

* **Τι είναι.** Ανακτά τα ποσοστά αρχικού περιθωρίου και περιθωρίου διατήρησης για ένα συγκεκριμένο σύμβολο και τύπο εντολής.
* **Γιατί το χρειάζεστε.** Υπολογίστε τις απαιτήσεις περιθωρίου πριν την τοποθέτηση εντολών, κατανοήστε τις συνθήκες μόχλευσης.
* **Πότε να το χρησιμοποιείτε.** Χρησιμοποιήστε το πριν τις συναλλαγές για να εκτιμήσετε τις ανάγκες περιθωρίου, ειδικά για διαφορετικούς τύπους εντολών (BUY/SELL).

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να υποβάλετε ερωτήματα σχετικά με τις απαιτήσεις περιθωρίου:

* Υπολογισμός του απαιτούμενου περιθωρίου πριν το άνοιγμα θέσεων
* Κατανόηση των διαφορών περιθωρίου μεταξύ εντολών BUY και SELL
* Εκτίμηση της επίδρασης της μόχλευσης στο περιθώριο
* Επικύρωση του διαθέσιμου περιθωρίου πριν τις συναλλαγές
* Σύγκριση των απαιτήσεων περιθωρίου μεταξύ συμβόλων
* Σχεδιασμός του μεγέθους θέσεων με βάση τη διαθεσιμότητα περιθωρίου

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**-> [symbol_info_margin_rate - Πώς λειτουργεί](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## Υπογραφή μεθόδου

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**Μήνυμα αιτήματος:**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**Μήνυμα απάντησης:**

```protobuf
message SymbolInfoMarginRateReply {
  oneof response {
    SymbolInfoMarginRateData data = 1;
    Error error = 2;
  }
}

message SymbolInfoMarginRateData {
  double maintenance_margin_rate = 1;
  double initial_margin_rate = 2;
}
```

---

## 🔽 Είσοδος

| Παράμετρος    | Τύπος                     | Περιγραφή                           |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol`     | `str` (required)         | Όνομα συμβόλου                           |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | Τύπος εντολής (BUY, SELL, κ.λπ.)          |
| `deadline`    | `datetime` (optional)   | Deadline για την κλήση gRPC (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | Συμβάν για την ακύρωση της λειτουργίας |

---

## ⬆️ Έξοδος

| Πεδίο                     | Τύπος     | Τύπος Python | Περιγραφή                     |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate`     | `double` | `float`     | Ποσοστό αρχικού περιθωρίου             |
| `maintenance_margin_rate` | `double` | `float`     | Ποσοστό περιθωρίου διατήρησης         |

**Τιμή επιστροφής:** Η μέθοδος επιστρέφει αντικείμενο `SymbolInfoMarginRateData` με τα πεδία των ποσοστών περιθωρίου.

---

## 🧱 Σχετικά enums (από proto)

> **Σημείωση:** Στον κώδικα Python, χρησιμοποιήστε την πλήρη διαδρομή του enum από το module market_info.

### `ENUM_ORDER_TYPE`

Ορίζεται στο `mt5-term-api-market-info.proto`.

| Σταθερά | Τιμή | Περιγραφή |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | Εντολή αγοράς market |
| `ORDER_TYPE_SELL` | 1 | Εντολή πώλησης market |
| `ORDER_TYPE_BUY_LIMIT` | 2 | Pending εντολή Buy Limit |
| `ORDER_TYPE_SELL_LIMIT` | 3 | Pending εντολή Sell Limit |
| `ORDER_TYPE_BUY_STOP` | 4 | Pending εντολή Buy Stop |
| `ORDER_TYPE_SELL_STOP` | 5 | Pending εντολή Sell Stop |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Pending εντολή Buy Stop Limit |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Pending εντολή Sell Stop Limit |
| `ORDER_TYPE_CLOSE_BY` | 8 | Κλείσιμο με αντίθετη εντολή |

**Χρήση σε Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Λήψη ποσοστών περιθωρίου για εντολές BUY
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"Ποσοστό αρχικού περιθωρίου: {rates.initial_margin_rate}")
print(f"Ποσοστό περιθωρίου διατήρησης: {rates.maintenance_margin_rate}")
```

---

## 🧩 Σημειώσεις & συμβουλές

* **Αυτόματη επανασύνδεση:** Ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC με αυτόματη επανασύνδεση μέσω `execute_with_reconnect`.
* **Προεπιλεγμένο timeout:** Αν το `deadline` είναι `None`, η μέθοδος θα περιμένει επ' αόριστον (ή μέχρι το timeout του διακομιστή).
* **Σημασία των ποσοστών περιθωρίου:**
  - **Ποσοστό αρχικού περιθωρίου:** Το ποσοστό που χρησιμοποιείται κατά το άνοιγμα μιας θέσης (πολλαπλασιαζόμενο με την αξία του συμβολαίου)
  - **Ποσοστό περιθωρίου διατήρησης:** Το ποσοστό που χρησιμοποιείται για τη διατήρηση μιας ανοιχτής θέσης
* **Διαφορές ποσοστών:** Οι εντολές BUY και SELL μπορεί να έχουν διαφορετικά ποσοστά περιθωρίου για το ίδιο σύμβολο.
* **Λογαριασμοί hedge:** Σε λογαριασμούς hedge, τα ποσοστά περιθωρίου είναι συνήθως ίδια για BUY και SELL.
* **Λογαριασμοί netting:** Σε λογαριασμούς netting, οι υπολογισμοί περιθωρίου μπορεί να διαφέρουν ανάλογα με την κατεύθυνση της θέσης.
* **Υπολογισμός:** Απαιτούμενο περιθώριο = (Μέγεθος συμβολαίου × Όγκος × Τιμή) × Ποσοστό περιθωρίου
* **Διαχείριση UUID:** Το UUID της instance του terminal δημιουργείται αυτόματα από τον διακομιστή αν δεν παρέχεται. 
  Για ρητό έλεγχο (π.χ. σε σενάρια streaming), περάστε `id_=uuid4()` στον constructor.
  
---

## 🔗 Παραδείγματα χρήσης

### 1) Λήψη ποσοστών περιθωρίου για εντολή BUY

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Λήψη ποσοστών περιθωρίου για εντολή BUY
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Ποσοστά περιθωρίου εντολής BUY:")
print(f"  Αρχικό: {rates.initial_margin_rate}")
print(f"  Διατήρηση: {rates.maintenance_margin_rate}")
```

### 2) Σύγκριση ποσοστών περιθωρίου BUY και SELL

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Λήψη ποσοστών περιθωρίου BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Λήψη ποσοστών περιθωρίου SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"Ποσοστά περιθωρίου XAUUSD:")
print(f"  BUY  - Αρχικό: {buy_rates.initial_margin_rate}, Διατήρηση: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Αρχικό: {sell_rates.initial_margin_rate}, Διατήρηση: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Ίδια ποσοστά περιθωρίου και για τις δύο κατευθύνσεις (λογαριασμός hedge)")
else:
    print("  Διαφορετικά ποσοστά περιθωρίου (ελέγξτε τον τύπο λογαριασμού)")
```

### 3) Υπολογισμός του απαιτούμενου περιθωρίου πριν τη συναλλαγή

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """Υπολογισμός του απαιτούμενου περιθωρίου για το άνοιγμα μιας θέσης"""

    # Λήψη ποσοστών περιθωρίου
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # Λήψη μεγέθους συμβολαίου
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Λήψη τρέχουσας τιμής (ASK για BUY, BID για SELL)
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # Υπολογισμός περιθωρίου
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# Χρήση
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Απαιτούμενο περιθώριο για 1.0 lot EURUSD BUY: ${margin:.2f}")
```

### 4) Έλεγχος αν υπάρχει αρκετό διαθέσιμο περιθώριο

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """Έλεγχος αν ο λογαριασμός έχει αρκετό περιθώριο για το άνοιγμα θέσης"""

    # Υπολογισμός απαιτούμενου περιθωρίου (από το προηγούμενο παράδειγμα)
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # Λήψη ελεύθερου περιθωρίου
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # Έλεγχος αν επαρκεί
    if free_margin >= required_margin:
        print(f"[OK] Επαρκές περιθώριο:")
        print(f"  Απαιτούμενο: ${required_margin:.2f}")
        print(f"  Διαθέσιμο: ${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] Ανεπαρκές περιθώριο:")
        print(f"  Απαιτούμενο: ${required_margin:.2f}")
        print(f"  Διαθέσιμο: ${free_margin:.2f}")
        print(f"  Έλλειμμα: ${required_margin - free_margin:.2f}")
        return False

# Χρήση
if await can_open_position(account, "EURUSD", 2.0):
    print("Ο λογαριασμός έχει αρκετό ελεύθερο περιθώριο για να ανοίξει τη θέση 2.0 lot (σύμφωνα με αυτή την εκτίμηση)")
```

### 5) Λήψη ποσοστών περιθωρίου με timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Ορισμός deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"Ανακτήθηκαν ποσοστά περιθωρίου: {rates.initial_margin_rate}")
except Exception as e:
    print(f"Timeout ή σφάλμα: {e}")
```

### 6) Σύγκριση απαιτήσεων περιθωρίου μεταξύ συμβόλων

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """Σύγκριση απαιτήσεων περιθωρίου για πολλαπλά σύμβολα"""

    print(f"{'Σύμβολο':<10} {'Αρχικό ποσοστό':<15} {'Ποσοστό διατήρησης':<20}")
    print("=" * 45)

    for symbol in symbols:
        try:
            rates = await account.symbol_info_margin_rate(
                symbol=symbol,
                order_type=market_info_pb2.ORDER_TYPE_BUY
            )
            print(f"{symbol:<10} {rates.initial_margin_rate:<15.4f} {rates.maintenance_margin_rate:<20.4f}")
        except Exception as e:
            print(f"{symbol:<10} ERROR: {e}")

# Χρήση
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 Δείτε επίσης

* [symbol_info_double](./symbol_info_double.md) - Λήψη ιδιοτήτων τύπου double του συμβόλου (μέγεθος συμβολαίου, τιμές)
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) - Υπολογισμός περιθωρίου για συγκεκριμένες παραμέτρους εντολής
* [account_info_double](../1. Account_Information/account_info_double.md) - Λήψη πληροφοριών περιθωρίου λογαριασμού
