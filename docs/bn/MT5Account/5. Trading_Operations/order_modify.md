# অর্ডার বা পজিশন পরিবর্তন করা

> **Request:** একটি অর্ডার/পজিশনের Stop Loss, Take Profit, মূল্য অথবা মেয়াদ পরিবর্তন করা।

**API সম্পর্কিত তথ্য:**

* **Python API:** `MT5Account.order_modify(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC service:** `mt5_term_api.TradingHelper`
* **Proto সংজ্ঞা:** `OrderModify` (`mt5-term-api-trading-helper.proto`-এ সংজ্ঞায়িত)
* **এই method-এর enum:** 1টি enum এবং 4টি constant (1টি ইনপুট)

### RPC

* **service:** `mt5_term_api.TradingHelper`
* **method:** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **নিম্ন-স্তরের client (জেনারেট করা):** `TradingHelperStub.OrderModify(request, metadata)`

## 💬 শুধু প্রয়োজনীয় তথ্য

* **এটি কী।** বিদ্যমান অর্ডার/পজিশনের SL/TP, মূল্য অথবা মেয়াদ পরিবর্তন করে।
* **কেন এটি প্রয়োজন।** ঝুঁকি ব্যবস্থাপনার লেভেল অথবা পেন্ডিং অর্ডারের parameter সমন্বয় করতে।
* **শূন্য সেট করুন।** SL অথবা TP অপসারণ করতে 0 ব্যবহার করুন।

---

## 🎯 উদ্দেশ্য

এটি ব্যবহার করুন:

* Stop Loss লেভেল যোগ বা পরিবর্তন করতে
* Take Profit লেভেল যোগ বা পরিবর্তন করতে
* পেন্ডিং অর্ডারের মূল্য পরিবর্তন করতে
* অর্ডারের মেয়াদ শেষ হওয়ার সময় আপডেট করতে
* Trailing Stop সমন্বয় করতে
* SL/TP অপসারণ করতে (0 সেট করুন)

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
        একটি বিদ্যমান অর্ডার বা পজিশন asynchronously পরিবর্তন করে।

        ফেরত দেয়:
            OrderModifyData: আপডেট করা অর্ডার/deal-এর তথ্যসহ response।
        """
```

**Request message:**

```protobuf
OrderModifyRequest {
  uint64 ticket = 1;                             // পরিবর্তন করার জন্য অর্ডার/পজিশনের টিকিট
  double stop_loss = 2;                          // নতুন Stop Loss মূল্য (0 = অপসারণ)
  double take_profit = 3;                        // নতুন Take Profit মূল্য (0 = অপসারণ)
  double price = 4;                              // নতুন মূল্য (পেন্ডিং অর্ডারের জন্য)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 5;  // মেয়াদের নতুন ধরন
  google.protobuf.Timestamp expiration_time = 6;       // মেয়াদ শেষ হওয়ার নতুন সময়
  double stop_limit = 8;                         // নতুন Stop Limit মূল্য
}
```

---

## 🔽 ইনপুট

| parameter | type | বিবরণ |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request` | `OrderModifyRequest` | পরিবর্তনের request (উপরের fields দেখুন) |
| `deadline` | `Optional[datetime]` | অপারেশনের সময়সীমা (ঐচ্ছিক) |
| `cancellation_event` | `Optional[asyncio.Event]` | request বাতিল করার জন্য event (ঐচ্ছিক) |

---

## ⬆️ আউটপুট

`OrderModifyData` object ফেরত দেয়।

**OrderModifyData-এর fields:**

| field | type | বিবরণ |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code` | `int32` | Return code (10009 = সফল) |
| `returned_string_code` | `string` | String return code |
| `returned_code_description` | `string` | Return code-এর বিবরণ |
| `deal` | `uint64` | Deal-এর টিকিট (execute হয়ে থাকলে) |
| `order` | `uint64` | অর্ডারের টিকিট |
| `volume` | `double` | ভলিউম |
| `price` | `double` | Execution মূল্য |
| `bid` | `double` | বর্তমান Bid মূল্য |
| `ask` | `double` | বর্তমান Ask মূল্য |
| `comment` | `string` | ব্রোকারের মন্তব্য |
| `request_id` | `uint64` | Request ID |
| `ret_code_external` | `uint32` | External return code |

---

## 🧱 সংশ্লিষ্ট enum (proto থেকে)

### `TMT5_ENUM_ORDER_TYPE_TIME`

মেয়াদ শেষ হওয়ার সময়ের ধরন নির্দিষ্ট করতে `OrderModifyRequest`-এ ব্যবহৃত হয়।

