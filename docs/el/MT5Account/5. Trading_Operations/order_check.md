# Έλεγχος εγκυρότητας εντολής

> **Αίτημα:** Επικύρωση του αν ένα αίτημα συναλλαγής μπορεί να εκτελεστεί υπό τις τρέχουσες συνθήκες αγοράς.

**Πληροφορίες API:**

* **Python API:** `MT5Account.order_check(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.TradeFunctions`
* **Ορισμός Proto:** `OrderCheck` (ορίζεται στο `mt5-term-api-trade-functions.proto`)
* **Enums σε αυτή τη μέθοδο:** 4 enums με 23 σταθερές (4 είσοδοι)

### RPC

* **Υπηρεσία:** `mt5_term_api.TradeFunctions`
* **Μέθοδος:** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **Client χαμηλού επιπέδου (generated):** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 Μόνο τα βασικά

* **Τι είναι.** Επικυρώνει αιτήματα συναλλαγών πριν από την εκτέλεση.
* **Γιατί το χρειάζεστε.** Ελέγξτε αν ο λογαριασμός έχει επαρκές περιθώριο και επικυρώστε τις παραμέτρους της εντολής.
* **Χρήση πριν από την αποστολή.** Ελέγχετε πάντα τις εντολές πριν από την αποστολή για να αποφύγετε απορρίψεις.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να:

