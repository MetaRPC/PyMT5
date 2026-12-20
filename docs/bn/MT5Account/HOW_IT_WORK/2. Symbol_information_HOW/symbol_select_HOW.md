## symbol_select — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে low-level asynchronous method `symbol_select()` দিয়ে **Market Watch-এর symbol পরিচালনা**—যোগ করা ও সরানো—দেখানো হয়েছে।

উদাহরণে একটি ব্যবহারিক কাজ করা হয়েছে: আগে থেকে নির্ধারিত list-এ নেই এমন সব symbol Market Watch থেকে সরানো।

---

## Method signature

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

মূল বিষয়গুলো:

* method-টি asynchronous; `await` দিয়ে call করতে হয়।
* `symbol` — trading symbol-এর নাম।
* `select=True` symbol-টিকে Market Watch-এ যোগ করে।
* `select=False` symbol-টিকে Market Watch থেকে সরায়।
* method-টি operation-এর result ফেরত দেয়।

---

## 🧩 কোডের উদাহরণ — Market Watch পরিষ্কার করা

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"সরানো হয়েছে: {symbol}")

    print(f"Market Watch থেকে {len(removed)}টি symbol সরানো হয়েছে")
    return removed
```

এই উদাহরণে দেখানো symbol-এর list পরিচালনায় `symbol_select()`-এর ব্যবহার দেখানো হয়েছে।

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ নির্বাচিত symbol-এর সংখ্যা জানা

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

এই ধাপে:

* Market Watch-এ থাকা symbol-এর সংখ্যা চাওয়া হয়;
* iteration-এর শেষসীমা হিসেবে এই value ব্যবহার হয়।

---

### 2️⃣ Index অনুযায়ী symbol ধরে এগোনো

```python
for i in range(total):
```

code-টি Market Watch-এ বর্তমানে থাকা সব symbol ধরে একে একে এগোয়।

---

### 3️⃣ Symbol-এর নাম নেওয়া

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

এই ধাপে:

* index দিয়ে symbol-এর নাম নেওয়া হয়;
* সরানো হবে কি না, তা ঠিক করতে নামটি ব্যবহার হয়।

---

### 4️⃣ Market Watch থেকে symbol সরানো

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

symbol-টি `keep_symbols` list-এ না থাকলে:

* `select=False` দিয়ে `symbol_select()` call করা হয়;
* symbol-টিকে Market Watch থেকে সরাতে terminal-এ command পাঠানো হয়।

---

### 5️⃣ Operation-এর result পরীক্ষা

```python
if data.success:
```

method-টি `success` flag-সহ object ফেরত দেয়:

* `True` — operation সফলভাবে সম্পন্ন হয়েছে;
* `False` — operation সম্পন্ন হয়নি।

result-এর অর্থ কী হবে, তা user code নির্ধারণ করে।

---

## Low-level method-এর ভূমিকা

কোনটির দায়িত্ব কোথায় শেষ, তা স্পষ্ট:

**`symbol_select()`-এর কাজ:**

* Market Watch-এ symbol যোগ করা বা সরানো;
* একটি নির্দিষ্ট operation করা;
* operation-এর result ফেরত দেওয়া।

**`cleanup_market_watch()`-এর কাজ:**

* কোন symbol রাখা হবে তা নির্ধারণ করা;
* list ধরে iteration পরিচালনা করা;
* কোনগুলো সরানো হবে তা ঠিক করা;
* ফলাফল একত্র করা।

---

## সারসংক্ষেপ

এই উদাহরণে low-level API দিয়ে state পরিচালনার ধাপ দেখানো হয়েছে:

> **বর্তমান state জানা → সিদ্ধান্ত → state পরিবর্তন → result পরীক্ষা**

`symbol_select()` একটি symbol যোগ বা সরানোর একক operation করে; Market Watch পরিচালনার বাকি সব logic user code-এ থাকে।
