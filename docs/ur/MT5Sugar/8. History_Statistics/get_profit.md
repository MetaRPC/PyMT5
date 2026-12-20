# تاریخی منافع حاصل کریں (`get_profit`)

> **Sugar میتھڈ:** مخصوص مدت کا کل حاصل‌شدہ منافع/نقصان نکالتی ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.get_profit(period, from_date, to_date)`
* **واپسی:** کل منافع `float`
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
```

---

## 🔽 ان پٹ پیرامیٹرز

| پیرامیٹر | قسم | ضروری | ڈیفالٹ | وضاحت |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | نہیں | `Period.TODAY` | Time period enum (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | نہیں | `None` | Start date (required if period=CUSTOM) |
| `to_date` | `Optional[date]` | نہیں | `None` | End date (required if period=CUSTOM) |

---

## واپسی کی قدر

| قسم | وضاحت |
|------|-------------|
| `float` | Total realized profit/loss in account currency (positive = profit, negative = loss) |

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- مدت کی بند پوزیشنز لاتا ہے
- تمام deals کا profit جمع
- کل حقیقی P&L واپس
- deal نہ ہو تو `0.0`

**اہم رویے:**

- صرف بند پوزیشنز (حقیقی منافع)
- منافع اور نقصان دونوں
- commission/swap نہیں گھٹتا (خالص کے لیے `get_daily_stats`)
- deal نہ ہو تو `0.0` (not None)

---

## ⚡ اندرونی کام

```
MT5Sugar.get_profit()
    ↓ calls
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ sums order.profit for all deals
    ↓ returns total
```

**کال چین:**

1. Sugar calls get_deals() to fetch positions
2. Sugar sums order.profit field from all positions
3. کل رقم واپس

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- Calls get_deals: `src/pymt5/mt5_sugar.py:1437`

---

## سہولت میتھڈز

یہ تمام میتھڈز اندر سے مختلف مدتوں کے ساتھ `get_profit()` بلاتے ہیں:

```python
# آج کا منافع
profit = await sugar.get_profit_today()
# ویسا ہی: await sugar.get_profit(Period.TODAY)

# اس ہفتے کا منافع (پیر سے آج تک)
profit = await sugar.get_profit_this_week()
# ویسا ہی: await sugar.get_profit(Period.THIS_WEEK)

# اس مہینے کا منافع
profit = await sugar.get_profit_this_month()
# ویسا ہی: await sugar.get_profit(Period.THIS_MONTH)

# حسب ضرورت تاریخی رینج
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## کب استعمال کریں

**`get_profit()` استعمال کریں جب:**

- مدت کا فوری منافع چیک
- روزانہ/ہفتہ وار/ماہانہ کارکردگی
- مختلف مدتوں کا موازنہ
- کارکردگی رپورٹس

**استعمال نہ کریں جب:**

- deal تفصیل (`get_deals()`)
- commission/swap تفصیل (`get_daily_stats()`)
- floating منافع (`get_total_profit()`)

---

## 🔗 مثالیں

### مثال 1: آج کی کارکردگی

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

    # آج کا منافع
    profit = await sugar.get_profit(Period.TODAY)
    # یا: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"Today's profit: ${profit:.2f}")
    elif profit < 0:
        print(f"Today's loss: ${abs(profit):.2f}")
    else:
        print("Breakeven or no trades today")

# Output:
# Today's profit: $125.50
```

### مثال 2: ہفتہ وار پیشرفت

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

    # اس ہفتے کا منافع
    weekly = await sugar.get_profit_this_week()

    # فیصد کے لیے balance
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"This Week's Performance:")
    print(f"  Profit: ${weekly:.2f}")
    print(f"  Return: {weekly_pct:+.2f}%")
```

### مثال 3: ماہانہ موازنہ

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

    # پچھلے 3 مہینوں کا موازنہ
    months = [
        ("January", date(2024, 1, 1), date(2024, 1, 31)),
        ("February", date(2024, 2, 1), date(2024, 2, 29)),
        ("March", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("Monthly Performance:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")

# Output:
# Monthly Performance:
#   January: $+250.30
#   February: $-45.20
#   March: $+180.50
```

---

## عام غلطیاں

**غلطی 1: floating profit سے الجھنا**
```python
# get_profit() = realized منافع (بند پوزیشنز)
realized = await sugar.get_profit_today()

# get_total_profit() = floating منافع (کھلی پوزیشنز)
floating = await sugar.get_total_profit()

# دونوں مختلف ہیں!
print(f"Realized: ${realized:.2f}")
print(f"Floating: ${floating:.2f}")
```

**غلطی 2: `None` کی توقع بجائے `0.0`**
```python
# ٹریڈ نہ ہو تو 0.0، None نہیں
profit = await sugar.get_profit_today()

if profit:  # 0.0 falsy ہے مگر درست قیمت
    print("Made profit/loss")
```

**حل:** واضح موازنہ
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"Profit: ${profit:.2f}")
elif profit < 0:
    print(f"Loss: ${abs(profit):.2f}")
else:
    print("No trades or breakeven")
```

**غلطی 3: commission/swap نہ گننا**
```python
# get_profit() صرف order.profit جمع کرتا ہے
# commission/swap الگ نہیں گھٹاتا
profit = await sugar.get_profit_today()
# یہ gross منافع ہے، net نہیں
```

**حل:** تفصیل کے لیے get_daily_stats
```python
stats = await sugar.get_daily_stats()
print(f"Gross profit: ${stats.total_profit:.2f}")
print(f"Commission: ${stats.total_commission:.2f}")
print(f"Swap: ${stats.total_swap:.2f}")
print(f"Net profit: ${stats.net_profit:.2f}")
```

---

## ماہرانہ تجاویز

**ٹپ 1: روزانہ منافع ہدف**
```python
# روزانہ منافع ہدف
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"Target reached: ${profit:.2f}")

    # دن بھر کی ٹریڈنگ بند
    await sugar.close_all_positions()
```

**ٹپ 2: آج بمقابلہ کل**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"Today: ${today:.2f}")
print(f"Yesterday: ${yesterday:.2f}")
print(f"Change: ${change:+.2f}")
```

**ٹپ 3: ہفتے کے دن کا منافع**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """ہفتے کے دن کے حساب سے اوسط منافع."""
    from collections import defaultdict

    # پچھلے مہینے کا ڈیٹا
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
            print(f"{day}: ${avg:.2f} avg")
```

---

## 📚 مزید دیکھیں

- [get_deals](get_deals.md) — تاریخی deals (پوزیشنز)
- [get_daily_stats](get_daily_stats.md) — روزانہ شماریات (commission/swap سمیت)
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) — floating منافع (کھلی پوزیشنز)
