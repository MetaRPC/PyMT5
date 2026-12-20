# យកចំណេញប្រវត្តិ (`get_profit`)

> **វិធី Sugar៖** គណនាចំណេញ/ខាតដែលបានបិទសរុបសម្រាប់រយៈពេលដែលជ្រើស។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.get_profit(period, from_date, to_date)`
* **ត្រឡប់៖** ចំណេញសរុបជា `float`
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | ទេ | `Period.TODAY` | enum រយៈពេល (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | ទេ | `None` | ថ្ងៃចាប់ផ្តើម (ចាំបាច់បើ period=CUSTOM) |
| `to_date` | `Optional[date]` | ទេ | `None` | ថ្ងៃបញ្ចប់ (ចាំបាច់បើ period=CUSTOM) |

---

## តម្លៃត្រឡប់

| ប្រភេទ | ការពិពណ៌នា |
|------|-------------|
| `float` | ចំណេញ/ខាតដែលបានបិទសរុបក្នុងរូបិយប័ណ្ណគណនី (វិជ្ជមាន = ចំណេញ អវិជ្ជមាន = ខាត) |

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- យកទីតាំងដែលបានបិទសម្រាប់រយៈពេល
- បូកវាល profit ពី deal ទាំងអស់
- ត្រឡប់ចំណេញ/ខាតដែលបានបិទសរុប
- ត្រឡប់ 0.0 បើគ្មាន deal

**ឥរិយាបថសំខាន់៖**

- តែទីតាំងដែលបានបិទ (ចំណេញដែលបានបិទ)
- រួមទាំងចំណេញ និងខាត
- មិនដក commission/swap (បើអ្នកចង់បានចំណេញសុទ្ធ ប្រើ `get_daily_stats`)
- ត្រឡប់ 0.0 បើគ្មាន deal (មិនមែន None)

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.get_profit()
    ↓ calls
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ sums order.profit for all deals
    ↓ returns total
```

**ខ្សែហៅ៖**

1. Sugar ហៅ `get_deals()` ដើម្បីយកទីតាំង
2. Sugar បូកវាល `order.profit` ពីទីតាំងទាំងអស់
3. ត្រឡប់ផលបូកសរុប

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:1473`
- ហៅ get_deals៖ `src/pymt5/mt5_sugar.py:1437`

---

## វិធីងាយស្រួល

វិធីទាំងនេះហៅ `get_profit()` ខាងក្នុង ដោយរយៈពេលផ្សេងគ្នា៖

```python
# Today's profit
profit = await sugar.get_profit_today()
# Same as: await sugar.get_profit(Period.TODAY)

# This week's profit (Monday to today)
profit = await sugar.get_profit_this_week()
# Same as: await sugar.get_profit(Period.THIS_WEEK)

# This month's profit
profit = await sugar.get_profit_this_month()
# Same as: await sugar.get_profit(Period.THIS_MONTH)

# Custom date range
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## ពេលណាគួរប្រើ

**ប្រើ `get_profit()` ពេល៖**

- ពិនិត្យចំណេញរហ័សសម្រាប់រយៈពេល
- តាមដានលទ្ធផលប្រចាំថ្ងៃ/សប្តាហ៍/ខែ
- ប្រៀបធៀបចំណេញតាមរយៈពេល
- របាយការណ៍លទ្ធផល

**កុំប្រើពេល៖**

- ត្រូវការព័ត៌មាន deal លម្អិត (ប្រើ `get_deals()`)
- ត្រូវការចែក commission និង swap (ប្រើ `get_daily_stats()`)
- ត្រូវការចំណេញអណ្តែត (ប្រើ `get_total_profit()`)

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ លទ្ធផលថ្ងៃនេះ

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

    # Get today's profit
    profit = await sugar.get_profit(Period.TODAY)
    # Or: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"Today's profit: ${profit:.2f}")
    elif profit < 0:
        print(f"Today's loss: ${abs(profit):.2f}")
    else:
        print("Breakeven or no trades today")

# Output:
# Today's profit: $125.50
```

### ឧទាហរណ៍ 2៖ តាមដានវឌ្ឍនភាពសប្តាហ៍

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

    # Get this week's profit
    weekly = await sugar.get_profit_this_week()

    # Get balance to calculate percentage
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"This Week's Performance:")
    print(f"  Profit: ${weekly:.2f}")
    print(f"  Return: {weekly_pct:+.2f}%")
```

### ឧទាហរណ៍ 3៖ ប្រៀបធៀបប្រចាំខែ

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

    # Compare last 3 months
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

## កំហុសញឹកញាប់

**កំហុស 1៖ ច្រឡំជាមួយចំណេញអណ្តែត**
```python
# get_profit() = REALIZED profit (closed positions)
realized = await sugar.get_profit_today()

# get_total_profit() = FLOATING profit (open positions)
floating = await sugar.get_total_profit()

# They're different!
print(f"Realized: ${realized:.2f}")
print(f"Floating: ${floating:.2f}")
```

**កំហុស 2៖ រំពឹង None ជំនួស 0**
```python
# Returns 0.0 if no trades, not None
profit = await sugar.get_profit_today()

if profit:  # 0.0 is falsy, but valid
    print("Made profit/loss")
```

**ដំណោះស្រាយ៖** ប្រៀបធៀបឱ្យច្បាស់
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"Profit: ${profit:.2f}")
elif profit < 0:
    print(f"Loss: ${abs(profit):.2f}")
else:
    print("No trades or breakeven")
```

**កំហុស 3៖ មិនគិត commission/swap**
```python
# get_profit() only sums order.profit field
# Doesn't subtract commission and swap separately
profit = await sugar.get_profit_today()
# This is gross profit, not net
```

**ដំណោះស្រាយ៖** ប្រើ `get_daily_stats` ដើម្បីមើលចែក
```python
stats = await sugar.get_daily_stats()
print(f"Gross profit: ${stats.total_profit:.2f}")
print(f"Commission: ${stats.total_commission:.2f}")
print(f"Swap: ${stats.total_swap:.2f}")
print(f"Net profit: ${stats.net_profit:.2f}")
```

---

## គន្លឹះ

**គន្លឹះ 1៖ គោលដៅចំណេញប្រចាំថ្ងៃ**
```python
# Set daily profit target
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"Target reached: ${profit:.2f}")

    # Stop trading for the day
    await sugar.close_all_positions()
```

**គន្លឹះ 2៖ ប្រៀបថ្ងៃនេះជាមួយម្សិលមិញ**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"Today: ${today:.2f}")
print(f"Yesterday: ${yesterday:.2f}")
print(f"Change: ${change:+.2f}")
```

**គន្លឹះ 3៖ ចំណេញតាមថ្ងៃក្នុងសប្តាហ៍**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """Calculate average profit by day of week."""
    from collections import defaultdict

    # Get last month's data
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

## 📚 មើលផងដែរ

- [get_deals](get_deals.md) — យក deal ប្រវត្តិ (ទីតាំង)
- [get_daily_stats](get_daily_stats.md) — ស្ថិតិប្រចាំថ្ងៃពេញលេញ រួម commission/swap
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) — ចំណេញអណ្តែត (ទីតាំងបើក)
