# آیا نماد در دسترس است (`is_symbol_available`)

> **متد Sugar:** بررسی می‌کند که آیا نماد معاملاتی وجود دارد و در دسترس است.

**اطلاعات API:**

* **متد:** `sugar.is_symbol_available(symbol)`
* **مقدار بازگشتی:** مقدار بولی که نشان می‌دهد نماد وجود دارد یا نه
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 پارامترهای ورودی

| پارامتر | نوع | الزامی | پیش‌فرض | توضیحات |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | بله | - | نماد معاملاتی برای بررسی (مثلاً "EURUSD") |

---

## مقدار بازگشتی

| نوع | توضیحات |
|------|-------------|
| `bool` | `True` اگر نماد وجود داشته باشد و در دسترس باشد، در غیر این صورت `False` |

---

## 🏛️ ملزومات

**چه می‌کند:**

- بررسی می‌کند که آیا نماد در کارگزار وجود دارد
- تأیید می‌کند که نماد در حال حاضر در دسترس است
- اعتبارسنجی سریع پیش از معامله
- مقدار بولی (True/False) برمی‌گرداند

**رفتارهای کلیدی:**

- اگر نماد وجود نداشته باشد False برمی‌گرداند
- اگر نماد غیرفعال باشد False برمی‌گرداند
- نام نماد به بزرگی و کوچکی حروف حساس است
- پرس‌وجوی تکی سریع (نه دسته‌ای)
- بررسی نمی‌کند که نماد قابل معامله است (تنها اینکه وجود دارد)

---

## ⚡ پشت صحنه

```
MT5Sugar.is_symbol_available()
    ↓ فراخوانی
MT5Service.symbol_exist(symbol)
    ↓ فراخوانی
MT5Account.symbol_exist()
    ↓ gRPC protobuf
MarketInfoService.SymbolExist()
    ↓ ترمینال MT5
    ↓ (exists: bool, _) را برمی‌گرداند
```

**زنجیره فراخوانی:**

1. Sugar متد Service.symbol_exist() را با نام نماد فراخوانی می‌کند
2. Service به Account.symbol_exist() ارجاع می‌دهد
3. Account درخواست gRPC را به ترمینال می‌فرستد
4. ترمینال بررسی می‌کند که آیا نماد وجود دارد
5. یک tuple به‌صورت (exists: bool, unknown) برمی‌گرداند
6. Sugar مقدار بولی exists را استخراج و برمی‌گرداند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## زمان استفاده

**از `is_symbol_available()` استفاده کنید وقتی:**

- اعتبارسنجی ورودی کاربر پیش از معامله
- بررسی وجود نماد پیش از واکشی اطلاعات
- پیشگیری از خطا در حلقه‌های معاملاتی
- اعتبارسنجی نماد در پیکربندی
- ساختن برنامه‌های معاملاتی ایمن

**استفاده نکنید وقتی:**

- از قبل می‌دانید نماد وجود دارد (از بررسی صرف‌نظر کنید)
- به اطلاعات کامل نماد نیاز دارید (از `get_symbol_info()` استفاده کنید)
- فهرست‌کردن تمام نمادها (از `get_all_symbols()` استفاده کنید)
- نماد به‌صورت ثابت نوشته شده و معتبر بودنش معلوم است

---

## 🔗 نمونه‌ها

### مثال ۱: اعتبارسنجی نماد پیش از معامله

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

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

    # بررسی وجود نماد
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} در دسترس است")

        # معامله ایمن است
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"سفارش ثبت شد: {ticket}")
    else:
        print(f"{symbol} در این کارگزار در دسترس نیست")

