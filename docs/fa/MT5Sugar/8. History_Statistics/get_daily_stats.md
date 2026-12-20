# دریافت آمار روزانه (`get_daily_stats`)

> **متد Sugar:** آمار جامع معاملاتی را برای یک روز مشخص برمی‌گرداند.

**اطلاعات API:**

* **متد:** `sugar.get_daily_stats(target_date)`
* **مقدار بازگشتی:** dataclass به نام `DailyStats` همراه با آمار کامل
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 پارامترهای ورودی

| پارامتر | نوع | الزامی | پیش‌فرض | توضیحات |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | خیر | `None` | تاریخی که آمار آن دریافت می‌شود (None = امروز) |

---

## مقدار بازگشتی

dataclass به نام `DailyStats` با فیلدهای زیر:

| فیلد | نوع | توضیحات |
|-------|------|-------------|
| `date` | `date` | تاریخ این آمار |
| `deals_count` | `int` | تعداد موقعیت‌های بسته‌شده |
| `profit` | `float` | مجموع سود/زیان ناخالص |
| `commission` | `float` | مجموع کمیسیون پرداخت‌شده |
| `swap` | `float` | مجموع swap (رول‌اوور) |
| `volume` | `float` | مجموع حجم معامله‌شده به lots |

**فیلد محاسبه‌شده:**

- `net_profit = profit + commission + swap` (به‌صورت دستی محاسبه کنید)

---

## 🏛️ ملزومات

**چه می‌کند:**

- تمام موقعیت‌های بسته‌شده روز مشخص‌شده را واکشی می‌کند
- آمار جامع را محاسبه می‌کند
- شیء ساختاریافته DailyStats را برمی‌گرداند
- تفکیک کمیسیون و swap را دربرمی‌گیرد

**رفتارهای کلیدی:**

- اگر تاریخی مشخص نشود پیش‌فرض امروز است
- تا 10,000 موقعیت را واکشی می‌کند
- کمیسیون معمولاً منفی است
- swap می‌تواند مثبت یا منفی باشد
- حتی اگر معامله‌ای نباشد آمار را برمی‌گرداند (همه صفر)

---

## ⚡ پشت صحنه

```
MT5Sugar.get_daily_stats()
    ↓ تاریخ را به بازه datetime تبدیل می‌کند
    ↓ فراخوانی
MT5Service.get_positions_history()
    ↓ روی موقعیت‌ها پیمایش می‌کند
    ↓ profit، commission، swap، volume را جمع می‌کند
    ↓ dataclass به نام DailyStats را برمی‌گرداند
```

**زنجیره فراخوانی:**

1. Sugar تاریخ را به بازه datetime تبدیل می‌کند (00:00:00 تا 23:59:59)
2. Sugar متد Service.get_positions_history() را برای روز فراخوانی می‌کند
3. Sugar روی history_positions پیمایش می‌کند
4. Sugar این‌ها را جمع می‌کند: profit، commission، swap، volume
5. dataclass به نام DailyStats را با نتایج برمی‌گرداند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## زمان استفاده

**از `get_daily_stats()` استفاده کنید وقتی:**

- به تفکیک کامل روزانه نیاز دارید
- ردیابی هزینه‌های کمیسیون
- تحلیل سود خالص پس از کسر کارمزدها
- گزارش‌های عملکرد روزانه
- تحلیل حجم

**استفاده نکنید وقتی:**

- تنها به سود ناخالص نیاز دارید (از `get_profit()` استفاده کنید)
- به جزئیات معامله نیاز دارید (از `get_deals()` استفاده کنید)
- به آمار چندروزه نیاز دارید (چند بار فراخوانی کنید)

---

## 🔗 نمونه‌ها

### مثال ۱: آمار کامل امروز

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def daily_report():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # دریافت آمار امروز
    stats = await sugar.get_daily_stats()

    # محاسبه سود خالص
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"گزارش روزانه برای {stats.date}:")
    print(f"  معاملات: {stats.deals_count}")
    print(f"  حجم: {stats.volume} lots")
    print(f"  سود ناخالص: ${stats.profit:.2f}")
    print(f"  کمیسیون: ${stats.commission:.2f}")
    print(f"  Swap: ${stats.swap:.2f}")
    print(f"  سود خالص: ${net_profit:.2f}")

