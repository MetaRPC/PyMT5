# دریافت حداکثر اندازه lot (`get_max_lot_size`)

> **متد Sugar:** حداکثر اندازه مجاز موقعیت را برای نماد معاملاتی برمی‌گرداند.

**اطلاعات API:**

* **متد:** `sugar.get_max_lot_size(symbol)`
* **مقدار بازگشتی:** حداکثر حجم به lots (float)
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def get_max_lot_size(self, symbol: str) -> float
```

---

## 🔽 پارامترهای ورودی

| پارامتر | نوع | الزامی | پیش‌فرض | توضیحات |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | بله | - | نماد معاملاتی (مثلاً "EURUSD") |

---

## مقدار بازگشتی

| نوع | توضیحات |
|------|-------------|
| `float` | حداکثر حجم به lots (مثلاً 100.0 برای بیشتر جفت‌های forex) |

---

## 🏛️ ملزومات

**چه می‌کند:**

- حداکثر اندازه lot مجاز کارگزار را بازیابی می‌کند
- محدودیت مخصوص نماد
- برای اعتبارسنجی حجم ضروری است
- بخشی از پارامترهای معاملاتی نماد

**رفتارهای کلیدی:**

- حداکثر تعریف‌شده توسط کارگزار را برمی‌گرداند
- معمولاً 100.0 lots برای جفت‌های اصلی forex
- می‌تواند بر پایه نوع نماد متفاوت باشد
- فراتر رفتن از این حد موجب رد شدن سفارش می‌شود
- همانند SymbolInfo.volume_max

---

## ⚡ پشت صحنه

```
MT5Sugar.get_max_lot_size()
    ↓ فراخوانی
MT5Service.get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ فراخوانی
MT5Account.symbol_info_double()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoDouble(property=SYMBOL_VOLUME_MAX)
    ↓ ترمینال MT5
    ↓ حداکثر حجم را برمی‌گرداند
```

**زنجیره فراخوانی:**

1. Sugar متد Service.get_symbol_double() را با property به نام SYMBOL_VOLUME_MAX فراخوانی می‌کند
2. Service به Account.symbol_info_double() ارجاع می‌دهد
3. Account درخواست gRPC را با enum به نام property می‌فرستد
4. ترمینال حداکثر حجم را برای نماد بازیابی می‌کند
5. مقدار float را برمی‌گرداند (حداکثر lots)

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:1821`
- Service: `src/pymt5/mt5_service.py:474`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## زمان استفاده

**از `get_max_lot_size()` استفاده کنید وقتی:**

- اعتبارسنجی اندازه‌های بزرگ موقعیت
- ساختن اعتبارسنج‌های اندازه موقعیت
- بررسی محدودیت‌های معاملاتی
- محدود کردن حجم‌های محاسبه‌شده
- ساختن سیستم‌های مدیریت ریسک

**استفاده نکنید وقتی:**

- از قبل SymbolInfo دارید (از info.volume_max استفاده کنید)
- معامله موقعیت‌های کوچک (بعید است به حد برسید)
- حداکثر به‌صورت ثابت نوشته شده و معلوم است
- اعتبارسنجی حجم‌ها نمی‌کنید

---

## 🔗 نمونه‌ها

### مثال ۱: بررسی حداکثر اندازه lot

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_max_lots():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "XAUUSD", "BTCUSD"]

    print("حداکثر اندازه‌های lot:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lots")

# خروجی:
# حداکثر اندازه‌های lot:
#   EURUSD: 100.0 lots
#   XAUUSD: 50.0 lots
#   BTCUSD: 10.0 lots
```

### مثال ۲: اعتبارسنجی حجم پیش از معامله

```python
async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 150.0  # خیلی بزرگ

    # دریافت حداکثر
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"خطا: {desired_volume} lots از حداکثر {max_volume} فراتر می‌رود")
        print(f"کاهش به حداکثر: {max_volume}")
        desired_volume = max_volume

    # اکنون معامله ایمن است
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"سفارش ثبت شد: {ticket} ({desired_volume} lots)")

