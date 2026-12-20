## positions_history — چطور کار می‌کند

---

## 📌 مرور کلی

این مثال نشان می‌دهد چگونه از متد ناهمگام سطح‌پایین `positions_history()` برای دریافت **تاریخچه موقعیت‌های بسته‌شده در یک دوره مشخص** و استفاده از آن برای **خروجی‌گیری داده به یک قالب خارجی (CSV)** استفاده کنید.

در این سناریو، متد به‌عنوان منبع داده‌های تاریخی عمل می‌کند، در حالی که تمام منطق قالب‌بندی، محاسبه و ذخیره نتیجه در سمت کد کاربر پیاده‌سازی می‌شود.

---

## امضای متد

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

نکات کلیدی:

* این متد ناهمگام است و با `await` فراخوانی می‌شود
* `open_from` / `open_to` بازه زمانی باز شدن موقعیت را تعریف می‌کنند
* `size=0` یعنی همه رکوردها در یک پاسخ برگردانده می‌شوند
* این متد فقط داده‌های تاریخی را بدون هیچ تجمیعی برمی‌گرداند

---

## 🧩 مثال کد — خروجی‌گیری تاریخچه موقعیت‌ها به CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """خروجی‌گیری موقعیت‌های بسته‌شده به CSV"""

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

    print(f"[OK] {len(data.history_positions)} موقعیت به {filename} خروجی گرفته شد")
```

این مثال یک سناریوی کامل خروجی‌گیری داده در سطح کاربر را نشان می‌دهد که روی یک متد سطح‌پایین ساخته شده است.

---

## 🟢 توضیح تفصیلی

---

### 1️⃣ فراخوانی متد positions_history

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

در این مرحله:

* یک درخواست ناهمگام به سرور ارسال می‌شود
* سرور موقعیت‌های تاریخی را بر اساس زمان باز شدن فیلتر می‌کند
* داده به‌صورت یک فهرست `history_positions` برگردانده می‌شود

این متد هیچ محاسبه‌ای انجام نمی‌دهد و داده را تغییر نمی‌دهد.

---

### 2️⃣ آماده‌سازی فایل CSV

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

این کاملاً منطق کاربر است:

* انتخاب قالب (CSV)
* کدگذاری
* روش نوشتن داده

API در این فرایند مشارکت ندارد.

---

### 3️⃣ نوشتن سرآیند

```python
writer.writerow([
    'Ticket', 'Symbol', 'Open Time', 'Close Time',
    'Volume', 'Open Price', 'Close Price',
    'Profit', 'Commission', 'Swap', 'Total'
])
```

سرآیندهای ستون‌ها:

* توسط کاربر تعریف می‌شوند
* مجموعه انتخاب‌شده فیلدها را بازتاب می‌دهند

---

### 4️⃣ پیمایش موقعیت‌های تاریخی

```python
for pos in data.history_positions:
```

هر عنصر `pos` یک موقعیت بسته‌شده را نشان می‌دهد و شامل موارد زیر است:

* شناسه‌ها
* قیمت‌های باز و بسته شدن
* معیارهای مالی

---

### 5️⃣ تبدیل زمان

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

مقادیر زمان:

* در قالب protobuf می‌رسند
* برای قالب‌بندی آسان به `datetime` تبدیل می‌شوند

---

### 6️⃣ محاسبات کاربر

```python
total = pos.profit - pos.commission + pos.swap
```

محاسبه نتیجه نهایی موقعیت:

* در سمت کلاینت انجام می‌شود
* API مقادیر تجمیع‌شده را محاسبه نمی‌کند

---

### 7️⃣ نوشتن یک سطر در CSV

```python
writer.writerow([...])
```

در این مرحله:

* فیلدهای لازم موقعیت انتخاب می‌شوند
* داده به قالب رشته تبدیل می‌شود
* یک سطر از فایل CSV ساخته می‌شود

---

## نقش متد سطح‌پایین

مرز روشن مسئولیت:

**`positions_history()`**:

* تاریخچه موقعیت‌ها را بر اساس فیلترهای مشخص‌شده برمی‌گرداند
* مرتب‌سازی و فیلتر زمانی را انجام می‌دهد
* داده را تحلیل یا قالب‌بندی نمی‌کند

**کد کاربر**:

* قالب خروجی را تعریف می‌کند
* محاسبات را انجام می‌دهد
* خروجی داده را مدیریت می‌کند

---

## خلاصه

این مثال الگوی استاندارد کار با داده‌های تاریخی را نشان می‌دهد:

> **دریافت تاریخچه → تبدیل داده → ذخیره در قالب خارجی**

متد `positions_history()` دسترسی به موقعیت‌های تاریخی را فراهم می‌کند، در حالی که تمام منطق خروجی‌گیری و پردازش داده کاملاً در سمت کاربر پیاده‌سازی می‌شود.