# خروجی:
# گزارش روزانه برای 2026-02-03:
#   معاملات: 12
#   حجم: 1.5 lots
#   سود ناخالص: $180.50
#   کمیسیون: $-15.30
#   Swap: $-2.10
#   سود خالص: $163.10
```

### مثال ۲: مقایسه چند روز

```python
from datetime import date, timedelta

async def compare_days():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # دریافت 5 روز اخیر
    print("عملکرد 5 روز اخیر:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: {stats.deals_count} معامله, "
              f"${net:+.2f} P&L خالص")

# خروجی:
# عملکرد 5 روز اخیر:
# 2026-02-03: 12 معامله, $+163.10 P&L خالص
# 2026-02-02: 8 معامله, $-45.20 P&L خالص
# 2026-02-01: 15 معامله, $+220.50 P&L خالص
```

### مثال ۳: تحلیل هزینه

```python
async def cost_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    stats = await sugar.get_daily_stats()

    if stats.deals_count > 0:
        # محاسبه هزینه‌ها به ازای هر معامله
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"تحلیل هزینه:")
        print(f"  میانگین کمیسیون به ازای هر معامله: ${avg_commission:.2f}")
        print(f"  مجموع هزینه‌های معاملاتی: ${total_costs:.2f}")
        print(f"  هزینه‌ها به‌صورت % از سود ناخالص: {costs_pct:.1f}%")
```

---

## اشتباهات رایج

**اشتباه ۱: فراموش کردن اینکه کمیسیون منفی است**
```python
stats = await sugar.get_daily_stats()

# خطا: کمیسیون از قبل منفی است، دوباره کم نکنید
net_profit = stats.profit - stats.commission  # نادرست!

# درست: کمیسیون منفی است، پس آن را جمع کنید
net_profit = stats.profit + stats.commission  # درست
```

**اشتباه ۲: بررسی نکردن deals_count**
```python
stats = await sugar.get_daily_stats()

# محاسبه میانگین بدون بررسی صفر بودن
avg_profit = stats.profit / stats.deals_count  # ZeroDivisionError اگر معامله‌ای نباشد
```

**راه‌حل:** همیشه ابتدا deals_count را بررسی کنید
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**اشتباه ۳: انتظار وجود داده تاریخی**
```python
# درخواست تاریخ پیش از وجود حساب
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# همه صفر برمی‌گرداند، نه خطا
```

**راه‌حل:** بررسی کنید که داده وجود دارد
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("در این تاریخ معامله‌ای نبوده است")
```

---

## نکات حرفه‌ای

**نکته ۱: تابع کمکی محاسبه سود خالص**
```python
def calculate_net(stats):
    """محاسبه سود خالص از DailyStats."""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"سود خالص: ${net:.2f}")
```

**نکته ۲: خلاصه هفتگی**
```python
from datetime import date, timedelta

async def weekly_summary():
    """تجمیع آمار هفتگی."""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # دریافت 7 روز اخیر
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print(f"خلاصه هفتگی:")
    print(f"  مجموع معاملات: {total_deals}")
    print(f"  مجموع حجم: {total_volume} lots")
    print(f"  سود خالص: ${net_profit:.2f}")
```

**نکته ۳: محاسبه ضریب سود**
```python
async def profit_factor():
    """محاسبه ضریب سود (سود ناخالص / زیان ناخالص)."""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # دریافت این ماه
    for i in range(30):
        target = date.today() - timedelta(days=i)
        deals = await sugar.get_deals(Period.CUSTOM, target, target)

        for deal in deals:
            if deal.profit > 0:
                gross_profit += deal.profit
            else:
                gross_loss += abs(deal.profit)

    if gross_loss > 0:
        pf = gross_profit / gross_loss
        print(f"ضریب سود: {pf:.2f}")
    else:
        print("بدون معامله زیان‌ده")
```

---

## 📚 همچنین ببینید

- [get_deals](get_deals.md) - دریافت معاملات تاریخی
- [get_profit](get_profit.md) - دریافت سود ناخالص برای یک بازه
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - سود شناور
