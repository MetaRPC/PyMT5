# ঐতিহাসিক profit পান (`get_profit`)

> **Sugar method:** নির্দিষ্ট সময়সীমার মোট realized profit/loss হিসাব করে।

**API-এর তথ্য:**

* **Method:** `sugar.get_profit(period, from_date, to_date)`
* **ফেরত দেয়:** মোট profit float হিসেবে
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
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
| `float` | account currency-তে মোট realized profit/loss (ধনাত্মক = profit, ঋণাত্মক = loss) |

---

## 🏛️ মূল কথা

**এটি যা করে:**

- সময়সীমার বন্ধ position আনে
- সব deal-এর profit field যোগ করে
- Returns total realized P&L
- কোনো deal না থাকলে 0.0 ফেরত দেয়

**গুরুত্বপূর্ণ আচরণ:**

- শুধু বন্ধ position (realized profit)
- profit ও loss—দুটিই অন্তর্ভুক্ত করে
- commission/swap বিয়োগ করে না (net হিসাবের জন্য `get_daily_stats` ব্যবহার করুন)
- কোনো deal না থাকলে 0.0 ফেরত দেয় (None নয়)

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.get_profit()
    ↓ calls
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ sums order.profit for all deals
    ↓ returns total
```

**কলের ধাপ:**

1. Sugar position আনতে get_deals() call করে
2. Sugar সব position-এর order.profit field যোগ করে
3. Returns total sum

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- Calls get_deals: `src/pymt5/mt5_sugar.py:1437`

---

## সুবিধাজনক Method-গুলো

এই method-গুলো ভিন্ন ভিন্ন period দিয়ে ভেতরে `get_profit()` call করে:

```python
# আজকের profit
profit = await sugar.get_profit_today()
# এর সমতুল্য: await sugar.get_profit(Period.TODAY)

# এই সপ্তাহের profit (সোমবার থেকে আজ পর্যন্ত)
profit = await sugar.get_profit_this_week()
# এর সমতুল্য: await sugar.get_profit(Period.THIS_WEEK)

# চলতি মাসের profit
profit = await sugar.get_profit_this_month()
# এর সমতুল্য: await sugar.get_profit(Period.THIS_MONTH)

# নির্দিষ্ট date range
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## কখন ব্যবহার করবেন

**`get_profit()()` ব্যবহার করুন, যখন:**

- সময়সীমার profit দ্রুত পরীক্ষা করতে
- দৈনিক/সাপ্তাহিক/মাসিক performance পর্যবেক্ষণ
- বিভিন্ন সময়ের profitability তুলনা করা
- Performance reports

**ব্যবহার করবেন না, যখন:**

- deal-এর বিস্তারিত দরকার হলে (`get_deals()` ব্যবহার করুন)
- commission/swap-এর বিস্তারিত হিসাব দরকার হলে (`get_daily_stats()` ব্যবহার করুন)
- floating profit দরকার হলে (`get_total_profit()` ব্যবহার করুন)

---

## 🔗 উদাহরণ

### উদাহরণ ১: Today's Performance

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

    # আজকের profit নিন
    profit = await sugar.get_profit(Period.TODAY)
    # অথবা: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"আজকের profit: ${profit:.2f}")
    elif profit < 0:
        print(f"আজকের loss: ${abs(profit):.2f}")
    else:
        print("আজ breakeven হয়েছে অথবা কোনো trade হয়নি")

# Output:
# আজকের profit: $125.50
```

### উদাহরণ ২: Weekly Progress Tracking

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

    # এই সপ্তাহের profit নিন
    weekly = await sugar.get_profit_this_week()

    # শতকরা হার হিসাব করতে balance নিন
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"এই সপ্তাহের ফলাফল:")
    print(f"  Profit: ${weekly:.2f}")
    print(f"  Return: {weekly_pct:+.2f}%")
```

### উদাহরণ ৩: Monthly Comparison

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

    # গত ৩ মাসের তুলনা করুন
    months = [
        ("January", date(2024, 1, 1), date(2024, 1, 31)),
        ("February", date(2024, 2, 1), date(2024, 2, 29)),
        ("March", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("মাসিক ফলাফল:")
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

## সাধারণ ভুল

**সাধারণ ভুল ১: Confusing with floating profit**
```python
# get_profit() = REALIZED profit (বন্ধ position থেকে)
realized = await sugar.get_profit_today()

# get_total_profit() = FLOATING profit (খোলা position থেকে)
floating = await sugar.get_total_profit()

# They're different!
print(f"Realized: ${realized:.2f}")
print(f"Floating: ${floating:.2f}")
```

**সাধারণ ভুল ২: Expecting None instead of 0**
```python
# কোনো trade না থাকলে None নয়, 0.0 ফেরত দেয়
profit = await sugar.get_profit_today()

if profit:  # 0.0 is falsy, but valid
    print("profit/loss হয়েছে")
```

**সমাধান:** Compare explicitly
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"Profit: ${profit:.2f}")
elif profit < 0:
    print(f"Loss: ${abs(profit):.2f}")
else:
    print("কোনো trade হয়নি অথবা breakeven")
```

**সাধারণ ভুল ৩: Not accounting for commission/swap**
```python
# get_profit() শুধু order.profit field যোগ করে
# commission ও swap আলাদাভাবে বিয়োগ করে না
profit = await sugar.get_profit_today()
# এটি gross profit, net নয়
```

**সমাধান:** Use get_daily_stats for breakdown
```python
stats = await sugar.get_daily_stats()
print(f"মোট Profit: ${stats.total_profit:.2f}")
print(f"Commission: ${stats.total_commission:.2f}")
print(f"Swap: ${stats.total_swap:.2f}")
print(f"নিট Profit: ${stats.net_profit:.2f}")
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: Daily profit target**
```python
# দৈনিক profit-এর লক্ষ্য নির্ধারণ করুন
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"লক্ষ্যে পৌঁছেছে: ${profit:.2f}")

    # আজকের জন্য trading বন্ধ করুন
    await sugar.close_all_positions()
```

**পরামর্শ ২: Compare today vs yesterday**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"আজ: ${today:.2f}")
print(f"গতকাল: ${yesterday:.2f}")
print(f"পরিবর্তন: ${change:+.2f}")
```

**পরামর্শ ৩: সপ্তাহের দিনের ভিত্তিতে profit বিশ্লেষণ**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """Calculate average profit by day of week."""
    from collections import defaultdict

    # গত মাসের data নিন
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
            print(f"{day}: গড় ${avg:.2f}")
```

---

## 📚 আরও দেখুন

- [get_deals](get_deals.md) - historical deal (position) সংগ্রহ করুন
- [get_daily_stats](get_daily_stats.md) - commission/swap-সহ পূর্ণাঙ্গ দৈনিক পরিসংখ্যান
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - floating profit (খোলা position)
