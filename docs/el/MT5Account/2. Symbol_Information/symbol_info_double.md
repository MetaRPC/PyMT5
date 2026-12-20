# Λήψη ιδιότητας double συμβόλου

> **Αίτημα:** ανάκτηση της τιμής μιας ιδιότητας τύπου double για ένα σύμβολο.

**Πληροφορίες API:**

* **API χαμηλού επιπέδου:** `MT5Account.symbol_info_double(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.MarketInfo`
* **Ορισμός Proto:** `SymbolInfoDouble` (ορίζεται στο `mt5-term-api-market-info.proto`)

### RPC

* **Υπηρεσία:** `mt5_term_api.MarketInfo`
* **Μέθοδος:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **Πελάτης χαμηλού επιπέδου (generated):** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 Μόνο τα απαραίτητα

* **Τι είναι.** Ανακτά την τιμή μίας ιδιότητας τύπου double για ένα σύμβολο (BID, ASK, VOLUME, κ.λπ.).
* **Γιατί το χρειάζεστε.** Λάβετε συγκεκριμένες αριθμητικές ιδιότητες συμβόλου χωρίς να ανακτήσετε όλα τα δεδομένα του συμβόλου.
* **Πότε να το χρησιμοποιείτε.** Χρησιμοποιήστε το `symbol_params_many()` για πολλαπλές ιδιότητες. Χρησιμοποιήστε αυτή τη μέθοδο για ερωτήματα μίας ιδιότητας.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να υποβάλετε ερωτήματα για συγκεκριμένες ιδιότητες double ενός συμβόλου:

