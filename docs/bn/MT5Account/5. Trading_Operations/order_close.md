# পজিশন বা অর্ডার বন্ধ করা

> **Request:** একটি মার্কেট পজিশন বন্ধ করা অথবা একটি পেন্ডিং অর্ডার মুছে ফেলা।

**API সম্পর্কিত তথ্য:**

* **Python API:** `MT5Account.order_close(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC service:** `mt5_term_api.TradingHelper`
* **Proto সংজ্ঞা:** `OrderClose` (`mt5-term-api-trading-helper.proto`-এ সংজ্ঞায়িত)
* **এই method-এর enum:** 1টি enum এবং 3টি constant (1টি আউটপুট)

### RPC

* **service:** `mt5_term_api.TradingHelper`
* **method:** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **নিম্ন-স্তরের client (জেনারেট করা):** `TradingHelperStub.OrderClose(request, metadata)`

## 💬 শুধু প্রয়োজনীয় তথ্য

* **এটি কী।** মার্কেট পজিশন বন্ধ করে অথবা পেন্ডিং অর্ডার মুছে ফেলে।
* **কেন এটি প্রয়োজন।** পজিশন থেকে বের হতে অথবা পেন্ডিং অর্ডার বাতিল করতে।
* **আংশিকভাবে বন্ধ করা।** আংশিকভাবে বন্ধ করতে `volume`-এর মান পজিশনের মোট ভলিউমের চেয়ে কম দিন; পুরো পজিশন বন্ধ করতে `volume = 0` দিন।

---

## 🎯 উদ্দেশ্য

এটি ব্যবহার করুন:

* মার্কেট পজিশন সম্পূর্ণ বা আংশিকভাবে বন্ধ করতে
* পেন্ডিং অর্ডার মুছে ফেলতে
* ক্ষতিগ্রস্ত পজিশন থেকে দ্রুত বের হতে
* লাভজনক পজিশনের লাভ গ্রহণ করতে
* execute না হওয়া পেন্ডিং অর্ডার বাতিল করতে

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
        একটি MARKET বা পেন্ডিং অর্ডার asynchronously বন্ধ করে।

        ফেরত দেয়:
            OrderCloseData: বন্ধ করার ফলাফল এবং return code-সমূহ।
        """
```

**Request message:**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // বন্ধ করার জন্য অর্ডার/পজিশনের টিকিট
  double volume = 2;      // বন্ধ করার ভলিউম (0 = সম্পূর্ণ বন্ধ করা)
  int32 slippage = 5;     // পয়েন্টে সর্বাধিক slippage
}
```

---

## 🔽 ইনপুট

| parameter | type | বিবরণ |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request` | `OrderCloseRequest` | বন্ধ করার request (উপরের fields দেখুন) |
| `deadline` | `Optional[datetime]` | অপারেশনের সময়সীমা (ঐচ্ছিক) |
| `cancellation_event` | `Optional[asyncio.Event]` | request বাতিল করার জন্য event (ঐচ্ছিক) |

---

## ⬆️ আউটপুট

`OrderCloseData` object ফেরত দেয়।

**OrderCloseData-এর fields:**

