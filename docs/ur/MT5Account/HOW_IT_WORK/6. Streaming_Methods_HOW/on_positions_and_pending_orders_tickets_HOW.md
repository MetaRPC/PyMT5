## on_positions_and_pending_orders_tickets — یہ کیسے کام کرتا ہے

---

## 📌 جائزہ

یہ مثال streaming کم سطح میتھڈ `on_positions_and_pending_orders_tickets()` کا **مکمل استعمال منظر** دکھاتی ہے — اکاؤنٹ ٹریڈنگ state کی تبدیلیاں ٹریک کرنا اور انہیں یوزر-defined ایونٹس میں بدلنا۔

مثال کا مرکزی خیال:

> سرور **یہ نہیں بتاتا کہ بالکل کیا ہوا** — صرف موجودہ state لوٹاتا ہے۔
> تمام تشریح کلائنٹ سائیڈ پر ہوتی ہے۔

---

## طریقہ دستخط

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 کوڈ مثال — ٹکٹ تبدیلیوں کا فائل logger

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

## 🟢 تفصیلی قدم بہ قدم وضاحت

---

### 1️⃣ یوزر state کی شروعات

```python
prev_positions = set()
prev_orders = set()
```

یوزر کوڈ پہلے سے **مقامی state** بناتا ہے جو موازنے کے لیے استعمال ہوگا۔

API میتھڈ **history محفوظ نہیں کرتی** اور پچھلی کالز کا علم نہیں رکھتی۔

---

### 2️⃣ لاگ فائل کھولنا

```python
with open('ticket_changes.log', 'w') as logfile:
```

یہ خالص یوزر ذمہ داری ہے:

* فائل فارمیٹ
* اسٹوریج طریقہ
* لکھنے کی پالیسی

API اس میں حصہ نہیں لیتی۔

---

### 3️⃣ Streaming اپڈیٹس کی سبسکرپشن

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

اس مرحلے پر:

* طویل عمر کی stream بنتی ہے
* سرور وقفے وقفے سے **مکمل snapshot** بھیجتا ہے
* cancellation تک loop جاری رہتا ہے

---

### 4️⃣ موجودہ snapshot وصول کرنا

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

ہر اپڈیٹ میں:

* پوزیشن ticket IDs کی مکمل فہرست
* pending آرڈر ticket IDs کی مکمل فہرست

یہ **state** ہے، ایونٹ نہیں۔

---

### 5️⃣ یوزر diff منطق

```python
current_positions - prev_positions
prev_positions - current_positions
```

یہاں اصل یوزر کام ہوتا ہے:

* کیا نیا آیا
* کیا غائب ہوا

API **جان بوجھ کر** یہ یوزر کے لیے نہیں کرتی۔

---

### 6️⃣ Diff کو ایونٹس کے طور پر سمجھنا

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

اس مرحلے پر یوزر:

* تبدیلیوں کو معنی دیتا ہے
* اپنی ایونٹ اقسام متعارف کرتا ہے
* فیصلہ کرتا ہے کیا اہم ہے

---

### 7️⃣ نتیجہ ریکارڈ کرنا

```python
logfile.write(...)
logfile.flush()
```

پروسیسنگ کا نتیجہ:

* محفوظ ہوتا ہے
* آگے بھیجا جا سکتا ہے
* audit کے لیے استعمال ہو سکتا ہے

---

### 8️⃣ بنیادی state اپڈیٹ کرنا

```python
prev_positions = current_positions
prev_orders = current_orders
```

یہ پروسیسنگ لوپ بند کرتا ہے اور اگلے snapshot کے لیے کوڈ تیار کرتا ہے۔

---

## کم سطح میتھڈ کا کردار

**`on_positions_and_pending_orders_tickets()`**:

* ticket IDs کی موجودہ state لوٹاتی ہے
* تبدیلیوں کا تجزیہ نہیں کرتی
* ایونٹس کی درجہ بندی نہیں کرتی

**یوزر منطق**:

* state محفوظ رکھتی ہے
* diff نکالتی ہے
* ایونٹس کی تشریح کرتی ہے
* فیصلہ کرتی ہے ان کے ساتھ کیا کرنا ہے

---

## خلاصہ

یہ میتھڈ **state-based منطق** بنانے کی بنیاد ہے:

* loggers
* audit
* alerts
* بیرونی سسٹمز کے ساتھ sync

جان بوجھ کر کم سطح رہتی ہے اور تمام معنویات یوزر پر چھوڑتی ہے۔
