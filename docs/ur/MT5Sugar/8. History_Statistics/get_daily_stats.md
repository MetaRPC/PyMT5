# روزانہ شماریات حاصل کریں (`get_daily_stats`)

> **Sugar میتھڈ:** کسی دن کی مکمل ٹریڈنگ شماریات واپس کرتی ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.get_daily_stats(target_date)`
* **واپسی:** مکمل شماریات والا `DailyStats` dataclass
* **تہہ:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 ان پٹ پیرامیٹرز

| پیرامیٹر | قسم | ضروری | ڈیفالٹ | وضاحت |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | نہیں | `None` | شماریات کی تاریخ (`None` = آج) |

---

## واپسی کی قدر

درج ذیل فیلڈز کے ساتھ `DailyStats`:

| Field | قسم | وضاحت |
|-------|------|-------------|
| `date` | `date` | ان شماریات کی تاریخ |
| `deals_count` | `int` | بند پوزیشنز کی تعداد |
| `profit` | `float` | کل خام منافع/نقصان |
| `commission` | `float` | کل commission |
| `swap` | `float` | کل swap (rollover) |
| `volume` | `float` | کل volume (lots) |

**حساب شدہ فیلڈ:**

- `net_profit = profit + commission + swap` (خود حساب کریں)

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- مخصوص دن کی بند پوزیشنز لاتا ہے
- جامع شماریات نکالتا ہے
- `DailyStats` آبجیکٹ واپس
- commission اور swap کی تفصیل

**اہم رویے:**

- تاریخ نہ ہو تو آج
- 10,000 پوزیشنز تک
- commission عام طور پر منفی
- swap مثبت یا منفی ہو سکتا ہے
- deal نہ ہو تو بھی شماریات (سب صفر)

---

## ⚡ اندرونی کام

```
MT5Sugar.get_daily_stats()
    ↓ converts date to datetime range
    ↓ calls
MT5Service.get_positions_history()
    ↓ iterates positions
    ↓ sums profit, commission, swap, volume
    ↓ returns DailyStats dataclass
```

**کال چین:**

1. Sugar converts date to datetime range (00:00:00 to 23:59:59)
2. Sugar calls Service.get_positions_history() for day
3. Sugar iterates through history_positions
4. Sugar sums: profit, commission, swap, volume
5. نتائج کے ساتھ `DailyStats` dataclass واپس

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## کب استعمال کریں

**`get_daily_stats()` استعمال کریں جب:**

- مکمل روزانہ تفصیل چاہیے
- commission لاگت ٹریک
- فیس کے بعد خالص منافع
- روزانہ کارکردگی رپورٹ
- volume تجزیہ

**استعمال نہ کریں جب:**

- صرف خام منافع (`get_profit()`)
- deal تفصیل (`get_deals()`)
- کئی دن (`get_daily_stats()` کئی بار)

---

## 🔗 مثالیں

### مثال 1: آج کے مکمل اعداد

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

    # آج کے اعداد و شمار
    stats = await sugar.get_daily_stats()

    # net منافع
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

### مثال 2: متعدد دنوں کا موازنہ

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

    # پچھلے 5 دن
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

### مثال 3: لاگت کا تجزیہ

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
        # فی trade لاگت
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"Cost Analysis:")
        print(f"  Average commission per trade: ${avg_commission:.2f}")
        print(f"  Total trading costs: ${total_costs:.2f}")
        print(f"  Costs as % of gross profit: {costs_pct:.1f}%")
```

---

## عام غلطیاں

**غلطی 1: commission منفی ہونا بھولنا**
```python
stats = await sugar.get_daily_stats()

# غلط: commission پہلے سے منفی، دوبارہ نہ گھٹائیں
net_profit = stats.profit - stats.commission  # غلط!

# درست: commission منفی ہے، اس لیے جمع کریں
net_profit = stats.profit + stats.commission  # درست
```

**غلطی 2: deals_count نہ چیک کرنا**
```python
stats = await sugar.get_daily_stats()

# صفر چیک کیے بغیر اوسط
avg_profit = stats.profit / stats.deals_count  # deals نہ ہوں تو ZeroDivisionError
```

**حل:** پہلے deals_count چیک
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**غلطی 3: تاریخی ڈیٹا موجود فرض کرنا**
```python
# اکاؤنٹ سے پہلے کی تاریخ
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# سب صفر واپس، error نہیں
```

**حل:** ڈیٹا موجودگی چیک
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("No trades on this date")
```

---

## ماہرانہ تجاویز

**ٹپ 1: net profit helper**
```python
def calculate_net(stats):
    """DailyStats سے net منافع."""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"Net profit: ${net:.2f}")
```

**ٹپ 2: ہفتہ وار خلاصہ**
```python
from datetime import date, timedelta

async def weekly_summary():
    """ہفتہ وار اعداد و شمار جمع."""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # پچھلے 7 دن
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

**ٹپ 3: profit factor حساب**
```python
async def profit_factor():
    """profit factor (gross منافع / gross نقصان)."""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # اس مہینے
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

## 📚 مزید دیکھیں

- [get_deals](get_deals.md) — تاریخی deals
- [get_profit](get_profit.md) — مدت کا کل (gross) منافع
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) — floating منافع
