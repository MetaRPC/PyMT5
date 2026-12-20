# دریافت اطلاعات نماد (`get_symbol_info`)

> **متد Sugar:** پارامترهای کامل معاملاتی یک نماد را برمی‌گرداند.

**اطلاعات API:**

* **متد:** `sugar.get_symbol_info(symbol)`
* **مقدار بازگشتی:** dataclass به نام `SymbolInfo` همراه با پارامترهای معاملاتی
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 پارامترهای ورودی

| پارامتر | نوع | الزامی | پیش‌فرض | توضیحات |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | بله | - | نماد معاملاتی (مثلاً "EURUSD") |

---

## مقدار بازگشتی

dataclass به نام `SymbolInfo` با فیلدهای زیر:

| فیلد | نوع | توضیحات |
|-------|------|-------------|
| `name` | `str` | نام نماد |
| `bid` | `float` | قیمت فعلی BID |
| `ask` | `float` | قیمت فعلی ASK |
| `spread` | `int` | spread فعلی به points |
| `digits` | `int` | ارقام اعشار در قیمت |
| `point` | `float` | حداقل تغییر قیمت (0.00001 برای EURUSD) |
| `volume_min` | `float` | حداقل حجم به lots |
| `volume_max` | `float` | حداکثر حجم به lots |
| `volume_step` | `float` | گام حجم (مثلاً 0.01) |
| `contract_size` | `float` | اندازه قرارداد (100,000 برای forex استاندارد) |

**خطاها (Raises):**

- `ValueError` اگر نماد یافت نشود

---

## 🏛️ ملزومات

**چه می‌کند:**

- پارامترهای کامل نماد را در یک فراخوانی واکشی می‌کند
- شیء ساختاریافته SymbolInfo را برمی‌گرداند
- کارآمدتر از چند فراخوانی جداگانه
- قیمت‌های فعلی و محدودیت‌های معاملاتی را دربرمی‌گیرد

**رفتارهای کلیدی:**

- اگر نماد وجود نداشته باشد ValueError می‌دهد
- قیمت‌های فعلی (bid/ask) را برمی‌گرداند
- محدودیت‌های حجم را برای اعتبارسنجی دربرمی‌گیرد
- اندازه قرارداد برای محاسبات مارجین/pip

---

## ⚡ پشت صحنه

```
MT5Sugar.get_symbol_info()
    ↓ فراخوانی
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ فراخوانی
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ ترمینال MT5
    ↓ 10 فیلد کلیدی را در SymbolInfo استخراج می‌کند
```

**زنجیره فراخوانی:**

1. Sugar متد Service.get_symbol_params_many() را با فیلتر نماد فراخوانی می‌کند
2. Service به Account.symbol_params_many() ارجاع می‌دهد
3. Account درخواست gRPC را به ترمینال می‌فرستد
4. Sugar 10 فیلد کلیدی را از SymbolParams استخراج می‌کند
5. dataclass به نام SymbolInfo را برمی‌گرداند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- dataclass به نام SymbolInfo: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## زمان استفاده

**از `get_symbol_info()` استفاده کنید وقتی:**

- به چند پارامتر نماد نیاز دارید
- اعتبارسنجی حجم پیش از معامله
- محاسبه مقادیر pip
- قالب‌بندی قیمت با ارقام درست
- بررسی محدودیت‌های معاملاتی

**استفاده نکنید وقتی:**

- تنها به قیمت فعلی نیاز دارید (از `get_bid()`/`get_ask()` استفاده کنید)
- تنها به یک پارامتر نیاز دارید (از متدهای مشخص استفاده کنید)
- به تمام نمادها نیاز دارید (از `get_all_symbols()` استفاده کنید)

---

## 🔗 نمونه‌ها

### مثال ۱: اطلاعات پایه نماد

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_details():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # دریافت اطلاعات EURUSD
    info = await sugar.get_symbol_info("EURUSD")

    print(f"نماد: {info.name}")
    print(f"BID: {info.bid:.{info.digits}f}")
    print(f"ASK: {info.ask:.{info.digits}f}")
    print(f"Spread: {info.spread} points")
    print(f"ارقام: {info.digits}")
    print(f"Point: {info.point}")
    print(f"محدودیت حجم: {info.volume_min} - {info.volume_max}")
    print(f"گام حجم: {info.volume_step}")
    print(f"اندازه قرارداد: {info.contract_size}")

