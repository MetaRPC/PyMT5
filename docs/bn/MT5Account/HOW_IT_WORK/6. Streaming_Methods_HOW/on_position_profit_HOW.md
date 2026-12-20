## on_position_profit — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে low-level streaming method `on_position_profit()` দিয়ে **খোলা position-এর profit পরিবর্তনে real time-এ সাড়া** দেওয়া এবং নির্দিষ্ট condition পূরণ হলে স্বয়ংক্রিয় trading action নেওয়া দেখানো হয়েছে।

এখানে logic দিয়ে take-profit করা হয়েছে:

> position-এর profit নির্দিষ্ট মানে পৌঁছালে সেটি স্বয়ংক্রিয়ভাবে বন্ধ হয়।

মনে রাখুন: এটি **server-side TP নয়**; update stream-এর ওপর তৈরি user logic।

---

## Method signature

```python
async def on_position_profit(
    interval_ms: int,
    ignore_empty: bool = True,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionProfitData]
```

মূল বিষয়গুলো:

* method-টি asynchronous এবং streaming (`async for`);
* একবারের call নয়, সময় ধরে চলে;
* সম্পূর্ণ state snapshot নয়, **update** ফেরত দেয়;
* trading-এর সিদ্ধান্ত নেয় না।

---

## 🧩 কোডের উদাহরণ — profit target-এ স্বয়ংক্রিয় take-profit

```python
async for update in account.on_position_profit(
    interval_ms=500,
    ignore_empty=True
):
    for pos in update.updated_positions:
        if pos.profit >= target_profit:
            close_req = OrderCloseRequest(
                ticket=pos.ticket,
                volume=0,
                slippage=20,
                comment="Auto TP"
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[SUCCESS] position #{pos.ticket} বন্ধ হয়েছে")
            else:
                print(f"[FAILED] code: {result.returned_code}")
                print(f"বিবরণ: {result.returned_code_description}")
```

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ Profit update stream-এ subscribe

```python
async for update in account.on_position_profit(...):
```

এই ধাপে:

* profit update-এর subscription তৈরি হয়;
* server নির্দিষ্ট বিরতিতে data পাঠায়;
* স্পষ্টভাবে বন্ধ না করা পর্যন্ত loop চলে।

এটি সাধারণ request নয়, **stream**।

---

### 2️⃣ Update interval

```python
interval_ms=500
```

এই parameter নির্ধারণ করে:

* server কত ঘন ঘন polling করবে;
* data কতটা নতুন থাকবে ও system-এর load-এর মধ্যে ভারসাম্য।

method-টি "market event হলেই" কাজ করে না; নির্দিষ্ট interval-এ update দেয়।

---

### 3️⃣ খালি update filter

```python
ignore_empty=True
```

এটি চালু থাকলে:

* পরিবর্তনহীন frame বাদ যায়;
* user code শুধু অর্থবহ event পায়।

এতে processing সহজ হয় এবং অপ্রয়োজনীয় update কমে।

---

### 4️⃣ শুধু পরিবর্তিত position নিয়ে কাজ

```python
for pos in update.updated_positions:
```

মনে রাখুন:

* প্রতিটি update-এ সব position আসে না;
* শুধু profit বদলেছে এমন position আসে;
* এটি প্রচলিত event-driven pattern।

---

### 5️⃣ User condition পরীক্ষা

```python
if pos.profit >= target_profit:
```

এখানে **user business logic** চলে:

* target profit কত, API তা জানে না;
* API value তুলনা করে না;
* API শুধু তথ্য জানায়।

---

### 6️⃣ Trading action শুরু

```python
result = await account.order_close(close_req)
```

condition পূরণ হলে:

* position বন্ধের command পাঠানো হয়;
* account state বদলাতে পারে;
* বাস্তব trading operation execute হয়।

---

### 7️⃣ Close result পরীক্ষা

```python
if result.returned_code == 10009:
```

স্বয়ংক্রিয়ভাবে close করলেও:

* আগে থেকেই সফল ধরে নেওয়া যায় না;
* result যাচাই করতে হয় (code 10009 = সফল execution);
* server request reject করতে পারে।

---

## Low-level method-এর ভূমিকা

কোনটির দায়িত্ব কোথায় শেষ, তা স্পষ্ট:

**`on_position_profit()`-এর কাজ:**

* profit update stream দেওয়া;
* সিদ্ধান্ত না নেওয়া;
* position বন্ধ না করা।

**`order_close()`-এর কাজ:**

* trading action execute করা;
* position বন্ধের চেষ্টা করা;
* result ফেরত দেওয়া।

**user code-এর কাজ:**

* target profit নির্ধারণ করা;
* position বন্ধের সিদ্ধান্ত নেওয়া;
* event-এর সঙ্গে action যুক্ত করা।

---

## Architecture-এর pattern

এই উদাহরণে একটি মৌলিক pattern দেখানো হয়েছে:

> **stream → শর্ত → action**

trading strategy-র ভাষায়:

> **পর্যবেক্ষণ → trigger → execution**

---

## সারসংক্ষেপ

`on_position_profit()` method **পরিবর্তনের প্রতিক্রিয়ায় position state নিয়ন্ত্রণের** জন্য তৈরি।

এটি দিয়ে নিজস্ব management strategy তৈরি করা যায়:

* take-profit;
* trailing logic;
* risk অনুযায়ী exit,

তবে method-টি low-level data source হিসেবেই থাকে; সিদ্ধান্ত নেওয়ার ব্যবস্থা নয়।
