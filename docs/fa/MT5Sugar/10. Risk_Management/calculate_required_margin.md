# محاسبه مارجین موردنیاز (`calculate_required_margin`)

> **متد Sugar:** مارجین موردنیاز برای باز کردن یک موقعیت با پارامترهای مشخص را محاسبه می‌کند.

**اطلاعات API:**

* **متد:** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **مقدار بازگشتی:** مارجین موردنیاز به ارز حساب (float)
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 پارامترهای ورودی

| پارامتر | نوع | الزامی | پیش‌فرض | توضیحات |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | بله | - | نماد معاملاتی (مثلاً "EURUSD") |
| `volume` | `float` | بله | - | حجم موقعیت به lots |
| `order_type` | `Optional[int]` | خیر | `None` | enum نوع سفارش (پیش‌فرض BUY) |

---

## مقدار بازگشتی

| نوع | توضیحات |
|------|-------------|
| `float` | مارجین موردنیاز به ارز حساب (مثلاً USD) |

---

## 🏛️ ملزومات

**چه می‌کند:**

- مارجین لازم برای باز کردن موقعیت را محاسبه می‌کند
- از محاسبه مارجین درون‌ساخت MT5 استفاده می‌کند
- اهرم و مشخصات نماد را در نظر می‌گیرد
- مقدار را به ارز حساب برمی‌گرداند

**رفتارهای کلیدی:**

- اگر نوع مشخص نشود پیش‌فرض سفارش BUY است
- از قیمت بازار فعلی استفاده می‌کند (ASK برای BUY، BID برای SELL)
- محاسبه: `margin = (volume × contract_size × price) / leverage`
- لایه Service را دور می‌زند و مستقیماً Account را فراخوانی می‌کند
- مارجین موردنیاز واقعی را از MT5 برمی‌گرداند

**فرمول:**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ پشت صحنه

```
MT5Sugar.calculate_required_margin()
    ↓ فراخوانی
MT5Service.get_symbol_tick(symbol)
    ↓ OrderCalcMarginRequest را می‌سازد
    ↓ فراخوانی
MT5Account.order_calc_margin(request)
    ↓ gRPC protobuf
TradingService.OrderCalcMargin()
    ↓ ترمینال MT5 مارجین را محاسبه می‌کند
    ↓ result.margin را برمی‌گرداند
```

**زنجیره فراخوانی:**

1. Sugar متد Service.get_symbol_tick() را برای قیمت فعلی فراخوانی می‌کند
2. Sugar قیمت را بر پایه order_type تعیین می‌کند (ASK برای BUY، BID برای SELL)
3. Sugar یک OrderCalcMarginRequest با symbol، type، volume، price می‌سازد
4. Sugar نمونه Account را از Service می‌گیرد
5. Sugar متد Account.order_calc_margin() را مستقیماً فراخوانی می‌کند
6. Account درخواست محاسبه مارجین gRPC را می‌فرستد
7. ترمینال مارجین موردنیاز دقیق را محاسبه می‌کند
8. مقدار مارجین را به‌صورت float برمی‌گرداند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:1841`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## زمان استفاده

**از `calculate_required_margin()` استفاده کنید وقتی:**

- بررسی کافی بودن مارجین پیش از معامله
- محاسبه حداکثر اندازه موقعیت قابل تأمین
- محاسبات مدیریت ریسک
- اعتبارسنجی پیش از معامله
- پایش سطح مارجین

**استفاده نکنید وقتی:**

- به مارجین دقیق نیاز ندارید (از برآورد استفاده کنید)
- از قبل مارجین تقریبی را می‌دانید
- محدود به مارجین نیستید
- کارایی حیاتی است

---

## 🔗 نمونه‌ها

### مثال ۱: بررسی مارجین پیش از معامله

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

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
    volume = 1.0

    # محاسبه مارجین موردنیاز
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # دریافت مارجین در دسترس
    free_margin = await sugar.get_free_margin()

    print(f"مارجین موردنیاز: ${margin_needed:.2f}")
    print(f"مارجین در دسترس: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("مارجین کافی - در حال باز کردن موقعیت")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"سفارش باز شد: {ticket}")
    else:
        print("مارجین ناکافی")
        shortage = margin_needed - free_margin
        print(f"کسری به اندازه: ${shortage:.2f}")

# خروجی:
# مارجین موردنیاز: $1084.32
# مارجین در دسترس: $5000.00
# مارجین کافی - در حال باز کردن موقعیت
# سفارش باز شد: 123456789
```

### مثال ۲: محاسبه حداکثر حجم قابل تأمین

