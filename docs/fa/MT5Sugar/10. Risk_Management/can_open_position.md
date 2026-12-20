# آیا می‌توان موقعیت باز کرد (`can_open_position`)

> **متد Sugar:** اعتبارسنجی می‌کند که آیا می‌توان موقعیتی با پارامترهای مشخص باز کرد.

**اطلاعات API:**

* **متد:** `sugar.can_open_position(symbol, volume)`
* **مقدار بازگشتی:** یک tuple به‌صورت (can_open: bool, reason: str)
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 پارامترهای ورودی

| پارامتر | نوع | الزامی | پیش‌فرض | توضیحات |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | بله | - | نماد معاملاتی (مثلاً "EURUSD") |
| `volume` | `float` | بله | - | حجم موقعیت به lots |

---

## مقدار بازگشتی

| نوع | توضیحات |
|------|-------------|
| `Tuple[bool, str]` | عنصر نخست: True اگر بتوان باز کرد، در غیر این صورت False. عنصر دوم: رشته دلیل ("OK" یا توضیح خطا) |

---

## 🏛️ ملزومات

**چه می‌کند:**

- سفارش را پیش از ثبت واقعی اعتبارسنجی می‌کند
- الزامات مارجین را بررسی می‌کند
- در دسترس بودن نماد را بررسی می‌کند
- محدودیت‌های حجم را بررسی می‌کند
- نتیجه اعتبارسنجی را همراه با دلیل برمی‌گرداند

**رفتارهای کلیدی:**

- سفارش BUY را در قیمت فعلی ASK شبیه‌سازی می‌کند
- سفارش را واقعاً ثبت نمی‌کند
- از تابع order_check در MT5 استفاده می‌کند
- یک tuple به‌صورت (success, message) برمی‌گرداند
- کد بازگشتی 0 = OK
- کد غیرصفر = اعتبارسنجی شکست خورد

---

## ⚡ پشت صحنه

```
MT5Sugar.can_open_position()
    ↓ فراخوانی
MT5Service.get_symbol_tick(symbol)
    ↓ MrpcMqlTradeRequest را می‌سازد (BUY در ASK)
    ↓ در OrderCheckRequest می‌پیچد
    ↓ فراخوانی
MT5Service.check_order(request)
    ↓ فراخوانی
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ ترمینال MT5 سفارش را اعتبارسنجی می‌کند
    ↓ (returned_code, comment) را برمی‌گرداند
```

**زنجیره فراخوانی:**

1. Sugar متد Service.get_symbol_tick() را برای قیمت فعلی فراخوانی می‌کند
2. Sugar یک MrpcMqlTradeRequest با سفارش BUY می‌سازد
3. Sugar درخواست را در OrderCheckRequest می‌پیچد
4. Sugar متد Service.check_order() را فراخوانی می‌کند
5. Service به Account.order_check() ارجاع می‌دهد
6. Account درخواست بررسی سفارش gRPC را می‌فرستد
7. ترمینال پارامترهای سفارش را اعتبارسنجی می‌کند
8. نتیجه را همراه با کد و comment برمی‌گرداند
9. Sugar یک tuple به‌صورت (success: bool, reason: str) برمی‌گرداند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## زمان استفاده

**از `can_open_position()` استفاده کنید وقتی:**
- اعتبارسنجی سفارش‌ها پیش از ثبت
- بررسی در دسترس بودن مارجین
- بررسی‌های پیش از اجرا در سیستم‌های معاملاتی
- پیشگیری از خطا
- ساختن برنامه‌های معاملاتی ایمن

**استفاده نکنید وقتی:**
- از قبل مطمئنید سفارش موفق خواهد شد
- کارایی حیاتی است (یک فراخوانی اضافی می‌افزاید)
- اعتبارسنجی سفارش زائد است
- آزمایش با حساب دمو

---

## 🔗 نمونه‌ها

### مثال ۱: اعتبارسنجی پیش از باز کردن

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0

    # بررسی اینکه می‌توان باز کرد
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"اعتبارسنجی موفق بود: {reason}")

        # باز کردن ایمن است
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"سفارش باز شد: {ticket}")
    else:
        print(f"نمی‌توان موقعیت باز کرد: {reason}")

