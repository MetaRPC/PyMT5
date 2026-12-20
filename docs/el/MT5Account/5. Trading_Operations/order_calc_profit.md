# Υπολογισμός δυνητικού κέρδους/ζημίας

> **Αίτημα:** Υπολογισμός του δυνητικού κέρδους ή ζημίας για μια σχεδιαζόμενη λειτουργία συναλλαγής.

**Πληροφορίες API:**

* **Python API:** `MT5Account.order_calc_profit(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.TradeFunctions`
* **Ορισμός Proto:** `OrderCalcProfit` (ορίζεται στο `mt5-term-api-trade-functions.proto`)
* **Enums σε αυτή τη μέθοδο:** 1 enum με 9 σταθερές (1 είσοδος)

### RPC

* **Υπηρεσία:** `mt5_term_api.TradeFunctions`
* **Μέθοδος:** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **Client χαμηλού επιπέδου (generated):** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 Μόνο τα βασικά

* **Τι είναι.** Υπολογίζει το δυνητικό κέρδος/ζημία για μια συναλλαγή χωρίς να την εκτελεί.
* **Γιατί το χρειάζεστε.** Σχεδιάστε συναλλαγές, υπολογίστε λόγους κινδύνου/απόδοσης, καθορίστε το μέγεθος θέσεων.
* **Νόμισμα λογαριασμού.** Επιστρέφει το κέρδος/ζημία στο νόμισμα του λογαριασμού σας (USD, EUR, κ.λπ.).

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να:

