# دریافت حداقل سطح استاپ (`get_min_stop_level`)

> **متد Sugar:** حداقل فاصله مجاز برای Stop Loss و Take Profit را به points برمی‌گرداند.

**اطلاعات API:**

* **متد:** `sugar.get_min_stop_level(symbol)`
* **مقدار بازگشتی:** حداقل سطح استاپ به points (عدد صحیح)
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def get_min_stop_level(self, symbol: str) -> int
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
| `int` | حداقل سطح استاپ به points (0 یعنی بدون محدودیت) |

---

## 🏛️ ملزومات

**چه می‌کند:**

- حداقل فاصله مجاز میان قیمت و SL/TP را دریافت می‌کند
- مقدار را به points برمی‌گرداند (نه pips)
- برای اعتبارسنجی جایگذاری SL/TP استفاده می‌شود
- محدودیت تعریف‌شده توسط کارگزار

**رفتارهای کلیدی:**

- اگر محدودیت حداقلی نباشد 0 برمی‌گرداند
- مقدار به points است (EURUSD: 1 point = 0.00001)
- همان حداقل برای هر دو SL و TP اعمال می‌شود
- از قیمت فعلی اندازه‌گیری می‌شود، نه قیمت باز شدن
- نقض این موجب رد شدن معامله می‌شود

---

## ⚡ پشت صحنه

```
MT5Sugar.get_min_stop_level()
    ↓ فراخوانی
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ فراخوانی
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ ترمینال MT5
    ↓ حداقل سطح استاپ را برمی‌گرداند
```

**زنجیره فراخوانی:**

1. Sugar متد Service.get_symbol_integer() را با property به نام SYMBOL_TRADE_STOPS_LEVEL فراخوانی می‌کند
2. Service به Account.symbol_info_integer() ارجاع می‌دهد
3. Account درخواست gRPC را با enum به نام property می‌فرستد
4. ترمینال حداقل سطح استاپ را برای نماد بازیابی می‌کند
5. مقدار عدد صحیح را به points برمی‌گرداند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## زمان استفاده

**از `get_min_stop_level()` استفاده کنید وقتی:**

- اعتبارسنجی SL/TP پیش از ثبت سفارش
- محاسبه فاصله‌های ایمن SL/TP
- ساختن منطق اعتبارسنجی سفارش
- پیشگیری از خطا در معامله خودکار
- تنظیم SL/TP بر پایه الزامات کارگزار

**استفاده نکنید وقتی:**

- کارگزار محدودیتی ندارد (به‌هرحال 0 برمی‌گرداند)
- از قبل حداقل سطح را می‌دانید
- از SL/TP در سفارش‌ها استفاده نمی‌کنید
- تنها سفارش‌های بازار بدون SL/TP انجام می‌دهید

---

## 🔗 نمونه‌ها

### مثال ۱: بررسی حداقل سطح استاپ

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_min_level():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # دریافت حداقل سطح استاپ
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: بدون محدودیت حداقل سطح استاپ")
    else:
        print(f"{symbol}: حداقل سطح استاپ = {min_level} points")

        # دریافت اطلاعات نماد برای تبدیل points به قیمت
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"حداقل فاصله SL/TP: {min_distance:.{info.digits}f}")

