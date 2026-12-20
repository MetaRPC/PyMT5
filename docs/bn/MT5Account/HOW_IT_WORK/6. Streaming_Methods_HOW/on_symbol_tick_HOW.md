## on_symbol_tick — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

`on_symbol_tick()` একটি low-level streaming method; এক বা একাধিক symbol-এর **raw tick data real time-এ** পাওয়ার জন্য এটি তৈরি।

method-টি প্রতিটি market tick (bid / ask) দেয়, কিন্তু **কোনো হিসাব করে না বা state সংরক্ষণ করে না**। derived metric, analysis ও trading logic user code-এ থাকে।

এই উদাহরণে নির্দিষ্ট সময় ধরে **bid-ask spread-এর statistics সংগ্রহে** tick stream ব্যবহার করা হয়েছে।

---

## Method signature

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

মূল বৈশিষ্ট্য:

* asynchronous streaming method (`async for`);
* tick update-এর stream ফেরত দেয়;
* নিজে থেকে থামার ব্যবস্থা নেই;
* কতক্ষণ চলবে তা user পুরোপুরি নিয়ন্ত্রণ করেন।

---

## 🧩 কোডের উদাহরণ — bid-ask spread-এর statistics track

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

    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after(seconds: int):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        asyncio.create_task(stop_after(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        print("\n=== spread-এর statistics ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  পাওয়া tick: {len(values)}")
            print(f"  গড় spread: {avg_spread * 10000:.1f} pips")
            print(f"  সর্বনিম্ন spread: {min(values) * 10000:.1f} pips")
            print(f"  সর্বোচ্চ spread: {max(values) * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ Data সংরক্ষণের প্রস্তুতি

```python
spreads = defaultdict(list)
```

user-এর data জমা রাখতে একটি structure তৈরি হয়:

* key — trading symbol-এর নাম;
* value — নথিবদ্ধ spread value-এর list।

`on_symbol_tick()` **data aggregate বা history সংরক্ষণ করে না**, তাই সব statistics হাতে সংগ্রহ করতে হয়।

---

### 2️⃣ Stream কতক্ষণ চলবে তা নিয়ন্ত্রণ

```python
cancel_event = asyncio.Event()
```

stream নিজে থেকে বন্ধ হওয়ার ব্যবস্থা নেই।

`cancellation_event` দিয়ে stream কতক্ষণ চলবে তা user পুরোপুরি নিয়ন্ত্রণ করেন।

---

### 3️⃣ Timer দিয়ে asynchronousভাবে stream বন্ধ

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

সহায়ক coroutine:

* tick processing-এর পাশাপাশি চলে;
* নির্দিষ্ট সময় অপেক্ষা করে;
* exception ছাড়াই stream নিয়মমতো বন্ধ করে।

---

### 4️⃣ Tick stream-এ subscribe

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

এই ধাপে:

* নির্দিষ্ট symbol-গুলোর জন্য subscription তৈরি হয়;
* server tick update পাঠানো শুরু করে;
* loop-এর প্রতিটি iteration একটি market tick-এর সমান।

method-টি market state নয়, **event stream** ফেরত দেয়।

---

### 5️⃣ User code-এ tick processing

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

এখানেই সব business logic চলে:

* derived value হিসাব;
* data aggregate;
* analysis প্রস্তুত করা।

এই প্রক্রিয়ায় API শুধু data source হিসেবে কাজ করে।

---

### 6️⃣ Stream বন্ধ ও পরবর্তী processing

`cancel_event` set করার পর:

* data stream নিয়মমতো বন্ধ হয়;
* user code analysis শুরু করে;
* দরকারি হিসাব করা হয়।

---

### 7️⃣ পরবর্তী processing ও statistics দেখানো

```python
print("\n=== spread-এর statistics ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  পাওয়া tick: {len(values)}")
    print(f"  গড় spread: {avg_spread * 10000:.1f} pips")
    print(f"  সর্বনিম্ন spread: {min(values) * 10000:.1f} pips")
    print(f"  সর্বোচ্চ spread: {max(values) * 10000:.1f} pips")
```

এই ধাপে stream ইতিমধ্যে শেষ; code **শুধু জমা করা data নিয়ে** কাজ করে।

এখানে যা করা হয়:

* tick পাওয়া সব symbol ধরে এগোনো;
* সংগৃহীত spread value বিশ্লেষণ;
* একত্র করা metric হিসাব।

---

#### পাওয়া tick-এর সংখ্যা

```python
len(values)
```

এটি জানায়:

* কতগুলো market event এসেছে;
* stream-এ event আসার প্রকৃত ঘনত্ব;
* নির্বাচিত সময়ে symbol-এর liquidity সম্পর্কে পরোক্ষ ধারণা।

---

#### গড় spread

```python
avg_spread = sum(values) / len(values)
```

গড় value **stream শেষ হওয়ার পর** হিসাব করা হয়:

* API তৈরি করা aggregate দেয় না;
* হিসাব user code-এ হয়;
* প্রয়োজন অনুযায়ী formula বদলানো যায়।

pip-এ রূপান্তর:

```python
avg_spread * 10000
```

— এটি user-এর নির্ধারিত রীতি, API-এর অংশ নয়।

---

#### সর্বনিম্ন ও সর্বোচ্চ spread

```python
min(values)
max(values)
```

এতে করা যায়:

* spread কতটা ওঠানামা করে তা বোঝা;
* চরম value শনাক্ত করা;
* বিভিন্ন symbol-এর আচরণ তুলনা করা।

---

## দায়িত্বের চূড়ান্ত বিভাজন

**`on_symbol_tick()`-এর কাজ:**

* raw market event দেওয়া;
* data-এর অর্থ ব্যাখ্যা না করা;
* stream-এর lifetime নিয়ন্ত্রণ না করা;
* history সংরক্ষণ না করা।

**user code-এর কাজ:**

* subscription পরিচালনা করা;
* কতক্ষণ processing চলবে নির্ধারণ করা;
* metric হিসাব করা;
* analysis বা strategy তৈরি করা।

---

## সারসংক্ষেপ

এই উদাহরণে raw data stream ব্যবহারের ধাপ দেখানো হয়েছে:

**subscribe → raw tick নেওয়া → data জমা → statistics হিসাব**

মূল বিষয়গুলো:

* `on_symbol_tick()` derived metric নয়, raw market tick (bid/ask) দেয়;
* প্রতিটি tick একটি স্বতন্ত্র market event;
* user code-এর দায়িত্ব:
  * tick history সংরক্ষণ;
  * derived value হিসাব (spread, গড়, সর্বনিম্ন/সর্বোচ্চ);
  * stream কতক্ষণ চলবে নির্ধারণ;
  * জমা data-র post-processing

API শুধু data source হিসেবে কাজ করে; analysis, aggregation ও ব্যাখ্যার সব কাজ user code-এ থাকে।
