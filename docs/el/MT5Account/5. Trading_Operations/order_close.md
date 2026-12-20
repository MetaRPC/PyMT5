# Κλείσιμο θέσης ή εντολής

> **Αίτημα:** Κλείσιμο μιας θέσης αγοράς ή διαγραφή μιας εκκρεμούς εντολής.

**Πληροφορίες API:**

* **Python API:** `MT5Account.order_close(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.TradingHelper`
* **Ορισμός Proto:** `OrderClose` (ορίζεται στο `mt5-term-api-trading-helper.proto`)
* **Enums σε αυτή τη μέθοδο:** 1 enum με 3 σταθερές (1 έξοδος)

### RPC

* **Υπηρεσία:** `mt5_term_api.TradingHelper`
* **Μέθοδος:** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **Client χαμηλού επιπέδου (generated):** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 Μόνο τα βασικά

* **Τι είναι.** Κλείνει θέσεις αγοράς ή διαγράφει εκκρεμείς εντολές.
* **Γιατί το χρειάζεστε.** Βγείτε από θέσεις ή ακυρώστε εκκρεμείς εντολές.
* **Μερικό κλείσιμο.** Ορίστε volume < του όγκου της θέσης για μερικό κλείσιμο, ή 0 για κλείσιμο όλων.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να:

* Κλείσετε θέσεις αγοράς πλήρως ή μερικώς
* Διαγράψετε εκκρεμείς εντολές
* Βγείτε γρήγορα από ζημιογόνες θέσεις
* Κατοχυρώσετε κέρδη σε κερδοφόρες θέσεις
* Ακυρώσετε μη εκτελεσμένες εκκρεμείς εντολές


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2


