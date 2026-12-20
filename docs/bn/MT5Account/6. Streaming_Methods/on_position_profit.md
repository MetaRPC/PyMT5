# রিয়েল-টাইমে পজিশনের লাভ/ক্ষতি স্ট্রিম করা

> **Request:** খোলা পজিশনের রিয়েল-টাইম লাভ/ক্ষতির আপডেটে সাবস্ক্রাইব করা।

**API সম্পর্কিত তথ্য:**

* **Python API:** `MT5Account.on_position_profit(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC service:** `mt5_term_api.SubscriptionService`
* **Proto সংজ্ঞা:** `OnPositionProfit` (`mt5-term-api-subscriptions.proto`-এ সংজ্ঞায়িত)

### RPC

* **service:** `mt5_term_api.SubscriptionService`
* **method:** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **নিম্ন-স্তরের client (জেনারেট করা):** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 শুধু প্রয়োজনীয় তথ্য

* **এটি কী।** পজিশনের লাভ/ক্ষতির পর্যায়ক্রমিক আপডেটের স্ট্রিম।
* **কেন এটি প্রয়োজন।** P&L পর্যবেক্ষণ করতে, Stop Loss-এর লজিক বাস্তবায়ন করতে এবং অ্যাকাউন্টের পারফরম্যান্স ট্র্যাক করতে।
* **পর্যায়ক্রমিক আপডেট।** নির্দিষ্ট সময়ের ব্যবধানে আপডেট পাঠানো হয় (যেমন, প্রতি 500ms-এ)।

---

## 🎯 উদ্দেশ্য

এটি ব্যবহার করুন:

* খোলা পজিশনের রিয়েল-টাইম লাভ/ক্ষতি পর্যবেক্ষণ করতে
* ডায়নামিক Stop Loss এবং Take Profit লজিক বাস্তবায়ন করতে
* রিয়েল-টাইমে অ্যাকাউন্টের পারফরম্যান্স ট্র্যাক করতে
* লাভ/ক্ষতির অ্যালার্ট সেট করতে
* রিয়েল-টাইম P&L ড্যাশবোর্ড তৈরি করতে
* পজিশনের পরিবর্তন তাৎক্ষণিকভাবে শনাক্ত করতে

---

## 📚 টিউটোরিয়াল

উদাহরণসহ প্রতিটি লাইনের বিস্তারিত ব্যাখ্যার জন্য দেখুন:

**[OnPositionProfit - এটি কীভাবে কাজ করে](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)**

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_position_profit(
        self,
        interval_ms: int,
        ignore_empty: bool = True,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        খোলা পজিশনের রিয়েল-টাইম লাভের আপডেটে সাবস্ক্রাইব করে।

        Yields:
            OnPositionProfitData: লাভের আপডেটের ডেটা।
        """
```

**Request message:**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // মিলিসেকেন্ডে polling interval
  bool ignore_empty_data = 2;           // কোনো পরিবর্তন নেই এমন frame বাদ দিন (ডিফল্ট: true)
}
```

---

## 🔽 ইনপুট

| parameter | type | বিবরণ |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms` | `int` | সার্ভারে polling করার জন্য মিলিসেকেন্ডে সময়ের ব্যবধান |
| `ignore_empty` | `bool` | কোনো পরিবর্তন নেই এমন frame বাদ দিন (ডিফল্ট: True) |
| `cancellation_event` | `Optional[asyncio.Event]` | স্ট্রিমিং বাতিল করার জন্য event (ঐচ্ছিক) |

---

## ⬆️ আউটপুট - Async Generator

একটি async generator ফেরত দেয়, যা `OnPositionProfitData` object yield করে।

**OnPositionProfitData-এর field-সমূহ:**

| field | type | বিবরণ |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type` | `int` | আপডেটের ধরন |
| `new_positions` | `repeated OnPositionProfitPositionInfo` | নতুন খোলা পজিশন |
| `updated_positions` | `repeated OnPositionProfitPositionInfo` | লাভের পরিবর্তন হয়েছে এমন পজিশন |
| `deleted_positions` | `repeated OnPositionProfitPositionInfo` | বন্ধ হওয়া পজিশন |
| `account_info` | `OnEventAccountInfo` | অ্যাকাউন্টের বর্তমান তথ্য |
| `terminal_instance_guid_id` | `str` | টার্মিনাল instance-এর identifier |

**OnPositionProfitPositionInfo-এর field-সমূহ:**

| field | type | বিবরণ |
| ----------------- | -------- | ---------------------------------------- |
| `index` | `int32` | তালিকায় পজিশনের index |
| `ticket` | `uint64` | পজিশনের টিকিট নম্বর |
| `profit` | `double` | বর্তমান লাভ/ক্ষতি |
| `position_symbol` | `string` | ট্রেডিং সিম্বল |

**OnEventAccountInfo-এর field-সমূহ:**

| field | type | বিবরণ |
| ----------------- | -------- | ---------------------------------------- |
| `balance` | `double` | অ্যাকাউন্টের ব্যালেন্স |
| `equity` | `double` | অ্যাকাউন্টের Equity |
| `profit` | `double` | মোট লাভ |
| `margin` | `double` | ব্যবহৃত মার্জিন |
| `margin_free` | `double` | Free margin |

**পজিশনের ধরন সম্পর্কিত enum (SUB_ENUM_POSITION_TYPE):**

| নাম | মান | বিবরণ |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY` | 0 | BUY পজিশন (long) |
| `SUB_POSITION_TYPE_SELL` | 1 | SELL পজিশন (short) |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# enum-এর মান অ্যাক্সেস করুন
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 নোট ও পরামর্শ

