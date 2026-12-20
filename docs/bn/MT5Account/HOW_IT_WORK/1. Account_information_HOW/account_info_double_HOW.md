## account_info_double — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে low-level asynchronous method `account_info_double()` ব্যবহার করে অ্যাকাউন্টের **নির্দিষ্ট একটি সংখ্যাসূচক property** কীভাবে পাওয়া যায়, তা দেখানো হয়েছে।

এই method-টি floating-point number হিসেবে সংরক্ষিত **একটি নির্দিষ্ট account value** পাওয়ার জন্য তৈরি (যেমন balance, equity বা margin level)।

এটি **একটি request** পাঠায় এবং `float` type-এর **একটি value** ফেরত দেয়।

এই method কোনো aggregation, validation বা trading logic চালায় না।

সহজভাবে বললে:

> method-টি শুধু বলে, *"এই সংখ্যাসূচক account property-টি দিন"*;
> এরপর ফলাফলটি সাধারণ Python `float` হিসেবে ফেরত দেয়।

---

## Method signature

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**মূল বিষয়গুলো:**

* method-টি **asynchronous**; এটি `await` দিয়ে call করতে হয়।
* `property_id` দিয়ে **কোন account property** চাওয়া হবে তা নির্দিষ্ট করা হয়।
* `deadline` ও `cancellation_event` call চলার **সময়সীমা ও বাতিলকরণ** নিয়ন্ত্রণ করে।
* return value হলো সাধারণ Python `float`।

---

## 🧩 কোডের উদাহরণ — ট্রেড করার আগে margin level পরীক্ষা

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Margin level: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Margin level {margin_level:.2f}% ন্যূনতম {min_level:.2f}%-এর নিচে"
        )

    return True
```

এই উদাহরণে trade খোলার আগে সাধারণ safety check করার **ভিত্তি** হিসেবে `account_info_double()` ব্যবহার করা হয়েছে।

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ Method call

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

এই line-টি account-এর একটি সংখ্যাসূচক property-এর জন্য **একটি request** পাঠায়।

* `ACCOUNT_MARGIN_LEVEL` দিয়ে **কোন value পাওয়া হবে** তা নির্দিষ্ট হয়।
* method-টি asynchronousভাবে terminal-এর response-এর জন্য অপেক্ষা করে।
* সফল হলে `float` ফেরত আসে।

এই ধাপে:

* কোনো validation হয় না;
* value-টির অর্থ ব্যাখ্যা করা হয় না;
* terminal যে number দেয়, সেটিই হুবহু ফেরত আসে।

---

### 2️⃣ Return value ব্যবহার

```python
print(f"Margin level: {margin_level:.2f}%")
```

return value-টি সাধারণ Python number।

* protobuf object নেই;
* nested structure নেই;
* data parse করারও দরকার নেই।

এই value সরাসরি calculation, log বা condition-এ ব্যবহার করা যায়।

---

### 3️⃣ Business logic প্রয়োগ

```python
if margin_level < min_level:
    raise ValueError(...)
```

সংখ্যাসূচক value পাওয়ার পর **application-এর সাধারণ business logic** শুরু হয়।

এই উদাহরণে:

* `margin_level` হলো `account_info_double()` থেকে পাওয়া value।
* `min_level` হলো strategy logic বা risk management-এ নির্ধারিত threshold।

কোডটি শুধু দুটি number তুলনা করে সিদ্ধান্ত নেয়:

* margin level গ্রহণযোগ্য সীমার নিচে হলে execution থেমে যায়;
* condition পূরণ হলে function সফলভাবে শেষ হয়।

কোন কাজের দায়িত্ব কোথায় শেষ হয়, তা মনে রাখা জরুরি:

* `account_info_double()` **শুধু number ফেরত দেয়**;
* value তুলনা, ব্যাখ্যা এবং সে অনুযায়ী ব্যবস্থা নেওয়া **API-এর কাজ নয়**।

low-level method-টি এভাবেই ব্যবহারের জন্য: এটি data source হিসেবে কাজ করে, আর এর ওপর আপনার strategy logic তৈরি হয়।

---

## এই method কী করে

* account-এর **একটি সংখ্যাসূচক property** চায়;
* **একটি asynchronous call** করে;
* `float` type-এর **একটি value** ফেরত দেয়।

সাধারণ ব্যবহার:

* balance পরীক্ষা;
* equity পর্যবেক্ষণ;
* margin ও free margin নিয়ন্ত্রণ;
* risk management-এর condition পরীক্ষা।


---

## সারসংক্ষেপ

* `account_info_double()` সংখ্যাসূচক account property পাওয়ার **low-level getter**।
* প্রতিটি call-এ এটি **ঠিক একটি property** আনে।
* method-টি ব্যবহার-উপযোগী Python `float` ফেরত দেয়।
* সিদ্ধান্ত নেওয়ার সব logic call করা code-এই থাকে।
