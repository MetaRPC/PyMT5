# دریافت معاملات تاریخی (`get_deals`)

> **متد Sugar:** موقعیت‌های بسته‌شده (معاملات) را برای یک بازه زمانی مشخص بازیابی می‌کند.

**اطلاعات API:**

* **متد:** `sugar.get_deals(period, from_date, to_date)`
* **مقدار بازگشتی:** فهرستی از شیءهای موقعیت بسته‌شده
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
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
| `List` | فهرستی از شیءهای موقعیت بسته‌شده (فهرست خالی اگر معامله‌ای نباشد) |

---

## 🏛️ ملزومات

**چه می‌کند:**

- موقعیت‌های بسته‌شده را از تاریخچه واکشی می‌کند
- بازه‌های از پیش تعریف‌شده را از طریق enum به نام Period پشتیبانی می‌کند
- جزئیات کامل موقعیت را برمی‌گرداند (ticket، symbol، profit، commission، swap و غیره)
- تا 10,000 موقعیت در هر درخواست را واکشی می‌کند

**رفتارهای کلیدی:**

- از positions_history استفاده می‌کند (شامل profit/commission/swap)
- بر پایه زمان باز شدن به‌صورت صعودی مرتب شده
- اگر معامله‌ای نباشد فهرست خالی برمی‌گرداند
- بازه CUSTOM به from_date و to_date نیاز دارد

---

## ⚡ پشت صحنه

```
MT5Sugar.get_deals()
    ↓ period را به بازه datetime تبدیل می‌کند
MT5Sugar._get_period_range()
    ↓ فراخوانی
MT5Service.get_positions_history()
    ↓ فراخوانی
MT5Account.positions_history()
    ↓ gRPC protobuf
AccountHelperService.PositionsHistory()
    ↓ ترمینال MT5
```

**زنجیره فراخوانی:**

1. Sugar enum به نام Period را به بازه datetime تبدیل می‌کند
2. Sugar متد Service.get_positions_history() را با بازه تاریخ فراخوانی می‌کند
3. Service به Account.positions_history() ارجاع می‌دهد
4. Account درخواست gRPC را به ترمینال می‌فرستد
5. فهرستی از history_positions را برمی‌گرداند (تا 10,000)

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## متدهای کمکی

تمام این متدها به‌صورت داخلی `get_deals()` را با بازه‌های متفاوت فراخوانی می‌کنند:

```python
# معاملات امروز
deals = await sugar.get_deals_today()
# همانند: await sugar.get_deals(Period.TODAY)

# معاملات دیروز
deals = await sugar.get_deals_yesterday()
# همانند: await sugar.get_deals(Period.YESTERDAY)

# معاملات این هفته (دوشنبه تا امروز)
deals = await sugar.get_deals_this_week()
# همانند: await sugar.get_deals(Period.THIS_WEEK)

# معاملات این ماه
deals = await sugar.get_deals_this_month()
# همانند: await sugar.get_deals(Period.THIS_MONTH)

# بازه تاریخ سفارشی
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# همانند: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## زمان استفاده

**از `get_deals()` استفاده کنید وقتی:**

- تحلیل تاریخچه معاملاتی
- محاسبه آمار (نرخ برد، میانگین سود و غیره)
- بازبینی معاملات گذشته
- ساختن ژورنال معاملاتی

**استفاده نکنید وقتی:**

- تنها به مجموع سود نیاز دارید (از `get_profit()` استفاده کنید)
- به موقعیت‌های باز فعلی نیاز دارید (از `get_open_positions()` استفاده کنید)
- به داده بی‌درنگ نیاز دارید (این تاریخی است)

---

## 🔗 نمونه‌ها

### مثال ۱: معاملات امروز

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def todays_deals():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # دریافت معاملات امروز
    deals = await sugar.get_deals(Period.TODAY)
    # یا: deals = await sugar.get_deals_today()

    print(f"معاملات امروز: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lots, "
              f"سود: ${deal.profit:.2f}")

# خروجی:
# معاملات امروز: 5
# #123456: EURUSD 0.1 lots, سود: $12.50
# #123457: GBPUSD 0.05 lots, سود: -$3.20
```

### مثال ۲: عملکرد این هفته

```python
from datetime import date

async def weekly_performance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # دریافت معاملات این هفته
    deals = await sugar.get_deals_this_week()

    if deals:
        # محاسبه آمار
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print(f"عملکرد این هفته:")
        print(f"  مجموع معاملات: {total_trades}")
        print(f"  نرخ برد: {win_rate:.1f}%")
        print(f"  مجموع P&L: ${total_profit:.2f}")
```

### مثال ۳: تحلیل بازه تاریخ سفارشی

```python
from datetime import date

async def january_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # دریافت معاملات ژانویه 2024
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # یا: deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # تحلیل بر پایه نماد
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("ژانویه 2024 بر پایه نماد:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: {len(symbol_deals)} معامله, ${profit:.2f}")
```

---

## اشتباهات رایج

**اشتباه ۱: جا افتادن from_date/to_date برای بازه CUSTOM**
```python
# خطا: CUSTOM به تاریخ نیاز دارد
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```

**راه‌حل:** همیشه برای CUSTOM تاریخ ارائه کنید
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**اشتباه ۲: فرض اینکه فهرست هرگز خالی نیست**
```python
# خطا: اگر معامله‌ای نباشد از کار می‌افتد
deals = await sugar.get_deals_today()
first_deal = deals[0]  # IndexError اگر خالی باشد
```

**راه‌حل:** بررسی کنید که فهرست خالی است یا نه
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("امروز معامله‌ای نبوده است")
```

**اشتباه ۳: فراتر رفتن از محدودیت 10,000 موقعیت**
```python
# دریافت معاملات کل سال
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# حداکثر 10,000 موقعیت برمی‌گرداند
```

**راه‌حل:** بازه‌های بزرگ تاریخ را تقسیم کنید
```python
# برای بازه‌های بزرگ معاملات را ماه‌به‌ماه دریافت کنید
from datetime import date, timedelta

all_deals = []
start = date(2023, 1, 1)
end = date(2023, 12, 31)

current = start
while current <= end:
    month_end = min(current.replace(day=28) + timedelta(days=4), end)
    month_end = month_end.replace(day=1) - timedelta(days=1)

    deals = await sugar.get_deals(Period.CUSTOM, current, month_end)
    all_deals.extend(deals)

    current = month_end + timedelta(days=1)
```

---

## نکات حرفه‌ای

**نکته ۱: محاسبه نرخ برد**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"نرخ برد: {win_rate:.1f}%")
```

**نکته ۲: یافتن بهترین/بدترین معامله**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"بهترین معامله: #{best.ticket} ${best.profit:.2f}")
    print(f"بدترین معامله: #{worst.ticket} ${worst.profit:.2f}")
```

**نکته ۳: میانگین سود به ازای هر معامله**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"میانگین به ازای هر معامله: ${avg_profit:.2f}")
```

---

## 📚 همچنین ببینید

- [get_profit](get_profit.md) - دریافت مجموع سود برای یک بازه
- [get_daily_stats](get_daily_stats.md) - آمار جامع روزانه
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) - موقعیت‌های فعلی
