## symbol_info_margin_rate — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে low-level asynchronous method `symbol_info_margin_rate()` দিয়ে trade-এর দিক অনুযায়ী **trading symbol-এর margin requirement** কীভাবে পাওয়া যায়, তা দেখানো হয়েছে।

দিকের ওপর নির্ভর করে না এমন symbol parameter (digits, spread, swap ইত্যাদি) থেকে আলাদা, margin requirement **BUY ও SELL-এর ক্ষেত্রে ভিন্ন হতে পারে**।

নিচের বিষয়গুলো জানতে এই method কাজে লাগে:

* position খুলতে কত margin দরকার;
* BUY ও SELL-এর শর্ত একই কি না;
* account type বা instrument margin calculation-এ কী প্রভাব ফেলে।

---

## Method signature

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

মূল বিষয়গুলো:

* method-টি asynchronous; `await` দিয়ে call করতে হয়।
* `symbol` — trading symbol-এর নাম (যেমন `"XAUUSD"`)।
* `order_type` দিয়ে trade-এর দিক (`BUY`, `SELL` ইত্যাদি) নির্দিষ্ট হয়।
* `deadline` ও `cancellation_event` call-এর সময়সীমা ও বাতিলকরণ নিয়ন্ত্রণ করে।
* method-টি margin coefficient-সহ object ফেরত দেয়।

---

## 🧩 কোডের উদাহরণ — BUY ও SELL-এর margin তুলনা

```python
# BUY-এর margin rate নিন
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# SELL-এর margin rate নিন
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD margin rate:")
print(f"  BUY - প্রাথমিক: {buy_rates.initial_margin_rate}, maintenance: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - প্রাথমিক: {sell_rates.initial_margin_rate}, maintenance: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  দুই দিকের margin rate একই (hedge account)")
else:
    print("  margin rate আলাদা (account type পরীক্ষা করুন)")
```

এই উদাহরণে একই symbol-এর জন্য method-টি দুইবার call করা হয়েছে, তবে trade-এর দিক আলাদা।

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ BUY-এর margin parameter চাওয়া

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

এই ধাপে:

* একটি asynchronous call করা হয়।
* symbol-এর নাম ও BUY order type terminal-এ পাঠানো হয়।
* BUY-এর margin parameter-সহ object ফেরত আসে।

ফেরত আসা object-এ সেই coefficient থাকে, যা terminal BUY position-এর margin হিসাব করতে ব্যবহার করে।

---

### 2️⃣ SELL-এর margin parameter চাওয়া

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

method-টি আবার call করা হয়:

* একই symbol;
* একই method;
* trade-এর দিক আলাদা।

এবার SELL position-এর margin parameter-সহ দ্বিতীয় object ফেরত আসে।

প্রতিটি call:

* আলাদাভাবে সম্পন্ন হয়;
* আলাদা request পাঠায়;
* শুধু নির্দিষ্ট দিকের data ফেরত দেয়।

---

### 3️⃣ পাওয়া data নিয়ে কাজ

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

দুটি object-এই (`buy_rates` ও `sell_rates`) একই field থাকে:

* `initial_margin_rate` — প্রাথমিক margin coefficient;
* `maintenance_margin_rate` — maintenance margin coefficient।

এগুলো numeric value; এগুলো:

* তুলনা করা যায়;
* log-এ লেখা যায়;
* নিজের calculation-এ ব্যবহার করা যায়।

---

### 4️⃣ Margin requirement তুলনা

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

এখান থেকে application logic শুরু হয়।

উদাহরণে BUY ও SELL-এর **initial margin** তুলনা করা হয়েছে:

* value সমান হলে margin condition দুই দিকেই একই;
* value আলাদা হলে requirement trade-এর দিকের ওপর নির্ভরশীল।

এই তুলনা API-এর কাজ নয়—এটি user code-এর সিদ্ধান্ত।

---

### 5️⃣ ফলাফলের অর্থ বোঝা

```python
print("দুই দিকের margin rate একই (hedge account)")
```

value-গুলো মিলে গেলে সাধারণত বোঝা যায়:

* account hedge mode-এ চলছে;
* BUY ও SELL-এর margin requirement একই।

---

```python
print("margin rate আলাদা (account type পরীক্ষা করুন)")
```

value-গুলো আলাদা হলে:

* margin position-এর দিকের ওপর নির্ভর করে;
* এর কারণ account type বা instrument হতে পারে।

code কোনো অনুমান করে না; শুধু পার্থক্যটি নথিবদ্ধ করে।

---

## সারসংক্ষেপ

এই উদাহরণে একটি symbol-এর বিভিন্ন trade direction-এর margin requirement পেতে ও তুলনা করতে `symbol_info_margin_rate()` ব্যবহার করা হয়েছে।

method-টি নির্দিষ্ট symbol ও order type-এর margin coefficient ফেরত দেয়; বিশ্লেষণ ও ব্যাখ্যার সব logic call করা code-এই থাকে।
