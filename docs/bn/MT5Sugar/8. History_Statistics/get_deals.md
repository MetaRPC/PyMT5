# ঐতিহাসিক deal সংগ্রহ করুন (`get_deals`)

> **Sugar method:** নির্দিষ্ট সময়সীমার বন্ধ position (deal) ফেরত দেয়।

**API-এর তথ্য:**

* **Method:** `sugar.get_deals(period, from_date, to_date)`
* **ফেরত দেয়:** বন্ধ position object-এর list
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
```

---

## 🔽 ইনপুট প্যারামিটার

| প্যারামিটার | ধরন | আবশ্যক | ডিফল্ট | বিবরণ |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | না | `Period.TODAY` | সময়সীমার enum (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | না | `None` | শুরুর তারিখ (period=CUSTOM হলে আবশ্যক) |
| `to_date` | `Optional[date]` | না | `None` | শেষের তারিখ (period=CUSTOM হলে আবশ্যক) |

---

## ফেরত মান

| ধরন | বিবরণ |
|------|-------------|
| `List` | বন্ধ position object-এর list (কোনো deal না থাকলে খালি list) |

---

## 🏛️ মূল কথা

**এটি যা করে:**

- history থেকে বন্ধ position আনে
- Period enum দিয়ে আগে থেকে নির্ধারিত সময়সীমা সমর্থন করে
- position-এর সম্পূর্ণ তথ্য ফেরত দেয় (ticket, symbol, profit, commission, swap ইত্যাদি)
- সর্বোচ্চ ১০,০০০টি position আনে per request

**গুরুত্বপূর্ণ আচরণ:**

- positions_history ব্যবহার করে (এতে profit/commission/swap থাকে)
- খোলার সময় অনুযায়ী ছোট থেকে বড় ক্রমে সাজানো
- কোনো deal না থাকলে খালি list ফেরত দেয়
- CUSTOM period-এর জন্য from_date ও to_date দিতে হয়

---

## ⚡ ভেতরে কীভাবে কাজ করে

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

**কলের ধাপ:**

1. Sugar Period enum-কে datetime range-এ রূপান্তর করে
2. Sugar তারিখের range দিয়ে Service.get_positions_history() call করে
3. Service request-টি Account.positions_history()-এ পাঠায়
4. Account terminal-এ gRPC request পাঠায়
5. history_positions-এর list ফেরত দেয় (সর্বোচ্চ ১০,০০০টি)

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## সুবিধাজনক Method-গুলো

এই method-গুলো ভিন্ন ভিন্ন period দিয়ে ভেতরে `get_deals()` call করে:

```python
# আজকের deal-গুলো
deals = await sugar.get_deals_today()
# এর সমতুল্য: await sugar.get_deals(Period.TODAY)

# গতকালের deal-গুলো
deals = await sugar.get_deals_yesterday()
# এর সমতুল্য: await sugar.get_deals(Period.YESTERDAY)

# এই সপ্তাহের deal (সোমবার থেকে আজ পর্যন্ত)
deals = await sugar.get_deals_this_week()
# এর সমতুল্য: await sugar.get_deals(Period.THIS_WEEK)

# চলতি মাসের deal-গুলো
deals = await sugar.get_deals_this_month()
# এর সমতুল্য: await sugar.get_deals(Period.THIS_MONTH)

# নির্দিষ্ট date range
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# এর সমতুল্য: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## কখন ব্যবহার করবেন

**`get_deals()()` ব্যবহার করুন, যখন:**

- Analyzing trading history
- পরিসংখ্যান হিসাব করতে (win rate, গড় profit ইত্যাদি)
- Reviewing past trades
- Building trading journal

**ব্যবহার করবেন না, যখন:**

- শুধু মোট profit দরকার হলে (`get_profit()` ব্যবহার করুন)
- বর্তমানে খোলা position দরকার হলে (`get_open_positions()` ব্যবহার করুন)
- real-time data দরকার হলে (এটি historical data)

---

## 🔗 উদাহরণ

### উদাহরণ ১: Today's Deals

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

    # আজকের deal-গুলো নিন
    deals = await sugar.get_deals(Period.TODAY)
    # অথবা: deals = await sugar.get_deals_today()

    print(f"আজকের deal: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lots, "
              f"Profit: ${deal.profit:.2f}")

# Output:
# আজকের deal-গুলো: 5
# #123456: EURUSD 0.1 lots, Profit: $12.50
# #123457: GBPUSD 0.05 lots, Profit: -$3.20
```

### উদাহরণ ২: This Week's Performance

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

    # এই সপ্তাহের deal নিন
    deals = await sugar.get_deals_this_week()

    if deals:
        # হিসাব করুন statistics
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print(f"এই সপ্তাহের ফলাফল:")
        print(f"  মোট trade: {total_trades}")
        print(f"  জয়ের হার: {win_rate:.1f}%")
        print(f"  মোট P&L: ${total_profit:.2f}")
```

### উদাহরণ ৩: Custom Date Range Analysis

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

    # জানুয়ারি ২০২৪-এর deal-গুলো নিন
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # অথবা: deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # symbol অনুযায়ী বিশ্লেষণ করুন
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("symbol অনুযায়ী জানুয়ারি ২০২৪:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: {len(symbol_deals)}টি trade, ${profit:.2f}")
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: CUSTOM period-এর জন্য from_date/to_date না দেওয়া**
```python
# ERROR: CUSTOM-এর জন্য তারিখ দিতে হয়
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```

**সমাধান:** CUSTOM-এর জন্য সব সময় তারিখ দিন
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**সাধারণ ভুল ২: list কখনো খালি হয় না ধরে নেওয়া
```python
# ERROR: কোনো deal না থাকলে program crash করে
deals = await sugar.get_deals_today()
first_deal = deals[0]  # IndexError if empty
```

**সমাধান:** list খালি কি না পরীক্ষা করুন
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("আজ কোনো deal হয়নি")
```

**সাধারণ ভুল ৩: Exceeding 10,000 position limit**
```python
# পুরো বছরের deal নিন
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# সর্বোচ্চ ১০,০০০টি position ফেরত দেয়
```

**সমাধান:** Split large date ranges
```python
# বড় সময়সীমার জন্য মাস ধরে deal নিন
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

## কার্যকর পরামর্শ

**পরামর্শ ১: Calculate win rate**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"জয়ের হার: {win_rate:.1f}%")
```

**পরামর্শ ২: Find best/worst trade**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"সেরা trade: #{best.ticket} ${best.profit:.2f}")
    print(f"সবচেয়ে খারাপ trade: #{worst.ticket} ${worst.profit:.2f}")
```

**পরামর্শ ৩: Average profit per trade**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"প্রতি trade-এ গড়: ${avg_profit:.2f}")
```

---

## 📚 আরও দেখুন

- [get_profit](get_profit.md) - সময়সীমার মোট profit পান
- [get_daily_stats](get_daily_stats.md) - Comprehensive daily statistics
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) - Current positions
