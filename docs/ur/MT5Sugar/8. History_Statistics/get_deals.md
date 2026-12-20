# تاریخی ڈیلز حاصل کریں (`get_deals`)

> **Sugar میتھڈ:** مخصوص مدت کی بند پوزیشنز (ڈیلز) واپس کرتی ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.get_deals(period, from_date, to_date)`
* **واپسی:** بند پوزیشنز کی فہرست
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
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
| `List` | List of closed position objects (empty list if no deals) |

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- ہسٹری سے بند پوزیشنز
- `Period` enum سے تیار مدتیں
- مکمل تفصیل (ticket، symbol، profit، commission، swap وغیرہ)
- ہر درخواست پر 10,000 تک

**اہم رویے:**

- `positions_history` (profit/commission/swap)
- کھلنے کے وقت کے لحاظ سے
- deal نہ ہو تو خالی فہرست
- `Period.CUSTOM` کے لیے from_date اور to_date

---

## ⚡ اندرونی کام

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

**کال چین:**

1. Sugar converts Period enum to datetime range
2. Sugar calls Service.get_positions_history() with date range
3. Service forwards to Account.positions_history()
4. Account sends gRPC request to terminal
5. `history_positions` کی فہرست واپس (زیادہ سے زیادہ 10,000)

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## سہولت میتھڈز

یہ تمام میتھڈز اندر سے مختلف مدتوں کے ساتھ `get_deals()` بلاتے ہیں:

```python
# آج کے deals
deals = await sugar.get_deals_today()
# ویسا ہی: await sugar.get_deals(Period.TODAY)

# کل کے deals
deals = await sugar.get_deals_yesterday()
# ویسا ہی: await sugar.get_deals(Period.YESTERDAY)

# اس ہفتے کے deals (پیر سے آج تک)
deals = await sugar.get_deals_this_week()
# ویسا ہی: await sugar.get_deals(Period.THIS_WEEK)

# اس مہینے کے deals
deals = await sugar.get_deals_this_month()
# ویسا ہی: await sugar.get_deals(Period.THIS_MONTH)

# حسب ضرورت تاریخی رینج
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# ویسا ہی: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## کب استعمال کریں

**`get_deals()` استعمال کریں جب:**

- ٹریڈنگ ہسٹری تجزیہ
- شماریات (win rate، اوسط منافع)
- پرانی ٹریڈز دیکھنا
- ٹریڈنگ جرنل

**استعمال نہ کریں جب:**

- صرف کل منافع (`get_profit()`)
- کھلی پوزیشنز (`get_open_positions()`)
- رئیل ٹائم نہیں (یہ ہسٹری ہے)

---

## 🔗 مثالیں

### مثال 1: آج کے deals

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

    # آج کے deals
    deals = await sugar.get_deals(Period.TODAY)
    # یا: deals = await sugar.get_deals_today()

    print(f"Today's deals: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lots, "
              f"Profit: ${deal.profit:.2f}")

# Output:
# Today's deals: 5
# #123456: EURUSD 0.1 lots, Profit: $12.50
# #123457: GBPUSD 0.05 lots, Profit: -$3.20
```

### مثال 2: اس ہفتے کی کارکردگی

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

    # اس ہفتے کے deals
    deals = await sugar.get_deals_this_week()

    if deals:
        # شماریات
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

### مثال 3: حسب ضرورت تاریخی تجزیہ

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

    # جنوری 2024 کے deals
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # یا: deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # سمبل کے لحاظ سے تجزیہ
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

## عام غلطیاں

**غلطی 1: CUSTOM میں from_date/to_date غائب**
```python
# غلط: CUSTOM کو تاریخیں چاہئیں
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```

**حل:** CUSTOM کے لیے تاریخیں دیں
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**غلطی 2: فہرست ہمیشہ بھرا فرض**
```python
# غلط: deals نہ ہوں تو کرش
deals = await sugar.get_deals_today()
first_deal = deals[0]  # خالی ہو تو IndexError
```

**حل:** خالی فہرست چیک
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("No deals today")
```

**غلطی 3: 10,000 حد سے زیادہ**
```python
# پورے سال کے deals
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# زیادہ سے زیادہ 10,000 پوزیشنز
```

**حل:** بڑی تاریخی رینج تقسیم کریں
```python
# بڑی رینج کے لیے ماہ بہ ماہ deals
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

## ماہرانہ تجاویز

**ٹپ 1: win rate حساب**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"Win rate: {win_rate:.1f}%")
```

**ٹپ 2: بہترین/بدترین trade**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"Best trade: #{best.ticket} ${best.profit:.2f}")
    print(f"Worst trade: #{worst.ticket} ${worst.profit:.2f}")
```

**ٹپ 3: فی trade اوسط منافع**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"Average per trade: ${avg_profit:.2f}")
```

---

## 📚 مزید دیکھیں

- [get_profit](get_profit.md) — مدت کا کل منافع
- [get_daily_stats](get_daily_stats.md) — روزانہ شماریات
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) — موجودہ پوزیشنز
