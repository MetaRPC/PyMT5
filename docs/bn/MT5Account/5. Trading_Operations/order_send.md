# MARKET বা পেন্ডিং অর্ডার পাঠানো

> **Request:** ট্রেডিং সার্ভারে একটি MARKET বা পেন্ডিং অর্ডার পাঠানো।

**API সম্পর্কিত তথ্য:**

- **Python API:** `MT5Account.order_send(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
- **gRPC service:** `mt5_term_api.TradingHelper`
- **Proto সংজ্ঞা:** `OrderSend` (`mt5-term-api-trading-helper.proto`-এ সংজ্ঞায়িত)
- **এই method-এর enum:** 2টি enum এবং 13টি constant (2টি ইনপুট)

### RPC

- **service:** `mt5_term_api.TradingHelper`
- **method:** `OrderSend(OrderSendRequest) -> OrderSendReply`
- **নিম্ন-স্তরের client (জেনারেট করা):** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 শুধু প্রয়োজনীয় তথ্য

- **এটি কী।** MT5 ট্রেডিং সার্ভারে MARKET বা পেন্ডিং অর্ডার পাঠায়।
- **কেন এটি প্রয়োজন।** পজিশন খোলা এবং পেন্ডিং অর্ডার স্থাপনের প্রধান method।
- **সফলতার কোড।** Return code 10009 সফলতা নির্দেশ করে।

---

## 🎯 উদ্দেশ্য

এটি ব্যবহার করুন:

- মার্কেট পজিশন খুলতে (BUY অথবা SELL)
- পেন্ডিং অর্ডার স্থাপন করতে (LIMIT, STOP, STOP_LIMIT)
- Stop Loss এবং Take Profit লেভেল সেট করতে
- অর্ডারের মেয়াদ নির্দিষ্ট করতে
- অর্ডারের মন্তব্য এবং magic number যোগ করতে

---

## 📚 টিউটোরিয়াল

উদাহরণসহ প্রতিটি লাইনের বিস্তারিত ব্যাখ্যার জন্য দেখুন:

**[OrderSend - এটি কীভাবে কাজ করে](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)**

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
        ট্রেডিং সার্ভারে একটি MARKET বা পেন্ডিং অর্ডার asynchronously পাঠায়।

        ফেরত দেয়:
            OrderSendData: Deal/অর্ডার নিশ্চিতকরণের ডেটাসহ response।
        """
```

**Request message:**

```protobuf
message OrderSendRequest {
  string symbol = 1;                             // ট্রেডিং সিম্বল
  TMT5_ENUM_ORDER_TYPE operation = 2;            // অর্ডারের ধরন (BUY, SELL, BUY_LIMIT ইত্যাদি)
  double volume = 3;                             // লটে অর্ডারের ভলিউম
  double price = 4;                              // অর্ডারের মূল্য (পেন্ডিং অর্ডারের জন্য)
  uint64 slippage = 5;                           // পয়েন্টে সর্বাধিক slippage
  double stop_loss = 6;                          // Stop Loss মূল্য (ঐচ্ছিক)
  double take_profit = 7;                        // Take Profit মূল্য (ঐচ্ছিক)
  string comment = 8;                            // অর্ডারের মন্তব্য
  uint64 expert_id = 9;                          // Expert Advisor ID (magic number)
  double stop_limit_price = 10;                  // Stop Limit মূল্য (STOP_LIMIT অর্ডারের জন্য)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 11;  // মেয়াদের ধরন (GTC, DAY ইত্যাদি)
  google.protobuf.Timestamp expiration_time = 12;       // মেয়াদ শেষ হওয়ার সময়
}
```

---

## 🔽 ইনপুট

| parameter          | type                      | বিবরণ                                    |
| -------------------- | ------------------------- | ---------------------------------------- |
| `request`            | `OrderSendRequest`        | অর্ডারের request (উপরের fields দেখুন) |
| `deadline`           | `Optional[datetime]`      | অপারেশনের সময়সীমা (ঐচ্ছিক)              |
| `cancellation_event` | `Optional[asyncio.Event]` | request বাতিল করার জন্য event (ঐচ্ছিক)  |

---

## ⬆️ আউটপুট

`OrderSendData` object ফেরত দেয়।

**OrderSendData-এর fields:**