class MT5Account:
    # ...

    async def order_close(
        self,
        request: trading_pb2.OrderCloseRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Κλείνει μια εντολή αγοράς ή εκκρεμή εντολή ασύγχρονα.

        Returns:
            OrderCloseData: Το αποτέλεσμα του κλεισίματος και οι κωδικοί επιστροφής.
        """
```

**Μήνυμα αιτήματος:**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // Order/position ticket to close
  double volume = 2;      // Volume to close (0 = close all)
  int32 slippage = 5;     // Max slippage in points
}
```

---

## 🔽 Είσοδος

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCloseRequest`            | Αίτημα κλεισίματος (δείτε τα πεδία παραπάνω)   |
| `deadline`           | `Optional[datetime]`           | Προθεσμία για τη λειτουργία (προαιρετικό)      |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event για την ακύρωση του αιτήματος (προαιρετικό) |

---

## ⬆️ Έξοδος

Επιστρέφει αντικείμενο `OrderCloseData`.

**Πεδία OrderCloseData:**

| Field                         | Type      | Description                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Κωδικός επιστροφής (10009 = επιτυχία) |
| `returned_string_code`        | `string`  | Κωδικός επιστροφής ως string          |
| `returned_code_description`   | `string`  | Περιγραφή του κωδικού επιστροφής      |
| `close_mode`                  | `int32`   | Τρόπος κλεισίματος που χρησιμοποιήθηκε |

---

## 🧱 Σχετικά enums (από το proto)

### `MRPC_ORDER_CLOSE_MODE`

Χρησιμοποιείται στο `OrderCloseData` για να υποδείξει τον τρόπο κλεισίματος.

| Constant Name                      | Value | Description                          |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE`          | 0     | Πλήρες κλείσιμο θέσης                 |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE`  | 1     | Μερικό κλείσιμο θέσης                 |
| `MRPC_PENDING_ORDER_REMOVE`        | 2     | Αφαίρεση εκκρεμούς εντολής            |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Access enum values
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**[OrderClose - Πώς λειτουργεί](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 Σημειώσεις & Συμβουλές

* **Αυτόματη επανασύνδεση:** όλες οι μέθοδοι του `MT5Account` διαθέτουν ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC με αυτόματη επανασύνδεση μέσω του `execute_with_reconnect`.
* **Κωδικός επιστροφής:** Ελέγχετε πάντα `returned_code == 10009` για να επαληθεύσετε την επιτυχία.
* **Κλείσιμο όλων:** Ορίστε `volume = 0` για να κλείσετε ολόκληρη τη θέση.
* **Μερικό κλείσιμο:** Ορίστε το `volume` σε συγκεκριμένη ποσότητα για μερικό κλείσιμο.
* **Slippage:** Ορίστε κατάλληλο slippage για τις θέσεις αγοράς ώστε να επιτρέπεται η κίνηση της τιμής.
* **Εκκρεμείς εντολές:** Το slippage αγνοείται κατά το κλείσιμο εκκρεμών εντολών.
* **Αριθμός ticket:** Για να κλείσετε μια **θέση**, χρησιμοποιήστε το ticket της θέσης (`opened_orders().position_infos`)· για να διαγράψετε μια **εκκρεμή εντολή**, το ticket της εντολής (`opened_orders().opened_orders`). Δεν είναι το `deal` από το `order_send`.
  
---

## 🔗 Παραδείγματα χρήσης

### 1) Κλείσιμο ολόκληρης της θέσης

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_position():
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
        # Κλείσιμο της θέσης με ticket 123456
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 = κλείσιμο όλων
            slippage=20  # μέγιστο slippage 20 points
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Η θέση έκλεισε!")
            print(f"  Τρόπος: {result.close_mode}")
        else:
            print(f"[FAILED] Κωδικός: {result.returned_code}")
            print(f"  Περιγραφή: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) Κλείσιμο όλων των ανοιχτών θέσεων

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_all_positions():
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
        # Λήψη όλων των ανοιχτών θέσεων
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # Κλείσιμο κάθε θέσης
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # Κλείσιμο όλων
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[CLOSED] Θέση #{position.ticket}")
            else:
                failed_count += 1
                print(f"[FAILED] Θέση #{position.ticket}: "
                      f"{result.returned_code_description}")

        print(f"\n[SUMMARY] Κλειστές: {closed_count}, Αποτυχημένες: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) Μερικό κλείσιμο θέσης

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def partial_close():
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
        # Κλείσιμο του μισού μιας θέσης 0.10 lot
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # Κλείσιμο 0.05 lots
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Το μερικό κλείσιμο εκτελέστηκε!")
            print(f"  Όγκος που έκλεισε: 0.05 lots")
            print(f"  Υπόλοιπο: 0.05 lots")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) Διαγραφή εκκρεμούς εντολής

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def delete_pending_order():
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
        # Διαγραφή εκκρεμούς εντολής
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # Το slippage δεν χρησιμοποιείται για εκκρεμείς εντολές
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Η εκκρεμής εντολή διαγράφηκε!")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) Κλείσιμο θέσεων ανά σύμβολο

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_by_symbol(symbol: str):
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
        # Λήψη όλων των ανοιχτών θέσεων
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # Κλείσιμο θέσεων για συγκεκριμένο σύμβολο
        for position in positions_data.position_infos:
            if position.symbol == symbol:
                close_req = trading_pb2.OrderCloseRequest(
                    ticket=position.ticket,
                    volume=0,
                    slippage=20
                )

                result = await account.order_close(close_req)

                if result.returned_code == 10009:
                    closed.append(position.ticket)
                    print(f"[CLOSED] Θέση {symbol} #{position.ticket}")
                else:
                    failed.append(position.ticket)
                    print(f"[FAILED] #{position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] Κλειστές: {len(closed)}, Αποτυχημένες: {len(failed)}")

    finally:
        await account.channel.close()

# Κλείσιμο όλων των θέσεων EURUSD
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) Κλείσιμο με επανάληψη και διαχείριση σφαλμάτων

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_with_retry(ticket: int, max_retries=3):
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
        for attempt in range(1, max_retries + 1):
            print(f"[ΠΡΟΣΠΑΘΕΙΑ {attempt}/{max_retries}]")
            # Πριν την (επανα)αποστολή του κλεισίματος, επιβεβαιώστε ότι η θέση είναι ακόμη ανοιχτή
            # (προστασία έναντι ήδη κλειστού ή παρωχημένου ticket).
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] Η θέση #{ticket} δεν είναι πλέον ανοιχτή· τίποτα προς κλείσιμο.")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # Επιτρέψτε μεγαλύτερο slippage για τις επαναλήψεις
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[SUCCESS] Η θέση έκλεισε στην προσπάθεια {attempt}!")
                    return True
                else:
                    print(f"[FAILED] Κωδικός: {result.returned_code}")
                    print(f"  Περιγραφή: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  Επανάληψη σε 1 δευτερόλεπτο...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[ERROR] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[ΕΓΚΑΤΑΛΕΙΨΗ] Αποτυχία κλεισίματος της θέσης μετά από {max_retries} προσπάθειες")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 Δείτε επίσης

* [OrderSend](./order_send.md) - Άνοιγμα θέσεων
* [OrderModify](./order_modify.md) - Τροποποίηση θέσεων/εντολών
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Λήψη ανοιχτών θέσεων
