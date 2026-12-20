## symbol_params_many — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে pagination ব্যবহার করে **সব symbol-এর parameter** আনতে low-level asynchronous method `symbol_params_many()` কীভাবে ব্যবহার করতে হয়, তা দেখানো হয়েছে।

একসঙ্গে একাধিক symbol-এর তথ্য batch আনার জন্য `symbol_params_many()` তৈরি করা হয়েছে। symbol-এর সংখ্যা অনেক হতে পারে বলে API-তে **pagination** ব্যবহার হয়।

---

## Method signature

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

মূল বিষয়গুলো:

* method-টি asynchronous; `await` দিয়ে call করতে হয়।
* request parameter `SymbolParamsManyRequest` object-এর মাধ্যমে পাঠানো হয়।
* request-এ pagination-এর setting নির্দিষ্ট করা হয়।
* প্রতিটি call-এ method-টি data-র একটি page ফেরত দেয়।

---

## 🧩 কোডের উদাহরণ — সব page ধরে এগোনো

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"page {page_number}: {len(data.symbol_infos)}টি symbol পাওয়া গেছে")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"মোট {len(all_symbols)}টি symbol পাওয়া গেছে")
    return all_symbols
```

এই উদাহরণে loop-এর ভেতরে `symbol_params_many()` ব্যবহার করে সব page একে একে আনা হয়।

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ Pagination parameter নির্ধারণ

```python
page_number = 0
items_per_page = 100
```

* `page_number` page number নির্দিষ্ট করে (গণনা `0` থেকে শুরু)।
* `items_per_page` প্রতি page-এ সর্বোচ্চ কতটি symbol থাকবে তা নির্ধারণ করে।

গতি ও data-র পরিমাণের ভারসাম্য দেখে user page size বেছে নেন।

---

### 2️⃣ Request তৈরি

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

loop-এর প্রতিটি ধাপে:

* নতুন request object তৈরি হয়;
* তাতে বর্তমান page-এর parameter বসানো হয়।

method-টি pagination state সংরক্ষণ করে না—page পরিচালনার সব কাজ user code-এ হয়।

---

### 3️⃣ এক page data আনা

```python
data = await account.symbol_params_many(request)
```

এই ধাপে:

* একটি asynchronous call করা হয়;
* server symbol-এর একটি page ফেরত দেয়;
* response-এ থাকে:

    * বর্তমান page-এর symbol parameter-এর list;
    * মোট symbol-এর সংখ্যা (`symbols_total`)।

---

### 4️⃣ ফল একত্র করা

```python
all_symbols.extend(data.symbol_infos)
```

পাওয়া data মূল list-এ যোগ করা হয়।

API page-গুলো স্বয়ংক্রিয়ভাবে একত্র করে না—user code-এ হাতে এই কাজ করতে হয়।

---

### 5️⃣ Loop থামার শর্ত

```python
if len(all_symbols) >= data.symbols_total:
    break
```

নিচের শর্ত পূরণ হলে loop থামে:

* সংগ্রহ করা symbol-এর সংখ্যা মোট সংখ্যায় পৌঁছালে।

---

```python
if len(data.symbol_infos) == 0:
    break
```

অতিরিক্ত safety check:

* server খালি page ফেরত দিলে;
* এরপর আর request পাঠানোর প্রয়োজন নেই।

---

### 6️⃣ পরের page-এ যাওয়া

```python
page_number += 1
```

বর্তমান page process করার পর page number বাড়ানো হয়, তারপর loop চলতে থাকে।

---

## Low-level method-এর ভূমিকা

কোনটির দায়িত্ব কোথায় শেষ, তা স্পষ্ট:

**`symbol_params_many()`-এর কাজ:**

* symbol parameter-এর একটি page ফেরত দেওয়া;
* মোট symbol-এর সংখ্যা জানানো;
* pagination পরিচালনা না করা;
* data একত্র না করা।

**`get_all_symbols()`-এর কাজ:**

* page number পরিচালনা করা;
* ফল একত্র করা;
* loop থামার শর্ত নির্ধারণ করা;
* চূড়ান্ত list তৈরি করা।

---

## সারসংক্ষেপ

এই উদাহরণে pagination-সহ low-level method ব্যবহারের প্রচলিত ধাপ দেখানো হয়েছে:

> **page-এর request → data process → শর্ত পরীক্ষা → পরের page-এর request**

`symbol_params_many()` page অনুযায়ী data দেয়; iteration ও data একত্র করার সব logic user code-এ থাকে।
