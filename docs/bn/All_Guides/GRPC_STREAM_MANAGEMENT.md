

# gRPC স্ট্রিমিং এবং সাবস্ক্রিপশন পরিচালনা নির্দেশিকা

> **সম্পূর্ণ নির্দেশিকা** — PyMT5-এ রিয়েল-টাইম সাবস্ক্রিপশন নিয়ে কাজ করার পদ্ধতি।

---

এই ডকুমেন্টে আলোচনা করা হয়েছে:

- ✅ মার্কেট ডেটা স্ট্রিমে সঠিকভাবে সাবস্ক্রাইব করার পদ্ধতি
- ✅ রিসোর্স লিক ছাড়াই সাবস্ক্রিপশন বন্ধ করার পদ্ধতি
- ✅ সাধারণ থেকে উন্নত পর্যায় পর্যন্ত প্রচলিত প্যাটার্ন
- ✅ আর্কিটেকচার এবং বিল্ট-ইন সুরক্ষা ব্যবস্থা
- ✅ সমস্যা সমাধান এবং সর্বোত্তম অনুশীলন

---

## সূচিপত্র

1. [দ্রুত শুরু — সাধারণ সাবস্ক্রিপশন](#quick-start-simple-subscription)
2. [উপলভ্য স্ট্রিমিং মেথড](#available-streaming-methods)
3. [সম্পূর্ণ প্যাটার্ন (সাধারণ → উন্নত)](#complete-patterns-simple-advanced)
4. [সমস্যা: স্ট্রিম পরিচালনা কেন জরুরি](#problem-why-streams-need-management)
5. [সমাধান এবং সর্বোত্তম অনুশীলন](#solutions-and-best-practices)
6. [Enum ব্যবহার করে উন্নত উদাহরণ](#advanced-examples-with-enums)
7. [একাধিক সমসাময়িক স্ট্রিম](#multiple-concurrent-streams)
8. [আর্কিটেকচার এবং সুরক্ষা](#architecture-notes)
9. [সমস্যা সমাধান](#troubleshooting-and-async-task-leaks)

---

<a id="quick-start-simple-subscription"></a>

## দ্রুত শুরু — সাধারণ সাবস্ক্রিপশন

### 1️⃣ সবচেয়ে সহজ প্যাটার্ন (স্বয়ংক্রিয় টাইমআউট)

**`asyncio.wait_for` ব্যবহার করুন** — নির্দিষ্ট সময় পার হলে স্ট্রিম স্বয়ংক্রিয়ভাবে বন্ধ হয়ে যাবে:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # সংযোগ সেটআপ
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ ১০ সেকেন্ড ধরে স্ট্রিম চালান — স্বয়ংক্রিয়ভাবে বন্ধ হবে!
    try:
        async def process_ticks():
            tick_count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD", "GBPUSD"]):
                tick_count += 1
                tick = tick_data.symbol_tick
                print(f"[{tick_count}] {tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

                if tick_count >= 10:
                    break

        await asyncio.wait_for(process_ticks(), timeout=10.0)
        print("স্ট্রিম শেষ হয়েছে")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️ সংযোগ বিচ্ছিন্ন করার সময় সতর্কতা: {e}")

asyncio.run(main())
```

**কখন ব্যবহার করবেন:** দ্রুত উদাহরণ, পরীক্ষা এবং স্বল্প সময়ের মনিটরিং সেশনের জন্য।

---

### 2️⃣ ম্যানুয়াল নিয়ন্ত্রণ প্যাটার্ন

**সম্পূর্ণ নিয়ন্ত্রণের জন্য** — কখন স্ট্রিম বন্ধ হবে, তা আপনি নিজেই নির্ধারণ করবেন:

```python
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

    # ✅ বাতিল করার ইভেন্ট তৈরি করুন
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"দাম: {tick.bid:.5f}")

    # ব্যাকগ্রাউন্ডে মনিটরিং শুরু করুন
    monitor_task = asyncio.create_task(monitor_prices())

    # ... অন্যান্য কাজ করুন ...

    # প্রয়োজন হলে স্ট্রিম বন্ধ করুন
    await asyncio.sleep(5)
    cancel_event.set()  # স্ট্রিম বন্ধ করার সংকেত পাঠান
    await asyncio.sleep(0.5)  # স্ট্রিমকে পরিষ্কারভাবে বন্ধ হওয়ার সময় দিন

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️ সংযোগ বিচ্ছিন্ন করার সময় সতর্কতা: {e}")

asyncio.run(main())
```

**কখন ব্যবহার করবেন:** দীর্ঘমেয়াদি মনিটরিং, ব্যাকগ্রাউন্ড সার্ভিস এবং প্রোডাকশন অ্যাপ্লিকেশনের জন্য।

---

<a id="available-streaming-methods"></a>

## উপলভ্য স্ট্রিমিং মেথড

### MT5Account (নিম্ন-স্তরের স্ট্রিম)

সব স্ট্রিমিং মেথড **async generator** রিটার্ন করে, যা ডেটা অবজেক্ট সরবরাহ করে।

| মেথড                                        | বিবরণ                                                     | রিটার্ন টাইপ (async generator)           |
| ------------------------------------------- | --------------------------------------------------------- | ---------------------------------------- |
| `on_symbol_tick()`                          | সিম্বলগুলোর রিয়েল-টাইম মূল্য পরিবর্তন                    | `OnSymbolTickData`                       |
| `on_trade()`                                | ট্রেড-সংক্রান্ত ইভেন্ট (অর্ডার কার্যকর, পরিবর্তন ইত্যাদি) | `OnTradeData`                            |
| `on_position_profit()`                      | পজিশনের P&L আপডেট                                         | `OnPositionProfitData`                   |
| `on_positions_and_pending_orders_tickets()` | অর্ডার ও পজিশনের টিকিট                                    | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()`                    | নিম্ন-স্তরের ট্রেড ট্রানজ্যাকশন ইভেন্ট                    | `OnTradeTransactionData`                 |

**সব মেথডেই পরিষ্কারভাবে বন্ধ করার জন্য `cancellation_event` প্যারামিটার সমর্থিত!**

**ডকুমেন্টেশন:**

- [স্ট্রিমিং মেথডের সারসংক্ষেপ](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**উদাহরণ:**

- `examples/1_lowlevel/03_streaming_methods.py` — নিম্ন-স্তরের স্ট্রিমিং উদাহরণ
- `examples/2_service/05_service_streaming.py` — মধ্য-স্তরের স্ট্রিমিং উদাহরণ

---

<a id="complete-patterns-simple-advanced"></a>

## সম্পূর্ণ প্যাটার্ন (সাধারণ → উন্নত)

### প্যাটার্ন 1: দ্রুত উদাহরণ (৫–১০ সেকেন্ড)

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def quick_stream_example():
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
        # ✅ স্বয়ংক্রিয় টাইমআউট — পরীক্ষার জন্য আদর্শ
        async def process():
            count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
                tick = tick_data.symbol_tick
                count += 1
                print(f"টিক #{count}: {tick.bid:.5f}")

                if count >= 5:
                    break

        await asyncio.wait_for(process(), timeout=10.0)

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️ সংযোগ বিচ্ছিন্ন করার সময় সতর্কতা: {e}")

asyncio.run(quick_stream_example())
# ৫টি টিক পাওয়া গেলে অথবা ১০ সেকেন্ড পার হলে স্বয়ংক্রিয়ভাবে বন্ধ হবে ✅
```

---

### প্যাটার্ন 2: ইভেন্টের সংখ্যা সীমিত রেখে স্ট্রিমিং

```python
async def event_limited_streaming():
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
    max_events = 100
    count = 0

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            tick = tick_data.symbol_tick
            print(f"[{count}] {tick.symbol}: {tick.bid:.5f}")

            if count >= max_events:
                print(f"সর্বোচ্চ ইভেন্ট সংখ্যা ({max_events}) পূর্ণ হয়েছে — স্ট্রিম বন্ধ করা হচ্ছে")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # স্ট্রিমকে পরিষ্কারভাবে বন্ধ হওয়ার জন্য অপেক্ষা করুন
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️ সংযোগ বিচ্ছিন্ন করার সময় সতর্কতা: {e}")

asyncio.run(event_limited_streaming())
```

---

### প্যাটার্ন 3: নির্দিষ্ট শর্তের ভিত্তিতে বন্ধ করা

```python
async def condition_based_stop():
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

    try:
        # ✅ নির্দিষ্ট শর্ত পূরণ হলে স্ট্রিম বন্ধ করুন
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"দাম: {tick.bid:.5f}")

            # দাম নির্ধারিত সীমা অতিক্রম করলে বন্ধ করুন
            if tick.bid > 1.10000:
                print("লক্ষ্যমাত্রার দাম পৌঁছে গেছে!")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️ সংযোগ বিচ্ছিন্ন করার সময় সতর্কতা: {e}")

asyncio.run(condition_based_stop())
```

---

### প্যাটার্ন 4: ম্যানুয়াল নিয়ন্ত্রণসহ ব্যাকগ্রাউন্ড সার্ভিস

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """ব্যাকগ্রাউন্ডে মনিটরিং শুরু করুন"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """অভ্যন্তরীণ মনিটরিং লুপ"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """প্রতিটি টিক প্রসেস করুন"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # এখানে আপনার লজিক যুক্ত করুন...

    async def stop(self):
        """নিরাপদভাবে মনিটরিং বন্ধ করুন"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # পরিষ্কার হওয়ার জন্য সময় দিন
            await self.task


# ব্যবহার:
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

    monitor = PriceMonitor(account)
    await monitor.start(["EURUSD", "GBPUSD"])

    print("মনিটরিং চলছে... বন্ধ করতে Ctrl+C চাপুন")
    await asyncio.sleep(30)  # ৩০ সেকেন্ড মনিটর করুন

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️ সংযোগ বিচ্ছিন্ন করার সময় সতর্কতা: {e}")

asyncio.run(main())
```

---

<a id="problem-why-streams-need-management"></a>

## সমস্যা: স্ট্রিম পরিচালনা কেন জরুরি

PyMT5-এ gRPC স্ট্রিমিং নিয়ে কাজ করার সময় স্ট্রিমের জীবনচক্র (lifecycle) বোঝা অত্যন্ত গুরুত্বপূর্ণ।

**স্ট্রিম সাবস্ক্রিপশন** (`on_symbol_tick`, `on_trade` ইত্যাদি) হলো সক্রিয় async task, যেগুলোর সঙ্গে নেটওয়ার্ক সংযোগ থাকে। স্পষ্টভাবে বন্ধ না করা পর্যন্ত এগুলো চলতে থাকে।

---

## সমস্যার ব্যাখ্যা

### যথাযথভাবে পরিষ্কার না করলে কী ঘটে

```python
# ❌ ভুল: স্ট্রিম অনির্দিষ্টকাল চলতে থাকে
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"টিক: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ সমস্যা: স্ট্রিম ব্যাকগ্রাউন্ডে চলতে থাকে!
                   # ❌ সমস্যা: gRPC সংযোগ বন্ধ হয় না!

    # ❌ স্ট্রিম রিসোর্স ব্যবহার করতে থাকে
    # ❌ নেটওয়ার্ক সংযোগ খোলা থাকে
    # ❌ মেমোরি ধীরে ধীরে জমতে থাকে
```

**ফলাফল:**

- ব্যাকগ্রাউন্ড async task রিসোর্স ব্যবহার করতে থাকে।
- MT5 টার্মিনাল আপডেট পাঠাতে থাকে।
- **Async task leak** — event loop-এ একের পর এক task জমতে থাকে।
- নেটওয়ার্ক সংযোগ খোলা থাকে।
- একাধিক পরিত্যক্ত স্ট্রিম তৈরি হলে **গুরুতর রিসোর্স লিক** হতে পারে।

---

<a id="solutions-and-best-practices"></a>

## সমাধান এবং সর্বোত্তম অনুশীলন

## সমাধান 1: সবসময় `cancellation_event` ব্যবহার করুন ✅

### প্যাটার্ন 1: শুরুতেই cancellation_event তৈরি করুন

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ অত্যন্ত গুরুত্বপূর্ণ: বাতিল করার ইভেন্ট তৈরি করুন
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ স্ট্রিমে ইভেন্টটি পাঠান
        ):
            tick = tick_data.symbol_tick
            print(f"দাম: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ সঠিক পদ্ধতি: বন্ধ করার সংকেত পাঠান
                break

    finally:
        # ✅ অত্যন্ত গুরুত্বপূর্ণ: স্ট্রিম পরিষ্কার হওয়ার জন্য সময় দিন
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️ সংযোগ বিচ্ছিন্ন করার সময় সতর্কতা: {e}")

asyncio.run(proper_cancellation())
```

### প্যাটার্ন 2: asyncio.wait_for দিয়ে টাইমআউট নির্ধারণ

```python
async def timeout_pattern():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async def stream_with_limit():
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                print(f"দাম: {tick_data.symbol_tick.bid:.5f}")

        # ✅ ৩০ সেকেন্ড পর স্বয়ংক্রিয়ভাবে বন্ধ হবে
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("স্ট্রিমের নির্ধারিত সময়সীমা শেষ হয়েছে")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️ সংযোগ বিচ্ছিন্ন করার সময় সতর্কতা: {e}")

asyncio.run(timeout_pattern())
```

---

## সমাধান 2: সবসময় finally ব্লকে পরিষ্কার করার কাজ সম্পন্ন করুন ✅

**অত্যন্ত গুরুত্বপূর্ণ:** সবসময় সংযোগ বিচ্ছিন্ন করুন এবং স্ট্রিম পরিষ্কার হওয়ার জন্য অপেক্ষা করুন।

### ✅ সঠিক পদ্ধতি — যথাযথ Cleanup

```python
async def proper_cleanup():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # ডেটা প্রসেস করুন...
            pass

    finally:
        # ✅ অত্যন্ত গুরুত্বপূর্ণ: সঠিক Cleanup-এর ধাপগুলো অনুসরণ করুন

        # ধাপ ১: সব স্ট্রিম বন্ধ করার সংকেত পাঠান
        cancel_event.set()

        # ধাপ ২: নিরাপদে Cleanup সম্পন্ন হওয়ার জন্য অপেক্ষা করুন (০.৫–১.০ সেকেন্ড)
        await asyncio.sleep(0.5)

        # ধাপ ৩: gRPC channel বন্ধ করুন
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️ সংযোগ বিচ্ছিন্ন করার সময় সতর্কতা: {e}")

asyncio.run(proper_cleanup())
```

---

## স্ট্রিমিংয়ের সাধারণ ভুল

### ❌ ভুল 1: Cancellation Event ব্যবহার না করা

```python
# ❌ ভুল: স্ট্রিম নিরাপদে বন্ধ করার কোনো উপায় নেই
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # বন্ধ করতে চাইলে — নিরাপদে বন্ধ করার কোনো উপায় নেই!
```

**সমাধান:**

```python
# ✅ সঠিক: যেকোনো সময় নিরাপদে বন্ধ করা যাবে
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # এখন স্ট্রিম বন্ধ করতে cancel_event.set() কল করা যাবে
```

---

### ❌ ভুল 2: Cleanup না করে break ব্যবহার করা

```python
# ❌ ভুল: break রিসোর্স Cleanup করে না
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ স্ট্রিম তখনও চলতে থাকে!

    # ❌ কোনো Cleanup নেই — রিসোর্স লিক হয়!
```

**সমাধান:**

```python
# ✅ সঠিক: finally ব্লকে যথাযথ Cleanup
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            if some_condition:
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # ✅ Cleanup-এর জন্য সময় দিন
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️ সংযোগ বিচ্ছিন্ন করার সময় সতর্কতা: {e}")
```

---

### ❌ ভুল 3: Disconnect না করা

```python
# ❌ ভুল: Channel কখনো বন্ধ হয় না
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # প্রসেস করুন...
        pass

    # ❌ Disconnect করতে ভুলে গেছেন — সংযোগ লিক হচ্ছে!
```

**সমাধান:**

```python
# ✅ সঠিক: finally ব্লকে সবসময় Disconnect করুন
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # প্রসেস করুন...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ অত্যন্ত গুরুত্বপূর্ণ: gRPC channel বন্ধ করে
```

---

<a id="advanced-examples-with-enums"></a>

## Enum ব্যবহার করে উন্নত উদাহরণ

### উদাহরণ 1: Type অনুযায়ী Trade Event ফিল্টার করা

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    protobuf enum ব্যবহার করে ট্রেড ইভেন্ট পর্যবেক্ষণ এবং Type অনুযায়ী ফিল্টার করুন।
    SUB_ENUM_TRADE_TRANSACTION_TYPE নিয়ে কাজ করার পদ্ধতি দেখানো হয়েছে।
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ ফিল্টার করার জন্য protobuf enum ব্যবহার
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("ট্রেড ট্রানজ্যাকশন পর্যবেক্ষণ করা হচ্ছে (Type অনুযায়ী ফিল্টার করা)...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ enum ব্যবহার করে ট্রানজ্যাকশনের Type অনুযায়ী ফিল্টার
                if tx.type == ORDER_ADD:
                    print(f"[নতুন অর্ডার] টিকিট={tx.order_ticket}, সিম্বল={tx.symbol}, "
                          f"মূল্য={tx.price:.5f}, ভলিউম={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[অর্ডার মুছে ফেলা হয়েছে] টিকিট={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[নতুন ডিল] ডিল={tx.deal_ticket}, অর্ডার={tx.order_ticket}, "
                          f"সিম্বল={tx.symbol}, মূল্য={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️ সংযোগ বিচ্ছিন্ন করার সময় সতর্কতা: {e}")

asyncio.run(filter_trade_events())
```

---

### উদাহরণ 2: Profit অনুযায়ী Position সাজানো এবং ফিল্টার করা

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    পজিশনের Profit পর্যবেক্ষণ করুন এবং P&L অনুযায়ী সাজান।
    স্ট্রিমিংয়ের মাধ্যমে উন্নত ডেটা প্রসেসিং দেখানো হয়েছে।
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("পজিশন পর্যবেক্ষণ করা হচ্ছে (Profit অনুযায়ী সাজানো)...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ আপডেট হওয়া সব পজিশন সংগ্রহ করুন
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ Profit অনুযায়ী সাজান (অধিক থেকে কম — লাভজনকগুলো আগে)
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[আপডেট] মোট পজিশন: {len(positions_sorted)}")
            print(f"{'সিম্বল':<10} {'টিকিট':<10} {'মুনাফা':<12} {'অবস্থা':<10}")
            print("-" * 60)

            # ✅ শীর্ষ ৫টি লাভজনক এবং শীর্ষ ৫টি লোকসানি পজিশন দেখান
            for pos in positions_sorted[:5]:  # শীর্ষ ৫টি লাভজনক পজিশন
                status = "✅ লাভ" if pos.profit > 0 else "❌ লোকসান"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... মাঝের পজিশনগুলো দেখানো হয়নি ...")

            for pos in positions_sorted[-5:]:  # শীর্ষ ৫টি লোকসানি পজিশন
                status = "✅ লাভ" if pos.profit > 0 else "❌ লোকসান"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ পরিসংখ্যান গণনা করুন
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"মোট P&L: {total_profit:+.2f} | লাভজনক: {winners} | লোকসানি: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️ সংযোগ বিচ্ছিন্ন করার সময় সতর্কতা: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### উদাহরণ 3: State এবং Type অনুযায়ী Order ফিল্টার করা

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    ট্রেড ইভেন্ট পর্যবেক্ষণ করুন এবং State ও Type অনুযায়ী Order ফিল্টার করুন।
    একাধিক enum ব্যবহার করে জটিল ফিল্টারিং দেখানো হয়েছে।
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ ফিল্টার করার জন্য enum মান নির্ধারণ করুন
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("Pending Order পর্যবেক্ষণ করা হচ্ছে (State অনুযায়ী ফিল্টার করা)...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ নতুন Order প্রসেস করুন — শুধু Pending Limit Order ফিল্টার করুন
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[নতুন Pending] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"ভলিউম={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ State পরিবর্তিত হওয়া Order প্রসেস করুন — শুধু Filled বা Canceled দেখান
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[সম্পন্ন] অর্ডার #{current.ticket} সম্পন্ন হয়েছে: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[বাতিল] অর্ডার #{current.ticket} বাতিল করা হয়েছে: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️ সংযোগ বিচ্ছিন্ন করার সময় সতর্কতা: {e}")

asyncio.run(filter_orders_by_state())
```

---

### উদাহরণ 4: একাধিক Symbol-এর Tick একত্র করা এবং Spread অনুযায়ী সাজানো

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    একাধিক Symbol থেকে Tick একত্র করুন এবং Spread অনুযায়ী সাজান।
    একাধিক Symbol নিয়ে উন্নত ডেটা প্রসেসিং দেখানো হয়েছে।
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ প্রতিটি Symbol-এর সর্বশেষ Tick সংরক্ষণ করুন
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"{len(symbols)}টি Symbol পর্যবেক্ষণ করা হচ্ছে, Spread অনুযায়ী সাজানো হচ্ছে...")
        print("-" * 80)

        update_interval = 5  # প্রতি ৫টি Tick পর সাজানো ফলাফল দেখান
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ Symbol-এর সর্বশেষ Tick আপডেট করুন
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ প্রতি N সংখ্যক Tick পর সাজানো সারসংক্ষেপ দেখান
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] Tick সারসংক্ষেপ (Spread অনুযায়ী সাজানো):")
                print("-" * 80)
                print(f"{'ক্রম':<6} {'সিম্বল':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'টিক':<8}")
                print("-" * 80)

                # ✅ Spread গণনা করে সাজান
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # Spread অনুযায়ী সাজান (ঊর্ধ্বক্রমে — সবচেয়ে কম Spread আগে)
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ সাজানো ফলাফল দেখান
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # 4-digit পেয়ারের জন্য
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"মোট প্রাপ্ত Tick: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️ সংযোগ বিচ্ছিন্ন করার সময় সতর্কতা: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

<a id="multiple-concurrent-streams"></a>

## একাধিক সমসাময়িক স্ট্রিম

### উদাহরণ: একই সময়ে একাধিক স্ট্রিম চালানো

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    একই সময়ে একাধিক স্ট্রিমিং মেথড চালান।
    একাধিক স্ট্রিম সঠিকভাবে পরিচালনার পদ্ধতি দেখানো হয়েছে।
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ সব স্ট্রিমের জন্য একটি cancellation event
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """Tick ডেটা পর্যবেক্ষণ করুন"""
        try:
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick
                print(f"[টিক] {tick.symbol}: {tick.bid:.5f}")
        except Exception as e:
            print(f"[টিক ত্রুটি] {e}")

    async def stream_trades():
        """ট্রেড ইভেন্ট পর্যবেক্ষণ করুন"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[ট্রেড] ইভেন্ট পাওয়া গেছে: {trade_data.type}")
        except Exception as e:
            print(f"[ট্রেড ত্রুটি] {e}")

    async def stream_profits():
        """পজিশনের Profit পর্যবেক্ষণ করুন"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[মুনাফা] {total_positions}টি পজিশন আপডেট হয়েছে")
        except Exception as e:
            print(f"[মুনাফা ত্রুটি] {e}")

    async def auto_stop(duration: float):
        """নির্ধারিত সময় পর স্বয়ংক্রিয়ভাবে বন্ধ করুন"""
        await asyncio.sleep(duration)
        print(f"\n[বন্ধ] {duration} সেকেন্ড পর স্বয়ংক্রিয়ভাবে বন্ধ করা হচ্ছে...")
        cancel_event.set()

    try:
        print("একাধিক সমসাময়িক স্ট্রিম শুরু হচ্ছে...")
        print("-" * 60)

        # ✅ সব স্ট্রিম একই সময়ে চালান
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # ৩০ সেকেন্ড পর সব স্ট্রিম বন্ধ করুন
        )

    finally:
        # ✅ cancellation event সেট করা নিশ্চিত করুন
        cancel_event.set()

        # ✅ সব স্ট্রিমের Cleanup সম্পন্ন হওয়ার জন্য অপেক্ষা করুন
        await asyncio.sleep(0.5)

        # ✅ Disconnect করুন (এতে channel বন্ধ হবে)
        try:
            await account.disconnect()
            print("[সম্পন্ন] সব স্ট্রিম নিরাপদে বন্ধ হয়েছে")
        except Exception as e:
            print(f"⚠️ সংযোগ বিচ্ছিন্ন করার সময় সতর্কতা: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

<a id="architecture-notes"></a>

## আর্কিটেকচার নোট

### MT5Account-এ Python Streaming যেভাবে কাজ করে

**🔑 অত্যন্ত গুরুত্বপূর্ণ বিষয়:**

**সব স্ট্রিমিং মেথডই** (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction`, `on_positions_and_pending_orders_tickets`) অভ্যন্তরীণভাবে **একই গোপন মেকানিজম** ব্যবহার করে: `execute_stream_with_reconnect`।

এ কারণেই:

- while loop-এর আচরণ **সব** স্ট্রিমিং অপারেশনের ক্ষেত্রে প্রযোজ্য।
- `cancellation_event` মেকানিজম **সব** স্ট্রিমিং মেথডের জন্য প্রয়োজনীয়।
- রিসোর্স Cleanup-এর নিয়ম **সব** স্ট্রিমিং অপারেশনের জন্য একই।

**ব্যবহারকারীরা সরাসরি এই প্রক্রিয়াটি দেখতে পান না** — আপনি যখন `account.on_symbol_tick()` কল করেন, তখন অভ্যন্তরীণভাবে এটি `execute_stream_with_reconnect` কল করে, যার মধ্যে অসীম পুনঃসংযোগ লুপ রয়েছে।

**ডেটা প্রবাহ:**

```
ব্যবহারকারীর কোড (async for loop)
    ↓
Async generator (ডেটা সরবরাহ করে)
    ↓
execute_stream_with_reconnect (ব্যাকগ্রাউন্ড async task)
    ↓
gRPC ClientStream
    ↓
নেটওয়ার্ক (MT5 টার্মিনালের দিকে)
```

**Cancellation কীভাবে ছড়িয়ে পড়ে:**

```
ব্যবহারকারীর কোড → cancellation_event → async generator → gRPC call → Network
```

**আপনি যখন `cancellation_event` সেট করেন:**

1. ব্যবহারকারী নিজের কোডে `cancel_event.set()` কল করেন।
2. পরবর্তী iteration-এ while loop শর্ত পরীক্ষা করে:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
       # .set() কল করার পর → উভয় শর্ত False → লুপ বন্ধ হয়ে যায়
   ```
3. বর্তমান iteration শেষ হয় (`async for` সর্বশেষ ডেটা সরবরাহ করে)।
4. `finally` ব্লক কার্যকর হয় → `stream.cancel()` gRPC stream বন্ধ করে ✅
5. লুপ বন্ধ হয় (নতুন কোনো স্ট্রিম তৈরি হয় না)।
6. নেটওয়ার্ক সংযোগ বন্ধ হয়।
7. রিসোর্স মুক্ত হয় ✅

**মূল বিষয়:** while loop প্রতিটি iteration-এ `cancellation_event.is_set()` পরীক্ষা করে। `.set()` কল করলে বর্তমান স্ট্রিম শেষ হওয়ার পর লুপ থেকে বেরিয়ে আসে।

### MT5Account Cleanup মেকানিজম

⚠️ **গুরুত্বপূর্ণ:** এই মেকানিজমটি **সব স্ট্রিমিং মেথডের অভ্যন্তরীণ অংশ**। আপনি যখন যেকোনো স্ট্রিমিং মেথড (`on_symbol_tick`, `on_trade` ইত্যাদি) কল করেন, তখন পর্দার আড়ালে আসলে `execute_stream_with_reconnect` ব্যবহার করা হয়।

`execute_stream_with_reconnect` মেথডে স্বয়ংক্রিয় স্ট্রিম Cleanup-সহ বিল্ট-ইন পুনঃসংযোগ লজিক রয়েছে:

```python
# MT5Account-এর অভ্যন্তরীণ বাস্তব কাঠামো
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ অত্যন্ত গুরুত্বপূর্ণ: অসীম পুনঃসংযোগ লুপ
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # ব্যবহারকারীকে ডেটা সরবরাহ করুন
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # নেটওয়ার্ক ত্রুটি → পুনঃসংযোগের চেষ্টা
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ সবসময় বর্তমান gRPC stream বন্ধ করে

        # পুনঃসংযোগের লজিক
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ লুপ চলতে থাকে → নতুন স্ট্রিম তৈরি হয়
        else:
            break  # শুধু এখানেই লুপ থেকে বের হয়
```

**এর অর্থ কী:**

✅ **যা এটি করে:**

- `finally` ব্লকের মাধ্যমে স্বয়ংক্রিয়ভাবে বর্তমান gRPC stream বন্ধ করে।
- স্বয়ংক্রিয় পুনঃসংযোগের মাধ্যমে নেটওয়ার্ক ত্রুটি সামাল দেয়।
- প্রতিটি পৃথক স্ট্রিমের রিসোর্স Cleanup করে।

⚠️ **যা এটি করে না:**

- `cancellation_event` ছাড়া **পুনঃসংযোগ লুপ বন্ধ করে না**।
- নতুন স্ট্রিম তৈরি হওয়া **প্রতিরোধ করে না**।

**গুরুত্বপূর্ণ বিষয়:**

```python
# ❌ cancellation_event ছাড়া:
async for tick in account.on_symbol_tick(["EURUSD"]):  # কোনো cancellation_event নেই!
    if count >= 10:
        break  # ব্যবহারকারী break করেন → বর্তমান স্ট্রিম বন্ধ হয় ✅
                # কিন্তু while loop চলতে থাকে → নতুন স্ট্রিম তৈরি করে ❌
                # → লিক: অনাথ স্ট্রিম চলতে থাকে

# ✅ cancellation_event ব্যবহার করে:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # while loop বন্ধ করে ✅
        break               # বর্তমান স্ট্রিম বন্ধ হয় ✅
                            # → পরিষ্কার সমাপ্তি: নতুন কোনো স্ট্রিম তৈরি হয় না
```

**সারকথা:**

- ✅ `stream.cancel()` **বর্তমান** স্ট্রিমের Cleanup করে।
- ❌ শুধু `cancellation_event.set()`-ই **পুনঃসংযোগের while loop** বন্ধ করে।
- 🔑 **যেভাবে কাজ করে:** `while cancellation_event is None or not cancellation_event.is_set()` প্রতিটি iteration-এ শর্ত পরীক্ষা করে।
- 🔴 **`cancellation_event` ছাড়া** → while-এর শর্ত সবসময় True → লুপ অনির্দিষ্টকাল চলে → **লিক**।
- 🔴 **`cancellation_event` আছে, কিন্তু `.set()` করা হয়নি** → while-এর শর্ত True-ই থাকে → লুপ অনির্দিষ্টকাল চলে → **লিক**।
- ✅ **`cancellation_event.set()` ব্যবহার করলে** → while-এর শর্ত False হয় → লুপ বন্ধ হয় → **পরিষ্কার সমাপ্তি**।
- ✅ **gRPC সংযোগের রিসোর্স মুক্ত করতে `disconnect()` কল করতেই হবে** (এটি channel বন্ধ করে)।

---

## সুপারিশ

### ✅ যা করবেন (DO):

1. স্ট্রিমিং মেথডের সঙ্গে সবসময় `cancellation_event` ব্যবহার করুন।
2. বের হওয়ার আগে সবসময় `cancel_event.set()` কল করুন।
3. Cleanup-এর জন্য সবসময় `try/finally` ব্লক ব্যবহার করুন।
4. `cancellation_event` সেট করার পর সবসময় ০.৫–১.০ সেকেন্ড অপেক্ষা করুন।
5. `finally` ব্লকে সবসময় Disconnect করুন: `await account.disconnect()`
6. স্বয়ংক্রিয় টাইমআউটের জন্য `asyncio.wait_for()` ব্যবহার করুন।
7. একাধিক স্ট্রিম একই সময়ে চালাতে `asyncio.gather()` ব্যবহার করুন।

### ❌ যা করবেন না (DON'T):

1. কখনো `cancellation_event` ছাড়া স্ট্রিমিং শুরু করবেন না।
2. `cancellation_event` সেট না করে কখনো লুপ থেকে `break` করবেন না।
3. Cleanup কোডসহ `finally` ব্লক বাদ দেবেন না।
4. Cancellation-এর পর অপেক্ষা করার সময়টুকু বাদ দেবেন না।
5. স্ট্রিমিং শেষ হওয়ার পর কখনো channel খোলা রাখবেন না।
6. স্ট্রিম থেকে আসা Exception কখনো উপেক্ষা করবেন না।

---

<a id="troubleshooting-and-async-task-leaks"></a>

## সমস্যা সমাধান এবং Async Task Leak

### Task Leak পরীক্ষা করা

```python
import asyncio

async def check_task_leaks():
    # স্ট্রিমিং শুরুর আগে
    before = len(asyncio.all_tasks())
    print(f"শুরুর আগে Task সংখ্যা: {before}")

    # এখানে আপনার স্ট্রিমিং কোড লিখুন...
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        count = 0
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            if count >= 5:
                break

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️ সংযোগ বিচ্ছিন্ন করার সময় সতর্কতা: {e}")

    # স্ট্রিমিংয়ের পরে (Cleanup-এর জন্য কিছু সময় অপেক্ষা করুন)
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"শেষে Task সংখ্যা: {after}")
    print(f"লিক হওয়া Task: {after - before}")
    # সঠিকভাবে Cleanup করা হলে ফলাফল ০–১ হওয়া উচিত

asyncio.run(check_task_leaks())
```

### Pending Task ডিবাগ করা

```python
import asyncio

async def debug_pending_tasks():
    # সব Task সংগ্রহ করুন
    tasks = asyncio.all_tasks()

    print(f"মোট Pending Task: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"Task {i}: {task.get_name()}")
        print(f"  Coro: {task.get_coro()}")
        print(f"  সম্পন্ন: {task.done()}")
        if not task.done():
            print(f"  ⚠️ এখনও চলছে!")
        print()
```

### সাধারণ Leak-এর প্যাটার্ন

1. **`cancellation_event` ব্যবহার না করা:**
   ```python
   # ❌ লিক: স্ট্রিম কখনো বন্ধ হয় না
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # cancellation_event প্যারামিটার দিতে ভুলে গেছেন
       pass
   ```
2. **`cancellation_event` সেট না করা:**
   ```python
   # ❌ লিক: break করার পরও স্ট্রিম চলতে থাকে
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # cancel_event.set() করতে ভুলে গেছেন
   ```
3. **Channel বন্ধ না করা:**
   ```python
   # ❌ লিক: সংযোগ খোলা থাকে
   cancel_event.set()
   await asyncio.sleep(0.5)
   # await account.disconnect() করতে ভুলে গেছেন
   ```

---

## আরও দেখুন

- **[স্ট্রিমিং মেথডের সারসংক্ষেপ](../MT5Account/MT5Account.Master.Overview.md)** — স্ট্রিমিং মেথডের সম্পূর্ণ ডকুমেন্টেশন।
- **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** — Tick Streaming-এর রেফারেন্স।
- **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** — Trade Event-এর রেফারেন্স।
- [**Python asyncio ডকুমেন্টেশন**](https://docs.python.org/3/library/asyncio.html) — asyncio-এর অফিসিয়াল নির্দেশিকা।
- [**gRPC Python**](https://grpc.io/docs/languages/python/) — gRPC Python-এর অফিসিয়াল নির্দেশিকা।

---

**মনে রাখবেন:** রিয়েল-টাইম মার্কেট ডেটা পাওয়ার জন্য স্ট্রিম অত্যন্ত কার্যকর একটি মাধ্যম, তবে এর জীবনচক্র সঠিকভাবে পরিচালনা করা জরুরি। `cancellation_event`-এর ব্যবহার ভালোভাবে বুঝুন, সবসময় `finally` ব্লকে Cleanup করুন — তাহলেই আপনার স্ট্রিমিং কোড হবে নির্ভরযোগ্য এবং রিসোর্স লিকমুক্ত। শুভ স্ট্রিমিং! 🚀
