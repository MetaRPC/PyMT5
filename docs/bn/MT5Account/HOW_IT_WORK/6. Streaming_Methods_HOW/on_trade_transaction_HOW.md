## on_trade_transaction — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

`on_trade_transaction()` একটি low-level streaming method, যা **একক trading transaction real time-এ** দেয়।

প্রতিটি transaction **একটি নির্দিষ্ট trading action বা state পরিবর্তন** বোঝায়, যেমন:

* order তৈরি হওয়া;
* order state বদল;
* execution;
* বন্ধ হওয়া।

একাধিক event একত্র করা trading stream-এর বিপরীতে, এই method **audit, debugging এবং সম্পূর্ণ event history পুনর্গঠনের** জন্য তৈরি।

এই উদাহরণে `order_ticket` অনুযায়ী সব state নথিবদ্ধ করে **order lifecycle track** করতে `on_trade_transaction()` ব্যবহার করা হয়েছে।

---

## Method signature

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

মূল বৈশিষ্ট্য:

* asynchronous stream (`async for`);
* একক trading transaction ফেরত দেয়;
* event একত্র করে না;
* history সংরক্ষণ না করা।
* trading process বিস্তারিত বিশ্লেষণের জন্য তৈরি।

---

## 🧩 কোডের উদাহরণ — order lifecycle track

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket → state-এর তালিকা

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] order #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. state: {state['state']}, "
                          f"Type: {state['type']}, "
                          f"Price: {state['price']}")

    except KeyboardInterrupt:
        print("\nlifecycle tracker বন্ধ করা হচ্ছে...")
        print(f"\n{len(order_states)}টি order track করা হয়েছে")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ Trade transaction stream-এ subscribe

```python
async for tx_data in account.on_trade_transaction():
```

low-level trading stream-এ subscription তৈরি হয়:

* server প্রতিটি trading transaction পাঠায়;
* event ঘটার সঙ্গে সঙ্গেই আসে;
* stream data aggregate বা filter করে না।

loop-এর প্রতিটি iteration-এ **একটি স্বতন্ত্র event** আসে।

---

### 2️⃣ Transaction-এর তথ্য নেওয়া

```python
tx = tx_data.trade_transaction
```

`trade_transaction` একটি trading action-এর বিবরণ দেয় এবং এতে থাকে:

* order identifier (`order_ticket`);
* order-এর বর্তমান state (`order_state`);
* operation-এর type;
* price ও volume।

এটি trading history-র ক্ষুদ্রতম একক।

---

### 3️⃣ Order transaction filter

```python
if tx.order_ticket > 0:
```

সব trading transaction order-সম্পর্কিত নয়।

filter করলে:

* service-সংক্রান্ত ও অপ্রাসঙ্গিক event বাদ দেওয়া যায়;
* order lifecycle-এ মনোযোগ দেওয়া যায়;
* ভিন্ন ধরনের trading entity একসঙ্গে মিশে যায় না।

---

### 4️⃣ Order history শুরু

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

`order_ticket` প্রথমবার এলে:

* নতুন record তৈরি হয়;
* state history সংগ্রহ শুরু হয়;
* পরের event-গুলো ক্রমানুসারে যোগ হয়।

---

### 5️⃣ Order state নথিবদ্ধ

```python
order_states[tx.order_ticket].append({...})
```

প্রতিটি transaction lifecycle-এর একটি ধাপ হিসেবে সংরক্ষিত হয়:

* order state;
* operation-এর type;
* deal parameter।

`on_trade_transaction()` history সংরক্ষণ করে না—এটি user-এর দায়িত্ব।

---

### 6️⃣ Lifecycle পুনর্গঠন

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

প্রতিটি নতুন event এলে সম্পূর্ণ order history দেখানো হয়:

* state পরিবর্তনের ক্রম দেখা যায়;
* order-এর আচরণ বিশ্লেষণে সুবিধা হয়;
* diagnostics ও audit-এ কাজে লাগে।

এটি diagnostics-এর কৌশল, বাধ্যতামূলক পদ্ধতি নয়।

---

### 7️⃣ Stream বন্ধ

এই উদাহরণে stream অনির্দিষ্টকাল চলে:

* হাতে (`Ctrl+C`) বন্ধ করা হয়;
* `KeyboardInterrupt` ধরা হয়;
* connection নিয়মমতো বন্ধ করা হয়।

---

## দায়িত্বের চূড়ান্ত বিভাজন

**`on_trade_transaction()`-এর কাজ:**

* একক trading transaction দেওয়া;
* trading process-এর প্রতিটি ধাপ দেখানো;
* event একত্র বা ব্যাখ্যা না করা;
* history সংরক্ষণ না করা।

**user code-এর কাজ:**

* transaction-গুলো group করা;
* lifecycle পুনর্গঠন করা;
* audit ও analysis করা;
* diagnostics tool তৈরি করা।

---

## সারসংক্ষেপ

এই উদাহরণে transaction স্তরে event sourcing-এর ধাপ দেখানো হয়েছে:

**subscribe → একক event নেওয়া → entity অনুযায়ী group → lifecycle পুনর্গঠন**

মূল বিষয়গুলো:

* `on_trade_transaction()` aggregate করা state নয়, একক trade event দেয়;
* প্রতিটি event trading process-এর একটি ধাপ বোঝায়;
* user code-এর দায়িত্ব:
  * event group করা (`order_ticket` অনুযায়ী);
  * event-এর ক্রম বজায় রাখা;
  * উচ্চতর অর্থ (order lifecycle) পুনর্গঠন

API শুধু ঘটনার তথ্য দেয়; ব্যাখ্যা, history তৈরি ও analysis-এর সব কাজ user code-এ থাকে।
