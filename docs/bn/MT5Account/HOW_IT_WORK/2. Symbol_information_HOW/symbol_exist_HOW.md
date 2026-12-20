## symbol_exist — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে low-level asynchronous method `symbol_exist()` ব্যবহার করে **terminal-এ কোনো trading symbol আছে কি না** পরীক্ষা করা হয়েছে।

এই method প্রাথমিক input data validation-এর জন্য কাজে লাগে—কোনো symbol-এ subscribe করার, trade করার বা তার parameter load করার আগে।

এটি শুধু একটি প্রশ্নের উত্তর দেয়:

> *এই নামের symbol-টি terminal চেনে কি?*

---

## Method signature

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

মূল বিষয়গুলো:

* method-টি asynchronous; `await` দিয়ে call করতে হয়।
* `symbol` — string হিসেবে symbol-এর নাম (যেমন `"EURUSD"`)।
* `deadline` ও `cancellation_event` call-এর সময়সীমা ও বাতিলকরণ নিয়ন্ত্রণ করে।
* method-টি symbol আছে কি না, সে তথ্যসহ একটি object ফেরত দেয়।

---

## 🧩 কোডের উদাহরণ — একাধিক symbol পরীক্ষা

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'আছে' if exists else 'পাওয়া যায়নি'}")

    return results
```

এই উদাহরণে `symbol_exist()` দিয়ে তালিকার symbol-গুলো একে একে পরীক্ষা করা হয়েছে।

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ Symbol-এর তালিকা ধরে এগোনো

```python
for symbol in symbols:
```

function-টি string-এর একটি তালিকা ধরে এগোয়; প্রতিটি string-এ একটি trading symbol-এর নাম থাকে।

প্রতিটি symbol আলাদাভাবে **ক্রম অনুযায়ী** পরীক্ষা করা হয়।

---

### 2️⃣ Symbol আছে কি না পরীক্ষা

```python
data = await account.symbol_exist(symbol=symbol)
```

এই ধাপে একটি asynchronous call করা হয়।

* method-এ symbol-এর নাম পাঠানো হয়।
* terminal পরীক্ষা করে এই symbol-টি তার কাছে পরিচিত কি না।
* ফলাফল response object হিসেবে ফেরত আসে।

symbol না পেলে method-টি error throw করে না—response data-তেই সেই তথ্য ফেরত আসে।

---

### 3️⃣ পরীক্ষার ফল নেওয়া

```python
results[symbol] = data.exists
```

response object-এ `exists` field থাকে।

* `True` — symbol আছে।
* `False` — symbol পাওয়া যায়নি।

অতিরিক্ত symbol information ছাড়াই শুধু এই ফলটি dictionary-তে রাখা হয়।

---

### 4️⃣ ফলাফল প্রক্রিয়াকরণ

```python
for symbol, exists in results.items():
```

সব পরীক্ষা শেষ হলে ফলাফল আলাদাভাবে প্রক্রিয়া করা হয়।

এতে সুবিধা হয়:

* প্রথমে data সংগ্রহ করা যায়;
* এরপর সিদ্ধান্ত নেওয়া বা তথ্য দেখানো যায়।

---

### 5️⃣ তথ্য দেখানো

```python
status = "[OK]" if exists else "[ERROR]"
print(f"{status} {symbol}: {'আছে' if exists else 'পাওয়া যায়নি'}")
```

এখানে application-এর সাধারণ logic ব্যবহার করা হয়েছে:

* সহজে বোঝা যায় এমন status তৈরি হয়;
* symbol-এর নাম ও পরীক্ষার ফল দেখানো হয়।

এই code পরীক্ষার ফলকে প্রভাবিত করে না—শুধু ব্যবহার সুবিধাজনক করে।

---

## সারসংক্ষেপ

এই উদাহরণে symbol-এর নাম ঠিক আছে কি না যাচাই করার সহজ উপায় হিসেবে `symbol_exist()` ব্যবহার করা হয়েছে।

প্রতিটি symbol-এর জন্য method-টি আলাদাভাবে call করা হয় এবং সেটি আছে কি না জানায়; ফলাফল প্রক্রিয়াকরণের সব logic call করা code-এই থাকে।