* Υπολογίσετε το κέρδος/ζημία πριν ανοίξετε μια συναλλαγή
* Προσδιορίσετε τον λόγο κινδύνου/απόδοσης
* Σχεδιάσετε στρατηγικές εξόδου
* Συγκρίνετε την κερδοφορία μεταξύ συμβόλων
* Υπολογίσετε την αξία pip για διαφορετικά μεγέθη lot
* Κάνετε προβλέψεις κέρδους/ζημίας χαρτοφυλακίου

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**[OrderCalcProfit - Πώς λειτουργεί](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_profit(
        self,
        request: trade_pb2.OrderCalcProfitRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcProfitData:
        """
        Υπολογίζει το δυνητικό κέρδος/ζημία για μια σχεδιαζόμενη λειτουργία συναλλαγής.

        Returns:
            OrderCalcProfitData: Το δυνητικό κέρδος/ζημία στο νόμισμα του λογαριασμού.
        """
```

**Μήνυμα αιτήματος:**

```protobuf
message OrderCalcProfitRequest {
  ENUM_ORDER_TYPE_TF order_type = 1;  // Order type
  string symbol = 2;                  // Symbol name
  double volume = 3;                  // Trade volume in lots
  double open_price = 4;              // Entry price
  double close_price = 5;             // Exit price
}
```

---

## 🔽 Είσοδος

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcProfitRequest`       | Αίτημα υπολογισμού κέρδους                     |
| `deadline`           | `Optional[datetime]`           | Προθεσμία για τη λειτουργία (προαιρετικό)      |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event για την ακύρωση του αιτήματος (προαιρετικό) |

**Πεδία OrderCalcProfitRequest:**

| Field         | Type                 | Description                          |
| ------------- | -------------------- | ------------------------------------ |
| `order_type`  | `ENUM_ORDER_TYPE_TF` | Τύπος εντολής (enum)                  |
| `symbol`      | `string`             | Όνομα συμβόλου (π.χ. "EURUSD")        |
| `volume`      | `double`             | Όγκος συναλλαγής σε lots              |
| `open_price`  | `double`             | Τιμή εισόδου                          |
| `close_price` | `double`             | Τιμή εξόδου                           |

---

## ⬆️ Έξοδος

Επιστρέφει αντικείμενο `OrderCalcProfitData`.

**Πεδία OrderCalcProfitData:**

| Field    | Type     | Description                                   |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | Κέρδος/ζημία στο νόμισμα του λογαριασμού (αρνητικό = ζημία) |

---

## 🧱 Σχετικά enums (από το proto)

### `ENUM_ORDER_TYPE_TF`

Χρησιμοποιείται στο `OrderCalcProfitRequest` για τον καθορισμό του τύπου εντολής.

| Constant Name            | Value | Description                          |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`         | 0     | Εντολή αγοράς market                 |
| `ORDER_TYPE_TF_SELL`        | 1     | Εντολή πώλησης market                |
| `ORDER_TYPE_TF_BUY_LIMIT`   | 2     | Εκκρεμής εντολή Buy Limit            |
| `ORDER_TYPE_TF_SELL_LIMIT`  | 3     | Εκκρεμής εντολή Sell Limit           |
| `ORDER_TYPE_TF_BUY_STOP`    | 4     | Εκκρεμής εντολή Buy Stop             |
| `ORDER_TYPE_TF_SELL_STOP`   | 5     | Εκκρεμής εντολή Sell Stop            |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6 | Εκκρεμής εντολή Buy Stop Limit       |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | Εκκρεμής εντολή Sell Stop Limit      |
| `ORDER_TYPE_TF_CLOSE_BY`    | 8     | Κλείσιμο μέσω αντίθετης θέσης         |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 Σημειώσεις & Συμβουλές

* **Αυτόματη επανασύνδεση:** όλες οι μέθοδοι του `MT5Account` διαθέτουν ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC με αυτόματη επανασύνδεση μέσω του `execute_with_reconnect`.
* **Κωδικός επιστροφής:** Ελέγξτε `returned_code == 0` για επιτυχία (οι μέθοδοι επικύρωσης χρησιμοποιούν 0, όχι 10009).
* **Θετικό/Αρνητικό:** Θετικό κέρδος = κέρδος, αρνητικό κέρδος = ζημία.
* **Νόμισμα λογαριασμού:** Το αποτέλεσμα είναι πάντα στο νόμισμα του λογαριασμού (USD, EUR, κ.λπ.).
* **Το spread δεν περιλαμβάνεται:** Αυτό υπολογίζει το θεωρητικό κέρδος - το πραγματικό κέρδος μπορεί να διαφέρει λόγω του spread και των προμηθειών.
* **Χρήση για σχεδιασμό:** Ιδανικό για τον υπολογισμό κινδύνου/απόδοσης πριν από το άνοιγμα συναλλαγών.
* **Αξία pip:** Χρησιμοποιήστε το για να υπολογίσετε πόσο αξίζει 1 pip για το μέγεθος lot σας.

---

## 🔗 Παραδείγματα χρήσης

### 1) Υπολογισμός κέρδους για συναλλαγή BUY

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_buy_profit():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Υπολογισμός κέρδους για BUY 0.10 lots EURUSD
        # Είσοδος: 1.10000, Έξοδος: 1.10100 (κέρδος 10 pips)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[ΥΠΟΛΟΓΙΣΜΟΣ ΚΕΡΔΟΥΣ]")
        print(f"  Είσοδος: 1.10000")
        print(f"  Έξοδος: 1.10100")
        print(f"  Όγκος: 0.10 lots")
        print(f"  Κέρδος: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) Υπολογισμός ζημίας για συναλλαγή SELL

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_sell_loss():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Υπολογισμός ζημίας για SELL 0.01 lots EURUSD
        # Είσοδος: 1.10000, Έξοδος: 1.10050 (ζημία 5 pips)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # Η τιμή κινήθηκε εναντίον μας
        )

        result = await account.order_calc_profit(request)

        print(f"[ΥΠΟΛΟΓΙΣΜΟΣ ΖΗΜΙΑΣ]")
        print(f"  Είσοδος: 1.10000")
        print(f"  Έξοδος: 1.10050")
        print(f"  Όγκος: 0.01 lots")
        print(f"  Ζημία: ${result.profit:.2f}")  # Θα είναι αρνητικό

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) Υπολογισμός λόγου κινδύνου/απόδοσης

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        entry = 1.10000
        stop_loss = 1.09950  # SL 5 pips
        take_profit = 1.10100  # TP 10 pips

        # Υπολογισμός της δυνητικής ζημίας (αν χτυπηθεί το SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Υπολογισμός του δυνητικού κέρδους (αν χτυπηθεί το TP)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        if risk == 0:
            print("[WARNING] Ο υπολογισμένος κίνδυνος είναι 0· δεν μπορεί να υπολογιστεί ο λόγος R:R.")
            return

        rr_ratio = reward / risk

        print(f"[ΑΝΑΛΥΣΗ ΚΙΝΔΥΝΟΥ/ΑΠΟΔΟΣΗΣ]")
        print(f"  Είσοδος: {entry}")
        print(f"  SL: {stop_loss} (Κίνδυνος: ${risk:.2f})")
        print(f"  TP: {take_profit} (Απόδοση: ${reward:.2f})")
        print(f"  Λόγος R:R: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) Υπολογισμός της αξίας pip

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_pip_value():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Υπολογισμός της αξίας 1 pip για 0.10 lots EURUSD
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # Κίνηση 1 pip
        )

        result = await account.order_calc_profit(request)

        print(f"[ΥΠΟΛΟΓΙΣΜΟΣ ΑΞΙΑΣ PIP]")
        print(f"  Σύμβολο: EURUSD")
        print(f"  Όγκος: 0.10 lots")
        print(f"  1 pip = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5) Σύγκριση κερδοφορίας μεταξύ συμβόλων

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = [
        ("EURUSD", 1.10000, 1.10100),
        ("GBPUSD", 1.30000, 1.30100),
        ("USDJPY", 150.000, 150.100),
    ]

    try:
        print("[ΣΥΓΚΡΙΣΗ ΚΕΡΔΟΦΟΡΙΑΣ]")
        print("Ίδια κίνηση pip (10 pips), ίδιο μέγεθος lot (0.10)")
        print()

        for symbol, entry, exit in symbols:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol=symbol,
                volume=0.10,
                open_price=entry,
                close_price=exit
            )

            result = await account.order_calc_profit(request)

            print(f"{symbol}: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_symbols())
```

### 6) Καθορισμός μεγέθους θέσης με βάση τον κίνδυνο

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_position_size():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        max_risk = 100.00  # Μέγιστος κίνδυνος $100
        entry = 1.10000
        stop_loss = 1.09950  # SL 5 pips

        # Δοκιμή διαφορετικών μεγεθών lot για την εύρεση του κατάλληλου μεγέθους
        recommended_size = None
        for volume in [0.01, 0.05, 0.10, 0.20]:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol="EURUSD",
                volume=volume,
                open_price=entry,
                close_price=stop_loss
            )

            result = await account.order_calc_profit(request)
            risk = abs(result.profit)

            print(f"Όγκος: {volume} lots -> Κίνδυνος: ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[WARNING] Ακόμα και ο ελάχιστος όγκος υπερβαίνει τον μέγιστο κίνδυνο ${max_risk}")
        else:
            print(f"\n[RECOMMENDATION] Χρησιμοποιήστε {recommended_size} lots για μέγιστο κίνδυνο ${max_risk}")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 Δείτε επίσης

* [OrderCalcMargin](./order_calc_margin.md) - Υπολογισμός του απαιτούμενου περιθωρίου
* [OrderCheck](./order_check.md) - Επικύρωση εντολής πριν από την αποστολή
* [OrderSend](./order_send.md) - Αποστολή εντολών αγοράς ή εκκρεμών εντολών
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Λήψη των τρεχουσών τιμών
