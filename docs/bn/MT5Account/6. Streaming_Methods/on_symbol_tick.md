# রিয়েল-টাইমে সিম্বলের Tick স্ট্রিম করা

> **Request:** নির্দিষ্ট সিম্বলগুলোর রিয়েল-টাইম Tick ডেটায় সাবস্ক্রাইব করা।

**API সম্পর্কিত তথ্য:**

* **Python API:** `MT5Account.on_symbol_tick(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC service:** `mt5_term_api.SubscriptionService`
* **Proto সংজ্ঞা:** `OnSymbolTick` (`mt5-term-api-subscriptions.proto`-এ সংজ্ঞায়িত)

### RPC

* **service:** `mt5_term_api.SubscriptionService`
* **method:** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **নিম্ন-স্তরের client (জেনারেট করা):** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 শুধু প্রয়োজনীয় তথ্য

* **এটি কী।** নির্দিষ্ট সিম্বলগুলোর মূল্যের Tick-এর রিয়েল-টাইম স্ট্রিম।
* **কেন এটি প্রয়োজন।** লাইভ মূল্য পর্যবেক্ষণ করতে, Tick-ভিত্তিক কৌশল বাস্তবায়ন করতে এবং মার্কেটের গতিবিধি ট্র্যাক করতে।
* **উচ্চ ফ্রিকোয়েন্সি।** সক্রিয় ট্রেডিংয়ের সময় প্রতি সেকেন্ডে অনেক আপডেট তৈরি করতে পারে।

---

## 🎯 উদ্দেশ্য

এটি ব্যবহার করুন:

* সিম্বলগুলোর রিয়েল-টাইম মূল্য পরিবর্তন পর্যবেক্ষণ করতে
* Tick-ভিত্তিক ট্রেডিং কৌশল বাস্তবায়ন করতে
* রিয়েল-টাইমে Bid/Ask Spread ট্র্যাক করতে
* লাইভ মূল্যের ড্যাশবোর্ড তৈরি করতে
* মূল্যের গতিবিধি তাৎক্ষণিকভাবে শনাক্ত করতে
* বিশ্লেষণের জন্য Tick ডেটা সংগ্রহ করতে

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_symbol_tick(
        self,
        symbols: list[str],
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        নির্দিষ্ট সিম্বলগুলোর রিয়েল-টাইম Tick ডেটায় সাবস্ক্রাইব করে।

        Yields:
            OnSymbolTickData: Tick ডেটার response-এর async স্ট্রিম।
        """
```

**Request message:**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // সাবস্ক্রাইব করার জন্য সিম্বলের তালিকা
}
```

---

## 🔽 ইনপুট

| parameter | type | বিবরণ |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols` | `list[str]` | সাবস্ক্রাইব করার জন্য সিম্বলের নাম (যেমন, ["EURUSD", "GBPUSD"]) |
| `cancellation_event` | `Optional[asyncio.Event]` | স্ট্রিমিং বাতিল করার জন্য event (ঐচ্ছিক) |

---

## ⬆️ আউটপুট - Async Generator

একটি async generator ফেরত দেয়, যা `OnSymbolTickData` object yield করে।

**OnSymbolTickData-এর field-সমূহ:**

| field | type | বিবরণ |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick` | `MrpcSubscriptionMqlTick` | Tick ডেটা (নিচে দেখুন) |
| `terminal_instance_guid_id` | `str` | টার্মিনাল instance-এর identifier |

**MrpcSubscriptionMqlTick-এর field-সমূহ:**

| field | type | বিবরণ |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol` | `str` | সিম্বলের নাম |
| `time` | `google.protobuf.Timestamp` | সর্বশেষ মূল্য আপডেটের সময় |
| `time_msc` | `int64` | সর্বশেষ মূল্য আপডেটের সময় (মিলিসেকেন্ডে) |
| `bid` | `float64` | বর্তমান Bid মূল্য |
| `ask` | `float64` | বর্তমান Ask মূল্য |
| `last` | `float64` | সর্বশেষ Deal-এর মূল্য (Last) |
| `volume` | `uint64` | বর্তমান Last মূল্যের ভলিউম |
| `volume_real` | `float64` | বর্তমান Last মূল্যের প্রকৃত ভলিউম |
| `flags` | `uint32` | Tick flags (BUY/SELL নির্দেশক) |

---

## 📚 টিউটোরিয়াল

উদাহরণসহ প্রতিটি লাইনের বিস্তারিত ব্যাখ্যার জন্য দেখুন:

