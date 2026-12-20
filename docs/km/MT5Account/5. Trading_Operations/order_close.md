# បិទទីតាំង ឬ order

> **សំណើ៖** បិទទីតាំងតាមទីផ្សារ ឬលុប order រង់ចាំ។

**ព័ត៌មាន API៖**

* **Python API៖** `MT5Account.order_close(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.TradingHelper`
* **និយមន័យ proto៖** `OrderClose` (កំណត់ក្នុង `mt5-term-api-trading-helper.proto`)
* **enum ក្នុងវិធីនេះ៖** 1 enum សរុប 3 ថេរ (លទ្ធផល 1)

### RPC

* **សេវា៖** `mt5_term_api.TradingHelper`
* **វិធី៖** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **client កម្រិតទាប (បង្កើតស្វ័យប្រវត្តិ)៖** `TradingHelperStub.OrderClose(request, metadata)`


## 🏛️ ចំណុចសំខាន់

* **វាជាអ្វី។** បិទទីតាំងតាមទីផ្សារ ឬលុប order រង់ចាំ។
* **ហេតុអ្វីត្រូវការ។** ចេញពីទីតាំង ឬបោះបង់ order រង់ចាំ។
* **បិទមួយផ្នែក។** ដាក់ volume តូចជាង volume ទីតាំង ដើម្បីបិទមួយផ្នែក ឬ 0 ដើម្បីបិទទាំងអស់។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បី៖

* បិទទីតាំងតាមទីផ្សារទាំងស្រុង ឬមួយផ្នែក
* លុប order រង់ចាំ
* ចេញពីទីតាំងខាតឲ្យលឿន
* យកចំណេញពីទីតាំងដែលចំណេញ
* បោះបង់ order រង់ចាំដែលមិនទាន់បំពេញ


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
        Closes a market or pending order asynchronously.

        Returns:
            OrderCloseData: The close result and return codes.
        """
```

**សារស្នើ៖**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // Order/position ticket to close
  double volume = 2;      // Volume to close (0 = close all)
  int32 slippage = 5;     // Max slippage in points
}
```

---

## 🔽 បញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCloseRequest`            | សំណើបិទ (មើលវាលខាងលើ) |
| `deadline`           | `Optional[datetime]`           | deadline សម្រាប់ប្រតិបត្តិការ (ស្រេចចិត្ត) |
| `cancellation_event` | `Optional[asyncio.Event]`      | event សម្រាប់បោះបង់សំណើ (ស្រេចចិត្ត) |

---

## ⬆️ លទ្ធផល

ត្រឡប់ object `OrderCloseData`។

**វាល OrderCloseData៖**

| វាល | ប្រភេទ | ការពិពណ៌នា |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | កូដត្រឡប់ (10009 = ជោគជ័យ) |
| `returned_string_code`        | `string`  | កូដត្រឡប់ជាអក្សរ |
| `returned_code_description`   | `string`  | ការពិពណ៌នាកូដត្រឡប់ |
| `close_mode`                  | `int32`   | របៀបបិទដែលបានប្រើ |

---

## 🧱 enum ពាក់ព័ន្ធ (ពី proto)

### `MRPC_ORDER_CLOSE_MODE`

ប្រើក្នុង `OrderCloseData` ដើម្បីបង្ហាញរបៀបបិទ។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE`          | 0     | បិទទីតាំងទាំងមូល |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE`  | 1     | បិទទីតាំងមួយផ្នែក |
| `MRPC_PENDING_ORDER_REMOVE`        | 2     | លុប order រង់ចាំ |

**របៀបប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Access enum values
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 មេរៀន

សម្រាប់ការពន្យល់លម្អិតម្តងមួយបន្ទាត់ ជាមួយឧទាហរណ៍ សូមមើល៖
**[OrderClose - របៀបដំណើរការ](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** វិធី `MT5Account` ទាំងអស់មានការការពារកំហុស gRPC បណ្តោះអាសន្ន ហើយភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិតាម `execute_with_reconnect`។
* **កូដត្រឡប់៖** ពិនិត្យជានិច្ចថា `returned_code == 10009` ដើម្បីបញ្ជាក់ជោគជ័យ។
* **បិទទាំងអស់៖** ដាក់ `volume = 0` ដើម្បីបិទទីតាំងទាំងមូល។
* **បិទមួយផ្នែក៖** ដាក់ `volume` ជាចំនួនជាក់លាក់ ដើម្បីបិទមួយផ្នែក។
* **slippage៖** កំណត់ slippage ឲ្យសមស្របសម្រាប់ទីតាំងតាមទីផ្សារ ដើម្បីអនុញ្ញាតឱ្យតម្លៃរើ។
* **order រង់ចាំ៖** slippage មិនត្រូវបានគិត ពេលបិទ order រង់ចាំ។
* **លេខ ticket៖** បើបិទ **ទីតាំង** ប្រើ ticket ទីតាំង (`opened_orders().position_infos`)។ បើលុប **order រង់ចាំ** ប្រើ ticket order (`opened_orders().opened_orders`)។ វាមិនមែន `deal` ពី `order_send` ទេ។
  
---

## 🔗 ឧទាហរណ៍

### 1) បិទទីតាំងទាំងមូល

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
        # Close position with ticket 123456
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 = close all
            slippage=20  # 20 points max slippage
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Position closed!")
            print(f"  Mode: {result.close_mode}")
        else:
            print(f"[FAILED] Code: {result.returned_code}")
            print(f"  Description: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) បិទទីតាំងបើកទាំងអស់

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
        # Get all open positions
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # Close each position
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # Close all
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[CLOSED] Position #{position.ticket}")
            else:
                failed_count += 1
                print(f"[FAILED] Position #{position.ticket}: "
                      f"{result.returned_code_description}")

        print(f"\n[SUMMARY] Closed: {closed_count}, Failed: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) បិទទីតាំងមួយផ្នែក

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
        # Close half of a 0.10 lot position
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # Close 0.05 lots
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Partial close executed!")
            print(f"  Closed volume: 0.05 lots")
            print(f"  Remaining: 0.05 lots")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) លុប order រង់ចាំ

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
        # Delete pending order
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # Slippage not used for pending orders
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Pending order deleted!")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) បិទទីតាំងតាម symbol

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
        # Get all open positions
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # Close positions for specific symbol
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
                    print(f"[CLOSED] {symbol} position #{position.ticket}")
                else:
                    failed.append(position.ticket)
                    print(f"[FAILED] #{position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] Closed: {len(closed)}, Failed: {len(failed)}")

    finally:
        await account.channel.close()

# Close all EURUSD positions
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) បិទជាមួយការព្យាយាមម្ដងទៀត និងការដោះស្រាយកំហុស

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
            print(f"[ATTEMPT {attempt}/{max_retries}]")
            # Before (re)sending the close, confirm the position is still open
            # (guards against an already-closed or stale ticket).
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] Position #{ticket} is no longer open; nothing to close.")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # Allow higher slippage for retries
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[SUCCESS] Position closed on attempt {attempt}!")
                    return True
                else:
                    print(f"[FAILED] Code: {result.returned_code}")
                    print(f"  Description: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  Retrying in 1 second...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[ERROR] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[GIVING UP] Failed to close position after {max_retries} attempts")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 មើលផងដែរ

* [OrderSend](./order_send.md) - បើកទីតាំង
* [OrderModify](./order_modify.md) - កែទីតាំង/order
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - យកទីតាំងបើក