```python
async def max_affordable_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # دریافت مارجین در دسترس
    free_margin = await sugar.get_free_margin()

    print(f"مارجین در دسترس: ${free_margin:.2f}")

    # جست‌وجوی دودویی برای حداکثر حجم
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= free_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # گرد کردن به گام نماد
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"حداکثر حجم قابل تأمین: {best_volume} lots")
    print(f"مارجین موردنیاز: ${margin_for_best:.2f}")

# خروجی:
# مارجین در دسترس: $5000.00
# حداکثر حجم قابل تأمین: 4.61 lots
# مارجین موردنیاز: $4998.23
```

### مثال ۳: مقایسه مارجین برای نمادهای مختلف

```python
async def compare_margin_requirements():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 1.0

    print(f"مارجین موردنیاز برای {volume} lot:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    # دریافت مارجین در دسترس
    free_margin = await sugar.get_free_margin()
    print(f"\nمارجین در دسترس: ${free_margin:.2f}")

    # یافتن ارزان‌ترین نماد
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\nارزان‌ترین برای معامله: {cheapest} (${margins[cheapest]:.2f})")

# خروجی:
# مارجین موردنیاز برای 1.0 lot:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# مارجین در دسترس: $5000.00
#
# ارزان‌ترین برای معامله: EURUSD ($1084.32)
```

---

## اشتباهات رایج

**اشتباه ۱: در نظر نگرفتن موقعیت‌های موجود**
```python
# خطا: مارجین آزاد از قبل موقعیت‌های باز را در نظر گرفته است
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# این درست است - free_margin از قبل با موقعیت‌های باز کاهش یافته است
if margin_needed <= free_margin:
    # باز کردن ایمن است
```

**اشتباه ۲: استفاده از محاسبه مارجین قدیمی**
```python
# خطا: قیمت تغییر می‌کند، مارجین تغییر می‌کند
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# محاسبه مارجین اکنون کهنه است
if margin <= free_margin:  # مقدار مارجین قدیمی
    await sugar.buy_market("EURUSD", volume=1.0)
```

**راه‌حل:** بلافاصله پیش از معامله محاسبه کنید
```python
# مارجین تازه را درست پیش از معامله محاسبه کنید
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # بلافاصله اجرا کنید
    await sugar.buy_market("EURUSD", volume=1.0)
```

**اشتباه ۳: نادیده گرفتن پارامتر order_type**
```python
# در بیشتر موارد، مارجین BUY/SELL یکسان است
# اما برخی نمادها ممکن است اختلاف مارجین جهت‌دار داشته باشند

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# پیش‌فرض BUY
```

**راه‌حل:** در صورت نیاز نوع سفارش را مشخص کنید
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# برای BUY
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# برای SELL
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## نکات حرفه‌ای

**نکته ۱: تابع کمکی بررسی مارجین**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """بررسی کافی بودن مارجین برای موقعیت."""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"Insufficient margin: need ${margin_needed:.2f}, "
            f"have ${free_margin:.2f}, short ${shortage:.2f}"
        )

    return True

# استفاده
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"باز کردن ممکن نیست: {e}")
```

**نکته ۲: محاسبه سطح مارجین پس از معامله**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """نمایش اینکه سطح مارجین پس از معامله چگونه تغییر می‌کند."""
    # وضعیت فعلی
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # محاسبه مارجین اضافی موردنیاز
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # وضعیت شبیه‌سازی‌شده پس از معامله
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("وضعیت فعلی:")
    print(f"  مارجین: ${margin:.2f}")
    print(f"  مارجین آزاد: ${free_margin:.2f}")
    print(f"  سطح مارجین: {margin_level:.2f}%")

    print(f"\nپس از باز کردن {volume} lots از {symbol}:")
    print(f"  مارجین: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  مارجین آزاد: ${new_free_margin:.2f}")
    print(f"  سطح مارجین: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\nهشدار: سطح مارجین به زیر 100% افت خواهد کرد!")

# استفاده
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**نکته ۳: یافتن حجم بهینه برای سطح مارجین هدف**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """محاسبه حجمی که سطح مارجین هدف را حفظ می‌کند."""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # محاسبه حداکثر مارجین اضافی مجاز
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print(f"از قبل زیر سطح مارجین هدف هستید")
        return 0.0

    # جست‌وجوی دودویی برای حجم
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= max_additional_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # گرد کردن به گام نماد
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# استفاده
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"حجم ایمن برای حفظ سطح مارجین 200%: {volume} lots")
```

---

## 📚 همچنین ببینید

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - دریافت مارجین در دسترس
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) - دریافت درصد سطح مارجین
- [can_open_position](can_open_position.md) - اعتبارسنجی اینکه موقعیت قابل باز شدن است
- [calculate_position_size](calculate_position_size.md) - محاسبه اندازه موقعیت بر پایه ریسک