| Constant-এর নাম | মান | বিবরণ |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC` | 0 | বাতিল না করা পর্যন্ত বৈধ |
| `TMT5_ORDER_TIME_DAY` | 1 | বর্তমান ট্রেডিং দিন পর্যন্ত বৈধ |
| `TMT5_ORDER_TIME_SPECIFIED` | 2 | নির্দিষ্ট তারিখ পর্যন্ত বৈধ |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | নির্দিষ্ট দিন পর্যন্ত বৈধ |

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

## 📚 টিউটোরিয়াল

উদাহরণসহ প্রতিটি লাইনের বিস্তারিত ব্যাখ্যার জন্য দেখুন:

**[OrderModify - এটি কীভাবে কাজ করে](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 নোট ও পরামর্শ

* **স্বয়ংক্রিয় পুনঃসংযোগ:** সব `MT5Account` method-এ সাময়িক gRPC error-এর বিরুদ্ধে বিল্ট-ইন সুরক্ষা রয়েছে, যা `execute_with_reconnect`-এর মাধ্যমে স্বয়ংক্রিয়ভাবে পুনঃসংযোগ স্থাপন করে।
* **অপসারণ করতে শূন্য ব্যবহার করুন:** Stop Loss অথবা Take Profit অপসারণ করতে `stop_loss=0` অথবা `take_profit=0` সেট করুন।
* **একটি লেভেল অপরিবর্তিত রাখা:** যেহেতু 0 লেভেলটি অপসারণ করে, তাই একটি লেভেল পরিবর্তন করে অন্যটি অপরিবর্তিত রাখতে যে লেভেলটি রাখতে চান তার বর্তমান মান পুনরায় পাঠান (`opened_orders().position_infos` থেকে সেটি পড়ুন)।
* **টিকিট:** পজিশনের জন্য পজিশনের টিকিট ব্যবহার করুন; পেন্ডিং অর্ডারের জন্য অর্ডারের টিকিট ব্যবহার করুন। `order_send` থেকে পাওয়া `deal` নিজে কোনো পজিশনের টিকিট নয়।
* **পেন্ডিং অর্ডার:** পেন্ডিং অর্ডারের মূল্য এবং মেয়াদ পরিবর্তন করা যায়।
* **মার্কেট পজিশন:** মার্কেট পজিশনের জন্য শুধু SL/TP পরিবর্তন করা যায়।
* **সর্বনিম্ন দূরত্ব:** ব্রোকার SL/TP-এর জন্য বর্তমান মূল্য থেকে সর্বনিম্ন দূরত্ব প্রয়োগ করে।
* **Freeze level:** মার্কেট মূল্যের খুব কাছাকাছি থাকা অর্ডার পরিবর্তন করা যায় না (ব্রোকারের সেটিংস)।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) পজিশনে Stop Loss যোগ করুন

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
        # বর্তমান মূল্য পান
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # বর্তমান মূল্য থেকে 50 pip নিচে SL সেট করুন
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # SL যোগ করতে পজিশন পরিবর্তন করুন
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # 0 TP অপসারণ করে (অপরিবর্তিত রাখতে এর বর্তমান মান পাস করুন)
            price=0         # মার্কেট পজিশনের জন্য ব্যবহৃত হয় না
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss যোগ করা হয়েছে {sl_price:.5f} মূল্যে")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) SL এবং TP উভয়ই পরিবর্তন করুন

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
        # বর্তমান মূল্য পান
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        pip_size = 0.0001
        new_sl = current_bid - (30 * pip_size)  # 30 pip SL
        new_tp = current_bid + (60 * pip_size)  # 60 pip TP (2:1 R:R)

        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=new_sl,
            take_profit=new_tp,
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL/TP পরিবর্তন করা হয়েছে!")
        print(f"  নতুন SL: {new_sl:.5f}")
        print(f"  নতুন TP: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) Stop Loss অপসারণ করুন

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
        # SL অপসারণ করতে 0 সেট করুন
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # SL অপসারণ করুন
            take_profit=0,   # 0 TP অপসারণ করে (অপরিবর্তিত রাখতে এর বর্তমান মান পাস করুন)
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss অপসারণ করা হয়েছে!")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) পেন্ডিং অর্ডারের মূল্য পরিবর্তন করুন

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
        # বর্তমান মূল্য পান
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # নতুন BUY LIMIT মূল্য (বর্তমান মূল্য থেকে 15 pip নিচে)
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # পেন্ডিং অর্ডারের টিকিট
            stop_loss=0,
            take_profit=0,
            price=new_price  # নতুন প্রবেশের মূল্য
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] পেন্ডিং অর্ডারের মূল্য আপডেট করে {new_price:.5f} করা হয়েছে")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) Trailing Stop বাস্তবায়ন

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
            # বর্তমান মূল্য পান
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # নতুন SL গণনা করুন
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # শুধু নতুন SL বেশি হলে আপডেট করুন (BUY-এর জন্য)
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] SL আপডেট করে {new_sl:.5f} করা হয়েছে")
                last_sl = new_sl

            await asyncio.sleep(1)  # প্রতি সেকেন্ডে পরীক্ষা করুন

    except KeyboardInterrupt:
        print("\nTrailing Stop বন্ধ করা হয়েছে")

    finally:
        await account.channel.close()

# মূল্য থেকে 30 pip পিছনে Trailing Stop রাখুন
asyncio.run(trailing_stop(123456, 30))
```

### 6) Break-even Stop Loss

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
        # পজিশনের বিস্তারিত তথ্য পান
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[ERROR] পজিশন #{ticket} পাওয়া যায়নি")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = BUY, 1 = SELL

        # pip-এ লাভ পজিশনের দিকের ওপর নির্ভর করে
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # SL Break-even লেভেলে নিয়ে যান
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # প্রবেশের মূল্যে SL সেট করুন
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAKEVEN] SL প্রবেশের মূল্য {entry_price:.5f}-এ স্থানান্তর করা হয়েছে")
            print(f"  বর্তমান লাভ: {profit_pips:.1f} pip")
        else:
            print(f"[WAITING] লাভ {profit_pips:.1f} pip < trigger {breakeven_trigger_pips} pip")

    finally:
        await account.channel.close()

# লাভ 20 pip-এ পৌঁছালে Break-even লেভেলে নিয়ে যান
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 আরও দেখুন

* [OrderSend](./order_send.md) - পজিশন খুলুন
* [OrderClose](./order_close.md) - পজিশন বন্ধ করুন
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - পজিশনের বিস্তারিত তথ্য পান