| field                       | type     | বিবরণ                                  |
| --------------------------- | -------- | -------------------------------------- |
| `returned_code`             | `uint32` | Return code (10009 = সফল)              |
| `deal`                      | `uint32` | Deal-এর টিকিট (MARKET অর্ডারের জন্য)   |
| `order`                     | `uint32` | অর্ডারের টিকিট (পেন্ডিং অর্ডারের জন্য) |
| `volume`                    | `double` | Execute করা ভলিউম                      |
| `price`                     | `double` | Execution মূল্য                        |
| `bid`                       | `double` | বর্তমান Bid মূল্য                      |
| `ask`                       | `double` | বর্তমান Ask মূল্য                      |
| `comment`                   | `string` | ব্রোকারের মন্তব্য                      |
| `request_id`                | `uint32` | Request ID                             |
| `ret_code_external`         | `uint64` | External return code                   |
| `returned_string_code`      | `string` | String return code                     |
| `returned_code_description` | `string` | Return code-এর বিবরণ                   |

---

## 🧱 সংশ্লিষ্ট enum (proto থেকে)

### `TMT5_ENUM_ORDER_TYPE`

অর্ডারের ধরন নির্দিষ্ট করতে `OrderSendRequest`-এ ব্যবহৃত হয়।

| Constant-এর নাম                   | মান | বিবরণ                           |
| --------------------------------- | --- | ------------------------------- |
| `TMT5_ORDER_TYPE_BUY`             | 0   | MARKET BUY অর্ডার               |
| `TMT5_ORDER_TYPE_SELL`            | 1   | MARKET SELL অর্ডার              |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2   | BUY LIMIT পেন্ডিং অর্ডার        |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3   | SELL LIMIT পেন্ডিং অর্ডার       |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4   | BUY STOP পেন্ডিং অর্ডার         |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5   | SELL STOP পেন্ডিং অর্ডার        |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6   | BUY STOP LIMIT পেন্ডিং অর্ডার   |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7   | SELL STOP LIMIT পেন্ডিং অর্ডার  |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8   | বিপরীত পজিশনের মাধ্যমে বন্ধ করা |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# enum-এর মান অ্যাক্সেস করুন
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

অর্ডারের মেয়াদ নির্দিষ্ট করতে `OrderSendRequest`-এ ব্যবহৃত হয়।

| Constant-এর নাম                 | মান | বিবরণ                           |
| ------------------------------- | --- | ------------------------------- |
| `TMT5_ORDER_TIME_GTC`           | 0   | বাতিল না করা পর্যন্ত বৈধ        |
| `TMT5_ORDER_TIME_DAY`           | 1   | বর্তমান ট্রেডিং দিন পর্যন্ত বৈধ |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2   | নির্দিষ্ট তারিখ পর্যন্ত বৈধ     |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3   | নির্দিষ্ট দিন পর্যন্ত বৈধ       |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# enum-এর মান অ্যাক্সেস করুন
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---

## 🧩 নোট ও পরামর্শ

