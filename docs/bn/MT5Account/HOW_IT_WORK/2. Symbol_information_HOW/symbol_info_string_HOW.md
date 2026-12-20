## symbol_info_string — এটি কীভাবে কাজ করে (SYMBOL_PATH)

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে low-level asynchronous method `symbol_info_string()` দিয়ে symbol-এর string property নিয়ে application code-এ parse করা দেখানো হয়েছে।

এখানে `SYMBOL_PATH` property ব্যবহার করা হয়েছে। এটি MetaTrader terminal-এর Market Watch hierarchy-তে symbol-টির অবস্থান জানায়।

---

## Method signature

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

মূল বিষয়গুলো:

* method-টি asynchronous; `await` দিয়ে call করতে হয়।
* `symbol` — trading symbol-এর নাম।
* `property` দিয়ে symbol-এর কোন string property আনতে হবে তা নির্দিষ্ট হয়।
* method-টি string property-এর value-সহ object ফেরত দেয়।

---

## 🧩 কোডের উদাহরণ — symbol path নেওয়া ও parse করা

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"symbol path: {path}")
print(f"hierarchy: {' > '.join(folders)}")
```

এই উদাহরণে `symbol_info_string()` দিয়ে symbol path নেওয়া হয়, তারপর string-টিকে আলাদা স্তরে parse করা হয়।

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ Symbol-এর string property চাওয়া

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

এই ধাপে:

* একটি asynchronous call করা হয়;
* symbol-এর নাম ও string property type terminal-এ পাঠানো হয়;
* response object ফেরত আসে।

method-টি নিজে value-টির অর্থ ব্যাখ্যা করে না—শুধু symbol-এর সঙ্গে যুক্ত string ফেরত দেয়।

---

### 2️⃣ Value বের করা

```python
path = result.value
```

এখানে:

* `result.value` — সাধারণ Python string;
* উদাহরণের value:

```
Forex\\Majors\\EURUSD
```

এই line-এর পর API-সংক্রান্ত কাজ শেষ; এরপর শুধু local value ব্যবহার করা হয়।

---

### 3️⃣ String-কে স্তরে ভাগ করা

```python
folders = path.split("\\")
```

স্তরগুলোর বিভাজক হলো `\\` character।

ফলাফলটি string-এর একটি list:

```python
["Forex", "Majors", "EURUSD"]
```

string parse করার কাজ সম্পূর্ণ user code-এ হয়।

---

### 4️⃣ সহজে বোঝার মতো উপস্থাপন

```python
print(f"hierarchy: {' > '.join(folders)}")
```

এই ধাপটির API-এর সঙ্গে সম্পর্ক নেই।

এটি শুধু নিচের কাজে লাগে:

* hierarchy দৃশ্যমানভাবে দেখাতে;
* debugging করতে;
* interface-এ output দেখাতে।

---

## SYMBOL_PATH-এর অর্থ কী

`SYMBOL_PATH` হলো MetaTrader terminal-এর Market Watch tree-তে **symbol-টি কোথায় আছে তার string বিবরণ**।

path-এর শেষ element-টি সব সময় symbol-টিকেই বোঝায়; তার আগের element-গুলো হলো যে group-গুলোর মধ্যে symbol-টি দেখানো হয়।

যেমন:

```
Forex\\Majors\\EURUSD
```

এর অর্থ:

> `EURUSD` symbol-টি `Forex` group-এর ভেতরের `Majors` group-এ রয়েছে।

---

## গুরুত্বপূর্ণ নোট

`SYMBOL_PATH`-এর structure:

* standard নির্দিষ্ট নয়;
* broker-ভেদে আলাদা হতে পারে;
* স্তরের সংখ্যাও ভিন্ন হতে পারে।

তাই path-কে নির্দিষ্ট format হিসেবে নয়, **বর্ণনামূলক metadata** হিসেবে ধরতে হবে।

---

## সারসংক্ষেপ

এই উদাহরণে symbol-এর string property পেতে ও application code-এ parse করতে `symbol_info_string()` ব্যবহার করা হয়েছে।

method-টি string-এর ব্যাখ্যা না করেই ফেরত দেয়; value বিশ্লেষণ ও ব্যবহারের সব logic user code-এ থাকে।
