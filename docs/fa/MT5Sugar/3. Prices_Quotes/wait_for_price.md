# انتظار برای به‌روزرسانی قیمت (`wait_for_price`)

> **متد Sugar:** با تایم‌اوت قابل تنظیم منتظر به‌روزرسانی معتبر قیمت می‌ماند.

**اطلاعات API:**

* **متد:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **مقدار بازگشتی:** دیتاکلاس `PriceInfo` هنگام دریافت قیمت
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 پارامترهای ورودی

| پارامتر | نوع | الزامی | پیش‌فرض | توضیحات |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | خیر | `None` | نام نماد (اگر مشخص نشود از پیش‌فرض استفاده می‌کند) |
| `timeout` | `float` | خیر | `5.0` | بیشینه زمان انتظار برحسب ثانیه |

---

## مقدار بازگشتی

| فیلد | نوع | توضیحات |
|-------|------|-------------|
| `symbol` | `str` | نام نماد |
| `bid` | `float` | قیمت فعلی BID (قیمت فروش) |
| `ask` | `float` | قیمت فعلی ASK (قیمت خرید) |
| `spread` | `float` | Spread فعلی (ask - bid) |
| `time` | `datetime` | timestamp قیمت |

---

## 🏛️ ملزومات

**چه کاری انجام می‌دهد:**

- تلاش می‌کند قیمت را در بازه تایم‌اوت واکشی کند
- برای عملیات زمان‌محدود از asyncio.timeout استفاده می‌کند
- اگر قیمتی به‌موقع دریافت نشود TimeoutError ایجاد می‌کند
- در صورت موفقیت PriceInfo را بازمی‌گرداند

**رفتارهای کلیدی:**

- اگر نمادی مشخص نشده و پیش‌فرضی تنظیم نشده باشد `ValueError` ایجاد می‌کند
- اگر تایم‌اوت پیش از دریافت قیمت منقضی شود `TimeoutError` ایجاد می‌کند
- تایم‌اوت پیش‌فرض 5 ثانیه است
- به‌صورت داخلی `get_price_info()` را فراخوانی می‌کند

---

## ⚡ پشت پرده

```
MT5Sugar.wait_for_price()
    ↓ با تایم‌اوت می‌پوشاند
MT5Sugar.get_price_info()
    ↓ فراخوانی می‌کند
MT5Service.get_symbol_tick()
    ↓ فراخوانی می‌کند
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ ترمینال MT5
```

**زنجیره فراخوانی:**

1. Sugar متد get_price_info() را با زمینه asyncio.timeout می‌پوشاند
2. اگر قیمت در بازه تایم‌اوت دریافت شود، PriceInfo بازمی‌گرداند
3. اگر تایم‌اوت منقضی شود، TimeoutError با پیام توصیفی ایجاد می‌کند
4. سازوکار تایم‌اوت از معلق ماندن نامحدود جلوگیری می‌کند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- فراخوانی داخلی به get_price_info: `src/pymt5/mt5_sugar.py:530`

---

## چه زمانی استفاده کنیم

**از `wait_for_price()` زمانی استفاده کنید که:**

- در حال راه‌اندازی هستید و باید از اتصال بازار اطمینان یابید
- اعتبارسنجی می‌کنید که نماد نرخ زنده دارد
- به قیمت با تضمین تایم‌اوت نیاز دارید
- توالی‌های راه‌اندازی مقاوم می‌سازید

**زمانی استفاده نکنید که:**

- می‌دانید بازار باز است (از `get_price_info()` استفاده کنید)
- به به‌روزرسانی‌های استریمی نیاز دارید (از استریم سود موقعیت استفاده کنید)
- تایم‌اوت مهم نیست (از `get_price_info()` استفاده کنید)

---

## 🔗 نمونه‌ها

### مثال ۱: راه‌اندازی امن اتصال

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # تا 10 ثانیه برای قیمت معتبر منتظر بمان
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"اتصال اعتبارسنجی شد! BID: {price.bid}")

    except TimeoutError as e:
        print(f"دریافت قیمت ناموفق بود: {e}")
        await sugar.disconnect()
        return

    # ادامه با منطق معاملاتی
    await sugar.disconnect()
```

### مثال ۲: اعتبارسنجی چند نماد

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}: OK (BID: {price.bid})")

        except TimeoutError:
            print(f"{symbol}: نرخی در دسترس نیست")

    await sugar.disconnect()
```

### مثال ۳: تلاش مجدد با عقب‌نشینی نمایی

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"موفقیت در تلاش {attempt + 1}")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"تلاش {attempt + 1} ناموفق بود، تلاش مجدد...")
            timeout *= 2  # عقب‌نشینی نمایی

            if attempt == max_attempts - 1:
                print("همه تلاش‌ها ناموفق بودند")

    await sugar.disconnect()
```

---

## خطاهای رایج

**خطای ۱: تایم‌اوت خیلی کوتاه**
```python
# خطا: تایم‌اوت برای اتصال‌های کند خیلی کوتاه است
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # حتی با اتصال معتبر هم ناموفق می‌شود
    pass
```

**راه‌حل:** از تایم‌اوت معقول (5-10 ثانیه) استفاده کنید
```python
# زمان کافی برای شبکه و ترمینال بدهید
price = await sugar.wait_for_price(timeout=10.0)
```

**خطای ۲: استفاده هنگام بسته بودن بازار**
```python
# بازار بسته است، همیشه تایم‌اوت می‌شود
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # در آخر هفته‌ها/تعطیلات مورد انتظار است
    pass
```

**راه‌حل:** ابتدا ساعات بازار را بررسی کنید یا تایم‌اوت را به‌خوبی مدیریت کنید
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("ممکن است بازار بسته باشد یا نماد در دسترس نباشد")
```

**خطای ۳: مدیریت نکردن TimeoutError**
```python
# خطا: استثنای مدیریت‌نشده برنامه را از کار می‌اندازد
price = await sugar.wait_for_price(timeout=3.0)  # ممکن است خطا دهد!
```

**راه‌حل:** همیشه در try-except بپوشانید
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # مدیریت به‌خوبی تایم‌اوت
    logger.error(f"تایم‌اوت قیمت: {e}")
```

---

## نکات حرفه‌ای

**نکته ۱: اعتبارسنجی اتصال پس از اتصال**
```python
await sugar.quick_connect("YourBroker-Demo")

# اطمینان از عملیاتی بودن کامل اتصال
try:
    await sugar.wait_for_price(timeout=10.0)
    print("اتصال آماده است")
except TimeoutError:
    print("اتصال برقرار شد اما داده بازار وجود ندارد")
```

**نکته ۲: استفاده برای تشخیص ساعات بازار**
```python
# بررسی سریع در دسترس بودن بازار
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"بازار {'باز' if market_open else 'بسته'}")
```

**نکته ۳: ترکیب با انتخاب نماد**
```python
# اطمینان از انتخاب نماد و وجود نرخ‌ها
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# انتظار برای قیمت جهت تأیید موفق بودن انتخاب
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol} انتخاب شد و در حال دریافت نرخ‌هاست")
except TimeoutError:
    print(f"انتخاب {symbol} ناموفق بود یا نرخی وجود ندارد")
```

---

## 📚 همچنین ببینید

- [get_price_info](get_price_info.md) - دریافت قیمت بدون تایم‌اوت
- [get_bid](get_bid.md) - دریافت فقط قیمت BID
- [get_ask](get_ask.md) - دریافت فقط قیمت ASK
- [get_spread](get_spread.md) - دریافت فقط Spread
