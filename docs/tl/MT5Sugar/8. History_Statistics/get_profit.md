# Kunin ang Makasaysayang Kita (`get_profit`)

> **Metodong Sugar:** Kinukuha ang realized profit mula sa nakasarang trade sa napiling panahon.

**Impormasyon ng API:**

* **Metode:** `sugar.get_profit(period, from_date, to_date)`
* **Ibinabalik:** Kabuuang kita bilang float
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
```

---

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | Hindi | `Period.TODAY` | Time period enum (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | Hindi | `None` | Start date (required if period=CUSTOM) |
| `to_date` | `Optional[date]` | Hindi | `None` | End date (required if period=CUSTOM) |

---

## Halagang Ibinabalik

| Uri | Paglalarawan |
|------|-------------|
| `float` | Kabuuang na-realize na P/L sa currency ng account (positibo = kita, negatibo = lugi) |

---

## 🏛️ Mga Pangunahing Punto

**Ano ang ginagawa nito:**

- Kinukuha ang mga nakasarang posisyon sa panahon
- Pinagsasama ang field na `profit` mula sa mga deal
- Kabuuang na-realize na P/L
- `0.0` kung walang deal

**Mahahalagang asal:**

- Nakasarang posisyon lang (na-realize na kita)
- Kasama ang kita at lugi
- HINDI ibinabawas ang commission/swap (gamitin ang `get_daily_stats` para sa net)
- `0.0` kung walang deal (hindi None)

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.get_profit()
    ↓ tumatawag sa
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ pinagsasama ang order.profit ng lahat ng deal
    ↓ nagbabalik ng total
```

**Kadena ng tawag:**

1. Tinatawag ng Sugar ang `get_deals()` para kunin ang posisyon
2. Pinagsasama ng Sugar ang `order.profit` mula sa lahat ng posisyon
3. Ibinabalik ang kabuuan

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- Tawag sa get_deals: `src/pymt5/mt5_sugar.py:1437`

---

## Mga Convenience Method

Lahat ng metode sa ibaba ay tumatawag sa `get_profit()` na may iba't ibang period:

```python
# Kita ngayong araw
profit = await sugar.get_profit_today()
# Katulad ng: await sugar.get_profit(Period.TODAY)

# Kita ngayong linggo (Lunes hanggang ngayon)
profit = await sugar.get_profit_this_week()
# Katulad ng: await sugar.get_profit(Period.THIS_WEEK)

# Kita ngayong buwan
profit = await sugar.get_profit_this_month()
# Katulad ng: await sugar.get_profit(Period.THIS_MONTH)

# Custom na saklaw ng petsa
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Kailan Gamitin

**Gamitin ang `get_profit()` kapag:**

- Mabilis na kita sa isang panahon
- Pang-araw/araw, lingguhan, buwanang performance
- Ihambing ang kita sa iba't ibang panahon
- Mga ulat ng performance

**Huwag gamitin kapag:**

- Detalye ng deal (gamitin ang `get_deals()`)
- Breakdown ng commission/swap (gamitin ang `get_daily_stats()`)
- Floating profit ang kailangan (gamitin ang `get_total_profit()`)

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Performance Ngayong Araw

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
# Kita ngayong araw: $125.50
```

### Halimbawa 2: Subaybayan ang Lingguhang Progreso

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

### Halimbawa 3: Paghahambing Buwan-buwan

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

## Karaniwang Mali

**Karaniwang Mali 1: Pagkalito sa floating profit**
```python
# get_profit() = na-REALIZE na kita (nakasarang posisyon)
realized = await sugar.get_profit_today()

# get_total_profit() = FLOATING na kita (bukas na posisyon)
floating = await sugar.get_total_profit()

# Magkaiba ang dalawa!
print(f"Realized: ${realized:.2f}")
print(f"Floating: ${floating:.2f}")
```

**Karaniwang Mali 2: Inaasahang None imbes na 0**
```python
# Nagbabalik ng 0.0 kung walang trade, hindi None
profit = await sugar.get_profit_today()

if profit:  # 0.0 ay falsy, pero valid na halaga
    print("Made profit/loss")
```

**Solusyon:** Mag-compare nang eksplisito
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"Profit: ${profit:.2f}")
elif profit < 0:
    print(f"Loss: ${abs(profit):.2f}")
else:
    print("No trades or breakeven")
```

**Karaniwang Mali 3: Hindi isinasaalang-alang ang commission/swap**
```python
# Pinagsasama lang ng get_profit() ang field na order.profit
# Hindi hiwalay na ibinabawas ang commission at swap
profit = await sugar.get_profit_today()
# Gross profit ito, hindi net
```

**Solusyon:** Gamitin ang get_daily_stats para sa breakdown
```python
stats = await sugar.get_daily_stats()
print(f"Gross profit: ${stats.total_profit:.2f}")
print(f"Commission: ${stats.total_commission:.2f}")
print(f"Swap: ${stats.total_swap:.2f}")
print(f"Net profit: ${stats.net_profit:.2f}")
```

---

## Mga Tip

**Tip 1: Pang-araw-araw na target na kita**
```python
# Itakda ang pang-araw-araw na target na kita
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"Target reached: ${profit:.2f}")

    # Huminto sa trading sa araw na iyon
    await sugar.close_all_positions()
```

**Tip 2: Ihambing ang ngayon at kahapon**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"Today: ${today:.2f}")
print(f"Yesterday: ${yesterday:.2f}")
print(f"Change: ${change:+.2f}")
```

**Tip 3: Kita ayon sa araw ng linggo**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """Kalkulahin ang average na kita ayon sa araw ng linggo."""
    from collections import defaultdict

    # Kunin ang data ng nakaraang buwan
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

## 📚 Tingnan Din

- [get_deals](get_deals.md) — makasaysayang deals (posisyon)
- [get_daily_stats](get_daily_stats.md) — pang-araw-araw na stats kasama commission/swap
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) — floating profit (bukas na posisyon)
