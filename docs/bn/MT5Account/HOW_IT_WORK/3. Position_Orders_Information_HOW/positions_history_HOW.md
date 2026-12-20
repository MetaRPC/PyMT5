## positions_history — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে low-level asynchronous method `positions_history()` দিয়ে **নির্দিষ্ট সময়ের closed position-এর history** নিয়ে **বাইরের format (CSV)-এ export** করা দেখানো হয়েছে।

এখানে method-টি historical data-এর উৎস; format করা, হিসাব এবং result save করার সব logic user code-এ থাকে।

---

## Method signature

```python
async def positions_history(
    sort_type: AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

মূল বিষয়গুলো:

* method-টি asynchronous; `await` দিয়ে call করতে হয়।
* `open_from` / `open_to` position খোলার সময়সীমা নির্ধারণ করে।
* `size=0` হলে সব record এক response-এ ফেরত আসে।
* method-টি শুধু historical data ফেরত দেয়; aggregation করে না।

---

## 🧩 কোডের উদাহরণ — position history CSV-তে export করা

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Export closed positions to CSV"""

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'Open Time', 'Close Time',
            'Volume', 'Open Price', 'Close Price',
            'Profit', 'Commission', 'Swap', 'Total'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] {len(data.history_positions)}টি position {filename}-এ export করা হয়েছে")
```

এই উদাহরণে low-level method-এর ওপর ভিত্তি করে user code-এ সম্পূর্ণ data export-এর ধাপ দেখানো হয়েছে।

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ positions_history method call করা

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

এই ধাপে:

* server-এ একটি asynchronous request পাঠানো হয়;
* server খোলার সময় অনুযায়ী historical position filter করে;
* data `history_positions` list হিসেবে ফেরত আসে।

method-টি কোনো হিসাব করে না বা data পরিবর্তন করে না।

---

### 2️⃣ CSV file প্রস্তুত

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

এগুলো পুরোপুরি user logic:

* format নির্বাচন (CSV);
* encoding;
* data লেখার পদ্ধতি।

এই কাজে API অংশ নেয় না।

---

### 3️⃣ Header লেখা

```python
writer.writerow([
    'Ticket', 'Symbol', 'Open Time', 'Close Time',
    'Volume', 'Open Price', 'Close Price',
    'Profit', 'Commission', 'Swap', 'Total'
])
```

column header-গুলো:

* user code-এ নির্ধারিত হয়;
* বেছে নেওয়া field-গুলোকে প্রতিফলিত করে।

---

### 4️⃣ Historical position ধরে এগোনো

```python
for pos in data.history_positions:
```

প্রতিটি `pos` element একটি closed position বোঝায় এবং এতে থাকে:

* identifier;
* খোলা ও বন্ধের price;
* financial metric।

---

### 5️⃣ সময় রূপান্তর

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

সময়ের value-গুলো:

* protobuf format-এ আসে;
* সহজে format করার জন্য `datetime`-এ রূপান্তর করা হয়।

---

### 6️⃣ User code-এ হিসাব

```python
total = pos.profit - pos.commission + pos.swap
```

position-এর চূড়ান্ত ফল হিসাব করা:

* client side-এ করা হয়;
* API aggregate করা value হিসাব করে না।

---

### 7️⃣ CSV-তে একটি row লেখা

```python
writer.writerow([...])
```

এই ধাপে:

* দরকারি position field বেছে নেওয়া হয়;
* data string format-এ রূপান্তর করা হয়;
* CSV file-এর একটি row তৈরি হয়।

---

## Low-level method-এর ভূমিকা

কোনটির দায়িত্ব কোথায় শেষ, তা স্পষ্ট:

**`positions_history()`-এর কাজ:**

* নির্দিষ্ট filter অনুযায়ী position history ফেরত দেওয়া;
* sorting ও সময় অনুযায়ী filtering করা;
* data বিশ্লেষণ বা format না করা।

**user code-এর কাজ:**

* export format নির্ধারণ করা;
* হিসাব করা;
* data output পরিচালনা করা।

---

## সারসংক্ষেপ

এই উদাহরণে historical data নিয়ে কাজের প্রচলিত ধাপ দেখানো হয়েছে:

> **history আনা → data রূপান্তর → বাইরের format-এ save**

`positions_history()` historical position পাওয়ার সুযোগ দেয়; export ও data processing-এর সব logic user code-এ থাকে।