# خروجی:
# اعتبارسنجی موفق بود: OK
# سفارش باز شد: 123456789
```

### مثال ۲: بررسی مارجین پیش از معامله

```python
async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # می‌خواهیم موقعیت بزرگی باز کنیم
    desired_volume = 10.0

    # بررسی اینکه ممکن است
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"نمی‌توان {desired_volume} lots باز کرد: {reason}")

        # امتحان اندازه کوچک‌تر
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"می‌توان {volume} lots باز کرد")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"باز شد: {ticket}")
                break
    else:
        print(f"می‌توان کل {desired_volume} lots را باز کرد")

# خروجی:
# نمی‌توان 10.0 lots باز کرد: Check failed: code=1
# می‌توان 2.0 lots باز کرد
# باز شد: 123456789
```

### مثال ۳: اعتبارسنجی چند نماد

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # بررسی چند نماد
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("بررسی اینکه کدام نمادها قابل معامله‌اند:")

    tradable = []
    not_tradable = []

    for symbol in symbols:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            tradable.append(symbol)
            print(f"  {symbol}: OK")
        else:
            not_tradable.append(symbol)
            print(f"  {symbol}: {reason}")

    print(f"\nقابل معامله ({len(tradable)}): {tradable}")
    print(f"غیرقابل معامله ({len(not_tradable)}): {not_tradable}")
```

---

## اشتباهات رایج

**اشتباه ۱: انتظار پیام‌های خطای مفصل**
```python
# خطا: رشته دلیل ممکن است چندان توصیفی نباشد
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # ممکن است فقط "Check failed: code=1" باشد
```

**راه‌حل:** شرایط مشخص را جداگانه بررسی کنید
```python
# بررسی جداگانه مارجین
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"مارجین ناکافی: نیاز به ${margin_needed:.2f}، موجود ${free_margin:.2f}")
```

**اشتباه ۲: فرض اینکه اعتبارسنجی موفقیت را تضمین می‌کند**
```python
# اعتبارسنجی موفق بود اما سفارش باز هم ممکن است شکست بخورد
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # شرایط بازار ممکن است میان بررسی و اجرا تغییر کند
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # باز هم ممکن است شکست بخورد
```

**راه‌حل:** خطاهای سفارش را مدیریت کنید
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"سفارش با وجود اعتبارسنجی شکست خورد: {e}")
```

**اشتباه ۳: اعتبارسنجی تنها سفارش‌های BUY**
```python
# can_open_position تنها سفارش‌های BUY را بررسی می‌کند
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# اما ممکن است بخواهید SELL باز کنید
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**راه‌حل:** اعتبارسنجی برای مارجین مستقل از جهت است
```python
# برای مقاصد مارجین، اعتبارسنجی BUY/SELL مشابه است
# الزامات حجم و مارجین یکسان‌اند
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # هر دو جهت باید کار کنند
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## نکات حرفه‌ای

**نکته ۱: wrapper معامله ایمن**
```python
async def safe_buy_market(sugar, symbol, volume):
    """باز کردن موقعیت BUY همراه با اعتبارسنجی."""
    # ابتدا اعتبارسنجی
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"Cannot open position: {reason}")

    # باز کردن موقعیت
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# استفاده
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"باز شد: {ticket}")
except ValueError as e:
    print(f"خطا: {e}")
```

**نکته ۲: یافتن حداکثر حجم قابل معامله**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """یافتن حداکثر حجمی که می‌توان باز کرد."""
    volume = start_volume

    # جست‌وجوی دودویی برای حداکثر
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # امتحان نصف
        volume = volume / 2

    return 0.01  # حداقل

# استفاده
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"حداکثر حجم: {max_vol} lots")
```

**نکته ۳: فهرست بررسی اعتبارسنجی پیش از معامله**
```python
async def validate_trade(sugar, symbol, volume):
    """اعتبارسنجی کامل معامله."""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # بررسی 1: وجود نماد
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "Symbol not available"

    # بررسی 2: امکان باز کردن موقعیت
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"Validation failed: {reason}"

    # بررسی 3: بررسی مارجین
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"Insufficient margin: ${margin_needed:.2f} needed, ${free_margin:.2f} available"

    return checks, "All checks passed"

# استفاده
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"اعتبارسنجی: {message}")
print(f"بررسی‌ها: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 همچنین ببینید

- [calculate_required_margin](calculate_required_margin.md) - محاسبه مارجین موردنیاز
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - بررسی مارجین در دسترس
- [buy_market](../4.%20Simple_Trading/buy_market.md) - باز کردن موقعیت BUY
- [calculate_position_size](calculate_position_size.md) - محاسبه اندازه ایمن موقعیت
