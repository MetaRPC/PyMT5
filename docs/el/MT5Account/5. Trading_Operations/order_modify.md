# Τροποποίηση εντολής ή θέσης

> **Αίτημα:** Τροποποίηση του Stop Loss, Take Profit, της τιμής ή της λήξης μιας εντολής/θέσης.

**Πληροφορίες API:**

* **Python API:** `MT5Account.order_modify(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.TradingHelper`
* **Ορισμός Proto:** `OrderModify` (ορίζεται στο `mt5-term-api-trading-helper.proto`)
* **Enums σε αυτή τη μέθοδο:** 1 enum με 4 σταθερές (1 είσοδος)

### RPC

* **Υπηρεσία:** `mt5_term_api.TradingHelper`
* **Μέθοδος:** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **Client χαμηλού επιπέδου (generated):** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 Μόνο τα βασικά

* **Τι είναι.** Τροποποιεί το SL/TP, την τιμή ή τη λήξη υφιστάμενων εντολών/θέσεων.
* **Γιατί το χρειάζεστε.** Προσαρμόστε τα επίπεδα διαχείρισης κινδύνου ή τις παραμέτρους εκκρεμών εντολών.
* **Ορισμός στο μηδέν.** Χρησιμοποιήστε 0 για να αφαιρέσετε το SL ή το TP.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να:

