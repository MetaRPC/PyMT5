## order_modify — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে low-level method `order_modify()` দিয়ে **আগে থেকে থাকা order-এর parameter**, বিশেষ করে **pending order-এর entry price**, বদলানো দেখানো হয়েছে।

মনে রাখুন:

* order-টি **আগে থেকেই আছে**;
* এর `ticket` আছে;
* method-টি **নতুন order তৈরি করে না**;
* method-টি **position খোলে না**।

আগে রাখা order-কে বর্তমান market পরিস্থিতির সঙ্গে মানিয়ে নিতে এটি ব্যবহার হয়।

---

## Method signature

```python
async def order_modify(
    request: OrderModifyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderModifyData
```

মূল বিষয়গুলো:

* method-টি asynchronous;
* বাস্তব trading action execute করে;
* `ticket` দিয়ে থাকা order-এ কাজ করে;
* **শুধু স্পষ্টভাবে দেওয়া parameter-গুলো** বদলায়।

---

## 🧩 কোডের উদাহরণ — pending order-এর price পরিবর্তন

```python
# instrument-এর বর্তমান price নিন
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid

# নতুন price হিসাব করুন (market-এর 15 pip নিচে)
pip_size = 0.0001
new_price = current_bid - (15 * pip_size)

# order পরিবর্তনের request তৈরি করুন
request = OrderModifyRequest(
    ticket=789012,      # ticket of existing pending order
    stop_loss=0,        # SL is not changed
    take_profit=0,      # TP is not changed
    price=new_price     # new entry price
)

result = await account.order_modify(request)
```

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ বর্তমান market price নেওয়া

```python
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid
```

এই ধাপে:

* symbol-এর সর্বশেষ tick চাওয়া হয়;
* বর্তমান Bid price ব্যবহার হয়;
* API শুধু market data দেয়, trading logic নয়।

নতুন order price হিসাবের ভিত্তি হিসেবে এই price ব্যবহার হয়।

---

### 2️⃣ Pending order-এর নতুন price হিসাব

```python
new_price = current_bid - (15 * pip_size)
```

এটি user-এর trading logic:

* order-টি বর্তমান price-এর নিচে সরানো হয়;
* BUY LIMIT-এর প্রচলিত scenario;
* কতটা সরানো হবে (15 pip), তা strategy নির্ধারণ করে।

এই ধাপে API অংশ নেয় না।

---

### 3️⃣ OrderModifyRequest তৈরি

```python
request = OrderModifyRequest(
    ticket=789012,
    stop_loss=0,
    take_profit=0,
    price=new_price
)
```

মূল বিষয়গুলো:

* `ticket` — পরিবর্তন করা হচ্ছে এমন order-এর identifier;
* **শুধু `price` parameter বদলানো হচ্ছে**;
* SL ও TP অপরিবর্তিত থাকবে বলে স্পষ্ট করে দেওয়া হয়।

`order_modify()` method অনুমান করে না, request-এ না দেওয়া parameter-ও বদলায় না।

---

### 4️⃣ পরিবর্তনের command পাঠানো

```python
result = await account.order_modify(request)
```

এই ধাপে:

* server-এ trading command পাঠানো হয়;
* server নতুন price বৈধ কি না পরীক্ষা করে;
* broker restriction ও trading rule বিবেচনায় নেওয়া হয়।

order পরিবর্তিত হয়, অথবা operation reject হয়।

---

### 5️⃣ Operation-এর result

response-এ থাকে:

* operation execution code;
* result-এর বিবরণ;
* update করা order-এর তথ্য।

user code-এ result **অবশ্যই পরীক্ষা করতে হবে**।

---

## Low-level method-এর ভূমিকা

কোনটির দায়িত্ব কোথায় শেষ, তা স্পষ্ট:

**`order_modify()`-এর কাজ:**

* order পরিবর্তনের request নেয়;
* server-এ পরিবর্তন প্রয়োগের চেষ্টা করে;
* technical result ফেরত দেওয়া;
* trading logic হিসাব করে না।

**user code-এর কাজ:**

* কখন ও কেন order বদলাতে হবে তা ঠিক করে;
* নতুন price হিসাব করে;
* কোন parameter বদলাবে তা বেছে নেয়;
* operation-এর result বিশ্লেষণ করে।

---

## সারসংক্ষেপ

`order_modify()` method **আগে থেকে থাকা order-এর parameter নির্ভুলভাবে বদলাতে** ব্যবহৃত হয়।

সঠিক ব্যবহারের ধাপ:

> **market data নেওয়া → নতুন parameter হিসাব → পরিবর্তনের request পাঠানো → result পরীক্ষা**

automated trading strategy-তে pending order dynamicভাবে পরিচালনার এটি একটি গুরুত্বপূর্ণ tool।
