## symbol_info_session_quote — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে low-level asynchronous method `symbol_info_session_quote()` ব্যবহার করে trading symbol-এর **quote session** কীভাবে পাওয়া যায়, তা দেখানো হয়েছে।

সপ্তাহের নির্দিষ্ট দিনে terminal **কোন সময়ে একটি symbol-এর quote প্রকাশ করে**, তা জানতে method-টি ব্যবহার করা হয়।

মনে রাখুন:

* এটি *quote*-এর সময়সূচি; trading করা যাবে কি না, তা নয়।
* সপ্তাহের দিনভেদে session আলাদা হতে পারে।
* একই দিনে একাধিক session থাকতে পারে।

---

## Method signature

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

মূল বিষয়গুলো:

* method-টি asynchronous; `await` দিয়ে call করতে হয়।
* `symbol` — trading symbol-এর নাম (যেমন `"EURUSD"`)।
* `day_of_week` — সপ্তাহের নির্দিষ্ট দিন।
* `session_index` — ওই দিনের session index (গণনা `0` থেকে শুরু)।
* method-টি session-এর শুরুর ও শেষের সময়সহ object ফেরত দেয়।

---

## 🧩 কোডের উদাহরণ — সপ্তাহের সব quote session নেওয়া

```python
days = {
    market_info_pb2.SUNDAY: "Sunday",
    market_info_pb2.MONDAY: "Monday",
    market_info_pb2.TUESDAY: "Tuesday",
    market_info_pb2.WEDNESDAY: "Wednesday",
    market_info_pb2.THURSDAY: "Thursday",
    market_info_pb2.FRIDAY: "Friday",
    market_info_pb2.SATURDAY: "Saturday"
}

print("EURUSD-এর quote session:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, "from").seconds // 3600
        from_mins = (getattr(session, "from").seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception:
        print(f"  {day_name:10s} কোনো session নেই")
```

এই উদাহরণে সপ্তাহের প্রতিটি দিনের **প্রথম quote session (`session_index = 0`)** চাওয়া হয়েছে।

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ সপ্তাহের দিনগুলো ধরে এগোনো

```python
for day_enum, day_name in days.items():
```

code-টি সপ্তাহের প্রতিটি দিন ধরে ক্রমানুসারে এগোয়।

* API call করার সময় `day_enum` ব্যবহার হয়।
* সাজানো output দেখানোর জন্য শুধু `day_name` ব্যবহার হয়।

প্রতিটি দিন আলাদাভাবে process করা হয়।

---

### 2️⃣ Quote session চাওয়া

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

এই ধাপে একটি asynchronous call করা হয়।

method-টি এই প্রশ্নের উত্তর দেয়:

> *এই দিনে এই symbol-এর জন্য index 0-তে কোনো quote session আছে কি?*

session থাকলে:

* শুরুর ও শেষের সময়সহ object ফেরত আসে।

session না থাকলে:

* server error ফেরত দেয়;
* control `except` block-এ যায়।

---

### 3️⃣ Session time-এর format

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

session-এর শুরুর ও শেষের সময় **দিনের শুরু থেকে মোট সেকেন্ড** হিসেবে ফেরত আসে।

`HH:MM` format-এ রূপান্তরের কাজ পুরোপুরি user code-এ করা হয়।

API শুধু raw time value ফেরত দেয়।

---

### 4️⃣ Session-এর তথ্য দেখানো

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

session থাকলে:

* সপ্তাহের দিন দেখানো হয়;
* quote-এর সময়সীমা দেখানো হয়।

এটি কেবল data দেখানোর একটি উপায়।

---

### 5️⃣ Session না থাকার ক্ষেত্রে

```python
except Exception:
    print(f"  {day_name:10s} কোনো session নেই")
```

নির্দিষ্ট দিনে index `0`-এর quote session না থাকলে:

* exception ধরা হয়;
* `কোনো session নেই` message দেখানো হয়।

কোনো session না থাকাকে স্বাভাবিক পরিস্থিতি হিসেবে ধরা হয়।

---

## সারসংক্ষেপ

এই উদাহরণে trading symbol-এর quote session-এর তথ্য পেতে `symbol_info_session_quote()` ব্যবহার করা হয়েছে।

method-টি সপ্তাহের নির্দিষ্ট দিন ও index-এর একটি session-এর শুরুর ও শেষের সময় ফেরত দেয়। দিন ধরে এগোনো, সময় format করা এবং session না থাকার পরিস্থিতি সামলানোর logic user code-এই থাকে।