- **স্বয়ংক্রিয় পুনঃসংযোগ:** সব `MT5Account` method-এ সাময়িক gRPC error-এর বিরুদ্ধে বিল্ট-ইন সুরক্ষা রয়েছে, যা `execute_with_reconnect`-এর মাধ্যমে স্বয়ংক্রিয়ভাবে পুনঃসংযোগ স্থাপন করে।
- **Return code:** সফলতা যাচাই করতে সবসময় `returned_code == 10009` পরীক্ষা করুন।
- **MARKET বনাম পেন্ডিং:** MARKET অর্ডারের জন্য operation 0 (BUY) অথবা 1 (SELL) ব্যবহার করুন, পেন্ডিং অর্ডারের জন্য অন্যান্য কোড ব্যবহার করুন।
- **Slippage:** মূল্যের পরিবর্তন অনুমোদন করতে MARKET অর্ডারের জন্য উপযুক্ত slippage সেট করুন।
- **ভলিউম:** ভলিউম লটে নির্দিষ্ট করা হয় (যেমন, 0.01 = 1 মাইক্রো লট)।
- **SL/TP:** অর্ডার স্থাপন করার সময় সেট করা যায় অথবা পরে পরিবর্তন করা যায়।
- **Magic number:** আপনার EA-এর অর্ডারগুলো শনাক্ত করতে `expert_id` ব্যবহার করুন।
- **ফলাফল (deal/order):** `order_send` থেকে `deal` (Deal ID) এবং `order` (পেন্ডিং অর্ডারের টিকিট) ফেরত পাওয়া যায়। এর ফলে তৈরি হওয়া **পজিশন** পরিবর্তন বা বন্ধ করতে পজিশনের টিকিট হিসেবে `deal` ব্যবহার করবেন না: `opened_orders().position_infos` থেকে টিকিট পান।
- **যাচাই:** অর্ডার পাঠানোর আগে সেটি যাচাই করতে `order_check` ব্যবহার করুন।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) MARKET BUY অর্ডার পাঠান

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
        # MARKET BUY অর্ডারের request তৈরি করুন
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 লট (1 মাইক্রো লট)
            price=0,      # MARKET অর্ডারের জন্য 0
            slippage=20,  # সর্বাধিক 20 পয়েন্ট slippage
            stop_loss=0,  # SL নেই
            take_profit=0,  # TP নেই
            comment="Market BUY",
            expert_id=12345
        )

        # অর্ডার পাঠান
        result = await account.order_send(request)

        # ফলাফল পরীক্ষা করুন
        if result.returned_code == 10009:
            print(f"[SUCCESS] অর্ডার execute হয়েছে!")
            print(f"  Deal ID: #{result.deal}")
            print(f"  ভলিউম: {result.volume}")
            print(f"  মূল্য: {result.price}")
            print(f"  Bid: {result.bid}, Ask: {result.ask}")
        else:
            print(f"[FAILED] কোড: {result.returned_code}")
            print(f"  বিবরণ: {result.returned_code_description}")
            print(f"  মন্তব্য: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) SL/TP সহ MARKET অর্ডার পাঠান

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
        # প্রথমে বর্তমান মূল্য পান
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # SL/TP লেভেল গণনা করুন (50 pip)
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # 50 pip নিচে
        tp_price = current_ask + (50 * pip_size)  # 50 pip উপরে

        # SL/TP সহ BUY অর্ডার তৈরি করুন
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
            print(f"[SUCCESS] SL/TP সহ অর্ডার execute হয়েছে!")
            print(f"  প্রবেশের মূল্য: {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) পেন্ডিং BUY LIMIT অর্ডার স্থাপন করুন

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
        # বর্তমান মূল্য পান
        tick = await account.symbol_info_tick("EURUSD")

        current_bid = tick.bid

        # বর্তমান মূল্য থেকে 20 pip নিচে BUY LIMIT স্থাপন করুন
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # BUY LIMIT অর্ডার তৈরি করুন
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # পেন্ডিং অর্ডারের জন্য ব্যবহৃত হয় না
            stop_loss=0,
            take_profit=0,
            comment="BUY LIMIT order",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] BUY LIMIT অর্ডার স্থাপন করা হয়েছে!")
            print(f"  অর্ডার: #{result.order}")
            print(f"  মূল্য: {limit_price:.5f}")
            print(f"  বর্তমান মূল্য: {current_bid:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) মেয়াদসহ BUY STOP অর্ডার স্থাপন করুন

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
        # বর্তমান মূল্য পান
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask

        # বর্তমান মূল্য থেকে 20 pip উপরে BUY STOP স্থাপন করুন
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # বর্তমান সময় থেকে 1 ঘণ্টা পরে মেয়াদ শেষ হওয়ার সময় সেট করুন
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # BUY STOP অর্ডার তৈরি করুন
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
            print(f"[SUCCESS] BUY STOP অর্ডার স্থাপন করা হয়েছে!")
            print(f"  অর্ডার: #{result.order}")
            print(f"  মূল্য: {stop_price:.5f}")
            print(f"  মেয়াদ শেষ হবে: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) Error-handling সহ একাধিক অর্ডার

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

        print(f"\n[SUMMARY] সফল: {successful}, ব্যর্থ: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) Retry logic সহ অর্ডার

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
    retry_delay = 1.0  # সেকেন্ড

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
            print(f"[ATTEMPT {attempt}/{max_retries}]")

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[SUCCESS] অর্ডার execute হয়েছে {attempt} নম্বর চেষ্টায়!")
                print(f"  Deal ID: #{result.deal}")
                print(f"  মূল্য: {result.price}")
                break
            else:
                print(f"[FAILED] কোড: {result.returned_code}")
                print(f"  বিবরণ: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  {retry_delay} সেকেন্ড পরে পুনরায় চেষ্টা করা হবে...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  পুনরায় চেষ্টার সর্বাধিক সীমায় পৌঁছেছে। আর চেষ্টা করা হবে না।")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 আরও দেখুন

* [OrderCheck](./order_check.md) - পাঠানোর আগে অর্ডার যাচাই করুন
* [OrderModify](./order_modify.md) - বিদ্যমান অর্ডার পরিবর্তন করুন
* [OrderClose](./order_close.md) - পজিশন বন্ধ করুন
* [OrderCalcMargin](./order_calc_margin.md) - প্রয়োজনীয় মার্জিন গণনা করুন
* [OrderCalcProfit](./order_calc_profit.md) - সম্ভাব্য লাভ/ক্ষতি গণনা করুন