# خروجی:
# EURUSD: حداقل سطح استاپ = 20 points
# حداقل فاصله SL/TP: 0.00020
```

### مثال ۲: اعتبارسنجی SL/TP پیش از سفارش

```python
async def validate_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # دریافت قیمت فعلی و حداقل سطح
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # SL موردنظر با فاصله 10 points از قیمت
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # اعتبارسنجی
    if min_level > 0 and desired_sl_points < min_level:
        print(f"خطا: SL خیلی به قیمت نزدیک است")
        print(f"موردنظر: {desired_sl_points} points")
        print(f"حداقل: {min_level} points")

        # تنظیم به حداقل
        adjusted_sl = bid - (min_level * info.point)
        print(f"SL تنظیم‌شده: {adjusted_sl:.{info.digits}f}")
    else:
        print(f"اعتبارسنجی SL موفق بود")

        # ثبت سفارش ایمن است
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# خروجی:
# خطا: SL خیلی به قیمت نزدیک است
# موردنظر: 10 points
# حداقل: 20 points
# SL تنظیم‌شده: 1.08412
```

### مثال ۳: ماشین‌حساب ایمن SL/TP

```python
async def calculate_safe_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # دریافت الزامات
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # کاربر 50 pips SL/TP می‌خواهد
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 points

    # بررسی در برابر حداقل
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"از {desired_pips} به {actual_points/10} pips تنظیم شد (حداقل کارگزار)")

    # محاسبه SL/TP برای سفارش BUY
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"ورود: {ask:.{info.digits}f}")
    print(f"SL: {sl_price:.{info.digits}f} ({actual_points} points)")
    print(f"TP: {tp_price:.{info.digits}f} ({actual_points} points)")

    # ثبت سفارش
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"سفارش ثبت شد: {ticket}")
```

---

## اشتباهات رایج

**اشتباه ۱: اشتباه گرفتن points و pips**
```python
# خطا: min_level به points است، نه pips
min_level = await sugar.get_min_stop_level("EURUSD")
# مقدار 20 (points) برمی‌گرداند، نه 2 (pips)

# تنظیم SL با فاصله 20 pips به‌جای 20 points
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # نادرست! خیلی دور
```

**راه‌حل:** مستقیماً از points استفاده کنید
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# درست: min_level از قبل به points است
sl = bid - (min_level * info.point)
```

**اشتباه ۲: بررسی نکردن صفر**
```python
# فرض اینکه حداقل همیشه وجود دارد
min_level = await sugar.get_min_stop_level("EURUSD")

# اگر 0 برگرداند، حداقلی لازم نیست
# منطق اعتبارسنجی شما ممکن است شکست بخورد
if desired_points < min_level:  # اگر min_level=0 همیشه False است
    print("خیلی نزدیک")
```

**راه‌حل:** صفر را صریح بررسی کنید
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"خیلی نزدیک، حداقل {min_level} points است")
```

**اشتباه ۳: استفاده از قیمت باز شدن به‌جای قیمت فعلی**
```python
# خطا: حداقل از قیمت فعلی است، نه قیمت باز شدن
open_price = 1.08500
sl = open_price - (min_level * info.point)

# اگر قیمت فعلی حرکت کرده باشد، این SL ممکن است حداقل را نقض کند
```

**راه‌حل:** همیشه از قیمت بازار فعلی استفاده کنید
```python
# برای موقعیت BUY (بررسی در برابر BID)
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# برای موقعیت SELL (بررسی در برابر ASK)
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## نکات حرفه‌ای

**نکته ۱: تابع کمکی اعتبارسنج SL/TP**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """اعتبارسنجی اینکه SL/TP الزام حداقل فاصله را برآورده می‌کنند."""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # بدون محدودیت

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # بررسی SL
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL خیلی نزدیک: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # بررسی TP
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP خیلی نزدیک: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# استفاده
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 points

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**نکته ۲: تنظیم خودکار به حداقل**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """اطمینان از اینکه SL/TP الزام حداقل را برآورده می‌کند."""
    min_level = await sugar.get_min_stop_level(symbol)

    # استفاده از بزرگ‌تر میان موردنظر یا حداقل
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"از {desired_points} به {actual_points} points تنظیم شد (حداقل کارگزار)")

    return actual_points

# استفاده
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**نکته ۳: تابع کمکی تبدیل points به قیمت**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """محاسبه قیمت‌های SL/TP با تضمین حداقل فاصله."""
    # دریافت حداقل و تنظیم
    min_level = await sugar.get_min_stop_level(symbol)
    actual_points = max(distance_points, min_level)

    info = await sugar.get_symbol_info(symbol)
    distance = actual_points * info.point

    if order_type == "BUY":
        price = info.ask
        sl = price - distance
        tp = price + distance
    else:  # SELL
        price = info.bid
        sl = price + distance
        tp = price - distance

    return {
        "entry": price,
        "sl": sl,
        "tp": tp,
        "distance_points": actual_points
    }

# استفاده
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"ورود: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 همچنین ببینید

- [get_symbol_info](get_symbol_info.md) - دریافت پارامترهای نماد شامل مقدار point
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - باز کردن BUY با SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - اصلاح SL/TP روی موقعیت
