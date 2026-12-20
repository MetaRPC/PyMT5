# দিনের পরিসংখ্যান পান (`get_daily_stats`)

> **Sugar method:** নির্দিষ্ট দিনের ট্রেডিং-সংক্রান্ত পূর্ণাঙ্গ পরিসংখ্যান ফেরত দেয়।

**API-এর তথ্য:**

* **Method:** `sugar.get_daily_stats(target_date)`
* **ফেরত দেয়:** সম্পূর্ণ পরিসংখ্যানসহ `DailyStats` dataclass
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 ইনপুট প্যারামিটার

| প্যারামিটার | ধরন | আবশ্যক | ডিফল্ট | বিবরণ |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | না | `None` | যে তারিখের পরিসংখ্যান চান (None হলে আজকের তারিখ) |

---

## ফেরত মান

`DailyStats` dataclass-এ নিচের field-গুলো থাকে:

| Field | ধরন | বিবরণ |
|-------|------|-------------|
| `date` | `date` | এই পরিসংখ্যানের তারিখ |
| `deals_count` | `int` | বন্ধ হওয়া position-এর সংখ্যা |
| `profit` | `float` | মোট gross profit/loss |
| `commission` | `float` | মোট দেওয়া commission |
| `swap` | `float` | মোট swap (rollover) |
| `volume` | `float` | trade করা মোট volume, lot-এ |

**হিসাব করে বের করা field:**

- `net_profit = profit + commission + swap` (নিজে হিসাব করুন)

---

## 🏛️ মূল কথা

**এটি যা করে:**

- নির্দিষ্ট দিনের সব বন্ধ position আনে
- পূর্ণাঙ্গ পরিসংখ্যান হিসাব করে
- গোছানো DailyStats object ফেরত দেয়
- commission ও swap-এর বিস্তারিত হিসাব অন্তর্ভুক্ত করে

**গুরুত্বপূর্ণ আচরণ:**

- তারিখ না দিলে আজকের তারিখ ধরে
- সর্বোচ্চ ১০,০০০টি position আনে
- commission সাধারণত ঋণাত্মক হয়
- swap ধনাত্মক বা ঋণাত্মক হতে পারে
- কোনো deal না থাকলেও পরিসংখ্যান ফেরত দেয় (সব মান শূন্য)

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.get_daily_stats()
    ↓ converts date to datetime range
    ↓ calls
MT5Service.get_positions_history()
    ↓ iterates positions
    ↓ sums profit, commission, swap, volume
    ↓ returns DailyStats dataclass
```

**কলের ধাপ:**

1. Sugar তারিখটিকে datetime range-এ রূপান্তর করে (00:00:00 থেকে 23:59:59)
2. Sugar ওই দিনের জন্য Service.get_positions_history() call করে
3. Sugar history_positions-এর প্রতিটি item ঘুরে দেখে
৪. Sugar profit, commission, swap ও volume যোগ করে
5. ফলাফলসহ DailyStats dataclass ফেরত দেয়

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## কখন ব্যবহার করবেন

**`get_daily_stats()()` ব্যবহার করুন, যখন:**

- দিনের সম্পূর্ণ হিসাব দরকার হলে
- Tracking commission costs
- fee বাদ দেওয়ার পর net profit বিশ্লেষণ করতে
- Daily performance reports
- Volume analysis

**ব্যবহার করবেন না, যখন:**

- শুধু gross profit দরকার হলে (`get_profit()` ব্যবহার করুন)
- deal-এর বিস্তারিত দরকার হলে (`get_deals()` ব্যবহার করুন)
- একাধিক দিনের পরিসংখ্যান দরকার হলে একাধিকবার call করুন

---

## 🔗 উদাহরণ

### উদাহরণ ১: Today's Complete Stats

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

    # আজকের পরিসংখ্যান নিন
    stats = await sugar.get_daily_stats()

    # হিসাব করুন net profit
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"{stats.date}-এর দৈনিক রিপোর্ট:")
    print(f"  Trade-এর সংখ্যা: {stats.deals_count}")
    print(f"  Volume: {stats.volume} lots")
    print(f"  মোট Profit: ${stats.profit:.2f}")
    print(f"  Commission: ${stats.commission:.2f}")
    print(f"  Swap: ${stats.swap:.2f}")
    print(f"  নিট Profit: ${net_profit:.2f}")

# Output:
# Daily Report for 2026-02-03:
#   Trades: 12
#   Volume: 1.5 lots
#   Gross Profit: $180.50
#   Commission: $-15.30
#   Swap: $-2.10
#   Net Profit: $163.10
```

### উদাহরণ ২: Compare Multiple Days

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

    # গত ৫ দিনের তথ্য নিন
    print("গত ৫ দিনের ফলাফল:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: {stats.deals_count}টি trade, "
              f"${net:+.2f} net P&L")

# Output:
# Last 5 Days Performance:
# 2026-02-03: 12 trades, $+163.10 net P&L
# 2026-02-02: 8 trades, $-45.20 net P&L
# 2026-02-01: 15 trades, $+220.50 net P&L
```

### উদাহরণ ৩: Cost Analysis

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
        # প্রতি trade-এর খরচ হিসাব করুন
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"খরচের বিশ্লেষণ:")
        print(f"  প্রতি trade-এ গড় commission: ${avg_commission:.2f}")
        print(f"  ট্রেডিংয়ের মোট খরচ: ${total_costs:.2f}")
        print(f"  gross profit-এর তুলনায় খরচের হার: {costs_pct:.1f}%")
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: Forgetting commission is negative**
```python
stats = await sugar.get_daily_stats()

# ERROR: commission আগে থেকেই ঋণাত্মক, আবার বিয়োগ করবেন না
net_profit = stats.profit - stats.commission  # WRONG!

# সঠিক: commission ঋণাত্মক, তাই এটি যোগ করুন
net_profit = stats.profit + stats.commission  # RIGHT
```

**সাধারণ ভুল ২: Not checking deals_count**
```python
stats = await sugar.get_daily_stats()

# শূন্য কি না যাচাই না করে গড় হিসাব করা
avg_profit = stats.profit / stats.deals_count  # ZeroDivisionError if no deals
```

**সমাধান:** Always check deals_count first
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**সাধারণ ভুল ৩: historical data থাকবেই ধরে নেওয়া**
```python
# account খোলার আগের তারিখের data চাওয়া
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# error না দিয়ে সব মান শূন্য ফেরত দেয়
```

**সমাধান:** Check if data exists
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("এই তারিখে কোনো trade হয়নি")
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: Calculate net profit helper**
```python
def calculate_net(stats):
    """Calculate net profit from DailyStats."""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"নিট Profit: ${net:.2f}")
```

**পরামর্শ ২: Weekly summary**
```python
from datetime import date, timedelta

async def weekly_summary():
    """Aggregate weekly statistics."""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # গত ৭ দিনের তথ্য নিন
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print(f"সাপ্তাহিক সারাংশ:")
    print(f"  মোট trade: {total_deals}")
    print(f"  মোট volume: {total_volume} lots")
    print(f"  নিট Profit: ${net_profit:.2f}")
```

**পরামর্শ ৩: Profit factor calculation**
```python
async def profit_factor():
    """Calculate profit factor (gross profit / gross loss)."""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # চলতি মাসের তথ্য নিন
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
        print("কোনো লোকসানের trade নেই")
```

---

## 📚 আরও দেখুন

- [get_deals](get_deals.md) - Get historical deals
- [get_profit](get_profit.md) - নির্দিষ্ট সময়ের gross profit পান
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Floating profit
