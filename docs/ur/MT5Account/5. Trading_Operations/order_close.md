# پوزیشن یا آرڈر بند کریں۔

> **درخواست:** مارکیٹ کی پوزیشن بند کریں یا pending آرڈر کو حذف کریں۔

**API کی معلومات:**

* **کم سطح کا API:** `MT5Account.order_close(...)` (`package/MetaRpcMT5/mt5_account.py` میں بیان کیا گیا ہے)
* **gRPC سروس:** `mt5_term_api.TradingHelper`
* **Proto تعریف:** `OrderClose` (`mt5-term-api-trading-helper.proto` میں بیان کیا گیا ہے)
* **اس میتھڈ میں Enums:** 1 enum 3 constants کے ساتھ (1 آؤٹ پٹ)

### RPC

* **سروس:** `mt5_term_api.TradingHelper`
* **میتھڈ:** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **کم سطح کا کلائنٹ (جنریٹڈ):** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 اہم نکات

* **یہ کیا ہے۔** مارکیٹ پوزیشنز کو بند کر دیتا ہے یا pending آرڈرز کو حذف کر دیتا ہے۔
* **آپ کو کیوں چاہیے.** عہدوں سے باہر نکلیں یا pending آرڈرز منسوخ کریں۔
* **جزوی بند۔** جزوی طور پر بند کرنے کے لیے حجم < پوزیشن والیوم سیٹ کریں، یا سب کو بند کرنے کے لیے 0 سیٹ کریں۔

---

## 🎯 مقصد

اسے استعمال کریں:

* مارکیٹ کی پوزیشنز کو مکمل یا جزوی طور پر بند کریں۔
* زیر التوا آرڈرز کو حذف کریں۔
* ہارنے والی پوزیشنز سے جلدی باہر نکلیں۔
* جیتنے والی پوزیشنز پر منافع حاصل کریں۔
* نامکمل pending آرڈرز منسوخ کریں.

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

**درخواست کا پیغام:**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // Order/position ticket to close
  double volume = 2;      // Volume to close (0 = close all)
  int32 slippage = 5;     // Max slippage in points
}

```

---

## 🔽 Input

| Parameter | Type | Description |
| -------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------- |
| `request` | `OrderCloseRequest` | درخواست بند کریں (اوپر فیلڈز دیکھیں) |
| `deadline` | `Optional[datetime]` | آپریشن کی آخری تاریخ (اختیاری) |
| `cancellation_event` | `Optional[asyncio.Event]` | درخواست منسوخ کرنے کا واقعہ (اختیاری) |

---

## ⬆️ Output

`OrderCloseData` آبجیکٹ لوٹاتا ہے۔

**آرڈر کلوز ڈیٹا فیلڈز:**

| Field | Type | Description |
| ------------------------------------------ | --------- | -------------------------------------------------- |
| `returned_code` | `int32` | واپسی کوڈ (10009 = کامیابی) |
| `returned_string_code` | `string` | سٹرنگ ریٹرن کوڈ |
| `واپس_کوڈ_تفصیل` | `string` | واپسی کوڈ کی تفصیل |
| `close_mode` | `int32` | بند موڈ استعمال کیا جاتا ہے |

---

## 🧱 متعلقہ enums (Proto سے)

### `MRPC_ORDER_CLOSE_MODE`

بند موڈ کی نشاندہی کرنے کے لیے `OrderCloseData` میں استعمال کیا جاتا ہے۔

| Constant | Value | Description |
| ---------------------------------- | ----- | -------------------------------------------------- |
| `MRPC_MARKET_ORDER_CLOSE` | 0 | مکمل پوزیشن بند |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE` | 1 | جزوی پوزیشن بند |
| `MRPC_PENDING_ORDER_REMOVE` | 2 | pending آرڈر ہٹانے |

**استعمال:**

```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Access enum values
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2

```

---

## 📚 ٹیوٹوریل

مثالوں کے ساتھ تفصیلی وضاحت کے لیے دیکھیں:
**[OrderClose - یہ کیسے کام کرتا ہے](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 نوٹس اور ٹپس

* **خودکار دوبارہ کنکشن:** تمام `MT5Account` طریقوں میں `execute_with_reconnect` کے ذریعے خودکار دوبارہ کنکشن کے ساتھ عارضی gRPC غلطیوں کے خلاف بلٹ ان تحفظ ہے۔
* **واپسی کوڈ:** کامیابی کی تصدیق کے لیے ہمیشہ `returned_code== 10009` چیک کریں۔
* **سب بند کریں:** پوری پوزیشن کو بند کرنے کے لیے `حجم = 0` سیٹ کریں۔
* **جزوی بند:** جزوی طور پر بند کرنے کے لیے `حجم` کو مخصوص رقم پر سیٹ کریں۔
* **Slippage:** قیمتوں کی نقل و حرکت کی اجازت دینے کے لیے مارکیٹ کی پوزیشنز کے لیے مناسب slippage سیٹ کریں۔
** pending آرڈرز:** pending آرڈرز کو بند کرتے وقت سلپج کو نظر انداز کیا جاتا ہے۔
* **ٹکٹ نمبر:** **پوزیشن**کو بند کرنے کے لیے، پوزیشن ٹکٹ (`opened_orders().position_infos`) استعمال کریں۔**پینڈنگ آرڈر** کو حذف کرنے کے لیے، آرڈر ٹکٹ (`opened_orders().opened_orders`)۔ یہ `order_send` سے `deal` نہیں ہے۔
  
---

## 🔗 استعمال کی مثالیں۔

### 1) پوری پوزیشن بند کریں.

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

### 2) تمام کھلی پوزیشنیں بند کریں.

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

### 3) جزوی پوزیشن بند```python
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

### 4) pending آرڈر کو حذف کریں.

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

### 5) سمبل کے ذریعہ پوزیشنیں بند کریں.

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

### 6) دوبارہ کوشش اور غلطی سے نمٹنے کے ساتھ بند کریں.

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

## 📚 یہ بھی دیکھیں

* [OrderSend](./order_send.md) - اوپن پوزیشنز
* [OrderModify](./order_modify.md) - پوزیشنز/آرڈرز میں ترمیم کریں
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - کھلی پوزیشنیں حاصل کریں