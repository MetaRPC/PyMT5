## on_positions_and_pending_orders_tickets — چطور کار می‌کند

---

## 📌 مرور کلی

این مثال یک **سناریوی کامل استفاده** از متد استریم سطح‌پایین `on_positions_and_pending_orders_tickets()` را برای ردیابی تغییرات وضعیت معاملاتی حساب و تبدیل این تغییرات به رویدادهای تعریف‌شده توسط کاربر نشان می‌دهد.

ایده کلیدی مثال:

> سرور **گزارش نمی‌دهد دقیقاً چه اتفاقی افتاده است** — فقط وضعیت جاری را برمی‌گرداند.
> تمام تفسیر در سمت کلاینت انجام می‌شود.

---

## امضای متد

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 مثال کد — ثبت‌کننده تغییرات تیکت در فایل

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

## 🟢 توضیح گام‌به‌گام تفصیلی

---

### 1️⃣ مقداردهی اولیه وضعیت کاربر

```python
prev_positions = set()
prev_orders = set()
```

کد کاربر از پیش **وضعیت محلی** می‌سازد که برای مقایسه استفاده خواهد شد.

متد API **تاریخچه را ذخیره نمی‌کند** و هیچ اطلاعی از فراخوانی‌های قبلی ندارد.

---

### 2️⃣ باز کردن فایل لاگ

```python
with open('ticket_changes.log', 'w') as logfile:
```

این صرفاً مسئولیت کاربر است:

* قالب فایل
* روش ذخیره
* سیاست نوشتن

API در این مشارکت ندارد.

---

### 3️⃣ اشتراک در به‌روزرسانی‌های استریم

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

در این مرحله:

* یک استریم بلندمدت ایجاد می‌شود
* سرور به‌طور دوره‌ای **تصویر لحظه‌ای کامل** ارسال می‌کند
* حلقه تا لغو ادامه می‌یابد

---

### 4️⃣ دریافت تصویر لحظه‌ای جاری

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

هر به‌روزرسانی شامل موارد زیر است:

* فهرست کامل تیکت‌های موقعیت
* فهرست کامل تیکت‌های سفارش معلق

این **وضعیت** است، نه یک رویداد.

---

### 5️⃣ منطق diff کاربر

```python
current_positions - prev_positions
prev_positions - current_positions
```

اینجا جایی است که کار کلیدی کاربر انجام می‌شود:

* تعیین اینکه چه چیزی ظاهر شده است
* تعیین اینکه چه چیزی ناپدید شده است

API **عمداً** این کار را برای کاربر انجام نمی‌دهد.

---

### 6️⃣ تفسیر diff به‌عنوان رویدادها

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

در این مرحله کاربر:

* به تغییرات معنا می‌دهد
* انواع رویداد سفارشی معرفی می‌کند
* تصمیم می‌گیرد چه چیزی مهم تلقی شود

---

### 7️⃣ ثبت نتیجه

```python
logfile.write(...)
logfile.flush()
```

نتیجه پردازش:

* ذخیره می‌شود
* می‌تواند بیشتر منتقل شود
* می‌تواند برای حسابرسی استفاده شود

---

### 8️⃣ به‌روزرسانی وضعیت پایه

```python
prev_positions = current_positions
prev_orders = current_orders
```

این حلقه پردازش را می‌بندد و کد را برای تصویر لحظه‌ای بعدی آماده می‌کند.

---

## نقش متد سطح‌پایین

**`on_positions_and_pending_orders_tickets()`**:

* وضعیت جاری تیکت‌ها را برمی‌گرداند
* تغییرات را تحلیل نمی‌کند
* رویدادها را طبقه‌بندی نمی‌کند

**منطق کاربر**:

* وضعیت را ذخیره می‌کند
* diff را محاسبه می‌کند
* رویدادها را تفسیر می‌کند
* تصمیم می‌گیرد با آن‌ها چه کند

---

## خلاصه

این متد پایه‌ای برای ساختن **منطق مبتنی بر وضعیت** است:

* ثبت‌کننده‌ها
* حسابرسی
* هشدارها
* همگام‌سازی سیستم‌های خارجی

این متد عمداً سطح‌پایین باقی می‌ماند و تمام معناشناسی را به کاربر واگذار می‌کند.
