## on_symbol_tick — چطور کار می‌کند

---

## 📌 مرور کلی

`on_symbol_tick()` یک متد استریم سطح‌پایین است که برای دریافت **داده خام tick به‌صورت بلادرنگ** برای یک یا چند نماد طراحی شده است.

این متد دسترسی به هر tick بازار (bid / ask) را فراهم می‌کند، اما **هیچ محاسبه‌ای انجام نمی‌دهد و وضعیتی نگه نمی‌دارد**. تمام معیارهای مشتق، تحلیل‌ها و منطق معاملاتی صرفاً در سمت کاربر پیاده‌سازی می‌شوند.

در این مثال، استریم tick برای **جمع‌آوری آمار spread bid-ask** در یک بازه زمانی ثابت استفاده می‌شود.

---

## امضای متد

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

ویژگی‌های کلیدی:

* متد استریم ناهمگام (`async for`)
* یک استریم از به‌روزرسانی‌های tick را برمی‌گرداند
* سازوکار توقف داخلی ندارد
* طول عمر کاملاً توسط کاربر کنترل می‌شود

---

## 🧩 مثال کد — ردیابی آمار spread bid-ask

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after(seconds: int):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        asyncio.create_task(stop_after(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        print("\n=== آمار Spread ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  tickهای دریافت‌شده: {len(values)}")
            print(f"  میانگین spread: {avg_spread * 10000:.1f} pips")
            print(f"  حداقل spread: {min(values) * 10000:.1f} pips")
            print(f"  حداکثر spread: {max(values) * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 توضیح تفصیلی

---

### 1️⃣ آماده‌سازی ذخیره داده

```python
spreads = defaultdict(list)
```

یک ساختار برای انباشت داده کاربر ایجاد می‌شود:

* کلید — نام نماد معاملاتی
* مقدار — فهرست مقادیر ثبت‌شده spread

متد `on_symbol_tick()` **داده را تجمیع یا تاریخچه را ذخیره نمی‌کند**، بنابراین تمام آمار به‌صورت دستی جمع‌آوری می‌شود.

---

### 2️⃣ مدیریت طول عمر استریم

```python
cancel_event = asyncio.Event()
```

استریم سازوکار خاتمه داخلی ندارد.

طول عمر استریم کاملاً توسط کاربر از طریق `cancellation_event` کنترل می‌شود.

---

### 3️⃣ خاتمه مبتنی بر تایمر ناهمگام

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

کوروتین کمکی:

* به‌موازات پردازش tick اجرا می‌شود
* برای بازه زمانی مشخص منتظر می‌ماند
* استریم را بدون exception به‌درستی خاتمه می‌دهد

---

### 4️⃣ اشتراک در استریم tick

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

در این مرحله:

* اشتراک برای نمادهای مشخص‌شده ایجاد می‌شود
* سرور ارسال به‌روزرسانی‌های tick را آغاز می‌کند
* هر تکرار حلقه به یک tick بازار اشاره دارد

این متد یک **استریم رویداد** برمی‌گرداند، نه وضعیت بازار.

---

### 5️⃣ پردازش tick در سمت کاربر

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

اینجا جایی است که تمام منطق تجاری اجرا می‌شود:

* محاسبه مقادیر مشتق
* تجمیع داده
* آماده‌سازی تحلیل

API در این فرایند صرفاً به‌عنوان منبع داده عمل می‌کند.

---

### 6️⃣ خاتمه استریم و پس‌پردازش

پس از تنظیم `cancel_event`:

* استریم داده به‌درستی خاتمه می‌یابد
* کد کاربر به تحلیل می‌پردازد
* هر محاسبه لازم انجام می‌شود

---

### 7️⃣ پس‌پردازش و خروجی آمار

```python
print("\n=== آمار Spread ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  tickهای دریافت‌شده: {len(values)}")
    print(f"  میانگین spread: {avg_spread * 10000:.1f} pips")
    print(f"  حداقل spread: {min(values) * 10000:.1f} pips")
    print(f"  حداکثر spread: {max(values) * 10000:.1f} pips")
```

در این مرحله، استریم از قبل کامل شده است و کد **صرفاً با داده انباشته‌شده** کار می‌کند.

موارد زیر در اینجا انجام می‌شوند:

* پیمایش همه نمادهایی که tick برای آن‌ها دریافت شده است
* تحلیل مقادیر spread جمع‌آوری‌شده
* محاسبه معیارهای تجمیع‌شده

---

#### تعداد tickهای دریافت‌شده

```python
len(values)
```

نشان می‌دهد:

* چند رویداد بازار دریافت شده است
* چگالی واقعی استریم
* ارزیابی غیرمستقیم نقدینگی نماد برای دوره انتخاب‌شده

---

#### میانگین Spread

```python
avg_spread = sum(values) / len(values)
```

مقدار میانگین **پس از تکمیل استریم** محاسبه می‌شود:

* API مجموع‌های آماده ارائه نمی‌دهد
* محاسبات در سمت کاربر انجام می‌شوند
* فرمول می‌تواند برای هر نیازی تغییر کند

تبدیل به pips:

```python
avg_spread * 10000
```

— این یک قرارداد کاربر است، نه بخشی از API.

---

#### حداقل و حداکثر Spread

```python
min(values)
max(values)
```

امکان موارد زیر را فراهم می‌کند:

* ارزیابی بازه نوسانات spread
* شناسایی مقادیر حدی
* مقایسه رفتار نمادهای مختلف

---

## مدل نهایی مسئولیت

**`on_symbol_tick()`**:

* رویدادهای خام بازار را تحویل می‌دهد
* داده را تفسیر نمی‌کند
* طول عمر را مدیریت نمی‌کند
* تاریخچه را ذخیره نمی‌کند

**کد کاربر**:

* اشتراک را مدیریت می‌کند
* مدت پردازش را تعیین می‌کند
* معیارها را محاسبه می‌کند
* تحلیل یا راهبرد می‌سازد

---

## خلاصه

این مثال الگوی استریم داده خام را نشان می‌دهد:

**اشتراک → دریافت tickهای خام → انباشت داده → محاسبه آمار**

نکات کلیدی:

* `on_symbol_tick()` tickهای خام بازار (bid/ask) را تحویل می‌دهد، نه معیارهای مشتق
* هر tick یک رویداد اتمیک بازار است
* کد کاربر مسئول موارد زیر است:
  * ذخیره تاریخچه tick
  * محاسبه مقادیر مشتق (spread، میانگین‌ها، min/max)
  * تعیین طول عمر استریم
  * پس‌پردازش داده انباشته‌شده

API صرفاً به‌عنوان منبع داده عمل می‌کند، در حالی که تمام تحلیل‌ها، تجمیع و تفسیر کاملاً در سمت کاربر باقی می‌مانند.