* **স্বয়ংক্রিয় পুনঃসংযোগ:** সব `MT5Account` স্ট্রিমিং method-ে সাময়িক gRPC error-এর বিরুদ্ধে বিল্ট-ইন সুরক্ষা রয়েছে, যা `execute_stream_with_reconnect`-এর মাধ্যমে স্বয়ংক্রিয়ভাবে পুনঃসংযোগ স্থাপন করে।
* **Async generator:** method-টি একটি async generator ফেরত দেয় - ডেটা গ্রহণ করতে `async for` ব্যবহার করুন।
* **Polling interval:** আপনার প্রয়োজন অনুযায়ী সময়ের ব্যবধান নির্বাচন করুন - কম ব্যবধান = আরও ঘন ঘন আপডেট, তবে বেশি লোড।
* **খালি আপডেট উপেক্ষা করা:** কোনো পরিবর্তন না হলে আপডেট বাদ দিতে `ignore_empty=True` সেট করুন (প্রস্তাবিত)।
* **তিনটি তালিকা:** প্রতিটি আপডেটে `new_positions`, `updated_positions` এবং `deleted_positions` থাকে।
* **অ্যাকাউন্টের তথ্য:** প্রতিটি আপডেটে অ্যাকাউন্টের বর্তমান ব্যালেন্স, Equity এবং মার্জিন অন্তর্ভুক্ত থাকে।
* **Resource management:** কাজ শেষ হলে resource মুক্ত করতে সবসময় স্ট্রিম বাতিল করুন।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) সব পজিশনের P&L পর্যবেক্ষণ করুন

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_positions_pnl():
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
        # প্রতি 500ms-এ polling করুন, খালি আপডেট বাদ দিন
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # নতুন পজিশন
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NEW] পজিশন #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # আপডেট হওয়া পজিশন (লাভ পরিবর্তিত হয়েছে)
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[UPDATE] পজিশন #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # বন্ধ হওয়া পজিশন
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[CLOSED] পজিশন #{pos.ticket} ({pos.position_symbol}): "
                          f"চূড়ান্ত P&L={pos.profit:.2f}")

            # অ্যাকাউন্টের সারসংক্ষেপ
            if update.account_info:
                acc = update.account_info
                print(f"[ACCOUNT] ব্যালেন্স={acc.balance:.2f}, "
                      f"Equity={acc.equity:.2f}, লাভ={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("স্ট্রিম বন্ধ করা হচ্ছে...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) রিয়েল-টাইম মোট P&L ড্যাশবোর্ড

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def realtime_pnl_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # সব পজিশন ট্র্যাক করুন
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # নতুন পজিশন যোগ করুন
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # বিদ্যমান পজিশন আপডেট করুন
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # বন্ধ হওয়া পজিশন অপসারণ করুন
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # মোট P&L গণনা করুন
            total_profit = sum(profit for _, profit in positions.values())

            # ড্যাশবোর্ড প্রদর্শন করুন
            print("\033[2J\033[H")  # স্ক্রিন পরিষ্কার করুন
            print("=" * 60)
            print(f"রিয়েল-টাইম P&L ড্যাশবোর্ড")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"ব্যালেন্স:  ${acc.balance:,.2f}")
                print(f"Equity:   ${acc.equity:,.2f}")
                print(f"মার্জিন:   ${acc.margin:,.2f}")
                print(f"Free margin: ${acc.free_margin:,.2f}")
                print(f"লাভ:      ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\nখোলা পজিশন: {len(positions)}")
            print(f"মোট P&L: ${total_profit:,.2f}\n")

            # পৃথক পজিশন প্রদর্শন করুন
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\nড্যাশবোর্ড বন্ধ করা হচ্ছে...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) লাভের লক্ষ্যমাত্রায় স্বয়ংক্রিয় Stop Loss

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def auto_take_profit(target_profit: float = 100.0):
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # লাভের লক্ষ্যমাত্রার জন্য আপডেট হওয়া পজিশন পরীক্ষা করুন
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[TARGET] লাভের লক্ষ্যমাত্রা অর্জিত হয়েছে #{pos.ticket}-এর জন্য: "
                          f"${pos.profit:.2f}")

                    # পজিশন বন্ধ করুন
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # সম্পূর্ণ বন্ধ করুন
                        deviation=20,
                        comment="Auto TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # সফল
                        print(f"[SUCCESS] পজিশন #{pos.ticket} বন্ধ করা হয়েছে")
                    else:
                        print(f"[FAILED] #{pos.ticket} বন্ধ করা যায়নি: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\nস্বয়ংক্রিয় TP বন্ধ করা হচ্ছে...")

    finally:
        await account.channel.close()

