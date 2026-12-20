## symbols_total — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে low-level asynchronous method `symbols_total()` দিয়ে **trading symbol-এর সংখ্যা** জানা এবং তার ভিত্তিতে Market Watch-এর ব্যবহার হিসাব করা দেখানো হয়েছে।

`symbols_total()` শুধু একটি numeric value—মোট symbol-এর সংখ্যা—ফেরত দেয়। সব analysis ও ব্যাখ্যা user code-এ করা হয়।

---

## Method signature

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

মূল বিষয়গুলো:

* method-টি asynchronous; `await` দিয়ে call করতে হয়।
* `selected_only=True` — শুধু Market Watch-এর symbol গুনুন।
* `selected_only=False` — server-এ থাকা সব উপলভ্য symbol গুনুন।
* method-টি `total` numeric value-সহ object ফেরত দেয়।

---

## 🧩 কোডের উদাহরণ — Market Watch ব্যবহার হিসাব করা

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"Market Watch-এর ব্যবহার:")
    print(f"  {total}টি symbol-এর মধ্যে {used}টি ব্যবহৃত হচ্ছে ({usage_pct:.1f}%)")

    return result
```

এই উদাহরণে আলাদা parameter দিয়ে method-টি দুইবার call করে মোট symbol-এর সংখ্যা এবং Market Watch-এ যোগ করা symbol-এর সংখ্যা তুলনা করা হয়েছে।

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ মোট symbol-এর সংখ্যা জানা

```python
all_data = await account.symbols_total(selected_only=False)
```

এই ধাপে:

* একটি asynchronous call করা হয়;
* server platform-এ থাকা সব symbol-এর সংখ্যা ফেরত দেয়;
* value-টি `all_data.total` field-এ থাকে।

---

### 2️⃣ Market Watch-এর symbol সংখ্যা জানা

```python
mw_data = await account.symbols_total(selected_only=True)
```

এখানে method-টি আবার ব্যবহার করা হয়, তবে data-র অন্য অংশের জন্য:

* শুধু Market Watch-এ যোগ করা symbol গোনা হয়;
* result-টিও `mw_data.total` field-এ ফেরত আসে।

---

### 3️⃣ Numeric value নেওয়া

```python
total = all_data.total
used = mw_data.total
```

এই ধাপে:

* API আর ব্যবহার করা হয় না;
* এরপর Python-এ number নিয়ে সাধারণ কাজ করা হয়।

---

### 4️⃣ ব্যবহারের percentage হিসাব

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

user code:

* শূন্য দিয়ে ভাগ হওয়া ঠেকায়;
* Market Watch-এ যোগ করা symbol-এর percentage হিসাব করে।

---

### 5️⃣ ফলাফল তৈরি

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

`symbols_total()` শুধু একটি number ফেরত দেয়; result-এর structure পুরোপুরি user code-এ তৈরি হয়।

---

## Low-level method-এর ভূমিকা

কোনটির দায়িত্ব কোথায় শেষ, তা স্পষ্ট:

**`symbols_total()`-এর কাজ:**

* symbol-এর সংখ্যা ফেরত দেওয়া;
* value তুলনা না করা;
* percentage হিসাব না করা;
* কোনো সিদ্ধান্তে না আসা।

**`calculate_mw_usage()`-এর কাজ:**

* আলাদা parameter দিয়ে method call করা;
* result তুলনা করা;
* হিসাব করা;
* statistics তৈরি করা।

---

## সারসংক্ষেপ

এই উদাহরণে low-level API ব্যবহারের সহজ কিন্তু গুরুত্বপূর্ণ ধাপ দেখানো হয়েছে:

> **numeric value নেওয়া → হিসাব করা → result-এর অর্থ বোঝা**

`symbols_total()` প্রাথমিক data দেয়; সব analysis ও সিদ্ধান্ত user code-এ থাকে।
