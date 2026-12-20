# Λήψη τιμής tick και μεγέθους συμβολαίου για σύμβολα

> **Αίτημα:** πληροφορίες τιμής tick και μεγέθους συμβολαίου για πολλαπλά σύμβολα.

**Πληροφορίες API:**

* **API χαμηλού επιπέδου:** `MT5Account.tick_value_with_size(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.AccountHelper`
* **Ορισμός Proto:** `TickValueWithSize` (ορίζεται στο `mt5-term-api-account-helper.proto`)
* **Enums σε αυτή τη μέθοδο:** 0 enums (απλή δομή δεδομένων)

### RPC

* **Υπηρεσία:** `mt5_term_api.AccountHelper`
* **Μέθοδος:** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **Client χαμηλού επιπέδου (generated):** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 Μόνο τα βασικά

* **Τι είναι.** Λάβετε τιμές tick και μεγέθη συμβολαίου για πολλαπλά σύμβολα σε μία κλήση.
* **Γιατί το χρειάζεστε.** Υπολογίστε την αξία θέσης, τις απαιτήσεις περιθωρίου και το κέρδος/ζημία στο νόμισμα του λογαριασμού.
* **Πότε να το χρησιμοποιήσετε.** Χρησιμοποιήστε το πριν τη συναλλαγή για να κατανοήσετε την τιμή tick και το μέγεθος συμβολαίου για τον υπολογισμό κινδύνου.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να λάβετε κρίσιμες παραμέτρους συναλλαγών:

* Λάβετε την τιμή tick (αξία κίνησης ενός tick)
* Λάβετε το μέγεθος tick (ελάχιστη μεταβολή τιμής)
* Λάβετε το μέγεθος συμβολαίου (μέγεθος lot)
* Υπολογίστε το κέρδος/ζημία ανά tick
* Κατανοήστε τις απαιτήσεις περιθωρίου
* Υποβάλετε αποδοτικά ομαδικό ερώτημα για πολλαπλά σύμβολα

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**-> [tick_value_with_size - Πώς λειτουργεί](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## Υπογραφή μεθόδου

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**Μήνυμα αιτήματος:**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**Μήνυμα απάντησης:**

```protobuf
message TickValueWithSizeReply {
  TickValueWithSizeData data = 1;
  Error error = 2;
}

message TickValueWithSizeData {
  repeated TickSizeSymbol symbol_tick_size_infos = 1;
}
```

---

## 🔽 Είσοδος

| Parameter     | Type                    | Description                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols`     | `list[str]` (υποχρεωτικό)  | Λίστα ονομάτων συμβόλων προς ερώτημα                      |
| `deadline`    | `datetime` (προαιρετικό)   | Προθεσμία για την κλήση gRPC (datetime UTC)              |
| `cancellation_event` | `asyncio.Event` (προαιρετικό) | Event για την ακύρωση της λειτουργίας                    |

**Χρήση:**

```python
from datetime import datetime, timedelta, timezone

# Ερώτημα για πολλαπλά σύμβολα
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ Έξοδος - `TickValueWithSizeData`

| Field                    | Type                      | Python Type            | Description                              |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | Λίστα πληροφοριών τιμής/μεγέθους tick ανά σύμβολο |

**Κάθε TickSizeSymbol περιέχει:**

| Field                  | Type     | Python Type | Description                                          |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index`                | `int32`  | `int`       | Δείκτης στο σύνολο αποτελεσμάτων                      |
| `Name`                 | `string` | `str`       | Όνομα συμβόλου                                        |
| `TradeTickValue`       | `double` | `float`     | Τιμή tick (τόσο για κέρδος όσο και για ζημία)         |
| `TradeTickValueProfit` | `double` | `float`     | Τιμή tick για τον υπολογισμό κέρδους                  |
| `TradeTickValueLoss`   | `double` | `float`     | Τιμή tick για τον υπολογισμό ζημίας                   |
| `TradeTickSize`        | `double` | `float`     | Ελάχιστη μεταβολή τιμής (μέγεθος tick)                |
| `TradeContractSize`    | `double` | `float`     | Μέγεθος συμβολαίου (μέγεθος lot, π.χ. 100000 για EURUSD) |

---

## 🧩 Σημειώσεις & Συμβουλές

* **Ομαδικό ερώτημα:** υποβάλετε ερώτημα για πολλαπλά σύμβολα σε μία κλήση για αποδοτικότητα.
* **Τιμή tick:** η αξία, στο νόμισμα του λογαριασμού, μιας κίνησης ενός tick.
* **Μέγεθος συμβολαίου:** το μέγεθος ενός τυπικού lot (π.χ. 100000 μονάδες για EURUSD).
* **Υπολογισμός κέρδους/ζημίας:** χρησιμοποιήστε την τιμή tick και το μέγεθος tick για να υπολογίσετε το P&L ανά pip/tick.
* **Αυτόματη επανασύνδεση:** ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC.
* **Απαιτείται σύνδεση:** καλέστε πρώτα `connect_by_host_port()` ή `connect_by_server_name()`.
* **Thread safety:** ασφαλές να κληθεί ταυτόχρονα από πολλαπλά asyncio tasks.

---

## 🔗 Παραδείγματα χρήσης

### 1) Λήψη τιμών tick για πολλαπλά σύμβολα

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.tick_value_with_size(
            symbols=symbols,
            deadline=deadline
        )

        for info in data.symbol_tick_size_infos:
            print(f"\n{info.Name}:")
            print(f"  Τιμή tick: ${info.TradeTickValue:.2f}")
            print(f"  Μέγεθος tick: {info.TradeTickSize}")
            print(f"  Μέγεθος συμβολαίου: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Υπολογισμός του κέρδους ανά pip

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """Υπολογισμός του κέρδους ανά pip για το δεδομένο σύμβολο και όγκο"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Το σύμβολο {symbol} δεν βρέθηκε")

    info = data.symbol_tick_size_infos[0]

    # Υπολογισμός του κέρδους ανά pip (υποθέτοντας 10 ticks ανά pip για τα περισσότερα ζεύγη)
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  Όγκος: {lots} lots")
    print(f"  Κέρδος ανά pip: ${profit_per_pip:.2f}")

    return profit_per_pip

# Χρήση:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) Υπολογισμός της απαίτησης περιθωρίου

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """Υπολογισμός της απαίτησης περιθωρίου για μια θέση"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Το σύμβολο {symbol} δεν βρέθηκε")

    info = data.symbol_tick_size_infos[0]

    # Περιθώριο = (Μέγεθος συμβολαίου * Lots * Τιμή) / Μόχλευση
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"Υπολογισμός περιθωρίου για {symbol}:")
    print(f"  Όγκος: {lots} lots")
    print(f"  Τιμή: {price}")
    print(f"  Μόχλευση: 1:{leverage}")
    print(f"  Μέγεθος συμβολαίου: {info.TradeContractSize:.0f}")
    print(f"  Απαιτούμενο περιθώριο: ${margin:.2f}")

    return margin

# Χρήση:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) Λήψη πληροφοριών tick για όλα τα κύρια ζεύγη

```python
async def get_major_pairs_info(account: MT5Account):
    """Λήψη πληροφοριών τιμής tick για τα κύρια ζεύγη νομισμάτων"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\nΠληροφορίες tick των κύριων ζευγών:")
    print(f"{'Σύμβολο':<10} {'Τιμή tick':<12} {'Μέγεθος tick':<12} {'Μέγεθος συμβολαίου':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# Χρήση:
await get_major_pairs_info(account)
```

### 5) Υπολογισμός της αξίας μιας θέσης

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """Υπολογισμός της συνολικής αξίας μιας θέσης"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Το σύμβολο {symbol} δεν βρέθηκε")

    info = data.symbol_tick_size_infos[0]

    # Αξία θέσης = Μέγεθος συμβολαίου * Lots * Τιμή
    position_value = info.TradeContractSize * lots * price

    result = {
        "symbol": symbol,
        "lots": lots,
        "price": price,
        "contract_size": info.TradeContractSize,
        "position_value": position_value,
        "tick_value": info.TradeTickValue,
        "tick_size": info.TradeTickSize
    }

    print(f"\nΥπολογισμός αξίας θέσης:")
    print(f"  Σύμβολο: {symbol}")
    print(f"  Όγκος: {lots} lots")
    print(f"  Τιμή: {price}")
    print(f"  Μέγεθος συμβολαίου: {info.TradeContractSize:.0f}")
    print(f"  Αξία θέσης: ${position_value:,.2f}")

    return result

