## on_trade — چطور کار می‌کند

---

## 📌 مرور کلی

`on_trade()` یک متد استریم سطح‌پایین برای اشتراک در **همه رویدادهای معاملاتی حساب** به‌صورت بلادرنگ است.

این متد یک استریم یکپارچه از تغییرات مرتبط با موارد زیر را فراهم می‌کند:

* موقعیت‌ها
* سفارش‌ها
* معاملات

این متد رویدادها را به استریم‌های جداگانه تفکیک نمی‌کند و منطق تجاری انجام نمی‌دهد. فقط **واقعیت تغییر وضعیت معاملاتی را ثبت می‌کند** و تفسیر و واکنش را کاملاً به سمت کاربر واگذار می‌کند.

در این مثال، `on_trade()` به‌عنوان یک **ثبت‌کننده معاملاتی جهانی** استفاده می‌شود که همه انواع رویدادهای معاملاتی را ردیابی و نمایش می‌دهد.

---

## امضای متد

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

ویژگی‌های کلیدی:

* متد استریم ناهمگام (`async for`)
* یک استریم از رویدادهای معاملاتی حساب را برمی‌گرداند
* موقعیت‌ها، سفارش‌ها و معاملات را ترکیب می‌کند
* timeout داخلی ندارد
* می‌تواند از طریق `cancellation_event` یا وقفه خارجی متوقف شود

---

## 🧩 مثال کد — ثبت‌کننده رویداد معامله

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | ایندکس: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | ایندکس: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | ایندکس: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | ایندکس: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | ایندکس: {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | ایندکس: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- کل رویدادهای ثبت‌شده: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nتوقف ثبت‌کننده. کل رویدادها: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 توضیح تفصیلی

---

### 1️⃣ اشتراک در رویدادهای معاملاتی

```python
async for trade_data in account.on_trade():
```

یک اشتراک در استریم تغییرات معاملاتی ایجاد می‌شود:

* سرور به‌روزرسانی‌ها را در هر رویداد معاملاتی ارسال می‌کند
* استریم به‌طور پیوسته کار می‌کند
* هر تکرار یک **دسته از تغییرات** است، نه یک رویداد واحد

---

### 2️⃣ کانتینر رویداد `event_data`

```python
event = trade_data.event_data
```

`event_data` شامل فهرست‌هایی از تغییرات است که بر اساس نوع گروه‌بندی شده‌اند:

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

هر فهرست می‌تواند خالی باشد یا چند عنصر داشته باشد.

---

### 3️⃣ پردازش رویدادها به‌صورت فهرست

```python
for pos in event.new_positions:
```

یک به‌روزرسانی معاملاتی واحد می‌تواند شامل **چند رویداد از یک نوع** باشد.

بنابراین:

* پردازش همیشه از طریق حلقه‌ها انجام می‌شود
* نمی‌توان یک شیء در هر به‌روزرسانی فرض کرد
* کد در برابر فعالیت معاملاتی بالا مقاوم است

---

### 4️⃣ ثبت واقعیت رویدادها

برای هر رویداد شناسایی‌شده:

* زمان محلی ثبت می‌شود
* شمارنده رویداد افزایش می‌یابد
* نوع رویداد و ایندکس آن نمایش داده می‌شود

مثال لاگ:

```
[2026-02-05 12:01:22] NEW_POSITION | ایندکس: 123456
```

---

### 5️⃣ شمارنده رویداد

```python
event_count += 1
```

شمارنده برای موارد زیر استفاده می‌شود:

* پایش فعالیت استریم
* آمار اشکال‌زدایی
* خروجی دوره‌ای وضعیت ثبت‌کننده

```python
if event_count % 10 == 0:
```

هر 10 رویداد، یک خلاصه میانی نمایش داده می‌شود.

---

### 6️⃣ خاتمه استریم

در این مثال، استریم بی‌نهایت تلقی می‌شود:

* خاتمه به‌صورت دستی انجام می‌شود (`Ctrl+C`)
* `KeyboardInterrupt` صریحاً گرفته می‌شود
* اتصال به‌درستی بسته می‌شود

---

## مدل نهایی مسئولیت

**`on_trade()`**:

* رویدادهای معاملاتی را تحویل می‌دهد
* موقعیت‌ها، سفارش‌ها و معاملات را ترکیب می‌کند
* تغییرات را تفسیر نمی‌کند
* تصمیم معاملاتی نمی‌گیرد

**کد کاربر**:

* انتخاب می‌کند کدام رویدادها پردازش شوند
* منطق واکنش یا ثبت را پیاده‌سازی می‌کند
* طول عمر استریم را مدیریت می‌کند

---

## خلاصه

این مثال الگوی استریم یکپارچه رویداد معاملاتی را نشان می‌دهد:

**اشتراک → دریافت رویدادهای معامله → طبقه‌بندی بر اساس نوع → پردازش هر دسته**

نکات کلیدی:

* `on_trade()` یک استریم یکپارچه از همه فعالیت معاملاتی (موقعیت‌ها، سفارش‌ها، معاملات) را تحویل می‌دهد
* هر به‌روزرسانی ممکن است چند نوع رویداد را هم‌زمان در بر داشته باشد
* کد کاربر مسئول موارد زیر است:
  * پیمایش فهرست‌های رویداد (`new_positions`، `disappeared_positions` و غیره)
  * طبقه‌بندی انواع رویداد
  * پیاده‌سازی منطق تجاری برای هر نوع رویداد
  * ثبت یا واکنش به تغییرات

API به‌عنوان یک منبع جامع رویداد معاملاتی عمل می‌کند و موقعیت‌ها، سفارش‌ها و معاملات را در یک استریم واحد ترکیب می‌کند، در حالی که تمام مدیریت رویداد و منطق تجاری کاملاً در سمت کاربر باقی می‌ماند.
