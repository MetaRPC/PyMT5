## market_book_add / market_book_get / market_book_release — چطور کار می‌کند

---

## 📌 مرور کلی

این مثال **چرخه کامل حیات کار با Depth of Market (DOM)** را نشان می‌دهد:

1. اشتراک در DOM برای یک نماد
2. دریافت دوره‌ای وضعیت جاری دفتر سفارش‌ها
3. نمایش سطوح سفارش
4. بستن صحیح اشتراک

در اینجا DOM به‌عنوان **یک وضعیت زنده بازار** استفاده می‌شود که در طول زمان به‌روزرسانی می‌شود، در حالی که متدهای سطح‌پایین به‌عنوان منابع داده و عملیات کنترلی عمل می‌کنند.

---

## متدهای استفاده‌شده

این مثال از سه متد سطح‌پایین استفاده می‌کند:

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

نقش‌های آن‌ها:

* `market_book_add` — DOM را باز می‌کند و اشتراک را ثبت می‌کند
* `market_book_get` — تصویر لحظه‌ای جاری دفتر سفارش‌ها را برمی‌گرداند
* `market_book_release` — DOM را می‌بندد و منابع را آزاد می‌کند

---

## 🧩 مثال کد — اشتراک و پایش DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """اشتراک و پایش DOM برای مدت مشخص"""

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
        # 1. اشتراک در DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] امکان اشتراک در DOM {symbol} نبود")
            return

        print(f"[SUBSCRIBED] پایش DOM {symbol} برای {duration} ثانیه\n")

        start_time = asyncio.get_event_loop().time()

        # 2. خواندن دوره‌ای تصویر لحظه‌ای DOM
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # پاک کردن صفحه

            print(f"=== عمق بازار {symbol} ===")
            print(f"کل سطوح: {len(dom_data.mql_book_infos)}\n")

            print(f"{'نوع':<10} {'قیمت':<15} {'حجم':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. لغو اشتراک از DOM
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] پایش DOM {symbol} متوقف شد")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 توضیح تفصیلی

---

### 1️⃣ اشتراک در DOM

```python
result = await account.market_book_add(symbol)
```

در این مرحله:

* ترمینال دفتر سفارش‌ها را برای نماد باز می‌کند
* سرور نگهداری وضعیت DOM را آغاز می‌کند
* یک پرچم موفقیت عملیات برگردانده می‌شود

بدون این مرحله، `market_book_get` کار نخواهد کرد.

---

### 2️⃣ حلقه پایش

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

حلقه:

* برای مدت مشخص اجرا می‌شود
* به‌طور منظم وضعیت جاری DOM را درخواست می‌کند
* تاریخچه را ذخیره نمی‌کند — فقط تصویر لحظه‌ای جاری

---

### 3️⃣ دریافت وضعیت جاری دفتر سفارش‌ها

```python
dom_data = await account.market_book_get(symbol)
```

متد موارد زیر را برمی‌گرداند:

* یک فهرست از سطوح سفارش
* هر سطح شامل قیمت، حجم و نوع است

این **یک تصویر لحظه‌ای از وضعیت بازار در لحظه جاری زمان** است.

---

### 4️⃣ نمایش سطوح

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

کد کاربر:

* انتخاب می‌کند چند سطح نمایش داده شود
* نوع سفارش (BUY / SELL) را تفسیر می‌کند
* خروجی را قالب‌بندی می‌کند

API در تجسم مشارکت ندارد.

---

### 5️⃣ بستن اشتراک

```python
await account.market_book_release(symbol)
```

مهم:

* DOM باید به‌صراحت بسته شود
* این منابع را روی سرور و ترمینال آزاد می‌کند
* بدون این، اشتراک فعال باقی می‌ماند

---

## نقش متدهای سطح‌پایین

مرز روشن مسئولیت:

**`market_book_add`**:

* DOM را باز می‌کند
* اشتراک را ثبت می‌کند

**`market_book_get`**:

* تصویر لحظه‌ای جاری دفتر سفارش‌ها را برمی‌گرداند
* داده را استریم نمی‌کند

**`market_book_release`**:

* DOM را می‌بندد
* منابع را آزاد می‌کند

**کد کاربر**:

* فرکانس فراخوانی را تعیین می‌کند
* داده را قالب‌بندی می‌کند
* تصمیم می‌گیرد چه مدت بازار را پایش کند

---

## خلاصه

این مثال الگوی استاندارد DOM را نشان می‌دهد:

> **اشتراک → دریافت منظم وضعیت → پردازش → لغو اشتراک صحیح**

متدهای سطح‌پایین دسترسی به DOM را کنترل می‌کنند، در حالی که تمام منطق پایش و استفاده از داده در سمت کاربر باقی می‌ماند.
