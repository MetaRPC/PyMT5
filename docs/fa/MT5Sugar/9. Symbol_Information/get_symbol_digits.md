# دریافت ارقام اعشار نماد (`get_symbol_digits`)

> **متد Sugar:** تعداد ارقام اعشار در قیمت نماد را برمی‌گرداند.

**اطلاعات API:**

* **متد:** `sugar.get_symbol_digits(symbol)`
* **مقدار بازگشتی:** تعداد ارقام پس از نقطه اعشار (عدد صحیح)
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def get_symbol_digits(self, symbol: str) -> int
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
| `int` | تعداد ارقام اعشار (مثلاً 5 برای EURUSD، 3 برای USDJPY، 2 برای XAUUSD) |

---

## 🏛️ ملزومات

**چه می‌کند:**

- دقت اعشاری قیمت‌های نماد را دریافت می‌کند
- برای قالب‌بندی قیمت ضروری است
- در محاسبات قیمت استفاده می‌شود
- مقدار مخصوص کارگزار

**رفتارهای کلیدی:**

- جفت‌های اصلی forex معمولاً 5 رقم (EURUSD: 1.08432)
- جفت‌های JPY معمولاً 3 رقم (USDJPY: 149.385)
- فلزات معمولاً 2 رقم (XAUUSD: 2043.50)
- برای نمایش درست قیمت لازم است
- در محاسبات گرد کردن استفاده می‌شود

---

## ⚡ پشت صحنه

```
MT5Sugar.get_symbol_digits()
    ↓ فراخوانی
MT5Service.get_symbol_integer(symbol, SYMBOL_DIGITS)
    ↓ فراخوانی
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_DIGITS)
    ↓ ترمینال MT5
    ↓ مقدار digits را برمی‌گرداند
```

**زنجیره فراخوانی:**

1. Sugar متد Service.get_symbol_integer() را با property به نام SYMBOL_DIGITS فراخوانی می‌کند
2. Service به Account.symbol_info_integer() ارجاع می‌دهد
3. Account درخواست gRPC را با enum به نام property می‌فرستد
4. ترمینال مقدار digits را برای نماد بازیابی می‌کند
5. عدد صحیح را برمی‌گرداند (تعداد ارقام اعشار)

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## زمان استفاده

**از `get_symbol_digits()` استفاده کنید وقتی:**

- قالب‌بندی قیمت‌ها برای نمایش
- گرد کردن قیمت‌ها به دقت معتبر
- محاسبه اختلاف قیمت‌ها
- ثبت مقادیر قیمت در لاگ
- ساختن اعتبارسنجی ورودی قیمت

**استفاده نکنید وقتی:**

- از قبل SymbolInfo دارید (از info.digits استفاده کنید)
- نمادهای ثابت با ارقام معلوم
- به قالب‌بندی دقیق نیاز ندارید
- با حجم‌ها کار می‌کنید (نه قیمت‌ها)

---

## 🔗 نمونه‌ها

### مثال ۱: قالب‌بندی درست قیمت‌ها

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def format_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "USDJPY", "XAUUSD"]

    for symbol in symbols:
        # دریافت digits
        digits = await sugar.get_symbol_digits(symbol)

        # دریافت قیمت فعلی
        bid = await sugar.get_bid(symbol)

        # قالب‌بندی با دقت درست
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} رقم)")

# خروجی:
# EURUSD: 1.08432 (5 رقم)
# USDJPY: 149.385 (3 رقم)
# XAUUSD: 2043.50 (2 رقم)
```

### مثال ۲: گرد کردن قیمت به دقت معتبر

```python
async def round_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # کاربر قیمت سفارشی محاسبه می‌کند
    calculated_price = 1.084567890123  # اعشار خیلی زیاد

    # دریافت دقت معتبر
    digits = await sugar.get_symbol_digits(symbol)

    # گرد کردن به دقت معتبر
    valid_price = round(calculated_price, digits)

    print(f"محاسبه‌شده: {calculated_price}")
    print(f"گردشده ({digits} رقم): {valid_price:.{digits}f}")

    # اکنون استفاده در سفارش ایمن است
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# خروجی:
# محاسبه‌شده: 1.084567890123
# گردشده (5 رقم): 1.08457
```

### مثال ۳: محاسبه مقدار pip

```python
async def calculate_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # دریافت دو قیمت
    price1 = 1.08432
    price2 = 1.08567

    # دریافت digits برای تعیین اندازه pip
    digits = await sugar.get_symbol_digits(symbol)

    # محاسبه اختلاف
    diff = abs(price2 - price1)

    # تبدیل به pips بر پایه digits
    if digits == 5 or digits == 3:
        # قیمت‌گذاری 5-رقمی: 1 pip = 10 points
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # قیمت‌گذاری 4-رقمی: 1 pip = 1 point
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} رقم):")
    print(f"قیمت 1: {price1:.{digits}f}")
    print(f"قیمت 2: {price2:.{digits}f}")
    print(f"اختلاف: {pips:.1f} pips")

