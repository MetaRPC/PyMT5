# Αποστολή εντολής αγοράς ή εκκρεμούς εντολής

> **Αίτημα:** Αποστολή μιας εντολής αγοράς ή εκκρεμούς εντολής στον server συναλλαγών.

**Πληροφορίες API:**

* **Python API:** `MT5Account.order_send(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.TradingHelper`
* **Ορισμός Proto:** `OrderSend` (ορίζεται στο `mt5-term-api-trading-helper.proto`)
* **Enums σε αυτή τη μέθοδο:** 2 enums με 13 σταθερές (2 είσοδοι)

### RPC

* **Υπηρεσία:** `mt5_term_api.TradingHelper`
* **Μέθοδος:** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **Client χαμηλού επιπέδου (generated):** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 Μόνο τα βασικά

* **Τι είναι.** Στέλνει εντολές αγοράς ή εκκρεμείς εντολές στον server συναλλαγών MT5.
* **Γιατί το χρειάζεστε.** Η κύρια μέθοδος για το άνοιγμα θέσεων και την τοποθέτηση εκκρεμών εντολών.
* **Κωδικός επιτυχίας.** Ο κωδικός επιστροφής 10009 σημαίνει επιτυχία.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να:

* Ανοίξετε θέσεις αγοράς (BUY ή SELL)
* Τοποθετήσετε εκκρεμείς εντολές (LIMIT, STOP, STOP_LIMIT)
* Ορίσετε επίπεδα Stop Loss και Take Profit
* Καθορίσετε τη λήξη εντολής
* Προσθέσετε σχόλια εντολών και magic numbers

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**[OrderSend - Πώς λειτουργεί](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)**

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_send(
        self,
        request: trading_pb2.OrderSendRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trading_pb2.OrderSendData:
        """
        Στέλνει μια εντολή αγοράς ή εκκρεμή εντολή στον server συναλλαγών ασύγχρονα.

        Returns:
            OrderSendData: Απάντηση με δεδομένα επιβεβαίωσης deal/order.
        """
```

**Μήνυμα αιτήματος:**

```protobuf
message OrderSendRequest {
  string symbol = 1;                             // Trading symbol
  TMT5_ENUM_ORDER_TYPE operation = 2;            // Order type (BUY, SELL, BUY_LIMIT, etc.)
  double volume = 3;                             // Order volume in lots
  double price = 4;                              // Order price (for pending orders)
  uint64 slippage = 5;                           // Max slippage in points
  double stop_loss = 6;                          // Stop loss price (optional)
  double take_profit = 7;                        // Take profit price (optional)
  string comment = 8;                            // Order comment
  uint64 expert_id = 9;                          // Expert Advisor ID (magic number)
  double stop_limit_price = 10;                  // Stop limit price (for STOP_LIMIT orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 11;  // Expiration type (GTC, DAY, etc.)
  google.protobuf.Timestamp expiration_time = 12;       // Expiration time
}
```

---

## 🔽 Είσοδος

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderSendRequest`             | Αίτημα εντολής (δείτε τα πεδία παραπάνω)       |
| `deadline`           | `Optional[datetime]`           | Προθεσμία για τη λειτουργία (προαιρετικό)      |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event για την ακύρωση του αιτήματος (προαιρετικό) |

---

## ⬆️ Έξοδος

Επιστρέφει αντικείμενο `OrderSendData`.

**Πεδία OrderSendData:**

| Field                         | Type      | Description                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `uint32`  | Κωδικός επιστροφής (10009 = επιτυχία) |
| `deal`                        | `uint32`  | Ticket συναλλαγής (για εντολές αγοράς) |
| `order`                       | `uint32`  | Ticket εντολής (για εκκρεμείς εντολές) |
| `volume`                      | `double`  | Εκτελεσμένος όγκος                    |
| `price`                       | `double`  | Τιμή εκτέλεσης                        |
| `bid`                         | `double`  | Τρέχουσα τιμή Bid                     |
| `ask`                         | `double`  | Τρέχουσα τιμή Ask                     |
| `comment`                     | `string`  | Σχόλιο broker                        |
| `request_id`                  | `uint32`  | ID αιτήματος                         |
| `ret_code_external`           | `uint64`  | Εξωτερικός κωδικός επιστροφής         |
| `returned_string_code`        | `string`  | Κωδικός επιστροφής ως string          |
| `returned_code_description`   | `string`  | Περιγραφή του κωδικού επιστροφής      |

---

## 🧱 Σχετικά enums (από το proto)

### `TMT5_ENUM_ORDER_TYPE`

Χρησιμοποιείται στο `OrderSendRequest` για τον καθορισμό του τύπου εντολής.

| Constant Name                     | Value | Description                          |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY`             | 0     | Εντολή αγοράς market                 |
| `TMT5_ORDER_TYPE_SELL`            | 1     | Εντολή πώλησης market                |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2     | Εκκρεμής εντολή Buy Limit            |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3     | Εκκρεμής εντολή Sell Limit           |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4     | Εκκρεμής εντολή Buy Stop             |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5     | Εκκρεμής εντολή Sell Stop            |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6     | Εκκρεμής εντολή Buy Stop Limit       |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7     | Εκκρεμής εντολή Sell Stop Limit      |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8     | Κλείσιμο μέσω αντίθετης θέσης         |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Access enum values
trading_pb2.TMT5_ORDER_TYPE_BUY             # = 0
trading_pb2.TMT5_ORDER_TYPE_SELL            # = 1
trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT       # = 2
trading_pb2.TMT5_ORDER_TYPE_SELL_LIMIT      # = 3
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP        # = 4
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP       # = 5
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP_LIMIT  # = 6
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP_LIMIT # = 7
trading_pb2.TMT5_ORDER_TYPE_CLOSE_BY        # = 8
```

### `TMT5_ENUM_ORDER_TYPE_TIME`

Χρησιμοποιείται στο `OrderSendRequest` για τον καθορισμό της διάρκειας ζωής της εντολής.

| Constant Name                   | Value | Description                          |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | Ισχύει μέχρι την ακύρωση              |
| `TMT5_ORDER_TIME_DAY`           | 1     | Ισχύει μέχρι την τρέχουσα ημέρα συναλλαγών        |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | Ισχύει μέχρι την καθορισμένη ημερομηνία             |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | Ισχύει μέχρι την καθορισμένη ημέρα    |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Access enum values
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---

## 🧩 Σημειώσεις & Συμβουλές

* **Αυτόματη επανασύνδεση:** όλες οι μέθοδοι του `MT5Account` διαθέτουν ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC με αυτόματη επανασύνδεση μέσω του `execute_with_reconnect`.
* **Κωδικός επιστροφής:** Ελέγχετε πάντα `returned_code == 10009` για να επαληθεύσετε την επιτυχία.
* **Αγορά έναντι εκκρεμούς:** Χρησιμοποιήστε operation 0 (BUY) ή 1 (SELL) για εντολές αγοράς, άλλους κωδικούς για εκκρεμείς εντολές.
* **Slippage:** Ορίστε κατάλληλο slippage για τις εντολές αγοράς ώστε να επιτρέπεται η κίνηση της τιμής.
* **Όγκος:** Ο όγκος ορίζεται σε lots (π.χ. 0.01 = 1 micro lot).
* **SL/TP:** Μπορούν να οριστούν κατά την τοποθέτηση της εντολής ή να τροποποιηθούν αργότερα.
* **Magic number:** Χρησιμοποιήστε το `expert_id` για να ταυτοποιείτε τις εντολές από το EA σας.
* **Αποτέλεσμα (deal/order):** το `order_send` επιστρέφει `deal` (ID συναλλαγής) και `order` (ticket εκκρεμούς εντολής). Για να τροποποιήσετε ή να κλείσετε τη **θέση** που προκύπτει, μην χρησιμοποιείτε το `deal` ως ticket θέσης: λάβετε το ticket από το `opened_orders().position_infos`.
* **Επικύρωση:** Χρησιμοποιήστε το `order_check` πριν από την αποστολή για να επικυρώσετε την εντολή.

---

## 🔗 Παραδείγματα χρήσης

### 1) Αποστολή εντολής αγοράς BUY

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_buy():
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
        # Δημιουργία αιτήματος εντολής αγοράς BUY
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 lots (1 micro lot)
            price=0,      # 0 για εντολές αγοράς
            slippage=20,  # μέγιστο slippage 20 points
            stop_loss=0,  # Χωρίς SL
            take_profit=0,  # Χωρίς TP
            comment="Market BUY",
            expert_id=12345
        )

        # Αποστολή εντολής
        result = await account.order_send(request)

        # Έλεγχος αποτελέσματος
        if result.returned_code == 10009:
            print(f"[SUCCESS] Η εντολή εκτελέστηκε!")
            print(f"  Deal: #{result.deal}")
            print(f"  Όγκος: {result.volume}")
            print(f"  Τιμή: {result.price}")
            print(f"  Bid: {result.bid}, Ask: {result.ask}")
        else:
            print(f"[FAILED] Κωδικός: {result.returned_code}")
            print(f"  Περιγραφή: {result.returned_code_description}")
            print(f"  Σχόλιο: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) Αποστολή εντολής αγοράς με SL/TP

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_order_with_sl_tp():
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
        # Λήψη πρώτα της τρέχουσας τιμής
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # Υπολογισμός των επιπέδων SL/TP (50 pips)
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # 50 pips κάτω
        tp_price = current_ask + (50 * pip_size)  # 50 pips πάνω

        # Δημιουργία εντολής BUY με SL/TP
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            stop_loss=sl_price,
            take_profit=tp_price,
            comment="BUY with SL/TP",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Η εντολή με SL/TP εκτελέστηκε!")
            print(f"  Είσοδος: {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) Τοποθέτηση εκκρεμούς εντολής BUY LIMIT

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_limit_order():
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
        # Λήψη της τρέχουσας τιμής
        tick = await account.symbol_info_tick("EURUSD")

        current_bid = tick.bid

        # Τοποθέτηση BUY LIMIT 20 pips κάτω από την τρέχουσα τιμή
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # Δημιουργία εντολής BUY LIMIT
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # Δεν χρησιμοποιείται για εκκρεμείς εντολές
            stop_loss=0,
            take_profit=0,
            comment="BUY LIMIT order",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Η εντολή BUY LIMIT τοποθετήθηκε!")
            print(f"  Εντολή: #{result.order}")
            print(f"  Τιμή: {limit_price:.5f}")
            print(f"  Τρέχουσα: {current_bid:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) Τοποθέτηση εντολής BUY STOP με λήξη

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_stop_with_expiration():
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
        # Λήψη της τρέχουσας τιμής
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask

        # Τοποθέτηση BUY STOP 20 pips πάνω από την τρέχουσα τιμή
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # Ορισμός λήξης σε 1 ώρα από τώρα
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # Δημιουργία εντολής BUY STOP
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_STOP,
            volume=0.01,
            price=stop_price,
            slippage=0,
            stop_loss=0,
            take_profit=0,
            comment="BUY STOP 1h expiry",
            expert_id=12345,
            expiration_time_type=trading_pb2.TMT5_ORDER_TIME_SPECIFIED
        )
        request.expiration_time.CopyFrom(expiration_timestamp)

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Η εντολή BUY STOP τοποθετήθηκε!")
            print(f"  Εντολή: #{result.order}")
            print(f"  Τιμή: {stop_price:.5f}")
            print(f"  Λήγει: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) Πολλαπλές εντολές με διαχείριση σφαλμάτων

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def multiple_orders():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    orders = [
        ("EURUSD", 0.01, "EUR order"),
        ("GBPUSD", 0.01, "GBP order"),
        ("USDJPY", 0.01, "JPY order"),
    ]

    successful = 0
    failed = 0

    try:
        for symbol, volume, comment in orders:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=volume,
                price=0,
                slippage=20,
                comment=comment,
                expert_id=12345
            )

            try:
                result = await account.order_send(request)

                if result.returned_code == 10009:
                    successful += 1
                    print(f"[OK] {symbol}: Deal #{result.deal} @ {result.price}")
                else:
                    failed += 1
                    print(f"[FAIL] {symbol}: {result.returned_code_description}")

            except Exception as e:
                failed += 1
                print(f"[ERROR] {symbol}: {e}")

        print(f"\n[SUMMARY] Επιτυχείς: {successful}, Αποτυχημένες: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) Εντολή με λογική επανάληψης

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def order_with_retry():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    max_retries = 3
    retry_delay = 1.0  # seconds

    try:
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            comment="Order with retry",
            expert_id=12345
        )

        for attempt in range(1, max_retries + 1):
            print(f"[ΠΡΟΣΠΑΘΕΙΑ {attempt}/{max_retries}]")

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[SUCCESS] Η εντολή εκτελέστηκε στην προσπάθεια {attempt}!")
                print(f"  Deal: #{result.deal}")
                print(f"  Τιμή: {result.price}")
                break
            else:
                print(f"[FAILED] Κωδικός: {result.returned_code}")
                print(f"  Περιγραφή: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  Επανάληψη σε {retry_delay} δευτερόλεπτα...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  Επιτεύχθηκε ο μέγιστος αριθμός επαναλήψεων. Εγκατάλειψη.")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 Δείτε επίσης

* [OrderCheck](./order_check.md) - Επικύρωση εντολής πριν από την αποστολή
* [OrderModify](./order_modify.md) - Τροποποίηση υφιστάμενων εντολών
* [OrderClose](./order_close.md) - Κλείσιμο θέσεων
* [OrderCalcMargin](./order_calc_margin.md) - Υπολογισμός του απαιτούμενου περιθωρίου
* [OrderCalcProfit](./order_calc_profit.md) - Υπολογισμός δυνητικού κέρδους/ζημίας