**[OnSymbolTick - এটি কীভাবে কাজ করে](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 নোট ও পরামর্শ

* **স্বয়ংক্রিয় পুনঃসংযোগ:** সব `MT5Account` স্ট্রিমিং method-ে সাময়িক gRPC error-এর বিরুদ্ধে বিল্ট-ইন সুরক্ষা রয়েছে, যা `execute_stream_with_reconnect`-এর মাধ্যমে স্বয়ংক্রিয়ভাবে পুনঃসংযোগ স্থাপন করে।
* **Async generator:** method-টি একটি async generator ফেরত দেয় - ডেটা গ্রহণ করতে `async for` ব্যবহার করুন।
* **একাধিক সিম্বল:** একটি স্ট্রিমেই একাধিক সিম্বলে সাবস্ক্রাইব করতে পারেন।
* **বাতিলকরণ:** একটি `asyncio.Event` পাস করুন এবং সুশৃঙ্খলভাবে স্ট্রিম বন্ধ করতে `event.set()` কল করুন।
* **উচ্চ ফ্রিকোয়েন্সি:** Tick স্ট্রিমের ফ্রিকোয়েন্সি অনেক বেশি হতে পারে - নিশ্চিত করুন যে আপনার ডেটা প্রসেসিং দক্ষতার সঙ্গে সম্পন্ন হচ্ছে।
* **Resource management:** কাজ শেষ হলে resource মুক্ত করতে সবসময় স্ট্রিম বাতিল করুন।
* **Error handling:** error-গুলো exception হিসেবে raise করা হয় - error handling-এর জন্য try/except ব্যবহার করুন।
* **UUID handling:** টার্মিনাল instance-এর UUID প্রদান করা না হলে সার্ভার স্বয়ংক্রিয়ভাবে এটি তৈরি করে।
  সরাসরি নিয়ন্ত্রণের জন্য (যেমন, স্ট্রিমিং পরিস্থিতিতে), constructor-এ `id_=uuid4()` পাস করুন।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) EURUSD-এর লাইভ Tick পর্যবেক্ষণ করুন

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_ticks():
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
        # EURUSD-এর Tick-এ সাবস্ক্রাইব করুন
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("Tick স্ট্রিম বন্ধ করা হচ্ছে...")

    finally:
        await account.channel.close()

# চালান
asyncio.run(monitor_ticks())
```

### 2) বাতিলকরণের সুবিধাসহ একাধিক সিম্বল পর্যবেক্ষণ করুন

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_multiple_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # বাতিলকরণের event তৈরি করুন
    cancel_event = asyncio.Event()

    # 30 সেকেন্ড পরে বন্ধ করুন
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\nস্ট্রিম বন্ধ করা হচ্ছে...")

    try:
        # স্বয়ংক্রিয় বাতিলকরণের task শুরু করুন
        cancel_task = asyncio.create_task(auto_cancel())

        # একাধিক সিম্বলে সাবস্ক্রাইব করুন
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # 4 ডিজিটের কারেন্সি পেয়ারের জন্য

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={spread_pips:.1f} pip")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3) Bid-Ask Spread-এর পরিসংখ্যান ট্র্যাক করুন

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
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
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # 60 সেকেন্ড পরে বন্ধ করুন
        stop_task = asyncio.create_task(stop_after_duration(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        await stop_task

        # পরিসংখ্যান প্রদর্শন করুন
        print("\n=== Spread-এর পরিসংখ্যান ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  প্রাপ্ত Tick: {len(spread_list)}")
            print(f"  গড় Spread: {avg_spread * 10000:.1f} pip")
            print(f"  সর্বনিম্ন Spread: {min_spread * 10000:.1f} pip")
            print(f"  সর্বাধিক Spread: {max_spread * 10000:.1f} pip")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) মূল্য অ্যালার্ট সিস্টেম

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def price_alert_system():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # মূল্য অ্যালার্ট সেট করুন
    alerts = {
        "EURUSD": {"above": 1.1000, "below": 1.0900},
        "GBPUSD": {"above": 1.2700, "below": 1.2500},
    }

    triggered = set()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=list(alerts.keys())
        ):
            tick = tick_data.symbol_tick
            symbol = tick.symbol

            if symbol not in alerts:
                continue

            # ঊর্ধ্বসীমা অতিক্রম করেছে কি না পরীক্ষা করুন
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} Bid {tick.bid:.5f} "
                          f"ঊর্ধ্বসীমায় বা তার উপরে রয়েছে {alerts[symbol]['above']:.5f}")
                    triggered.add(alert_key)

            # নিম্নসীমা অতিক্রম করেছে কি না পরীক্ষা করুন
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} Bid {tick.bid:.5f} "
                          f"নিম্নসীমায় বা তার নিচে রয়েছে {alerts[symbol]['below']:.5f}")
                    triggered.add(alert_key)

            # সব অ্যালার্ট trigger হলে বন্ধ করুন
            if len(triggered) == len(alerts) * 2:
                print("\nসব অ্যালার্ট trigger হয়েছে। বন্ধ করা হচ্ছে...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) রিয়েল-টাইম Tick ডেটা CSV ফাইলে লগ করা

```python
import asyncio
import csv
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticks_to_csv():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    # 5 মিনিট পরে বন্ধ করুন
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # CSV ফাইল খুলুন
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['Timestamp', 'Symbol', 'Bid', 'Ask', 'Last', 'Volume'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # CSV-তে লিখুন
                writer.writerow([
                    datetime.fromtimestamp(tick.time_msc / 1000).isoformat(),
                    tick.symbol,
                    tick.bid,
                    tick.ask,
                    tick.last,
                    tick.volume_real
                ])

                tick_count += 1

                if tick_count % 100 == 0:
                    print(f"{tick_count}টি Tick লগ করা হয়েছে...")
                    csvfile.flush()  # ডেটা ডিস্কে লিখুন

        await stop_task
        print(f"\nমোট লগ করা Tick: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) Task ব্যবহার করে একই সময়ে Tick পর্যবেক্ষণ

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """EURUSD-এর Tick প্রসেস করুন"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # আউটপুটের হার সীমিত করুন

async def process_gbpusd_ticks(account):
    """GBPUSD-এর Tick প্রসেস করুন"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # আউটপুটের হার সীমিত করুন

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

    try:
        # একই সময়ে একাধিক স্ট্রিম চালান
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\nস্ট্রিমগুলো বন্ধ করা হচ্ছে...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 আরও দেখুন

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - বর্তমান Tick-এর snapshot পান (একবার)
* [OnTrade](./on_trade.md) - ট্রেড event স্ট্রিম করুন
* [OnPositionProfit](./on_position_profit.md) - পজিশনের লাভের আপডেট স্ট্রিম করুন
