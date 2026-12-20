# Történeti profit (`get_profit`)

> **Sugar metódus:** Megadott időszakra számítja az összes realizált profit/veszteséget.

**API információk:**

* **Metódus:** `sugar.get_profit(period, from_date, to_date)`
* **Visszatér:** Összes profit `float`-ként
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
```

---

## 🔽 Bemeneti paraméterek

| Paraméter | Típus | Kötelező | Alapérték | Leírás |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | Nem | `Period.TODAY` | Időszak enum (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | Nem | `None` | Kezdő dátum (`period=CUSTOM` esetén kötelező) |
| `to_date` | `Optional[date]` | Nem | `None` | Záró dátum (`period=CUSTOM` esetén kötelező) |

---

## Visszatérési érték

| Típus | Leírás |
|------|-------------|
| `float` | Összes realizált profit/veszteség a számla devizájában (pozitív = profit, negatív = veszteség) |

---

## 🏛️ Lényeg

**Mit csinál:**

- Lekéri az időszak lezárt pozícióit
- Összeadja az összes deal `profit` mezőjét
- Teljes realizált P/L-t ad vissza
- Nincs deal esetén `0.0`

**Kulcsviselkedések:**

- Csak lezárt pozíciók (realizált profit)
- Profit és veszteség is benne van
- NEM vonja le külön a commission/swap-et (nettóhoz: `get_daily_stats`)
- Nincs deal esetén `0.0` (nem `None`)

---

## ⚡ A motorháztető alatt

```
MT5Sugar.get_profit()
    ↓ calls
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ sums order.profit for all deals
    ↓ returns total
```

**Hívási lánc:**

1. A Sugar meghívja a `get_deals()`-t a pozíciók lekéréséhez
2. Összeadja az `order.profit` mezőket
3. Visszaadja az összeget

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- `get_deals` hívás: `src/pymt5/mt5_sugar.py:1437`

---

## Kényelmi metódusok

Ezek belsőleg a `get_profit()`-et hívják különböző időszakokkal:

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

## Mikor használd

**Használd a `get_profit()`-et, ha:**

- Gyors profitellenőrzés időszakra
- Napi/heti/havi teljesítménykövetés
- Időszakok profitabilitásának összehasonlítása
- Teljesítményriportok

**Ne használd, ha:**

- Deal részletek kellenek (használd a `get_deals()`-t)
- Commission/swap bontás kell (használd a `get_daily_stats()`-t)
- Lebegő profit kell (használd a `get_total_profit()`-et)

---

## 🔗 Példák

### 1. példa: Mai teljesítmény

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

### 2. példa: Heti haladás követése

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

### 3. példa: Havi összehasonlítás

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

## Gyakori buktatók

**1. buktató: Összekeverés a lebegő profittal**
```python
# get_profit() = REALIZED profit (closed positions)
realized = await sugar.get_profit_today()

# get_total_profit() = FLOATING profit (open positions)
floating = await sugar.get_total_profit()

# They're different!
print(f"Realized: ${realized:.2f}")
print(f"Floating: ${floating:.2f}")
```

**2. buktató: `None` helyett `0`**
```python
# Returns 0.0 if no trades, not None
profit = await sugar.get_profit_today()

if profit:  # 0.0 is falsy, but valid
    print("Made profit/loss")
```

**Megoldás:** Explicit összehasonlítás
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"Profit: ${profit:.2f}")
elif profit < 0:
    print(f"Loss: ${abs(profit):.2f}")
else:
    print("No trades or breakeven")
```

**3. buktató: Commission/swap nincs figyelembe véve**
```python
# get_profit() only sums order.profit field
# Doesn't subtract commission and swap separately
profit = await sugar.get_profit_today()
# This is gross profit, not net
```

**Megoldás:** Bontáshoz `get_daily_stats`
```python
stats = await sugar.get_daily_stats()
print(f"Gross profit: ${stats.total_profit:.2f}")
print(f"Commission: ${stats.total_commission:.2f}")
print(f"Swap: ${stats.total_swap:.2f}")
print(f"Net profit: ${stats.net_profit:.2f}")
```

---

## Pro tippek

**1. tipp: Napi profitcél**
```python
# Set daily profit target
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"Target reached: ${profit:.2f}")

    # Stop trading for the day
    await sugar.close_all_positions()
```

**2. tipp: Ma vs. tegnap**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"Today: ${today:.2f}")
print(f"Yesterday: ${yesterday:.2f}")
print(f"Change: ${change:+.2f}")
```

**3. tipp: Profit hétköznaponként**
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

## 📚 Lásd még

- [get_deals](get_deals.md) – Történeti dealek (pozíciók)
- [get_daily_stats](get_daily_stats.md) – Napi statisztika commission/swap-pel
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) – Lebegő profit (nyitott pozíciók)