* Επαληθεύσετε ότι υπάρχει επαρκές περιθώριο πριν ανοίξετε θέσεις
* Επικυρώσετε τις παραμέτρους της εντολής (τιμή, όγκος, SL/TP)
* Ελέγξετε τους περιορισμούς του broker
* Υπολογίσετε τις απαιτήσεις περιθωρίου
* Εκτιμήσετε τις μεταβολές υπολοίπου/equity
* Αποτρέψετε τις απορριπτόμενες εντολές


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_check(
        self,
        request: trade_pb2.OrderCheckRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCheckData:
        """
        Ελέγχει αν ένα αίτημα συναλλαγής μπορεί να εκτελεστεί με επιτυχία.

        Returns:
            OrderCheckData: Αποτέλεσμα του ελέγχου του αιτήματος συναλλαγής.
        """
```

**Μήνυμα αιτήματος:**

```protobuf
message OrderCheckRequest {
  MrpcMqlTradeRequest mql_trade_request = 1;  // Trade request to validate
}

message MrpcMqlTradeRequest {
  MRPC_ENUM_TRADE_REQUEST_ACTIONS action = 1;  // Trade operation type
  uint64 expert_advisor_magic_number = 2;      // Expert Advisor ID
  uint64 order = 3;                            // Order ticket
  string symbol = 4;                           // Symbol name
  double volume = 5;                           // Volume in lots
  double price = 6;                            // Price
  double stop_limit = 7;                       // Stop limit price
  double stop_loss = 8;                        // Stop loss price
  double take_profit = 9;                      // Take profit price
  uint64 deviation = 10;                       // Maximum deviation from price
  ENUM_ORDER_TYPE_TF order_type = 11;          // Order type
  MRPC_ENUM_ORDER_TYPE_FILLING type_filling = 12;  // Filling mode
  MRPC_ENUM_ORDER_TYPE_TIME type_time = 13;    // Order lifetime
  google.protobuf.Timestamp expiration = 14;   // Expiration time
  string comment = 15;                         // Comment
  uint64 position = 16;                        // Position ticket
  uint64 position_by = 17;                     // Opposite position ticket
  google.protobuf.Timestamp expiration_utc = 18;  // Expiration time (UTC)
}
```

---

## 🔽 Είσοδος

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCheckRequest`            | Αίτημα συναλλαγής προς επικύρωση               |
| `deadline`           | `Optional[datetime]`           | Προθεσμία για τη λειτουργία (προαιρετικό)      |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event για την ακύρωση του αιτήματος (προαιρετικό) |

---

## ⬆️ Έξοδος

Επιστρέφει αντικείμενο `OrderCheckData` με τα αποτελέσματα της επικύρωσης.

**Πεδία OrderCheckData:**

| Field                    | Type                          | Description                          |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult`     | Δομή αποτελέσματος επικύρωσης         |

**Πεδία MrpcMqlTradeCheckResult:**

| Field                | Type      | Description                          |
| -------------------- | --------- | ------------------------------------ |
| `returned_code`      | `uint32`  | Κωδικός επιστροφής (0 = επιτυχία)     |
| `balance_after_deal` | `double`  | Υπόλοιπο μετά την εκτέλεση της εντολής |
| `equity_after_deal`  | `double`  | Equity μετά την εκτέλεση της εντολής  |
| `profit`             | `double`  | Εκτιμώμενο κέρδος/ζημία               |
| `margin`             | `double`  | Απαιτούμενο περιθώριο                 |
| `free_margin`        | `double`  | Ελεύθερο περιθώριο μετά την εντολή    |
| `margin_level`       | `double`  | Ποσοστό επιπέδου περιθωρίου           |
| `comment`            | `string`  | Σχόλιο ή περιγραφή σφάλματος          |

---

## 🧱 Σχετικά enums (από το proto)

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

Χρησιμοποιείται στο `MrpcMqlTradeRequest` για τον καθορισμό του τύπου της λειτουργίας συναλλαγής.

| Constant Name           | Value | Description                          |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL`     | 0     | Τοποθέτηση εντολής market            |
| `TRADE_ACTION_PENDING`  | 1     | Τοποθέτηση εκκρεμούς εντολής          |
| `TRADE_ACTION_SLTP`     | 2     | Τροποποίηση SL/TP                     |
| `TRADE_ACTION_MODIFY`   | 3     | Τροποποίηση εντολής                   |
| `TRADE_ACTION_REMOVE`   | 4     | Αφαίρεση εντολής                      |
| `TRADE_ACTION_CLOSE_BY` | 5     | Κλείσιμο μέσω αντίθετης θέσης         |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

Χρησιμοποιείται στο `MrpcMqlTradeRequest` για τον καθορισμό του τύπου εντολής.

| Constant Name                  | Value | Description                          |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`            | 0     | Εντολή αγοράς market                 |
| `ORDER_TYPE_TF_SELL`           | 1     | Εντολή πώλησης market                |
| `ORDER_TYPE_TF_BUY_LIMIT`      | 2     | Εκκρεμής εντολή Buy Limit            |
| `ORDER_TYPE_TF_SELL_LIMIT`     | 3     | Εκκρεμής εντολή Sell Limit           |
| `ORDER_TYPE_TF_BUY_STOP`       | 4     | Εκκρεμής εντολή Buy Stop             |
| `ORDER_TYPE_TF_SELL_STOP`      | 5     | Εκκρεμής εντολή Sell Stop            |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6     | Εκκρεμής εντολή Buy Stop Limit       |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7     | Εκκρεμής εντολή Sell Stop Limit      |
| `ORDER_TYPE_TF_CLOSE_BY`       | 8     | Κλείσιμο μέσω αντίθετης θέσης         |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

Χρησιμοποιείται στο `MrpcMqlTradeRequest` για τον καθορισμό του τρόπου εκτέλεσης της εντολής.

| Constant Name           | Value | Description                          |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK`     | 0     | Fill or Kill                         |
| `ORDER_FILLING_IOC`     | 1     | Immediate or Cancel                  |
| `ORDER_FILLING_RETURN`  | 2     | Εκτέλεση του διαθέσιμου όγκου, άφησε το υπόλοιπο στο σύστημα                         |
| `ORDER_FILLING_BOC`     | 3     | Book or Cancel                       |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

Χρησιμοποιείται στο `MrpcMqlTradeRequest` για τον καθορισμό της διάρκειας ζωής της εντολής.

| Constant Name              | Value | Description                          |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC`           | 0     | Ισχύει μέχρι την ακύρωση              |
| `ORDER_TIME_DAY`           | 1     | Ισχύει μέχρι την τρέχουσα ημέρα συναλλαγών        |
| `ORDER_TIME_SPECIFIED`     | 2     | Ισχύει μέχρι την καθορισμένη ημερομηνία και ώρα             |
| `ORDER_TIME_SPECIFIED_DAY` | 3     | Ισχύει μέχρι την καθορισμένη ημέρα    |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**[OrderCheck - Πώς λειτουργεί](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 Σημειώσεις & Συμβουλές

* **Αυτόματη επανασύνδεση:** όλες οι μέθοδοι του `MT5Account` διαθέτουν ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC με αυτόματη επανασύνδεση μέσω του `execute_with_reconnect`.
* **Χωρίς εκτέλεση:** αυτή η μέθοδος ΔΕΝ εκτελεί την εντολή, μόνο την επικυρώνει.
* **Ένθετη δομή:** το request χρησιμοποιεί το `OrderCheckRequest` το οποίο περιέχει το `MrpcMqlTradeRequest`.
* **Έλεγχος περιθωρίου:** Επιστρέφει το απαιτούμενο περιθώριο και το ελεύθερο περιθώριο μετά την εντολή.
* **Κωδικός επιστροφής:** Ελέγξτε το πεδίο `returned_code` (0 = επιτυχία).
* **Βέλτιστη πρακτική:** Ελέγχετε πάντα πριν από την αποστολή, ειδικά για μεγάλους όγκους.
* **Δεν εγγυάται την εκτέλεση:** ένας επιτυχής έλεγχος δεν εγγυάται το fill· οι συνθήκες αγοράς (τιμή, spread, περιθώριο) μπορούν να αλλάξουν πριν από το `order_send`.

---

## 🔗 Παραδείγματα χρήσης

### 1) Βασική επικύρωση εντολής

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_order():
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
        # Δημιουργία αιτήματος ελέγχου εντολής
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = 0.10
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        request.mql_trade_request.comment = "Έλεγχος εντολής"

        # Έλεγχος της εγκυρότητας της εντολής
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 = έγκυρη
            print(f"[VALID] Η εντολή μπορεί να εκτελεστεί!")
            print(f"  Απαιτούμενο περιθώριο: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  Ελεύθερο περιθώριο μετά: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  Υπόλοιπο μετά: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[INVALID] Η εντολή δεν μπορεί να εκτελεστεί!")
            print(f"  Κωδικός: {result.mql_trade_check_result.returned_code}")
            print(f"  Σχόλιο: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) Μοτίβο ελέγχου και αποστολής

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def check_and_send():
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
        # Δημιουργία αιτήματος ελέγχου εντολής
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        check_request.mql_trade_request.symbol = "EURUSD"
        check_request.mql_trade_request.volume = 0.05
        check_request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        check_request.mql_trade_request.price = 0.0
        check_request.mql_trade_request.deviation = 20
        check_request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        check_request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        check_request.mql_trade_request.comment = "Ελεγμένη εντολή"

        # Πρώτα, έλεγχος της εντολής
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[ΕΛΕΓΧΟΣ ΕΠΙΤΥΧΗΣ] Η εντολή είναι έγκυρη")
            print(f"  Περιθώριο: ${check_result.mql_trade_check_result.margin:.2f}")

            # Τώρα αποστολή της εντολής ως εντολή αγοράς.
            # Το OrderSendRequest είναι flat (χωρίς mql_trade_request) και βρίσκεται στο trading_helper.
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=0.05,
                price=0.0,
                slippage=20,
                comment="Ελεγμένη εντολή",
            )
            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] Η εντολή εκτελέστηκε!")
                print(f"  Deal: #{send_result.deal}")
                print(f"  Τιμή: {send_result.price}")
            else:
                print(f"[FAILED] {send_result.returned_code_description}")
        else:
            print(f"[ΑΠΟΤΥΧΙΑ ΕΛΕΓΧΟΥ] Δεν είναι δυνατή η αποστολή της εντολής")
            print(f"  Αιτία: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) Έλεγχος πολλαπλών όγκων

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_multiple_volumes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    try:
        print("Έλεγχος όγκων για EURUSD BUY:")
        print("-" * 60)

        for volume in volumes:
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = volume
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if result.mql_trade_check_result.returned_code == 0:
                print(f"[OK] {volume:>6.2f} lots - "
                      f"Περιθώριο: ${result.mql_trade_check_result.margin:>10,.2f}, "
                      f"Ελεύθερο: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[FAIL] {volume:>6.2f} lots - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4) Εύρεση του μέγιστου όγκου

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def find_max_volume():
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
        max_volume = 0.01
        step = 0.01

        # Δυαδική αναζήτηση για τον μέγιστο όγκο
        current = 0.01

        while current <= 10.0:  # Μέγιστος έλεγχος έως 10 lots
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = current
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if (result.mql_trade_check_result.returned_code == 0 and
                result.mql_trade_check_result.free_margin > 0):
                max_volume = current
                current += step
            else:
                break

        print(f"[RESULT] Μέγιστος όγκος: {max_volume:.2f} lots")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5) Υπολογιστής χρήσης περιθωρίου

> **Σημείωση:** το απαιτούμενο περιθώριο δεν είναι η μέγιστη ζημία της συναλλαγής. Αυτό μετρά τη **χρήση περιθωρίου**, όχι τον κίνδυνο· για τον πραγματικό κίνδυνο (ζημία έως το SL) χρησιμοποιήστε το `order_calc_profit`.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calculate_margin_usage_percent(volume: float):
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
        # Λήψη του τρέχοντος υπολοίπου
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # Έλεγχος της εντολής
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            margin_required = result.mql_trade_check_result.margin
            margin_use_percent = (margin_required / current_balance) * 100

            print(f"[ΧΡΗΣΗ ΠΕΡΙΘΩΡΙΟΥ]")
            print(f"  Όγκος: {volume:.2f} lots")
            print(f"  Τρέχον υπόλοιπο: ${current_balance:,.2f}")
            print(f"  Απαιτούμενο περιθώριο: ${margin_required:,.2f}")
            print(f"  Χρήση περιθωρίου: {margin_use_percent:.2f}% του υπολοίπου")
            print(f"  Ελεύθερο περιθώριο μετά: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[ERROR] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) Επικύρωση εντολής πριν από το αυτοματοποιημένο trading

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """Επικύρωση της εντολής πριν από την εκτέλεση"""

        # Έλεγχος της εντολής
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # Έλεγχος του ορίου ελεύθερου περιθωρίου (π.χ. ελάχιστο 30%)
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': 'Ανεπαρκές ελεύθερο περιθώριο (< 30%)'
            }

        # Εκτέλεση της εντολής. Το OrderSendRequest είναι flat (χωρίς mql_trade_request) και βρίσκεται
        # στο trading_helper· αντιστοιχίστε τα επικυρωμένα πεδία (οι τύποι εντολών TF και TMT5
        # μοιράζονται τις ίδιες αριθμητικές τιμές, οπότε order_type -> operation είναι ασφαλές).
        send_request = trading_pb2.OrderSendRequest(
            symbol=trade_request.symbol,
            operation=trade_request.order_type,
            volume=trade_request.volume,
            price=trade_request.price,
            slippage=trade_request.deviation,
            stop_loss=trade_request.stop_loss,
            take_profit=trade_request.take_profit,
            comment=trade_request.comment,
        )
        send_result = await self.account.order_send(send_request)

        if send_result.returned_code == 10009:
            return {
                'success': True,
                'deal': send_result.deal,
                'price': send_result.price
            }
        else:
            return {
                'success': False,
                'stage': 'execution',
                'error': send_result.returned_code_description
            }

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    validator = OrderValidator(account)

    try:
        # Δημιουργία αιτήματος συναλλαγής
        trade_request = trade_pb2.MrpcMqlTradeRequest()
        trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        trade_request.symbol = "EURUSD"
        trade_request.volume = 0.05
        trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        trade_request.price = 0.0
        trade_request.deviation = 20
        trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await validator.validate_and_execute(trade_request)

        if result['success']:
            print(f"[SUCCESS] Deal: #{result['deal']}, Τιμή: {result['price']}")
        else:
            print(f"[FAILED] Στάδιο: {result['stage']}, Σφάλμα: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Δείτε επίσης

* [OrderSend](./order_send.md) - Αποστολή εντολών μετά την επικύρωση
* [OrderCalcMargin](./order_calc_margin.md) - Υπολογισμός μόνο του περιθωρίου
* [OrderCalcProfit](./order_calc_profit.md) - Υπολογισμός δυνητικού κέρδους/ζημίας
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Λήψη υπολοίπου/περιθωρίου λογαριασμού
