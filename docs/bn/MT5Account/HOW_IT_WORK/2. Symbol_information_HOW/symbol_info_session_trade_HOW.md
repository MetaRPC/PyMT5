## symbol_info_session_trade — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে low-level asynchronous method `symbol_info_session_trade()` ব্যবহার করে **এই মুহূর্তে একটি symbol-এ trading করা যাবে কি না** নির্ধারণ করা হয়েছে।

quote session-এর সঙ্গে trading session-এর প্রশ্নটি আলাদা:

> *এই মুহূর্তে এই symbol-এ trade **খোলা ও বন্ধ করা যাবে কি?*

order পাঠানোর আগে এটি একটি প্রচলিত safety check।

---

## Method signature

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

মূল বিষয়গুলো:

* method-টি asynchronous; `await` দিয়ে call করতে হয়।
* `symbol` — trading symbol-এর নাম।
* `day_of_week` — যে দিনের trading session পরীক্ষা করতে হবে।
* `session_index` — ওই দিনের trading session index (গণনা `0` থেকে শুরু)।
* method-টি trading session-এর শুরুর ও শেষের সময়সহ object ফেরত দেয়।

---

## 🧩 কোডের উদাহরণ — এখন trading করা যাবে কি না পরীক্ষা

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # Sunday
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False
```

এই উদাহরণে বর্তমান মুহূর্তে **একটি trading session** পরীক্ষা করতে method-টি ব্যবহার করা হয়েছে।

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ আজ সপ্তাহের কোন দিন তা নির্ধারণ

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

এখানে API call-এর জন্য data প্রস্তুত করা হয়।

* `datetime.weekday()` `0` (Monday) থেকে `6` (Sunday) পর্যন্ত একটি number ফেরত দেয়।
* MT5-এর `DayOfWeek` enum-এ ক্রমটি হলো:

  * `0` — Sunday;
  * `1` — Monday;
  * …

code-টি value-কে `symbol_info_session_trade()` method-এর প্রত্যাশিত format-এ রূপান্তর করে।

---

### 2️⃣ Trading session চাওয়া

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

এই ধাপে একটি asynchronous call করা হয়।

method-টি এই প্রশ্নের উত্তর দেয়:

> *এই দিনে এই symbol-এর জন্য index 0-তে কোনো trading session আছে কি?*

session থাকলে:

* trading শুরুর ও শেষের সময়সহ object ফেরত আসে।

session না থাকলে:

* server error ফেরত দেয়;
* control `except` block-এ যায়।

---

### 3️⃣ বর্তমান সময় API format-এ রূপান্তর

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

trading session-এর সময় **দিনের শুরু থেকে মোট সেকেন্ড** হিসেবে ফেরত আসে।

বর্তমান সময়ের সঙ্গে session-এর সীমা সঠিকভাবে তুলনা করতে এটিকেও একই format-এ রূপান্তর করা হয়।

---

### 4️⃣ সময় session-এর মধ্যে পড়ে কি না পরীক্ষা

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

উদাহরণটির মূল check এটি।

* বর্তমান সময় trading session-এর মধ্যে থাকলে;
* trading করা যাবে বলে ধরা হয়।

বর্তমান সময় এই interval-এর বাইরে হলে trading বন্ধ।

---

### 5️⃣ Trading session না থাকার পরিস্থিতি

```python
except Exception:
    return False
```

যদি:

* trading session না থাকে;
* দিনটি trading-এর দিন না হয়;
* session index না থাকে,

তাহলে function `False` ফেরত দেয়।

trading session না থাকাকে স্বাভাবিক পরিস্থিতি হিসেবে ধরা হয়।

---

## সারসংক্ষেপ

এই উদাহরণে এই মুহূর্তে symbol-এ trading করা যাবে কি না পরীক্ষা করতে `symbol_info_session_trade()` ব্যবহার করা হয়েছে।

method-টি একটি trading session-এর সময়সীমা ফেরত দেয়। বর্তমান সময় নির্ধারণ, তুলনা ও ফলাফলের ব্যাখ্যার সব logic user code-এ করা হয়।
