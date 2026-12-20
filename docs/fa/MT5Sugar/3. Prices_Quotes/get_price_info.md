# دریافت اطلاعات کامل قیمت (`get_price_info`)

> **متد Sugar:** داده کامل قیمت (BID، ASK، spread، timestamp) را در یک فراخوانی بازمی‌گرداند.

**اطلاعات API:**

* **متد:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **مقدار بازگشتی:** دیتاکلاس `PriceInfo` با bid، ask، spread، time، symbol
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 پارامترهای ورودی

| پارامتر | نوع | الزامی | پیش‌فرض | توضیحات |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | خیر | `None` | نام نماد (اگر مشخص نشود از پیش‌فرض استفاده می‌کند) |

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

- داده کامل tick را از ترمینال MT5 واکشی می‌کند
- Spread را به‌صورت خودکار محاسبه می‌کند
- دیتاکلاس ساختاریافته PriceInfo را بازمی‌گرداند
- اگر نماد مشخص نشود از نماد پیش‌فرض استفاده می‌کند

**رفتارهای کلیدی:**

- اگر نمادی مشخص نشده و پیش‌فرضی تنظیم نشده باشد `ValueError` ایجاد می‌کند
- داده بی‌درنگ بازار را بازمی‌گرداند
- Spread محاسبه می‌شود (نه از فیلد spread ترمینال)

---

## ⚡ پشت پرده

```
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

1. Sugar نماد را اعتبارسنجی می‌کند (از پیش‌فرض استفاده می‌کند یا خطا ایجاد می‌کند)
2. Service از طریق لایه Account مقدار tick را بازیابی می‌کند
3. Account درخواست gRPC را به ترمینال می‌فرستد
4. Sugar نتیجه را با Spread محاسبه‌شده در دیتاکلاس PriceInfo قرار می‌دهد

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## چه زمانی استفاده کنیم

**از `get_price_info()` زمانی استفاده کنید که:**

- به تصویر لحظه‌ای کامل قیمت همراه با timestamp نیاز دارید
- سیستم‌های پایش قیمت می‌سازید
- باید داده قیمت را با زمان دقیق ثبت کنید
- داده ساختاریافته به جای فراخوانی‌های جداگانه می‌خواهید

**زمانی استفاده نکنید که:**

- فقط به BID یا ASK نیاز دارید (از `get_bid()` یا `get_ask()` استفاده کنید)
- فقط به spread نیاز دارید (از `get_spread()` استفاده کنید)
- به به‌روزرسانی‌های استریمی نیاز دارید (به جای آن از استریم سود موقعیت استفاده کنید)

---

## 🔗 نمونه‌ها

### مثال ۱: اطلاعات پایه قیمت

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # دریافت اطلاعات کامل قیمت
    price = await sugar.get_price_info()

    print(f"نماد: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"زمان: {price.time}")

    await sugar.disconnect()

# خروجی:
# نماد: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# زمان: 2026-02-03 14:23:15
```

### مثال ۲: قیمت برای نماد مشخص

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # دریافت قیمت برای چند نماد
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"EURUSD spread: {eurusd.spread:.5f}")
    print(f"GBPUSD spread: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### مثال ۳: سیستم ثبت قیمت

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ثبت قیمت هر 5 ثانیه
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"BID: {price.bid} | "
            f"ASK: {price.ask} | "
            f"Spread: {price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```

---

## خطاهای رایج

**خطای ۱: هیچ نماد پیش‌فرضی تنظیم نشده**
```python
# خطا: هیچ نمادی مشخص نشده
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # ValueError ایجاد می‌کند
```

**راه‌حل:** همیشه نماد را مشخص کنید یا پیش‌فرض را تنظیم کنید
```python
# گزینه ۱: تنظیم پیش‌فرض
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# گزینه ۲: ارسال صریح
price = await sugar.get_price_info("EURUSD")
```

**خطای ۲: استفاده از داده کهنه قیمت**
```python
# قیمت یک تصویر لحظه‌ای است، نه به‌روزرسانی زنده
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # قیمت قدیمی مربوط به 60 ثانیه پیش را نشان می‌دهد
```

**راه‌حل:** همیشه پیش از استفاده داده تازه واکشی کنید
```python
# در صورت نیاز تصویر لحظه‌ای جدید بگیرید
price = await sugar.get_price_info()
print(price.bid)  # قیمت فعلی
```

---

## نکات حرفه‌ای

**نکته ۱: داده ساختاریافته برای دسترسی آسان**

```python
price = await sugar.get_price_info()

# دسترسی تمیز به همه فیلدها
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**نکته ۲: استفاده برای اعتبارسنجی قیمت**

```python
price = await sugar.get_price_info()

# بررسی اینکه آیا Spread خیلی زیاد است
if price.spread > 0.0005:  # 5 pips برای EURUSD
    print(f"هشدار: Spread پهن تشخیص داده شد ({price.spread})")
```

**نکته ۳: ترکیب با اطلاعات نماد**

```python
# دریافت قیمت و محاسبه به ارز حساب
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# استفاده از قیمت با digits نماد برای قالب‌بندی درست
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 همچنین ببینید

- [get_bid](get_bid.md) - دریافت فقط قیمت BID
- [get_ask](get_ask.md) - دریافت فقط قیمت ASK
- [get_spread](get_spread.md) - دریافت فقط Spread
- [wait_for_price](wait_for_price.md) - انتظار برای به‌روزرسانی قیمت با تایم‌اوت
