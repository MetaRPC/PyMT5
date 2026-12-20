## symbol_is_synchronized — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে low-level asynchronous method `symbol_is_synchronized()` ব্যবহার করে **symbol ব্যবহারের জন্য প্রস্তুত কি না** বোঝা এবং server-এর সঙ্গে synchronization হওয়া পর্যন্ত অপেক্ষা করা দেখানো হয়েছে।

symbol synchronization বলতে বোঝায়:

* terminal instrument-এর data load করেছে;
* symbol থেকে quote, session ও tick নেওয়া যাচ্ছে।

synchronization শেষ হওয়ার আগে অনেক market method খালি বা ভুল data দিতে পারে।

---

## Method signature

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

মূল বিষয়গুলো:

* method-টি asynchronous; `await` দিয়ে call করতে হয়।
* `symbol` — trading symbol-এর নাম।
* method-টি synchronization flag-সহ object ফেরত দেয়।
* method-টি synchronization শুরু করে না; শুধু বর্তমান state জানায়।

---

## 🧩 কোডের উদাহরণ — symbol synchronization-এর জন্য অপেক্ষা

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} ইতিমধ্যে synchronized")
        return True

    print(f"{symbol} select করা হচ্ছে...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{attempt + 1} বার চেষ্টা করার পর {symbol} synchronized হয়েছে")
            return True

        print(f"চেষ্টা {attempt + 1}/{max_retries}: এখনও অপেক্ষা চলছে...")

    print(f"{max_retries} বার চেষ্টা করেও {symbol} synchronize করা যায়নি")
    return False
```

এই উদাহরণে একটি প্রচলিত ধাপ দেখানো হয়েছে: **check → শুরু → অপেক্ষা → আবার check**।

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ বর্তমান synchronization state পরীক্ষা

```python
result = await account.symbol_is_synchronized(symbol)
```

এই ধাপে:

* একটি asynchronous call করা হয়;
* symbol synchronized কি না server জানায়;
* ফলাফল `result.synchronized` field-এ থাকে।

value `True` হলে আর কিছু করার দরকার নেই।

---

### 2️⃣ Terminal-এ symbol select করা

```python
await account.symbol_select(symbol, True)
```

symbol এখনও synchronized না হলে:

* জোর করে Market Watch-এ select (যোগ) করা হয়;
* এতে symbol-এর data load শুরু হয়।

মনে রাখুন: synchronization সঙ্গে সঙ্গে হয় না।

---

### 3️⃣ বিরতি দিয়ে বারবার পরীক্ষা

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

বিরতির সময় বাড়িয়ে অপেক্ষা করা হয়:

* প্রথমবার — 0.5 সেকেন্ড পর;
* এরপর বিরতি ধীরে ধীরে বাড়ে।

এতে server-এর data load শেষ করার সময় হয়।

---

### 4️⃣ অপেক্ষার পর ফল পরীক্ষা

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

প্রতিটি বিরতির পর:

* আবার পরীক্ষা করা হয়;
* synchronization শেষ হলে function `True` ফেরত দেয়।

---

### 5️⃣ Synchronization না হলে

```python
print(f"{max_retries} বার চেষ্টা করেও {symbol} synchronize করা যায়নি")
return False
```

সব চেষ্টা শেষে symbol synchronized না হলে:

* symbol-টিকে অনুপলব্ধ ধরা হয়;
* এরপর এটি নিয়ে আর কাজ করা হয় না।

---

## Low-level method-এর ভূমিকা

কোনটির দায়িত্ব কোথায় শেষ, তা স্পষ্ট:

**`symbol_is_synchronized()`-এর কাজ:**

* symbol-এর বর্তমান synchronization state জানানো;
* data load শুরু না করা;
* synchronization শেষ হওয়া পর্যন্ত অপেক্ষা না করা।

**`ensure_symbol_synchronized()`-এর কাজ:**

* synchronization না থাকলে কী করতে হবে তা ঠিক করা;
* symbol select করা শুরু করা;
* অপেক্ষা ও retry পরিচালনা করা;
* চূড়ান্ত সিদ্ধান্ত নেওয়া।

---

## সারসংক্ষেপ

এই উদাহরণে low-level API-তে state নিয়ে কাজের একটি প্রচলিত ধাপ দেখানো হয়েছে:

> **state check → action শুরু → আবার check → সিদ্ধান্ত**

`symbol_is_synchronized()` শুধু বর্তমান state-এর তথ্য দেয়; অপেক্ষা ও synchronization পরিচালনার সব logic user code-এ থাকে।