# خروجی:
# نماد: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 13 points
# ارقام: 5
# Point: 0.00001
# محدودیت حجم: 0.01 - 100.0
# گام حجم: 0.01
# اندازه قرارداد: 100000.0
```

### مثال ۲: اعتبارسنجی حجم

```python
async def validate_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 0.15

    # دریافت اطلاعات نماد
    info = await sugar.get_symbol_info(symbol)

    # اعتبارسنجی حجم
    if desired_volume < info.volume_min:
        print(f"حجم خیلی کوچک است (حداقل: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"حجم خیلی بزرگ است (حداکثر: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # گرد کردن به نزدیک‌ترین گام
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"حجم تنظیم شد: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # اکنون معامله ایمن است
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### مثال ۳: محاسبه مقدار pip

```python
async def calculate_pip_value():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    info = await sugar.get_symbol_info(symbol)

    # محاسبه مقدار pip برای 1 lot
    # برای forex: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"{symbol} مقدار Pip (1 lot):")
    print(f"  Point: {info.point}")
    print(f"  اندازه قرارداد: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # برای 0.1 lot
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot: ${pip_value_mini:.2f} به ازای هر pip")

# خروجی:
# EURUSD مقدار Pip (1 lot):
#   Point: 1e-05
#   اندازه قرارداد: 100000.0
#   1 pip = $10.00
#   0.1 lot: $1.00 به ازای هر pip
```

---

## اشتباهات رایج

**اشتباه ۱: مدیریت نکردن ValueError**
```python
# خطا: نماد وجود ندارد
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```

**راه‌حل:** در try-except بپیچید یا ابتدا بررسی کنید
```python
# ابتدا وجود را بررسی کنید
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**اشتباه ۲: استفاده از قیمت‌های کهنه**
```python
# قیمت‌های موجود در SymbolInfo یک عکس لحظه‌ای هستند
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# info.bid و info.ask اکنون 60 ثانیه قدیمی‌اند!
```

**راه‌حل:** اطلاعات را تازه کنید یا از get_bid()/get_ask() استفاده کنید
```python
# برای قیمت فعلی، از متدهای اختصاصی استفاده کنید
current_bid = await sugar.get_bid("EURUSD")

# یا اطلاعات نماد را تازه کنید
info = await sugar.get_symbol_info("EURUSD")
```

**اشتباه ۳: اشتباه گرفتن point و pip**
```python
# Point != Pip
info = await sugar.get_symbol_info("EURUSD")

# Point = حداقل تغییر قیمت (0.00001)
# Pip = 10 points (0.0001)

# محاسبه pips از points
spread_pips = info.spread / 10  # تبدیل points به pips
```

---

## نکات حرفه‌ای

**نکته ۱: قالب‌بندی درست قیمت‌ها**
```python
info = await sugar.get_symbol_info("EURUSD")

# استفاده از digits برای قالب‌بندی
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"قیمت: {formatted}")  # 1.08432 (5 اعشار)
```

**نکته ۲: اعتبارسنجی و تنظیم حجم**
```python
def adjust_volume(desired, info):
    """تنظیم حجم به محدودیت‌های نماد."""
    # محدود کردن به حداقل/حداکثر
    volume = max(info.volume_min, min(desired, info.volume_max))

    # گرد کردن به گام
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**نکته ۳: کش اطلاعات نماد**
```python
# کش نمادهای پرکاربرد
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """دریافت اطلاعات نماد همراه با کش."""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# استفاده از اطلاعات کش‌شده
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 همچنین ببینید

- [get_all_symbols](get_all_symbols.md) - فهرست تمام نمادهای در دسترس
- [is_symbol_available](is_symbol_available.md) - بررسی وجود نماد
- [get_symbol_digits](get_symbol_digits.md) - دریافت تنها ارقام اعشار
- [get_min_stop_level](get_min_stop_level.md) - دریافت حداقل فاصله SL/TP
