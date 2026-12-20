## on_positions_and_pending_orders_tickets — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে streaming low-level method `on_positions_and_pending_orders_tickets()` দিয়ে account-এর trading state পরিবর্তন track করে সেগুলোকে user-defined event-এ রূপান্তরের **সম্পূর্ণ ব্যবহারপদ্ধতি** দেখানো হয়েছে।

উদাহরণটির মূল কথা:

> server **ঠিক কী ঘটেছে তা জানায় না**—শুধু বর্তমান state ফেরত দেয়।
> সব ব্যাখ্যা client side-এ করা হয়।

---

## Method signature

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 কোডের উদাহরণ — ticket পরিবর্তনের log file-এ লেখা

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    prev_positions = set()
    prev_orders = set()

    with open('ticket_changes.log', 'w') as logfile:
        logfile.write("Timestamp,Event,Ticket\n")

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            timestamp = datetime.now().isoformat()

            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            for ticket in current_positions - prev_positions:
                logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                logfile.flush()

            for ticket in prev_positions - current_positions:
                logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                logfile.flush()

            for ticket in current_orders - prev_orders:
                logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                logfile.flush()

            for ticket in prev_orders - current_orders:
                logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                logfile.flush()

            prev_positions = current_positions
            prev_orders = current_orders

asyncio.run(log_ticket_changes())
```

---

## 🟢 ধাপে ধাপে বিস্তারিত ব্যাখ্যা

---

### 1️⃣ User state শুরু করা

```python
prev_positions = set()
prev_orders = set()
```

তুলনার কাজে লাগবে বলে user code শুরুতেই **local state** তৈরি করে।

API method **history রাখে না** এবং আগের call সম্পর্কে জানে না।

---

### 2️⃣ Log file খোলা

```python
with open('ticket_changes.log', 'w') as logfile:
```

এটি সম্পূর্ণ user-এর দায়িত্ব:

* file format;
* সংরক্ষণের পদ্ধতি;
* লেখার নিয়ম।

এতে API অংশ নেয় না।

---

### 3️⃣ Streaming update-এ subscribe

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

এই ধাপে:

* দীর্ঘসময় চলা stream তৈরি হয়;
* server নির্দিষ্ট বিরতিতে **সম্পূর্ণ snapshot** পাঠায়;
* cancel না করা পর্যন্ত loop চলে।

---

### 4️⃣ বর্তমান snapshot নেওয়া

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

প্রতিটি update-এ থাকে:

* position ticket ID-এর সম্পূর্ণ list;
* pending order ticket ID-এর সম্পূর্ণ list।

এটি event নয়, **state**।

---

### 5️⃣ User code-এ diff বের করা

```python
current_positions - prev_positions
prev_positions - current_positions
```

এখানেই user-এর মূল কাজ:

* কী যোগ হয়েছে তা নির্ধারণ করা;
* কী বাদ গেছে তা নির্ধারণ করা।

API **ইচ্ছা করেই** user-এর হয়ে এই কাজ করে না।

---

### 6️⃣ Diff-কে event হিসেবে ব্যাখ্যা

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

এই ধাপে user:

* পরিবর্তনের অর্থ নির্ধারণ করেন;
* custom event type তৈরি করেন;
* কোনটি গুরুত্বপূর্ণ তা ঠিক করেন।

---

### 7️⃣ Result নথিবদ্ধ

```python
logfile.write(...)
logfile.flush()
```

processing-এর result:

* সংরক্ষণ করা হয়;
* পরের ধাপে পাঠানো যায়;
* audit-এর কাজে ব্যবহার করা যায়।

---

### 8️⃣ Base state update

```python
prev_positions = current_positions
prev_orders = current_orders
```

এতে processing loop সম্পূর্ণ হয় এবং পরের snapshot-এর জন্য code প্রস্তুত থাকে।

---

## Low-level method-এর ভূমিকা

**`on_positions_and_pending_orders_tickets()`-এর কাজ:**

* ticket ID-গুলোর বর্তমান state ফেরত দেওয়া;
* পরিবর্তন বিশ্লেষণ না করা;
* event শ্রেণিবদ্ধ না করা।

**user logic-এর কাজ:**

* state সংরক্ষণ করা;
* diff হিসাব করা;
* event-এর অর্থ বোঝা;
* সেগুলো নিয়ে কী করা হবে ঠিক করা।

---

## সারসংক্ষেপ

এই method **state-ভিত্তিক logic** তৈরির ভিত্তি:

* logger;
* audit;
* alert;
* external system-এর সঙ্গে synchronization।

method-টি low-level-ই থাকে এবং সব অর্থ নির্ধারণের দায় user code-কে দেয়।
