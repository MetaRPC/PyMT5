# دریافت سود تاریخی (`get_profit`)

> **متد Sugar:** مجموع سود/زیان محقق‌شده را برای یک بازه زمانی مشخص محاسبه می‌کند.

**اطلاعات API:**

* **متد:** `sugar.get_profit(period, from_date, to_date)`
* **مقدار بازگشتی:** مجموع سود به‌صورت float
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
```

---

## 🔽 پارامترهای ورودی

| پارامتر | نوع | الزامی | پیش‌فرض | توضیحات |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | خیر | `Period.TODAY` | enum بازه زمانی (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | خیر | `None` | تاریخ شروع (اگر period=CUSTOM الزامی است) |
| `to_date` | `Optional[date]` | خیر | `None` | تاریخ پایان (اگر period=CUSTOM الزامی است) |

---

## مقدار بازگشتی

| نوع | توضیحات |
|------|-------------|
| `float` | مجموع سود/زیان محقق‌شده به ارز حساب (مثبت = سود، منفی = زیان) |

---

## 🏛️ ملزومات

**چه می‌کند:**

- موقعیت‌های بسته‌شده بازه را واکشی می‌کند
- فیلد profit تمام معاملات را جمع می‌کند
- مجموع P&L محقق‌شده را برمی‌گرداند
- اگر معامله‌ای نباشد 0.0 برمی‌گرداند

**رفتارهای کلیدی:**

- تنها موقعیت‌های بسته‌شده (سود محقق‌شده)
- هم سودها و هم زیان‌ها را دربرمی‌گیرد
- کمیسیون/swap را کم نمی‌کند (برای مقدار خالص از `get_daily_stats` استفاده کنید)
- اگر معامله‌ای نباشد 0.0 برمی‌گرداند (نه None)

---

## ⚡ پشت صحنه

```
MT5Sugar.get_profit()
    ↓ فراخوانی
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ order.profit تمام معاملات را جمع می‌کند
    ↓ مجموع را برمی‌گرداند
```

**زنجیره فراخوانی:**

1. Sugar متد get_deals() را برای واکشی موقعیت‌ها فراخوانی می‌کند
2. Sugar فیلد order.profit تمام موقعیت‌ها را جمع می‌کند
3. مجموع کل را برمی‌گرداند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- فراخوانی get_deals: `src/pymt5/mt5_sugar.py:1437`

---

## متدهای کمکی

تمام این متدها به‌صورت داخلی `get_profit()` را با بازه‌های متفاوت فراخوانی می‌کنند:

```python
# سود امروز
profit = await sugar.get_profit_today()
# همانند: await sugar.get_profit(Period.TODAY)

# سود این هفته (دوشنبه تا امروز)
profit = await sugar.get_profit_this_week()
# همانند: await sugar.get_profit(Period.THIS_WEEK)

# سود این ماه
profit = await sugar.get_profit_this_month()
# همانند: await sugar.get_profit(Period.THIS_MONTH)

# بازه تاریخ سفارشی
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## زمان استفاده

**از `get_profit()` استفاده کنید وقتی:**

- بررسی سریع سود برای یک بازه
- ردیابی عملکرد روزانه/هفتگی/ماهانه
- مقایسه سودآوری میان بازه‌ها
- گزارش‌های عملکرد

**استفاده نکنید وقتی:**

- به جزئیات معامله نیاز دارید (از `get_deals()` استفاده کنید)
- به تفکیک کمیسیون/swap نیاز دارید (از `get_daily_stats()` استفاده کنید)
- به سود شناور نیاز دارید (از `get_total_profit()` استفاده کنید)

---

## 🔗 نمونه‌ها

### مثال ۱: عملکرد امروز

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def daily_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # دریافت سود امروز
    profit = await sugar.get_profit(Period.TODAY)
    # یا: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"سود امروز: ${profit:.2f}")
    elif profit < 0:
        print(f"زیان امروز: ${abs(profit):.2f}")
    else:
        print("سربه‌سر یا بدون معامله امروز")

