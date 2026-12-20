# យកស្ថិតិប្រចាំថ្ងៃ (`get_daily_stats`)

> **វិធី Sugar៖** ត្រឡប់ស្ថិតិជួញដូរពេញលេញសម្រាប់ថ្ងៃជាក់លាក់។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.get_daily_stats(target_date)`
* **ត្រឡប់៖** dataclass `DailyStats` មានស្ថិតិពេញ
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | ទេ | `None` | ថ្ងៃដែលយកស្ថិតិ (None = ថ្ងៃនេះ) |

---

## តម្លៃត្រឡប់

dataclass `DailyStats` មានវាលដូចខាងក្រោម៖

| វាល | ប្រភេទ | ការពិពណ៌នា |
|-------|------|-------------|
| `date` | `date` | ថ្ងៃនៃស្ថិតិនេះ |
| `deals_count` | `int` | ចំនួនទីតាំងដែលបានបិទ |
| `profit` | `float` | ចំណេញ/ខាតសរុបមុនកម្រៃ |
| `commission` | `float` | commission សរុបដែលបានបង់ |
| `swap` | `float` | swap (rollover) សរុប |
| `volume` | `float` | បរិមាណជួញដូរសរុបជា lot |

**វាលដែលគណនា៖**

- `net_profit = profit + commission + swap` (គណនាដោយដៃ)

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- យកទីតាំងដែលបានបិទទាំងអស់សម្រាប់ថ្ងៃដែលជ្រើស
- គណនាស្ថិតិពេញលេញ
- ត្រឡប់ object `DailyStats`
- មាន commission និង swap ចែកដាច់

**ឥរិយាបថសំខាន់៖**

- បើមិនបញ្ជាក់ថ្ងៃ ប្រើថ្ងៃនេះ
- យកបានដល់ 10,000 ទីតាំង
- commission ជាធម្មតាអវិជ្ជមាន
- swap អាចវិជ្ជមាន ឬអវិជ្ជមាន
- ត្រឡប់ស្ថិតិទោះគ្មាន deal (សុទ្ធតែសូន្យ)

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.get_daily_stats()
    ↓ converts date to datetime range
    ↓ calls
MT5Service.get_positions_history()
    ↓ iterates positions
    ↓ sums profit, commission, swap, volume
    ↓ returns DailyStats dataclass
```

**ខ្សែហៅ៖**

1. Sugar បម្លែងថ្ងៃទៅជួរ datetime (00:00:00 ដល់ 23:59:59)
2. Sugar ហៅ `Service.get_positions_history()` សម្រាប់ថ្ងៃនោះ
3. Sugar រត់តាម `history_positions`
4. Sugar បូក៖ profit, commission, swap, volume
5. ត្រឡប់ dataclass `DailyStats` ជាមួយលទ្ធផល

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:2061`
- DailyStats៖ `src/pymt5/mt5_sugar.py:209`
- Service៖ `src/pymt5/mt5_service.py:810`

---

## ពេលណាគួរប្រើ

**ប្រើ `get_daily_stats()` ពេល៖**

- ត្រូវការស្ថិតិប្រចាំថ្ងៃពេញ
- តាមដានថ្លៃ commission
- វិភាគចំណេញសុទ្ធក្រោយកម្រៃ
- របាយការណ៍លទ្ធផលប្រចាំថ្ងៃ
- វិភាគបរិមាណ

**កុំប្រើពេល៖**

- ត្រូវការតែចំណេញសរុប (ប្រើ `get_profit()`)
- ត្រូវការព័ត៌មាន deal លម្អិត (ប្រើ `get_deals()`)
- ត្រូវការស្ថិតិច្រើនថ្ងៃ (ហៅច្រើនដង)

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ស្ថិតិថ្ងៃនេះពេញ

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

    # Get today's statistics
    stats = await sugar.get_daily_stats()

    # Calculate net profit
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"Daily Report for {stats.date}:")
    print(f"  Trades: {stats.deals_count}")
    print(f"  Volume: {stats.volume} lots")
    print(f"  Gross Profit: ${stats.profit:.2f}")
    print(f"  Commission: ${stats.commission:.2f}")
    print(f"  Swap: ${stats.swap:.2f}")
    print(f"  Net Profit: ${net_profit:.2f}")

# Output:
# Daily Report for 2026-02-03:
#   Trades: 12
#   Volume: 1.5 lots
#   Gross Profit: $180.50
#   Commission: $-15.30
#   Swap: $-2.10
#   Net Profit: $163.10
```

### ឧទាហរណ៍ 2៖ ប្រៀបធៀបច្រើនថ្ងៃ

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

    # Get last 5 days
    print("Last 5 Days Performance:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: {stats.deals_count} trades, "
              f"${net:+.2f} net P&L")

# Output:
# Last 5 Days Performance:
# 2026-02-03: 12 trades, $+163.10 net P&L
# 2026-02-02: 8 trades, $-45.20 net P&L
# 2026-02-01: 15 trades, $+220.50 net P&L
```

### ឧទាហរណ៍ 3៖ វិភាគថ្លៃដើម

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
        # Calculate costs per trade
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"Cost Analysis:")
        print(f"  Average commission per trade: ${avg_commission:.2f}")
        print(f"  Total trading costs: ${total_costs:.2f}")
        print(f"  Costs as % of gross profit: {costs_pct:.1f}%")
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ ភ្លេចថា commission អវិជ្ជមាន**
```python
stats = await sugar.get_daily_stats()

# ERROR: Commission is already negative, don't subtract again
net_profit = stats.profit - stats.commission  # WRONG!

# CORRECT: Commission is negative, so add it
net_profit = stats.profit + stats.commission  # RIGHT
```

**កំហុស 2៖ មិនពិនិត្យ deals_count**
```python
stats = await sugar.get_daily_stats()

# Calculating average without checking for zero
avg_profit = stats.profit / stats.deals_count  # ZeroDivisionError if no deals
```

**ដំណោះស្រាយ៖** ពិនិត្យ `deals_count` ជាមុនសិន
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**កំហុស 3៖ រំពឹងថាមានទិន្នន័យប្រវត្តិជានិច្ច**
```python
# Asking for date before account existed
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# Returns all zeros, not an error
```

**ដំណោះស្រាយ៖** ពិនិត្យថាមានទិន្នន័យ
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("No trades on this date")
```

---

## គន្លឹះ

**គន្លឹះ 1៖ អនុគមន៍ជំនួយគណនាចំណេញសុទ្ធ**
```python
def calculate_net(stats):
    """Calculate net profit from DailyStats."""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"Net profit: ${net:.2f}")
```

**គន្លឹះ 2៖ សង្ខេបប្រចាំសប្តាហ៍**
```python
from datetime import date, timedelta

async def weekly_summary():
    """Aggregate weekly statistics."""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # Get last 7 days
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print(f"Weekly Summary:")
    print(f"  Total trades: {total_deals}")
    print(f"  Total volume: {total_volume} lots")
    print(f"  Net profit: ${net_profit:.2f}")
```

**គន្លឹះ 3៖ គណនា profit factor**
```python
async def profit_factor():
    """Calculate profit factor (gross profit / gross loss)."""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # Get this month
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
        print(f"Profit Factor: {pf:.2f}")
    else:
        print("No losing trades")
```

---

## 📚 មើលផងដែរ

- [get_deals](get_deals.md) — យក deal ប្រវត្តិ
- [get_profit](get_profit.md) — យកចំណេញសរុបសម្រាប់រយៈពេល
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) — ចំណេញអណ្តែត
