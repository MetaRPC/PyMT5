# យក deal ប្រវត្តិ (`get_deals`)

> **វិធី Sugar៖** យកទីតាំងដែលបានបិទ (deal) សម្រាប់រយៈពេលដែលជ្រើស។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.get_deals(period, from_date, to_date)`
* **ត្រឡប់៖** បញ្ជី object ទីតាំងដែលបានបិទ
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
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
| `List` | បញ្ជី object ទីតាំងដែលបានបិទ (បញ្ជីទទេបើគ្មាន deal) |

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- យកទីតាំងដែលបានបិទពីប្រវត្តិ
- មានរយៈពេលរួចតាម enum `Period`
- ត្រឡប់ព័ត៌មានទីតាំងពេញ (ticket, symbol, profit, commission, swap ។ល។)
- យកបានដល់ 10,000 ទីតាំងក្នុងមួយសំណើ

**ឥរិយាបថសំខាន់៖**

- ប្រើ `positions_history` (រួម profit/commission/swap)
- តម្រៀបតាមពេលបើក ពីចាស់ទៅថ្មី
- ត្រឡប់បញ្ជីទទេបើគ្មាន deal
- រយៈពេល CUSTOM ត្រូវការ `from_date` និង `to_date`

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.get_deals()
    ↓ converts period to datetime range
MT5Sugar._get_period_range()
    ↓ calls
MT5Service.get_positions_history()
    ↓ calls
MT5Account.positions_history()
    ↓ gRPC protobuf
AccountHelperService.PositionsHistory()
    ↓ MT5 Terminal
```

**ខ្សែហៅ៖**

1. Sugar បម្លែង enum `Period` ទៅជួរ datetime
2. Sugar ហៅ `Service.get_positions_history()` ជាមួយជួរថ្ងៃ
3. Service បញ្ជូនទៅ `Account.positions_history()`
4. Account ផ្ញើសំណើ gRPC ទៅ terminal
5. ត្រឡប់បញ្ជី `history_positions` (ដល់ 10,000)

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:1437`
- Service៖ `src/pymt5/mt5_service.py:810`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## វិធីងាយស្រួល

វិធីទាំងនេះហៅ `get_deals()` ខាងក្នុង ដោយរយៈពេលផ្សេងគ្នា៖

```python
# Today's deals
deals = await sugar.get_deals_today()
# Same as: await sugar.get_deals(Period.TODAY)

# Yesterday's deals
deals = await sugar.get_deals_yesterday()
# Same as: await sugar.get_deals(Period.YESTERDAY)

# This week's deals (Monday to today)
deals = await sugar.get_deals_this_week()
# Same as: await sugar.get_deals(Period.THIS_WEEK)

# This month's deals
deals = await sugar.get_deals_this_month()
# Same as: await sugar.get_deals(Period.THIS_MONTH)

# Custom date range
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# Same as: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## ពេលណាគួរប្រើ

**ប្រើ `get_deals()` ពេល៖**

- វិភាគប្រវត្តិជួញដូរ
- គណនាស្ថិតិ (អត្រាឈ្នះ, ចំណេញមធ្យម ។ល។)
- ពិនិត្យការជួញដូរកន្លងមក
- ធ្វើកំណត់ហេតុជួញដូរ

**កុំប្រើពេល៖**

- ត្រូវការតែចំណេញសរុប (ប្រើ `get_profit()`)
- ត្រូវការទីតាំងកំពុងបើក (ប្រើ `get_open_positions()`)
- ត្រូវការទិន្នន័យភ្លាមៗ (នេះជាប្រវត្តិ)

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ deal ថ្ងៃនេះ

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

    # Get today's deals
    deals = await sugar.get_deals(Period.TODAY)
    # Or: deals = await sugar.get_deals_today()

    print(f"Today's deals: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lots, "
              f"Profit: ${deal.profit:.2f}")

# Output:
# Today's deals: 5
# #123456: EURUSD 0.1 lots, Profit: $12.50
# #123457: GBPUSD 0.05 lots, Profit: -$3.20
```

### ឧទាហរណ៍ 2៖ លទ្ធផលសប្តាហ៍នេះ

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

    # Get this week's deals
    deals = await sugar.get_deals_this_week()

    if deals:
        # Calculate statistics
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print(f"This Week's Performance:")
        print(f"  Total trades: {total_trades}")
        print(f"  Win rate: {win_rate:.1f}%")
        print(f"  Total P&L: ${total_profit:.2f}")
```

### ឧទាហរណ៍ 3៖ វិភាគជួរថ្ងៃផ្ទាល់ខ្លួន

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

    # Get January 2024 deals
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # Or: deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # Analyze by symbol
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("January 2024 by Symbol:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: {len(symbol_deals)} trades, ${profit:.2f}")
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ ខ្វះ from_date/to_date សម្រាប់រយៈពេល CUSTOM**
```python
# ERROR: CUSTOM requires dates
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```

**ដំណោះស្រាយ៖** បញ្ជាក់ថ្ងៃជានិច្ចសម្រាប់ CUSTOM
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**កំហុស 2៖ សន្មតថាបញ្ជីមិនទទេ**
```python
# ERROR: Crashes if no deals
deals = await sugar.get_deals_today()
first_deal = deals[0]  # IndexError if empty
```

**ដំណោះស្រាយ៖** ពិនិត្យថាបញ្ជីទទេឬអត់
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("No deals today")
```

**កំហុស 3៖ លើសដែនកំណត់ 10,000 ទីតាំង**
```python
# Get deals for entire year
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# Returns max 10,000 positions
```

**ដំណោះស្រាយ៖** បំបែកជួរថ្ងៃធំៗ
```python
# Get deals month by month for large ranges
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

## គន្លឹះ

**គន្លឹះ 1៖ គណនាអត្រាឈ្នះ**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"Win rate: {win_rate:.1f}%")
```

**គន្លឹះ 2៖ រកការជួញដូរល្អបំផុត/អាក្រក់បំផុត**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"Best trade: #{best.ticket} ${best.profit:.2f}")
    print(f"Worst trade: #{worst.ticket} ${worst.profit:.2f}")
```

**គន្លឹះ 3៖ ចំណេញមធ្យមក្នុងមួយការជួញដូរ**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"Average per trade: ${avg_profit:.2f}")
```

---

## 📚 មើលផងដែរ

- [get_profit](get_profit.md) — យកចំណេញសរុបសម្រាប់រយៈពេល
- [get_daily_stats](get_daily_stats.md) — ស្ថិតិប្រចាំថ្ងៃពេញលេញ
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) — ទីតាំងបច្ចុប្បន្ន
