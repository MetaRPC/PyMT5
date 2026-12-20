## on_trade — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

`on_trade()` একটি low-level streaming method, যা account-এর **সব trading event-এ real time-এ subscribe** করে।

এটি নিচের পরিবর্তনগুলো একটিমাত্র stream-এ দেয়:

* position;
* order;
* deal।

method-টি event-গুলোকে আলাদা stream-এ ভাগ করে না এবং business logic চালায় না। এটি শুধু **trading state-এ পরিবর্তন ঘটেছে তা জানায়**; ব্যাখ্যা ও প্রতিক্রিয়ার কাজ user code-এর।

এই উদাহরণে সব ধরনের trading event track ও দেখাতে `on_trade()`-কে **সাধারণ trading logger** হিসেবে ব্যবহার করা হয়েছে।

---

## Method signature

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

মূল বৈশিষ্ট্য:

* asynchronous streaming method (`async for`);
* account-এর trading event stream ফেরত দেয়;
* position, order ও deal একত্র করা;
* built-in timeout নেই;
* `cancellation_event` বা বাইরে থেকে interrupt করে বন্ধ করা যায়।

---

## 🧩 কোডের উদাহরণ — trade event log করা

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] নতুন position | index: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] বন্ধ position | index: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] update হওয়া position | index: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] নতুন order | index: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] order state পরিবর্তন | index: {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] নতুন deal | index: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- মোট log হওয়া event: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nlogger বন্ধ হচ্ছে। মোট event: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ Trading event-এ subscribe

```python
async for trade_data in account.on_trade():
```

trading পরিবর্তনের stream-এ subscription তৈরি হয়:

* যেকোনো trading event-এ server update পাঠায়;
* stream একটানা চলে;
* প্রতিটি iteration-এ একটি event নয়, **পরিবর্তনের batch** আসে।

---

### 2️⃣ Event-এর container `event_data`

```python
event = trade_data.event_data
```

`event_data`-তে type অনুযায়ী ভাগ করা পরিবর্তনের list থাকে:

* `new_positions`;
* `disappeared_positions`;
* `updated_positions`;
* `new_orders`;
* `state_changed_orders`;
* `new_history_deals`।

প্রতিটি list খালি থাকতে পারে, অথবা একাধিক element থাকতে পারে।

---

### 3️⃣ List হিসেবে event process

```python
for pos in event.new_positions:
```

একটি trading update-এ **একই type-এর একাধিক event** থাকতে পারে।

তাই:

* সব সময় loop দিয়ে process করতে হয়;
* প্রতি update-এ একটি object-ই থাকবে ধরে নেওয়া যাবে না;
* trading activity বেশি হলেও code তা সামলাতে পারে।

---

### 4️⃣ Event-এর তথ্য log করা

শনাক্ত প্রতিটি event-এর জন্য:

* local time নথিবদ্ধ হয়;
* event counter বাড়ে;
* event type ও index দেখানো হয়।

log-এর উদাহরণ:

```
[2026-02-05 12:01:22] নতুন position | index: 123456
```

---

### 5️⃣ Event counter

```python
event_count += 1
```

counter ব্যবহার হয়:

* stream-এর activity পর্যবেক্ষণে;
* debugging-এর statistics-এ;
* logger-এর state নির্দিষ্ট বিরতিতে দেখাতে।

```python
if event_count % 10 == 0:
```

প্রতি 10টি event-এর পর একটি সংক্ষিপ্ত summary দেখানো হয়।

---

### 6️⃣ Stream বন্ধ করা

এই উদাহরণে stream-টিকে অনির্দিষ্টকাল চলা হিসেবে ধরা হয়েছে:

* হাতে (`Ctrl+C`) বন্ধ করা হয়;
* `KeyboardInterrupt` স্পষ্টভাবে ধরা হয়;
* connection নিয়মমতো বন্ধ করা হয়।

---

## দায়িত্বের চূড়ান্ত বিভাজন

**`on_trade()`-এর কাজ:**

* trading event দেওয়া;
* position, order ও deal একত্র করা;
* পরিবর্তনের অর্থ ব্যাখ্যা না করা;
* trading-এর সিদ্ধান্ত না নেওয়া।

**user code-এর কাজ:**

* কোন event process হবে তা বেছে নেওয়া;
* প্রতিক্রিয়া বা logging logic তৈরি করা;
* stream কতক্ষণ চলবে তা নিয়ন্ত্রণ করা।

---

## সারসংক্ষেপ

এই উদাহরণে একীভূত trading event stream ব্যবহারের ধাপ দেখানো হয়েছে:

**subscribe → trade event নেওয়া → type অনুযায়ী ভাগ → প্রতিটি category process**

মূল বিষয়গুলো:

* `on_trade()` সব trading activity (position, order, deal)-এর একীভূত stream দেয়;
* একটি update-এ একই সঙ্গে একাধিক type-এর event থাকতে পারে;
* user code-এর দায়িত্ব:
  * event list ধরে iteration (`new_positions`, `disappeared_positions` ইত্যাদি);
  * event type শ্রেণিবদ্ধ করা;
  * প্রতিটি event type-এর জন্য business logic তৈরি করা;
  * পরিবর্তন log করা বা প্রতিক্রিয়া জানানো

API position, order ও deal এক stream-এ দিয়ে trading event-এর পূর্ণাঙ্গ source হিসেবে কাজ করে; event handling ও business logic user code-এ থাকে।