# خروجی:
# سود امروز: $125.50
```

### مثال ۲: ردیابی پیشرفت هفتگی

```python
async def weekly_progress():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # دریافت سود این هفته
    weekly = await sugar.get_profit_this_week()

    # دریافت موجودی برای محاسبه درصد
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"عملکرد این هفته:")
    print(f"  سود: ${weekly:.2f}")
    print(f"  بازده: {weekly_pct:+.2f}%")
```

### مثال ۳: مقایسه ماهانه

```python
from datetime import date

async def compare_months():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # مقایسه 3 ماه اخیر
    months = [
        ("January", date(2024, 1, 1), date(2024, 1, 31)),
        ("February", date(2024, 2, 1), date(2024, 2, 29)),
        ("March", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("عملکرد ماهانه:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")

# خروجی:
# عملکرد ماهانه:
#   January: $+250.30
#   February: $-45.20
#   March: $+180.50
```

---

## اشتباهات رایج

**اشتباه ۱: اشتباه گرفتن با سود شناور**
```python
# get_profit() = سود محقق‌شده (موقعیت‌های بسته‌شده)
realized = await sugar.get_profit_today()

# get_total_profit() = سود شناور (موقعیت‌های باز)
floating = await sugar.get_total_profit()

# این‌ها متفاوت‌اند!
print(f"محقق‌شده: ${realized:.2f}")
print(f"شناور: ${floating:.2f}")
```

**اشتباه ۲: انتظار None به‌جای 0**
```python
# اگر معامله‌ای نباشد 0.0 برمی‌گرداند، نه None
profit = await sugar.get_profit_today()

if profit:  # 0.0 مقدار falsy است، اما معتبر
    print("سود/زیان داشتید")
```

**راه‌حل:** صریح مقایسه کنید
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"سود: ${profit:.2f}")
elif profit < 0:
    print(f"زیان: ${abs(profit):.2f}")
else:
    print("بدون معامله یا سربه‌سر")
```

**اشتباه ۳: در نظر نگرفتن کمیسیون/swap**
```python
# get_profit() تنها فیلد order.profit را جمع می‌کند
# کمیسیون و swap را جداگانه کم نمی‌کند
profit = await sugar.get_profit_today()
# این سود ناخالص است، نه خالص
```

**راه‌حل:** برای تفکیک از get_daily_stats استفاده کنید
```python
stats = await sugar.get_daily_stats()
print(f"سود ناخالص: ${stats.total_profit:.2f}")
print(f"کمیسیون: ${stats.total_commission:.2f}")
print(f"Swap: ${stats.total_swap:.2f}")
print(f"سود خالص: ${stats.net_profit:.2f}")
```

---

## نکات حرفه‌ای

**نکته ۱: هدف سود روزانه**
```python
# تعیین هدف سود روزانه
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"به هدف رسید: ${profit:.2f}")

    # توقف معامله برای آن روز
    await sugar.close_all_positions()
```

**نکته ۲: مقایسه امروز با دیروز**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"امروز: ${today:.2f}")
print(f"دیروز: ${yesterday:.2f}")
print(f"تغییر: ${change:+.2f}")
```

**نکته ۳: سود به تفکیک روز هفته**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """محاسبه میانگین سود به تفکیک روز هفته."""
    from collections import defaultdict

    # دریافت داده ماه گذشته
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.time_open.weekday()  # 0=Mon, 6=Sun
        by_weekday[weekday].append(deal.profit)

    days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day}: ${avg:.2f} میانگین")
```

---

## 📚 همچنین ببینید

- [get_deals](get_deals.md) - دریافت معاملات تاریخی (موقعیت‌ها)
- [get_daily_stats](get_daily_stats.md) - آمار جامع روزانه همراه با کمیسیون/swap
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - سود شناور (موقعیت‌های باز)