* Προσθέσετε ή τροποποιήσετε επίπεδα Stop Loss
* Προσθέσετε ή τροποποιήσετε επίπεδα Take Profit
* Αλλάξετε τις τιμές εκκρεμών εντολών
* Ενημερώσετε τους χρόνους λήξης εντολών
* Προσαρμόσετε trailing stops
* Αφαιρέσετε SL/TP (ορισμός σε 0)


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_modify(
        self,
        request: trading_pb2.OrderModifyRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Τροποποιεί μια υφιστάμενη εντολή ή θέση ασύγχρονα.

        Returns:
            OrderModifyData: Απάντηση που περιέχει ενημερωμένες πληροφορίες εντολής/συναλλαγής.
        """
```

**Μήνυμα αιτήματος:**

```protobuf
OrderModifyRequest {
  uint64 ticket = 1;                             // Order/position ticket to modify
  double stop_loss = 2;                          // New Stop Loss price (0 = remove)
  double take_profit = 3;                        // New Take Profit price (0 = remove)
  double price = 4;                              // New price (for pending orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 5;  // New expiration type
  google.protobuf.Timestamp expiration_time = 6;       // New expiration time
  double stop_limit = 8;                         // New stop limit price
}
```

---

## 🔽 Είσοδος

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderModifyRequest`           | Αίτημα τροποποίησης (δείτε τα πεδία παραπάνω)  |
| `deadline`           | `Optional[datetime]`           | Προθεσμία για τη λειτουργία (προαιρετικό)      |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event για την ακύρωση του αιτήματος (προαιρετικό) |

---

## ⬆️ Έξοδος

Επιστρέφει αντικείμενο `OrderModifyData`.

**Πεδία OrderModifyData:**

| Field                         | Type      | Description                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Κωδικός επιστροφής (10009 = επιτυχία) |
| `returned_string_code`        | `string`  | Κωδικός επιστροφής ως string          |
| `returned_code_description`   | `string`  | Περιγραφή του κωδικού επιστροφής      |
| `deal`                        | `uint64`  | Ticket συναλλαγής (αν εκτελέστηκε)    |
| `order`                       | `uint64`  | Ticket εντολής                       |
| `volume`                      | `double`  | Όγκος                                |
| `price`                       | `double`  | Τιμή εκτέλεσης                        |
| `bid`                         | `double`  | Τρέχουσα τιμή bid                     |
| `ask`                         | `double`  | Τρέχουσα τιμή ask                     |
| `comment`                     | `string`  | Σχόλιο broker                        |
| `request_id`                  | `uint64`  | ID αιτήματος                         |
| `ret_code_external`           | `uint32`  | Εξωτερικός κωδικός επιστροφής         |

---

## 🧱 Σχετικά enums (από το proto)

### `TMT5_ENUM_ORDER_TYPE_TIME`

Χρησιμοποιείται στο `OrderModifyRequest` για τον καθορισμό του τύπου χρόνου λήξης.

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


## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**[OrderModify - Πώς λειτουργεί](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 Σημειώσεις & Συμβουλές

* **Αυτόματη επανασύνδεση:** όλες οι μέθοδοι του `MT5Account` διαθέτουν ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC με αυτόματη επανασύνδεση μέσω του `execute_with_reconnect`.
* **Μηδέν για αφαίρεση:** Ορίστε `stop_loss=0` ή `take_profit=0` για να τα αφαιρέσετε.
* **Διατήρηση ενός επιπέδου:** Επειδή το 0 αφαιρεί το επίπεδο, για να αλλάξετε το ένα και να διατηρήσετε το άλλο, στείλτε ξανά την τρέχουσα τιμή αυτού που θέλετε να διατηρήσετε (διαβάστε την από το `opened_orders().position_infos`).
* **Tickets:** Για μια θέση χρησιμοποιήστε το ticket της θέσης· για μια εκκρεμή εντολή, το ticket της εντολής. Το `deal` από το `order_send` δεν είναι, από μόνο του, ticket θέσης.
* **Εκκρεμείς εντολές:** Μπορείτε να τροποποιήσετε την τιμή και τη λήξη εκκρεμών εντολών.
* **Θέσεις αγοράς:** Μπορείτε να τροποποιήσετε μόνο SL/TP για θέσεις αγοράς.
* **Ελάχιστη απόσταση:** Ο broker επιβάλλει ελάχιστη απόσταση από την τρέχουσα τιμή για SL/TP.
* **Freeze level:** Δεν μπορείτε να τροποποιήσετε εντολές πολύ κοντά στην τιμή αγοράς (ρύθμιση του broker).

---

## 🔗 Παραδείγματα χρήσης

### 1) Προσθήκη Stop Loss σε θέση

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def add_stop_loss():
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

        # Ορισμός SL 50 pips κάτω από την τρέχουσα τιμή
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # Τροποποίηση της θέσης για προσθήκη SL
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # Το 0 αφαιρεί το TP (για να το διατηρήσετε, περάστε την τρέχουσα τιμή του)
            price=0         # Δεν χρησιμοποιείται για θέσεις αγοράς
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Προστέθηκε Stop Loss στο {sl_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) Τροποποίηση τόσο του SL όσο και του TP

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_sl_tp():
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

        pip_size = 0.0001
        new_sl = current_bid - (30 * pip_size)  # SL 30 pips
        new_tp = current_bid + (60 * pip_size)  # TP 60 pips (R:R 2:1)

        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=new_sl,
            take_profit=new_tp,
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Τροποποιήθηκαν SL/TP!")
        print(f"  Νέο SL: {new_sl:.5f}")
        print(f"  Νέο TP: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) Αφαίρεση Stop Loss

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def remove_stop_loss():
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
        # Ορισμός SL σε 0 για αφαίρεση
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # Αφαίρεση SL
            take_profit=0,   # Το 0 αφαιρεί το TP (για να το διατηρήσετε, περάστε την τρέχουσα τιμή του)
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Αφαιρέθηκε το Stop Loss!")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) Τροποποίηση της τιμής εκκρεμούς εντολής

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_pending_order_price():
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

        # Νέα τιμή BUY LIMIT (15 pips κάτω από την τρέχουσα)
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # Ticket εκκρεμούς εντολής
            stop_loss=0,
            take_profit=0,
            price=new_price  # Νέα τιμή εισόδου
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Η τιμή της εκκρεμούς εντολής ενημερώθηκε σε {new_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) Υλοποίηση trailing stop

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def trailing_stop(ticket: int, trail_distance_pips: int):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    pip_size = 0.0001
    last_sl = None

    try:
        while True:
            # Λήψη της τρέχουσας τιμής
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # Υπολογισμός του νέου SL
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # Ενημέρωση μόνο αν το νέο SL είναι υψηλότερο (για BUY)
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] Το SL ενημερώθηκε σε {new_sl:.5f}")
                last_sl = new_sl

            await asyncio.sleep(1)  # Έλεγχος κάθε δευτερόλεπτο

    except KeyboardInterrupt:
        print("\nΤο trailing stop σταμάτησε")

    finally:
        await account.channel.close()

# Trailing stop 30 pips πίσω από την τιμή
asyncio.run(trailing_stop(123456, 30))
```

### 6) Stop Loss στο breakeven

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def move_to_breakeven(ticket: int, breakeven_trigger_pips: int):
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
        # Λήψη των λεπτομερειών της θέσης
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[ERROR] Η θέση #{ticket} δεν βρέθηκε")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = BUY, 1 = SELL

        # Το κέρδος σε pips εξαρτάται από την κατεύθυνση της θέσης
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # Μετακίνηση του SL στο breakeven
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # Ορισμός SL στην τιμή εισόδου
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAKEVEN] Το SL μετακινήθηκε στην τιμή εισόδου {entry_price:.5f}")
            print(f"  Τρέχον κέρδος: {profit_pips:.1f} pips")
        else:
            print(f"[WAITING] Κέρδος {profit_pips:.1f} pips < ενεργοποίηση {breakeven_trigger_pips} pips")

    finally:
        await account.channel.close()

# Μετακίνηση στο breakeven όταν το κέρδος φτάσει τα 20 pips
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 Δείτε επίσης

* [OrderSend](./order_send.md) - Άνοιγμα θέσεων
* [OrderClose](./order_close.md) - Κλείσιμο θέσεων
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Λήψη λεπτομερειών θέσης