# خروجی:
# EURUSD در دسترس است
# سفارش ثبت شد: 123456789
```

### مثال ۲: اعتبارسنجی ورودی کاربر

```python
async def validate_user_symbol():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # کاربر نماد را ارائه می‌کند
    user_symbol = input("نماد را وارد کنید: ").upper()

    # اعتبارسنجی
    if not await sugar.is_symbol_available(user_symbol):
        print(f"خطا: '{user_symbol}' در دسترس نیست")
        print("لطفاً نام نماد را بررسی کنید و دوباره تلاش کنید")
        return

    # ادامه با نماد معتبر
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# نمونه تعامل:
# نماد را وارد کنید: FAKEUSD
# خطا: 'FAKEUSD' در دسترس نیست
# لطفاً نام نماد را بررسی کنید و دوباره تلاش کنید
```

### مثال ۳: اعتبارسنجی فهرست نمادها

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

    # فهرست پیگیری کاربر
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # اعتبارسنجی تمام نمادها
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"نمادهای معتبر ({len(valid_symbols)}): {valid_symbols}")
    print(f"نمادهای نامعتبر ({len(invalid_symbols)}): {invalid_symbols}")

# خروجی:
# نمادهای معتبر (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# نمادهای نامعتبر (1): ['FAKEUSD']
```

---

## اشتباهات رایج

**اشتباه ۱: حساسیت به بزرگی و کوچکی حروف**
```python
# خطا: بزرگی و کوچکی حروف نماد اهمیت دارد
exists = await sugar.is_symbol_available("eurusd")
# اگر کارگزار از "EURUSD" استفاده کند False برمی‌گرداند
```

**راه‌حل:** همیشه از حروف بزرگ استفاده کنید
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**اشتباه ۲: فرض اینکه در دسترس بودن یعنی قابل معامله بودن**
```python
# نماد وجود دارد اما ممکن است هم‌اکنون قابل معامله نباشد
if await sugar.is_symbol_available("EURUSD"):
    # نماد وجود دارد، اما ممکن است:
    # - بازار بسته باشد
    # - معامله غیرفعال باشد
    # - مارجین ناکافی باشد
    await sugar.buy_market("EURUSD", volume=0.1)  # باز هم ممکن است شکست بخورد
```

**راه‌حل:** خطاهای معامله را جداگانه مدیریت کنید
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"معامله شکست خورد: {e}")
```

**اشتباه ۳: بررسی پیش از هر عملیات**
```python
# بررسی‌های زائد
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # از قبل اعتبارسنجی می‌کند

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # این هم اعتبارسنجی می‌کند
```

**راه‌حل:** یک‌بار بررسی کنید، سپس ادامه دهید
```python
# اعتبارسنجی یکتا
if await sugar.is_symbol_available("EURUSD"):
    # تمام فراخوانی‌های بعدی کار خواهند کرد
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## نکات حرفه‌ای

**نکته ۱: اعتبارسنجی همراه با جایگزین**
```python
async def get_symbol_with_fallback(primary, fallback):
    """نماد اصلی را امتحان کن، در صورت در دسترس نبودن به جایگزین برگرد."""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} در دسترس نیست، استفاده از {fallback}")
        return fallback
    else:
        raise ValueError(f"Neither {primary} nor {fallback} available")

# استفاده
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**نکته ۲: تابع کمکی اعتبارسنجی دسته‌ای**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """اعتبارسنجی کارآمد چند نماد."""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# استفاده
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"معتبر: {valid}")
print(f"نامعتبر: {invalid}")
```

**نکته ۳: دریافت‌کننده ایمن نماد**
```python
async def get_symbol_info_safe(symbol: str):
    """دریافت اطلاعات نماد همراه با بررسی وجود."""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"Symbol '{symbol}' not available")

    return await sugar.get_symbol_info(symbol)

# استفاده
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"اطلاعات دریافت شد: {info.name}")
except ValueError as e:
    print(f"خطا: {e}")
```

---

## 📚 همچنین ببینید

- [get_symbol_info](get_symbol_info.md) - دریافت اطلاعات کامل نماد
- [get_all_symbols](get_all_symbols.md) - فهرست تمام نمادهای در دسترس
- [get_symbol_digits](get_symbol_digits.md) - دریافت ارقام اعشار
