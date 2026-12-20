## symbol_info_double — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে low-level asynchronous method `symbol_info_double()` দিয়ে **trading symbol-এর numeric property** কীভাবে পাওয়া যায়, তা দেখানো হয়েছে।

MetaTrader-এ floating-point number হিসেবে থাকা symbol parameter পড়তে এই method ব্যবহার করা হয়—যেমন swap, spread, price step, minimum distance এবং trading-এর অন্যান্য বৈশিষ্ট্য।

প্রতিটি method call-এ একটি symbol-এর **নির্দিষ্ট একটি numeric property** চাওয়া হয়।

---

## Method signature

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

মূল বিষয়গুলো:

* method-টি asynchronous; `await` দিয়ে call করতে হয়।
* `symbol` — trading symbol-এর নাম (যেমন `"GBPUSD"`)।
* `property` দিয়ে symbol-এর **কোন numeric property** আনতে হবে তা নির্দিষ্ট হয়।
* `deadline` ও `cancellation_event` call-এর সময়সীমা ও বাতিলকরণ নিয়ন্ত্রণ করে।
* method-টি numeric property-এর value-সহ object ফেরত দেয়।

---

## 🧩 কোডের উদাহরণ — symbol-এর swap rate নেওয়া

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # long swap নিন
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # short swap নিন
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"{symbol}-এর swap:")
    print(f"  long: {long_swap_data.value:.2f}")
    print(f"  short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

এই উদাহরণে একটি symbol-এর long ও short position-এর swap value পেতে `symbol_info_double()` ব্যবহার করা হয়েছে।

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ Symbol-এর numeric property চাওয়া

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

এই ধাপে একটি asynchronous call করা হয়।

* method-এ symbol-এর নাম পাঠানো হয়।
* দ্বিতীয় argument-এ numeric property-এর type নির্দিষ্ট করা হয়।
* terminal-এ request পাঠানো হয়।

ফলাফল হিসেবে property value-সহ response object আসে।

---

### 2️⃣ অন্য property-এর জন্য আবার call

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

method-টি আবার call করা হয়, তবে এবার `property`-এর value আলাদা।

মনে রাখুন:

* প্রতিটি call-এ **ঠিক একটি property** চাওয়া হয়।
* value cache করা হয় না।
* প্রতিটি parameter আলাদা request-এ আনা হয়।

---

### 3️⃣ Numeric value নেওয়া

```python
long_swap_data.value
short_swap_data.value
```

ফেরত আসা object-এ `value` field থাকে।

* এই field-এ numeric property-এর value থাকে।
* value-এর type `float`।

`.value` বের করার পর number-টি সাধারণ Python value-এর মতো ব্যবহার করা যায়।

---

### 4️⃣ পাওয়া data ব্যবহার

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

পাওয়া value-গুলো একটি dictionary-তে একত্র করা হয়।

এটি শুধু call করা code-এর সুবিধার জন্য; `symbol_info_double()` method নিজে:

* property-গুলো একত্র করে না।
* value-গুলোর অর্থ ব্যাখ্যা করে না।
* value-গুলো কীভাবে ব্যবহার হবে, তা জানে না।

---

## সারসংক্ষেপ

এই উদাহরণে trading symbol-এর numeric parameter পাওয়ার উৎস হিসেবে `symbol_info_double()` ব্যবহার করা হয়েছে।

যতগুলো property দরকার, method-টি ততবার call করা হয়; data প্রক্রিয়াকরণ ও একত্র করার logic user-এর code-এ থাকে।
