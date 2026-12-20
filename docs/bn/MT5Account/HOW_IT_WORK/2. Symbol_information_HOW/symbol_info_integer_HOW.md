## symbol_info_integer — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে low-level asynchronous method `symbol_info_integer()` ব্যবহার করে **trading symbol-এর integer property** কীভাবে পাওয়া যায়, তা দেখানো হয়েছে।

MetaTrader-এ integer হিসেবে থাকা symbol parameter পড়তে এই method ব্যবহার করা হয়—যেমন decimal place-এর সংখ্যা, spread, trading mode এবং অন্যান্য numeric বৈশিষ্ট্য।

প্রতিটি method call-এ একটি symbol-এর **নির্দিষ্ট একটি integer property** চাওয়া হয়।

---

## Method signature

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

মূল বিষয়গুলো:

* method-টি asynchronous; `await` দিয়ে call করতে হয়।
* `symbol` — trading symbol-এর নাম (যেমন `"EURUSD"`)।
* `property` দিয়ে symbol-এর **কোন integer property** আনতে হবে তা নির্দিষ্ট হয়।
* `deadline` ও `cancellation_event` call-এর সময়সীমা ও বাতিলকরণ নিয়ন্ত্রণ করে।
* method-টি integer property-এর value-সহ object ফেরত দেয়।

---

## 🧩 কোডের উদাহরণ — digits ও spread নেওয়া

```python
# decimal place-এর সংখ্যা নিন
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"দশমিক ঘর: {result.value}")

# point-এ spread নিন
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} point")
```

এই উদাহরণে price calculation ও symbol-এর trading condition-এ সরাসরি প্রভাব ফেলে এমন parameter পেতে `symbol_info_integer()` ব্যবহার করা হয়েছে।

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ Decimal place-এর সংখ্যা চাওয়া

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

এই ধাপে একটি asynchronous call করা হয়।

* method-এ symbol-এর নাম পাঠানো হয়।
* দ্বিতীয় argument-এ integer property-এর type (`SYMBOL_DIGITS`) নির্দিষ্ট করা হয়।
* terminal ফলাফলসহ response object ফেরত দেয়।

সংখ্যাসূচক value-টি `result.value` field-এ থাকে।

---

### 2️⃣ পাওয়া value ব্যবহার

```python
print(f"দশমিক ঘর: {result.value}")
```

* `result.value` — decimal place-এর সংখ্যা।
* value-এর type — `int`।
* value-টি সরাসরি price calculation-এ ব্যবহার করা যায়।

এই ধাপে আর কোনো API call হয় না।

---

### 3️⃣ Spread চাওয়া

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

একই symbol-এর জন্য method-টি আবার call করা হয়, তবে property আলাদা।

মনে রাখুন:

* প্রতিটি call-এ **ঠিক একটি property** আনা হয়।
* value স্বয়ংক্রিয়ভাবে cache করা হয় না।
* প্রতিটি property আলাদা call-এ চাওয়া হয়।

---

### 4️⃣ Spread value ব্যবহার

```python
print(f"Spread: {spread_result.value} point")
```

* `spread_result.value` — point-এ spread।
* value-টি integer।
* conversion ছাড়াই সরাসরি ব্যবহার করা হয়।

---

## সারসংক্ষেপ

এই উদাহরণে trading symbol-এর integer parameter পাওয়ার উৎস হিসেবে `symbol_info_integer()` ব্যবহার করা হয়েছে।

প্রয়োজনীয় প্রতিটি property-এর জন্য method-টি আলাদাভাবে call করা হয়; পাওয়া value ব্যবহারের সব logic call করা code-এই থাকে।
