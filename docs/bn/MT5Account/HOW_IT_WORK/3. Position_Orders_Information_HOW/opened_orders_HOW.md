## opened_orders — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে low-level asynchronous method `opened_orders()` দিয়ে **trading account-এর বর্তমান state-এর snapshot** কীভাবে নেওয়া যায়, তা দেখানো হয়েছে:

* pending order-এর list;
* খোলা position-এর list।

account পর্যবেক্ষণ, trading state দেখানো এবং পরবর্তী সিদ্ধান্ত নিতে এই method ব্যবহার করা হয়।

---

## Method signature

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

মূল বিষয়গুলো:

* method-টি asynchronous; `await` দিয়ে call করতে হয়।
* `sort_mode` **শুধু pending order-এর ক্রমে** প্রভাব ফেলে।
* position-গুলো sort না করেই ফেরত আসে।
* method-টি একত্র করা state-সহ একটি object ফেরত দেয়।

---

## 🧩 কোডের উদাহরণ — খোলা order ও position নেওয়া

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"pending order: {len(data.opened_orders)}")
print(f"খোলা position: {len(data.position_infos)}")

# position দেখান
for pos in data.position_infos:
    print(
        f"position #{pos.ticket} {pos.symbol}: "
        f"{pos.volume} lot @ {pos.price_open}, P/L: ${pos.profit:.2f}"
    )

# order দেখান
for order in data.opened_orders:
    print(
        f"order #{order.ticket} {order.symbol}: "
        f"{order.volume_initial} lot @ {order.price_open}"
    )
```

এই উদাহরণে অতিরিক্ত filtering বা transformation ছাড়াই result নিয়ে কাজ করা হয়েছে।

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ opened_orders method call করা

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

এই ধাপে:

* একটি asynchronous request পাঠানো হয়;
* server account-এর বর্তমান trading state তৈরি করে;
* data একটি object হিসেবে ফেরত আসে।

এই object-টি **নির্দিষ্ট একটি মুহূর্তের state-এর snapshot**।

---

### 2️⃣ Result-এর structure

response-এ দুটি আলাদা list থাকে:

```python
data.opened_orders     # pending orders
data.position_infos    # open positions
```

এগুলো প্রকৃতিতে আলাদা entity:

* position — আগে থেকেই খোলা trade;
* order — execution-এর অপেক্ষায় থাকা instruction।

একই account state-এর অংশ বলে এগুলো একসঙ্গে ফেরত আসে।

---

### 3️⃣ Order ও position গোনা

```python
len(data.opened_orders)
len(data.position_infos)
```

এখানে:

* server আগেই list তৈরি করেছে;
* client শুধু element গোনে।

method-টি data filter বা লুকায় না।

---

### 4️⃣ খোলা position ধরে এগোনো

```python
for pos in data.position_infos:
```

position list-এর প্রতিটি element-এ কয়েকটি field থাকে, যেমন:

* `ticket` — position identifier;
* `symbol` — trading instrument;
* `volume` — position-এর volume;
* `price_open` — খোলার price;
* `profit` — বর্তমান profit বা loss।

user code:

* দরকারি field বেছে নেয়;
* output-এর format ঠিক করে;
* কোন তথ্য গুরুত্বপূর্ণ তা নির্ধারণ করে।

---

### 5️⃣ Pending order ধরে এগোনো

```python
for order in data.opened_orders:
```

pending order:

* এর বর্তমান profit থাকে না;
* `volume`-এর বদলে `volume_initial` ব্যবহার করে;
* position থেকে আলাদা থাকে।

এ কারণেই method-টি দুটি আলাদা list ফেরত দেয়।

---

### 6️⃣ sort_mode parameter-এর ভূমিকা

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

মনে রাখুন:

* sorting **শুধু pending order-এর ক্ষেত্রে** হয়;
* position sort করা হয় না;
* server-এ sorting করা হয়।

client আগে থেকেই সাজানো order-এর list পায়।

---

## Low-level method-এর ভূমিকা

কোনটির দায়িত্ব কোথায় শেষ, তা স্পষ্ট:

**`opened_orders()`-এর কাজ:**

* order ও position-এর বর্তমান state ফেরত দেওয়া;
* server side-এ data একত্র করা;
* সেগুলো filter বা বিশ্লেষণ না করা;
* trading-এর সিদ্ধান্ত না নেওয়া।

**user code-এর কাজ:**

* কোন field ব্যবহার হবে তা ঠিক করা;
* data কীভাবে দেখানো হবে তা ঠিক করা;
* এরপর কী action নেওয়া হবে তা ঠিক করা।

---

## সারসংক্ষেপ

এই উদাহরণে data একত্র করা low-level method ব্যবহারের মূল ধাপ দেখানো হয়েছে:

> **state snapshot নেওয়া → data parse করা → সিদ্ধান্ত নেওয়া**

`opened_orders()` বর্তমান trading state দেয়; বিশ্লেষণ ও পরবর্তী action-এর সব logic user code-এ থাকে।