# خروجی:
# EURUSD (5 رقم):
# قیمت 1: 1.08432
# قیمت 2: 1.08567
# اختلاف: 13.5 pips
```

---

## اشتباهات رایج

**اشتباه ۱: نوشتن ثابت ارقام**
```python
# خطا: ارقام می‌تواند بر پایه کارگزار متفاوت باشد
price = 1.08432
formatted = f"{price:.5f}"  # 5 رقم را فرض می‌کند

# برای برخی کارگزاران کار می‌کند، برای بقیه شکست می‌خورد
```

**راه‌حل:** همیشه به‌صورت پویا واکشی کنید
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**اشتباه ۲: اشتباه گرفتن digits با point**
```python
# خطا: digits != مقدار point
digits = await sugar.get_symbol_digits("EURUSD")  # مقدار 5 برمی‌گرداند

# این با point یکسان نیست (0.00001)
point = 10 ** -digits  # 0.00001 ✓
```

**راه‌حل:** برای point از SymbolInfo استفاده کنید
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**اشتباه ۳: استفاده از جداکننده اعشار نادرست**
```python
# زبان سیستم ممکن است از ویرگول استفاده کند
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # در برخی locale‌ها ممکن است "1,08432" چاپ کند

# MT5 انتظار نقطه دارد، نه ویرگول
```

**راه‌حل:** جداکننده نقطه را اجباری کنید
```python
# همیشه برای MT5 از نقطه استفاده کنید
formatted = f"{price:.{digits}f}".replace(',', '.')

# یا از قالب‌بندی صریح استفاده کنید
formatted = "{:.{}f}".format(price, digits)
```

---

## نکات حرفه‌ای

**نکته ۱: تابع کمکی قالب‌بند قیمت**
```python
async def format_price(sugar, symbol, price):
    """قالب‌بندی قیمت با دقت درست برای نماد."""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# استفاده
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"BID: {formatted}")
```

**نکته ۲: اعتبارسنج قیمت**
```python
async def validate_price_precision(sugar, symbol, price):
    """بررسی اینکه قیمت دقت معتبر دارد."""
    digits = await sugar.get_symbol_digits(symbol)

    # گرد کردن به دقت معتبر
    rounded = round(price, digits)

    # بررسی اینکه تغییر کرده است
    if rounded != price:
        print(f"هشدار: قیمت {price} به {rounded:.{digits}f} گرد شد")
        return rounded

    return price

# استفاده
price = 1.084567890  # اعشار خیلی زیاد
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**نکته ۳: جدول قیمت چندنمادی**
```python
async def price_table(sugar, symbols):
    """نمایش قیمت‌های قالب‌بندی‌شده برای چند نماد."""
    print(f"{'نماد':<10} {'BID':<12} {'ASK':<12} {'Spread'}")
    print("-" * 50)

    for symbol in symbols:
        digits = await sugar.get_symbol_digits(symbol)
        bid = await sugar.get_bid(symbol)
        ask = await sugar.get_ask(symbol)
        spread = ask - bid

        print(f"{symbol:<10} "
              f"{bid:<12.{digits}f} "
              f"{ask:<12.{digits}f} "
              f"{spread:.{digits}f}")

# استفاده
await price_table(sugar, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])

# خروجی:
# نماد     BID          ASK          Spread
# --------------------------------------------------
# EURUSD     1.08432      1.08445      0.00013
# GBPUSD     1.26789      1.26805      0.00016
# USDJPY     149.385      149.398      0.013
# XAUUSD     2043.50      2043.80      0.30
```

---

## 📚 همچنین ببینید

- [get_symbol_info](get_symbol_info.md) - دریافت اطلاعات کامل نماد (شامل digits)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) - دریافت قیمت فعلی BID
- [get_ask](../3.%20Prices_Quotes/get_ask.md) - دریافت قیمت فعلی ASK
