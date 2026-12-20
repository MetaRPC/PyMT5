## market_book_get — چطور کار می‌کند

---

## 📌 مرور کلی

این مثال نشان می‌دهد چگونه از متد ناهمگام سطح‌پایین `market_book_get()` برای دریافت **تصویر لحظه‌ای جاری Depth of Market (DOM)** و انجام **محاسبات سفارشی نقدینگی** بر اساس سمت‌های BUY و SELL استفاده کنید.

در این سناریو، DOM به‌عنوان منبع وضعیت آنی بازار استفاده می‌شود، در حالی که تمام تحلیل‌ها و تفسیرها در سمت کلاینت انجام می‌شوند.

---

## امضای متد

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

نکات کلیدی:

* این متد ناهمگام است و با `await` فراخوانی می‌شود
* **تصویر لحظه‌ای جاری DOM** را برمی‌گرداند، نه یک استریم از به‌روزرسانی‌ها
* داده را تجمیع یا تحلیل نمی‌کند
* فرض می‌کند اشتراک DOM از قبل باز است

---

## 🧩 مثال کد — محاسبه نقدینگی کل

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        # 1. باز کردن DOM
        await account.market_book_add(symbol)

        # 2. دریافت تصویر لحظه‌ای جاری DOM
        dom_data = await account.market_book_get(symbol)

        # 3. محاسبه حجم کل بر اساس سمت
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  کل سطوح DOM: {len(dom_data.mql_book_infos)}")
        print(f"  حجم سمت BUY: {buy_volume:.2f} lots")
        print(f"  حجم سمت SELL: {sell_volume:.2f} lots")
        print(f"  حجم کل: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] نقدینگی قوی سمت BUY")
            elif sell_percent > 60:
                print("  [SIGNAL] نقدینگی قوی سمت SELL")
            else:
                print("  [SIGNAL] نقدینگی متعادل")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

این مثال یک محاسبه کامل نقدینگی در سطح کاربر را بر اساس داده‌های DOM نشان می‌دهد.

---

## 🟢 توضیح تفصیلی

---

### 1️⃣ باز کردن DOM

```python
await account.market_book_add(symbol)
```

در این مرحله:

* ترمینال نگهداری دفتر سفارش‌ها را برای نماد آغاز می‌کند
* بدون این فراخوانی، `market_book_get` ممکن است داده خالی برگرداند

---

### 2️⃣ دریافت تصویر لحظه‌ای DOM

```python
dom_data = await account.market_book_get(symbol)
```

متد موارد زیر را برمی‌گرداند:

* یک فهرست از سطوح سفارش `mql_book_infos`
* هر عنصر یک سطح از دفتر سفارش‌ها را نشان می‌دهد

این **یک تصویر لحظه‌ای آنی** است، نه یک استریم.

---

### 3️⃣ جداسازی سفارش‌ها بر اساس سمت‌ها

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

نوع سفارش سمت بازار را تعیین می‌کند:

* SELL — پیشنهادهای نقدینگی
* BUY — تقاضای نقدینگی

تفسیر نوع توسط کاربر انجام می‌شود.

---

### 4️⃣ تجمیع حجم

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

در این مرحله:

* حجم‌ها بر اساس سمت‌ها جمع می‌شوند
* API تجمیع انجام نمی‌دهد

---

### 5️⃣ تحلیل در سطح کاربر

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

مقادیر آستانه:

* توسط کاربر انتخاب می‌شوند
* مقادیر ثابت در API ندارند

---

## نقش متد سطح‌پایین

مرز روشن مسئولیت:

**`market_book_get()`**:

* وضعیت جاری دفتر سفارش‌ها را برمی‌گرداند
* تاریخچه را ذخیره نمی‌کند
* نقدینگی را محاسبه نمی‌کند
* سیگنال تولید نمی‌کند

**کد کاربر**:

* حجم‌ها را تجمیع می‌کند
* درصدها را محاسبه می‌کند
* تعادل عرضه و تقاضا را تفسیر می‌کند

---

## خلاصه

این مثال الگوی تحلیل DOM را نشان می‌دهد:

> **دریافت تصویر لحظه‌ای دفتر سفارش‌ها → تجمیع سطوح → ارزیابی نقدینگی → نتیجه‌گیری**

متد `market_book_get()` داده خام DOM را فراهم می‌کند، در حالی که تمام تحلیل‌ها و سیگنال‌ها کاملاً در سمت کاربر ساخته می‌شوند.