# خروجی:
# خطا: 150.0 lots از حداکثر 100.0 فراتر می‌رود
# کاهش به حداکثر: 100.0
# سفارش ثبت شد: 123456789 (100.0 lots)
```

### مثال ۳: محدود کردن حجم محاسبه‌شده

```python
async def calculate_and_clamp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # محاسبه اندازه موقعیت بر پایه ریسک
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # ریسک بالا
        sl_pips=10  # SL تنگ
    )

    print(f"حجم محاسبه‌شده: {calculated_volume} lots")

    # دریافت محدودیت‌ها
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # محدود کردن به بازه
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"حجم محدود شد به: {final_volume} lots")

    # معامله با حجم ایمن
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"سفارش ثبت شد: {ticket}")

# خروجی:
# حجم محاسبه‌شده: 200.0 lots
# حجم محدود شد به: 100.0 lots
# سفارش ثبت شد: 123456789
```

---

## اشتباهات رایج

**اشتباه ۱: فرض حداکثر یکسان برای تمام نمادها**
```python
# خطا: حداکثر بر پایه نماد متفاوت است
max_forex = 100.0  # ثابت برای forex

# رمزارز ممکن است حداکثر متفاوتی داشته باشد
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # ممکن است شکست بخورد
```

**راه‌حل:** همیشه به‌صورت پویا واکشی کنید
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**اشتباه ۲: بررسی نکردن حداقل نیز**
```python
# تنها بررسی حداکثر
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# اما حداقل ممکن است 0.01 باشد
await sugar.buy_market("EURUSD", volume=volume)  # شکست می‌خورد
```

**راه‌حل:** هم حداقل و هم حداکثر را بررسی کنید
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**اشتباه ۳: فراتر رفتن به دلیل خطای کوچک گرد کردن**
```python
# محاسبه ممکن است به دلیل ممیز شناور اندکی فراتر رود
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# مقایسه سخت‌گیرانه شکست می‌خورد
if calculated > max_vol:
    # بی‌دلیل رو به پایین گرد می‌کند
```

**راه‌حل:** ابتدا به گام حجم گرد کنید
```python
info = await sugar.get_symbol_info("EURUSD")

# گرد کردن به گام
volume = round(calculated / info.volume_step) * info.volume_step

# سپس محدود کردن
volume = min(volume, info.volume_max)
```

---

## نکات حرفه‌ای

**نکته ۱: تابع کمکی اعتبارسنج حجم**
```python
async def validate_volume(sugar, symbol, volume):
    """اعتبارسنجی و تنظیم حجم به محدودیت‌ها."""
    info = await sugar.get_symbol_info(symbol)

    # گرد کردن به گام
    volume = round(volume / info.volume_step) * info.volume_step

    # محدود کردن به بازه
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# استفاده
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"از {desired} به {safe_volume} تنظیم شد")
```

**نکته ۲: دریافت تمام محدودیت‌های حجم**
```python
async def get_volume_constraints(sugar, symbol):
    """دریافت تمام محدودیت‌های مرتبط با حجم."""
    info = await sugar.get_symbol_info(symbol)

    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# استفاده
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"بازه حجم: {constraints['range']}")
print(f"گام: {constraints['step']}")
print(f"مقادیر ممکن: {constraints['step_count']}")

# خروجی:
# بازه حجم: 0.01 - 100.0
# گام: 0.01
# مقادیر ممکن: 9991
```

**نکته ۳: ماشین‌حساب حجم ایمن**
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """محاسبه حجم با تضمین تمام محدودیت‌ها."""
    info = await sugar.get_symbol_info(symbol)

    # گرد کردن به گام
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # محدود کردن به بازه
    if volume < info.volume_min:
        print(f"حجم {desired_volume} زیر حداقل {info.volume_min} است، استفاده از حداقل")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"حجم {desired_volume} بالای حداکثر {info.volume_max} است، استفاده از حداکثر")
        volume = info.volume_max

    # اعتبارسنجی نهایی
    if volume != desired_volume:
        print(f"حجم تنظیم‌شده: {desired_volume} → {volume}")

    return volume

# استفاده
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# خروجی: حجم 150.0 بالای حداکثر 100.0 است، استفاده از حداکثر
# خروجی: حجم تنظیم‌شده: 150.0 → 100.0
```

---

## 📚 همچنین ببینید

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - دریافت اطلاعات کامل نماد (شامل volume_max)
- [calculate_position_size](calculate_position_size.md) - محاسبه اندازه موقعیت بر پایه ریسک
- [can_open_position](can_open_position.md) - اعتبارسنجی اینکه موقعیت قابل باز شدن است
