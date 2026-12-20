## account_info_integer — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে low-level asynchronous method `account_info_integer()` ব্যবহার করে account-এর **integer property** কীভাবে পাওয়া যায়, তা দেখানো হয়েছে।

MetaTrader-এ integer হিসেবে থাকা value চাইতে এই method ব্যবহার করা হয়—যেমন trading অনুমোদিত কি না, leverage-এর পরিমাণ, account login, trade mode এবং অন্যান্য flag বা parameter।

`account_info_double()`-এর মতো নয়; এই method সব সময় **integer (`int`)** ফেরত দেয়।

---

## Method signature

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**মূল বিষয়গুলো:**

* method-টি asynchronous; `await` দিয়ে call করতে হয়।
* `property_id` দিয়ে account-এর **কোন integer property** চাওয়া হবে তা নির্দিষ্ট করা হয়।
* `deadline` ও `cancellation_event` call চলার সময়সীমা ও বাতিলকরণ নিয়ন্ত্রণ করে।
* ফলাফল সাধারণ Python `int` হিসেবে ফেরত আসে।

---

## 🧩 কোডের উদাহরণ — ট্রেডের আগে account যাচাই

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # account-এ trading অনুমোদিত কি না পরীক্ষা করুন
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] এই account-এ trading বন্ধ আছে")
        return False

    # leverage সঠিকভাবে সেট করা আছে কি না পরীক্ষা করুন
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] leverage-এর সেটিং সঠিক নয়")
        return False

    print(f"[OK] account ট্রেডের জন্য প্রস্তুত (leverage: 1:{leverage})")
    return True
```

এই উদাহরণে trading-এর জন্য account প্রস্তুত কি না, তা প্রাথমিকভাবে যাচাই করতে দরকারি **flag ও parameter** পাওয়ার উৎস হিসেবে `account_info_integer()` ব্যবহার করা হয়েছে।

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ Trading-এর অনুমতি পরীক্ষা

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

এখানে account-এর একটি integer property চেয়ে request করা হয়—এই flag-টি জানায় trading অনুমোদিত কি না।

* method-টি asynchronous call করে;
* return value হলো integer (`int`)।

বাস্তবে এই value boolean flag হিসেবে ব্যবহৃত হয়:

* `0` — trading বন্ধ;
* শূন্য নয় এমন value — trading অনুমোদিত।

method-টি নিজে এই value-র **অর্থ নির্ধারণ করে না**—শুধু number ফেরত দেয়।

---

### 2️⃣ Application logic-এ value ব্যবহার

```python
if not trade_allowed:
    print("[ERROR] এই account-এ trading বন্ধ আছে")
    return False
```

এই ধাপ থেকে application-এর সাধারণ logic শুরু হয়:

* `account_info_integer()` থেকে পাওয়া value-টি condition-এ ব্যবহার হয়;
* trading বন্ধ থাকলে function-এর execution শেষ হয়ে যায়।

এই সিদ্ধান্তের দায়িত্ব সম্পূর্ণভাবে **low-level API-এর বাইরে**।

---

### 3️⃣ Leverage পরীক্ষা

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

এখানে একই method-এ দ্বিতীয়বার call করা হয়েছে, তবে `property_id` আলাদা।

মনে রাখুন:

* প্রতিটি call-এ **ঠিক একটি property** চাওয়া হয়;
* method-টি value cache করে না;
* প্রতিটি value আলাদাভাবে আনা হয়।

---

### 4️⃣ শর্ত যাচাই

```python
if leverage < 1:
    print("[ERROR] leverage-এর সেটিং সঠিক নয়")
    return False
```

পাওয়া value সরাসরি ব্যবহার করা হয়:

* নির্ধারিত threshold-এর সঙ্গে তুলনা করা হয়;
* value সঠিক না হলে execution থেমে যায়।

আগের ধাপের মতোই:

* কোন leverage গ্রহণযোগ্য, method-টি তা জানে না;
* value-টির ব্যাখ্যা করার দায়িত্ব call করা code-এর।

---

## সারসংক্ষেপ

এই উদাহরণে account-এর integer parameter পাওয়ার সহজ উৎস হিসেবে `account_info_integer()` ব্যবহার করা হয়েছে।

আলাদা `property_id` দিয়ে method-টি একাধিকবার call করা হয়; ফেরত আসা value-গুলোর ওপর ভিত্তি করেই সিদ্ধান্ত নেওয়ার logic চলে।

এই পদ্ধতিতে:

* data আনা ও তার ব্যাখ্যাকে আলাদা রাখা যায়;
* বিভিন্ন strategy-তে low-level API পুনরায় ব্যবহার করা যায়;
* trading logic-এর আচরণ স্পষ্টভাবে নিয়ন্ত্রণ করা যায়।