# Χρήση:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) Σύγκριση τιμών tick μεταξύ συμβόλων

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """Σύγκριση των τιμών tick πολλαπλών συμβόλων"""
    data = await account.tick_value_with_size(symbols=symbols)

    # Ταξινόμηση κατά τιμή tick
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\nΣύμβολα ταξινομημένα κατά τιμή tick:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} ανά tick")

    return sorted_infos

# Χρήση:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) Υπολογισμός της απόστασης του stop loss

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Υπολογισμός της μέγιστης απόστασης SL για τη δεδομένη μέγιστη ζημία"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Το σύμβολο {symbol} δεν βρέθηκε")

    info = data.symbol_tick_size_infos[0]

    # Υπολογισμός των επιτρεπόμενων pips
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nΥπολογισμός Stop Loss για {symbol}:")
    print(f"  Όγκος: {lots} lots")
    print(f"  Μέγιστη ζημία: ${max_loss:.2f}")
    print(f"  Κέρδος ανά pip: ${profit_per_pip:.2f}")
    print(f"  Μέγιστη απόσταση SL: {max_pips:.1f} pips")

    return max_pips

# Χρήση:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) Επικύρωση ύπαρξης συμβόλων

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """Έλεγχος ποια σύμβολα είναι έγκυρα και διαθέσιμα"""
    data = await account.tick_value_with_size(symbols=symbols)

    returned_symbols = {info.Name for info in data.symbol_tick_size_infos}
    requested_symbols = set(symbols)

    valid = list(returned_symbols)
    invalid = list(requested_symbols - returned_symbols)

    result = {
        "valid": valid,
        "invalid": invalid,
        "valid_count": len(valid),
        "invalid_count": len(invalid)
    }

    print(f"\nΕπικύρωση συμβόλων:")
    print(f"  Έγκυρα σύμβολα: {valid}")
    if invalid:
        print(f"  Μη έγκυρα σύμβολα: {invalid}")

    return result

# Χρήση:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## Συνήθη μοτίβα

### Λήψη τιμής tick για ένα μόνο σύμβολο

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """Λήψη της τιμής tick για ένα μόνο σύμβολο"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### Υπολογισμός του κινδύνου ανά θέση

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """Υπολογισμός του ποσού κινδύνου για μια θέση με SL"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 Δείτε επίσης

* [opened_orders](./opened_orders.md) - Λήψη των τρεχουσών ανοιχτών θέσεων
* [positions_total](./positions_total.md) - Λήψη του πλήθους των ανοιχτών θέσεων