* Λήψη τρεχουσών τιμών BID/ASK
* Έλεγχος όγκων συναλλαγών
* Ανάκτηση απαιτήσεων περιθωρίου
* Λήψη τιμών swap
* Ερωτήματα για τιμές tick και μεγέθη συμβολαίων
* Παρακολούθηση τιμών και ορίων συνεδρίας

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**-> [symbol_info_double - Πώς λειτουργεί](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## Υπογραφή μεθόδου

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Μήνυμα αιτήματος:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**Μήνυμα απάντησης:**

```protobuf
message SymbolInfoDoubleReply {
  oneof response {
    SymbolInfoDoubleData data = 1;
    Error error = 2;
  }
}

message SymbolInfoDoubleData {
  double value = 1;
}
```

---

## 🔽 Είσοδος

| Παράμετρος  | Τύπος                           | Περιγραφή                            |
| ----------- | ------------------------------- | ------------------------------------ |
| `symbol`    | `str` (required)                | Όνομα συμβόλου                        |
| `property`  | `SymbolInfoDoubleProperty` (enum) | Ιδιότητα προς ανάκτηση (BID, ASK, κ.λπ.) |
| `deadline`    | `datetime` (optional)   | Deadline για την κλήση gRPC (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | Συμβάν για την ακύρωση της λειτουργίας                    |

---

## ⬆️ Έξοδος - `SymbolInfoDoubleData`

| Πεδίο   | Τύπος    | Τύπος Python | Περιγραφή                            |
| ------- | -------- | ----------- | ------------------------------------ |
| `value` | `double` | `float`     | Η τιμή της ζητούμενης ιδιότητας       |

**Τιμή επιστροφής:** Η μέθοδος επιστρέφει αντικείμενο `SymbolInfoDoubleData`. Αποκτήστε πρόσβαση στην αριθμητική τιμή μέσω του χαρακτηριστικού `.value`.

## 🧱 Σχετικά enums (από proto)

> **Σημείωση:** Στον κώδικα Python, χρησιμοποιήστε την πλήρη διαδρομή του enum από το module market_info.

### `SymbolInfoDoubleProperty`

Ορίζεται στο `mt5-term-api-market-info.proto`.

### Ιδιότητες τιμών

| Σταθερά | Τιμή | Περιγραφή |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | Τρέχουσα τιμή Bid |
| `SYMBOL_BIDHIGH` | 1 | Μέγιστο Bid της ημέρας |
| `SYMBOL_BIDLOW` | 2 | Ελάχιστο Bid της ημέρας |
| `SYMBOL_ASK` | 3 | Τρέχουσα τιμή Ask |
| `SYMBOL_ASKHIGH` | 4 | Μέγιστο Ask της ημέρας |
| `SYMBOL_ASKLOW` | 5 | Ελάχιστο Ask της ημέρας |
| `SYMBOL_LAST` | 6 | Τιμή τελευταίας συναλλαγής |
| `SYMBOL_LASTHIGH` | 7 | Μέγιστο Last της ημέρας |
| `SYMBOL_LASTLOW` | 8 | Ελάχιστο Last της ημέρας |

### Ιδιότητες όγκου

| Σταθερά | Τιμή | Περιγραφή |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | Πραγματικός όγκος της ημέρας |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | Μέγιστος πραγματικός όγκος της ημέρας |
| `SYMBOL_VOLUMELOW_REAL` | 11 | Ελάχιστος πραγματικός όγκος της ημέρας |
| `SYMBOL_VOLUME_MIN` | 22 | Ελάχιστος όγκος για μια συναλλαγή |
| `SYMBOL_VOLUME_MAX` | 23 | Μέγιστος όγκος για μια συναλλαγή |
| `SYMBOL_VOLUME_STEP` | 24 | Ελάχιστο βήμα μεταβολής όγκου |
| `SYMBOL_VOLUME_LIMIT` | 25 | Μέγιστος επιτρεπόμενος συνολικός όγκος |

### Ιδιότητες συναλλαγών

| Σταθερά | Τιμή | Περιγραφή |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | Τιμή point του συμβόλου |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | Υπολογισμένη τιμή tick για θέση |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | Υπολογισμένη τιμή tick για κέρδος |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | Υπολογισμένη τιμή tick για ζημία |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | Ελάχιστη μεταβολή τιμής |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | Μέγεθος συμβολαίου συναλλαγής |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | Δεδουλευμένοι τόκοι |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | Ονομαστική αξία |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | Δείκτης ρευστότητας |

### Τιμές swap

| Σταθερά | Τιμή | Περιγραφή |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | Τιμή swap για long |
| `SYMBOL_SWAP_SHORT` | 27 | Τιμή swap για short |
| `SYMBOL_SWAP_SUNDAY` | 28 | Τιμή swap για Κυριακή |
| `SYMBOL_SWAP_MONDAY` | 29 | Τιμή swap για Δευτέρα |
| `SYMBOL_SWAP_TUESDAY` | 30 | Τιμή swap για Τρίτη |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | Τιμή swap για Τετάρτη |
| `SYMBOL_SWAP_THURSDAY` | 32 | Τιμή swap για Πέμπτη |
| `SYMBOL_SWAP_FRIDAY` | 33 | Τιμή swap για Παρασκευή |
| `SYMBOL_SWAP_SATURDAY` | 34 | Τιμή swap για Σάββατο |

### Απαιτήσεις περιθωρίου

| Σταθερά | Τιμή | Περιγραφή |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | Αρχικό περιθώριο |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | Περιθώριο συντήρησης |
| `SYMBOL_MARGIN_HEDGED` | 48 | Περιθώριο αντιστάθμισης |

### Ιδιότητες συνεδρίας

| Σταθερά | Τιμή | Περιγραφή |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | Συνολικός όγκος της τρέχουσας συνεδρίας |
| `SYMBOL_SESSION_TURNOVER` | 38 | Συνολικός τζίρος της τρέχουσας συνεδρίας |
| `SYMBOL_SESSION_INTEREST` | 39 | Συνολικό ανοιχτό ενδιαφέρον |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | Τρέχων όγκος εντολών αγοράς |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | Τρέχων όγκος εντολών πώλησης |
| `SYMBOL_SESSION_OPEN` | 42 | Τιμή ανοίγματος της τρέχουσας συνεδρίας |
| `SYMBOL_SESSION_CLOSE` | 43 | Τιμή κλεισίματος της τρέχουσας συνεδρίας |
| `SYMBOL_SESSION_AW` | 44 | Μέση σταθμισμένη τιμή |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | Τιμή εκκαθάρισης της τρέχουσας συνεδρίας |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | Ελάχιστη τιμή της τρέχουσας συνεδρίας |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | Μέγιστη τιμή της τρέχουσας συνεδρίας |

### Ανάλυση τιμών & options

| Σταθερά | Τιμή | Περιγραφή |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | Τιμή άσκησης option |
| `SYMBOL_PRICE_CHANGE` | 49 | Μεταβολή τιμής σε % |
| `SYMBOL_PRICE_VOLATILITY` | 50 | Μεταβλητότητα τιμής σε % |
| `SYMBOL_PRICE_THEORETICAL` | 51 | Θεωρητική τιμή option |
| `SYMBOL_PRICE_DELTA` | 52 | Delta option/warrant |
| `SYMBOL_PRICE_THETA` | 53 | Theta option/warrant |
| `SYMBOL_PRICE_GAMMA` | 54 | Gamma option/warrant |
| `SYMBOL_PRICE_VEGA` | 55 | Vega option/warrant |
| `SYMBOL_PRICE_RHO` | 56 | Rho option/warrant |
| `SYMBOL_PRICE_OMEGA` | 57 | Omega option/warrant |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | Ευαισθησία option/warrant |
| `SYMBOL_COUNT` | 59 | Συνολικό πλήθος ιδιοτήτων |

**Χρήση σε Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Πρόσβαση στις σταθερές τιμών
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# Χρήση σε κλήση μεθόδου
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")
```

---

## 🧩 Σημειώσεις & συμβουλές

* **Αυτόματη επανασύνδεση:** Ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC με αυτόματη επανασύνδεση μέσω `execute_with_reconnect`.
* **Προεπιλεγμένο timeout:** Αν το `deadline` είναι `None`, η μέθοδος θα περιμένει επ' αόριστον (ή μέχρι το timeout του διακομιστή).
* **Διαθεσιμότητα ιδιοτήτων:** Δεν είναι όλες οι ιδιότητες διαθέσιμες για όλα τα σύμβολα. Ελέγξτε την τεκμηρίωση του broker για ιδιότητες συγκεκριμένων συμβόλων.
* **Τιμές tick:** Χρησιμοποιήστε τις ιδιότητες `SYMBOL_TRADE_TICK_VALUE` για ακριβείς υπολογισμούς κέρδους/ζημίας.
* **Όρια όγκου:** Ελέγχετε πάντα τα `SYMBOL_VOLUME_MIN`, `SYMBOL_VOLUME_MAX` και `SYMBOL_VOLUME_STEP` πριν τοποθετήσετε εντολές.

---

## 🔗 Παραδείγματα χρήσης

### 1) Λήψη τιμών BID και ASK

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Λήψη τιμής BID (σύντομη μορφή - συνιστάται)
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")

# Λήψη τιμής ASK
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ASK: {ask_data.value}")

# Υπολογισμός spread
spread = ask_data.value - bid_data.value
print(f"Spread: {spread:.5f}")
```

### 2) Λήψη ορίων όγκου για συναλλαγές

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """Λαμβάνει τους περιορισμούς όγκου για ένα σύμβολο"""

    # Λήψη ελάχιστου όγκου
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # Λήψη μέγιστου όγκου
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # Λήψη βήματος όγκου
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"Όρια όγκου για {symbol}:")
    print(f"  Min: {min_vol_data.value:.2f} lots")
    print(f"  Max: {max_vol_data.value:.2f} lots")
    print(f"  Step: {step_data.value:.2f} lots")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# Χρήση:
limits = await get_volume_limits(account, "EURUSD")
```

### 3) Λήψη τιμών swap

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """Λαμβάνει τις τιμές swap για long και short"""

    # Λήψη long swap
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Λήψη short swap
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap για {symbol}:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# Χρήση:
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) Λήψη μεγέθους tick και μεγέθους συμβολαίου

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """Λαμβάνει το μέγεθος tick και το μέγεθος συμβολαίου για ακριβείς υπολογισμούς"""

    # Λήψη μεγέθους tick (ελάχιστη μεταβολή τιμής)
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # Λήψη μεγέθους συμβολαίου
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Λήψη τιμής point
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"Προδιαγραφές συναλλαγών για {symbol}:")
    print(f"  Tick size: {tick_size_data.value}")
    print(f"  Contract size: {contract_size_data.value}")
    print(f"  Point value: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# Χρήση:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) Έλεγχος αν η τιμή βρίσκεται εντός των ορίων της συνεδρίας

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """Ελέγχει αν η τιμή βρίσκεται εντός των ορίων της τρέχουσας συνεδρίας"""

    # Λήψη ορίων τιμής της συνεδρίας
    min_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MIN
    )

    max_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MAX
    )

    min_price = min_price_data.value
    max_price = max_price_data.value

    if min_price <= price <= max_price:
        print(f"[OK] Η τιμή {price} είναι εντός των ορίων [{min_price}, {max_price}]")
        return True
    else:
        print(f"[ERROR] Η τιμή {price} είναι εκτός των ορίων [{min_price}, {max_price}]")
        return False

# Χρήση:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## Συνήθη μοτίβα

### Επικύρωση όγκου πριν την εντολή

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """Επικυρώνει ότι ο όγκος πληροί τις απαιτήσεις του συμβόλου"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # Έλεγχος εύρους
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] Ο όγκος {volume} είναι εκτός εύρους [{min_vol}, {max_vol}]")
        return False

    # Έλεγχος βήματος
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] Ο όγκος {volume} δεν ταιριάζει με το βήμα {step}")
        return False

    return True
```

### Λήψη τρέχουσας τιμής αγοράς

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """Λαμβάνει την τρέχουσα τιμή αγοράς για αγορά ή πώληση"""

    if side.upper() == "BUY":
        # Για εντολές αγοράς, χρησιμοποιήστε την τιμή ASK
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # Για εντολές πώλησης, χρησιμοποιήστε την τιμή BID
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 Δείτε επίσης

* [symbol_info_integer](./symbol_info_integer.md) - Λήψη ιδιοτήτων τύπου integer
* [symbol_info_string](./symbol_info_string.md) - Λήψη ιδιοτήτων τύπου string
* [symbol_params_many](./symbol_params_many.md) - Λήψη όλων των παραμέτρων συμβόλου με μία κλήση