# পজিশনের লাভ $100-এ পৌঁছালে বন্ধ করুন
asyncio.run(auto_take_profit(100.0))
```

### 4) ক্ষতির সীমা অতিক্রমের বিরুদ্ধে সুরক্ষা

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def loss_limit_protection(max_loss: float = -50.0):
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # অতিরিক্ত ক্ষতি হয়েছে কি না পরীক্ষা করুন
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[WARNING] ক্ষতির সীমা অতিক্রম করেছে #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # জরুরিভাবে বন্ধ করুন
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # জরুরি অবস্থায় বেশি slippage অনুমোদন করুন
                        comment="Emergency stop"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[EMERGENCY] পজিশন #{pos.ticket} বন্ধ করা হয়েছে")
                    else:
                        print(f"[FAILED] বন্ধ করা যায়নি: {result.error.description}")

    except KeyboardInterrupt:
        print("\nক্ষতির বিরুদ্ধে সুরক্ষা বন্ধ করা হচ্ছে...")

    finally:
        await account.channel.close()

# পজিশনের ক্ষতি $50-এর বেশি হলে বন্ধ করুন
asyncio.run(loss_limit_protection(-50.0))
```

### 5) P&L পরিসংখ্যান ট্র্যাকার

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_pnl_stats(duration_seconds: int = 300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # পরিসংখ্যান সংরক্ষণ
    stats = {}  # ticket -> {max_profit, max_loss, updates_count, symbol}

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # নতুন পজিশন যোগ করুন
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # পরিসংখ্যান আপডেট করুন
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # বন্ধ হওয়া পজিশন চিহ্নিত করুন
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # পরিসংখ্যান প্রদর্শন করুন
        print("\n" + "=" * 70)
        print("P&L পরিসংখ্যান রিপোর্ট")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "CLOSED" if s.get('closed') else "OPEN"
            print(f"\nপজিশন #{ticket} ({s['symbol']}) - {status}")
            print(f"  সর্বাধিক লাভ:   ${s['max_profit']:>10,.2f}")
            print(f"  সর্বাধিক ক্ষতি:  ${s['max_loss']:>10,.2f}")
            print(f"  আপডেট:         {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  চূড়ান্ত P&L:   ${s['final_profit']:>10,.2f}")
            else:
                print(f"  বর্তমান P&L:   ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# 5 মিনিটের জন্য পরিসংখ্যান ট্র্যাক করুন
asyncio.run(track_pnl_stats(300))
```

### 6) অ্যাকাউন্টের মোট লাভের অ্যালার্ট

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def total_profit_alert(target: float = 500.0):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    alerted = False

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            if update.account_info:
                total_profit = update.account_info.profit

                # লক্ষ্যমাত্রা অর্জিত হয়েছে কি না পরীক্ষা করুন
                if total_profit >= target and not alerted:
                    print(f"\n[TARGET REACHED]")
                    print(f"অ্যাকাউন্টের মোট লাভ: ${total_profit:.2f}")
                    print(f"ব্যালেন্স: ${update.account_info.balance:.2f}")
                    print(f"Equity: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # অগ্রগতি প্রদর্শন করুন
                progress = (total_profit / target) * 100
                print(f"\rলাভ: ${total_profit:>8.2f} "
                      f"({progress:>5.1f}% লক্ষ্যমাত্রার)", end="")

    except KeyboardInterrupt:
        print("\nঅ্যালার্ট বন্ধ করা হচ্ছে...")

    finally:
        await account.channel.close()

# মোট লাভ $500-এ পৌঁছালে অ্যালার্ট দিন
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 আরও দেখুন

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - পজিশনের সম্পূর্ণ বিস্তারিত তথ্য পান (snapshot)
* [OrderClose](../5.%20Trading_Operations/order_close.md) - পজিশন বন্ধ করুন
* [OnSymbolTick](./on_symbol_tick.md) - মূল্যের আপডেট স্ট্রিম করুন
* [AccountSummary](../1.%20Account_Information/account_summary.md) - অ্যাকাউন্টের তথ্য পান (snapshot)