| field | type | বিবরণ |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code` | `int32` | Return code (10009 = সফল) |
| `returned_string_code` | `string` | String return code |
| `returned_code_description` | `string` | Return code-এর বিবরণ |
| `close_mode` | `int32` | বন্ধ করার জন্য ব্যবহৃত mode |

---

## 🧱 সংশ্লিষ্ট enum (proto থেকে)

### `MRPC_ORDER_CLOSE_MODE`

বন্ধ করার mode নির্দেশ করতে `OrderCloseData`-এ ব্যবহৃত হয়।

| Constant-এর নাম | মান | বিবরণ |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE` | 0 | পজিশন সম্পূর্ণভাবে বন্ধ করা |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE` | 1 | পজিশন আংশিকভাবে বন্ধ করা |
| `MRPC_PENDING_ORDER_REMOVE` | 2 | পেন্ডিং অর্ডার অপসারণ করা |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# enum-এর মান অ্যাক্সেস করুন
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 টিউটোরিয়াল

উদাহরণসহ প্রতিটি লাইনের বিস্তারিত ব্যাখ্যার জন্য দেখুন:

**[OrderClose - এটি কীভাবে কাজ করে](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 নোট ও পরামর্শ

* **স্বয়ংক্রিয় পুনঃসংযোগ:** সব `MT5Account` method-এ সাময়িক gRPC error-এর বিরুদ্ধে বিল্ট-ইন সুরক্ষা রয়েছে, যা `execute_with_reconnect`-এর মাধ্যমে স্বয়ংক্রিয়ভাবে পুনঃসংযোগ স্থাপন করে।
* **Return code:** সফলতা যাচাই করতে সবসময় `returned_code == 10009` পরীক্ষা করুন।
* **সম্পূর্ণ বন্ধ করা:** সম্পূর্ণ পজিশন বন্ধ করতে `volume = 0` সেট করুন।
* **আংশিকভাবে বন্ধ করা:** আংশিকভাবে বন্ধ করতে `volume`-এ নির্দিষ্ট পরিমাণ সেট করুন।
* **Slippage:** মূল্যের পরিবর্তন অনুমোদন করতে মার্কেট পজিশনের জন্য উপযুক্ত slippage সেট করুন।
* **পেন্ডিং অর্ডার:** পেন্ডিং অর্ডার বন্ধ করার সময় slippage উপেক্ষা করা হয়।
* **টিকিট নম্বর:** একটি **পজিশন** বন্ধ করতে পজিশনের টিকিট (`opened_orders().position_infos`) ব্যবহার করুন; একটি **পেন্ডিং অর্ডার** মুছে ফেলতে অর্ডারের টিকিট (`opened_orders().opened_orders`) ব্যবহার করুন। এটি `order_send` থেকে পাওয়া `deal` নয়।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) সম্পূর্ণ পজিশন বন্ধ করুন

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
        # 123456 টিকিটের পজিশন বন্ধ করুন
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 = সম্পূর্ণ বন্ধ করা
            slippage=20  # সর্বাধিক 20 পয়েন্ট slippage
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] পজিশন বন্ধ করা হয়েছে!")
            print(f"  বন্ধের ধরন: {result.close_mode}")
        else:
            print(f"[FAILED] কোড: {result.returned_code}")
            print(f"  বিবরণ: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) সব খোলা পজিশন বন্ধ করুন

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
        # সব খোলা পজিশন পান
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # প্রতিটি পজিশন বন্ধ করুন
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # সম্পূর্ণ বন্ধ করুন
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[CLOSED] পজিশন #{position.ticket}")
            else:
                failed_count += 1
                print(f"[FAILED] পজিশন #{position.ticket}: "
                      f"{result.returned_code_description}")

        print(f"\n[SUMMARY] বন্ধ হয়েছে: {closed_count}, ব্যর্থ: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) পজিশন আংশিকভাবে বন্ধ করা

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
        # 0.10 লটের একটি পজিশনের অর্ধেক বন্ধ করুন
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # 0.05 লট বন্ধ করুন
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] পজিশন আংশিকভাবে বন্ধ করা হয়েছে!")
            print(f"  বন্ধ করা ভলিউম: 0.05 লট")
            print(f"  অবশিষ্ট: 0.05 লট")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) পেন্ডিং অর্ডার মুছে ফেলুন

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
        # পেন্ডিং অর্ডার মুছে ফেলুন
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # পেন্ডিং অর্ডারের জন্য slippage ব্যবহৃত হয় না
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] পেন্ডিং অর্ডার মুছে ফেলা হয়েছে!")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) সিম্বল অনুযায়ী পজিশন বন্ধ করুন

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
        # সব খোলা পজিশন পান
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # নির্দিষ্ট সিম্বলের পজিশনগুলো বন্ধ করুন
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
                    print(f"[CLOSED] {symbol} পজিশন #{position.ticket}")
                else:
                    failed.append(position.ticket)
                    print(f"[FAILED] #{position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] বন্ধ হয়েছে: {len(closed)}, ব্যর্থ: {len(failed)}")

    finally:
        await account.channel.close()

# EURUSD-এর সব পজিশন বন্ধ করুন
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) Retry এবং error-handling সহ বন্ধ করুন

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
            # বন্ধ করার request পাঠানোর (বা পুনরায় পাঠানোর) আগে নিশ্চিত করুন যে পজিশনটি এখনও খোলা রয়েছে
            # (ইতিমধ্যে বন্ধ হয়ে যাওয়া পজিশনের বা পুরোনো টিকিটের বিরুদ্ধে সুরক্ষা)।
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] পজিশন #{ticket} আর খোলা নেই; বন্ধ করার মতো কিছু নেই।")
                return True

            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # পুনরায় চেষ্টার জন্য বেশি slippage অনুমোদন করুন
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[SUCCESS] পজিশন বন্ধ করা হয়েছে {attempt} নম্বর চেষ্টায়!")
                    return True
                else:
                    print(f"[FAILED] কোড: {result.returned_code}")
                    print(f"  বিবরণ: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  1 সেকেন্ড পরে পুনরায় চেষ্টা করা হবে...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[ERROR] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[GIVING UP] {max_retries} বার চেষ্টার পরও পজিশন বন্ধ করা যায়নি")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 আরও দেখুন

* [OrderSend](./order_send.md) - পজিশন খুলুন
* [OrderModify](./order_modify.md) - পজিশন/অর্ডার পরিবর্তন করুন
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - খোলা পজিশন পান
