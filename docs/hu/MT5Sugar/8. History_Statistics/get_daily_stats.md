# Napi statisztikák (`get_daily_stats`)

> **Sugar metódus:** Egy adott nap átfogó kereskedési statisztikáit adja vissza.

**API információk:**

* **Metódus:** `sugar.get_daily_stats(target_date)`
* **Visszatér:** `DailyStats` dataclass teljes statisztikákkal
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 Bemeneti paraméterek

| Paraméter | Típus | Kötelező | Alapérték | Leírás |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | Nem | `None` | A statisztika napja (`None` = ma) |

---

## Visszatérési érték

`DailyStats` dataclass a következő mezőkkel:

| Mező | Típus | Leírás |
|-------|------|-------------|
| `date` | `date` | A statisztika dátuma |
| `deals_count` | `int` | Lezárt pozíciók száma |
| `profit` | `float` | Összes bruttó profit/veszteség |
| `commission` | `float` | Összes commission |
| `swap` | `float` | Összes swap (rollover) |
| `volume` | `float` | Összes forgalmazott volumen lotban |

**Számított mező:**

- `net_profit = profit + commission + swap` (manuálisan számítható)

---

## 🏛️ Lényeg

**Mit csinál:**

- Lekéri a megadott nap összes lezárt pozícióját
- Átfogó statisztikákat számol
- Strukturált `DailyStats` objektumot ad vissza
- Commission és swap bontást is tartalmaz

**Kulcsviselkedések:**

- Dátum nélkül alapból a mai nap
- Legfeljebb 10 000 pozíció lekérése
- A commission általában negatív
- A swap lehet pozitív vagy negatív
- Nincs deal esetén is visszaad statisztikát (minden nulla)

---

## ⚡ A motorháztető alatt

```
MT5Sugar.get_daily_stats()
    ↓ converts date to datetime range
    ↓ calls
MT5Service.get_positions_history()
    ↓ iterates positions
    ↓ sums profit, commission, swap, volume
    ↓ returns DailyStats dataclass
```

**Hívási lánc:**

1. A Sugar a dátumot datetime tartománnyá alakítja (00:00:00 – 23:59:59)
2. `Service.get_positions_history()` hívás a napra
3. Végigmegy a `history_positions` listán
4. Összegzi: profit, commission, swap, volume
5. `DailyStats` dataclass visszaadása

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## Mikor használd

**Használd a `get_daily_stats()`-et, ha:**

- Teljes napi bontás kell
- Commission költségeket követed
- Nettó profitot elemzel díjak után
- Napi teljesítményriport
- Volumenelemzés

**Ne használd, ha:**

- Csak bruttó profit kell (használd a `get_profit()`-et)
- Deal részletek kellenek (használd a `get_deals()`-t)
- Többnapos statisztika (többszöri hívás)

---

## 🔗 Példák

### 1. példa: Mai teljes statisztika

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

### 2. példa: Több nap összehasonlítása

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

### 3. példa: Költségelemzés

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

## Gyakori buktatók

**1. buktató: A commission már negatív**
```python
stats = await sugar.get_daily_stats()

# ERROR: Commission is already negative, don't subtract again
net_profit = stats.profit - stats.commission  # WRONG!

# CORRECT: Commission is negative, so add it
net_profit = stats.profit + stats.commission  # RIGHT
```

**2. buktató: `deals_count` nincs ellenőrizve**
```python
stats = await sugar.get_daily_stats()

# Calculating average without checking for zero
avg_profit = stats.profit / stats.deals_count  # ZeroDivisionError if no deals
```

**Megoldás:** Mindig ellenőrizd a `deals_count`-ot
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**3. buktató: Feltételezés, hogy van történeti adat**
```python
# Asking for date before account existed
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# Returns all zeros, not an error
```

**Megoldás:** Ellenőrizd, van-e adat
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("No trades on this date")
```

---

## Pro tippek

**1. tipp: Nettó profit segédfüggvény**
```python
def calculate_net(stats):
    """Calculate net profit from DailyStats."""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"Net profit: ${net:.2f}")
```

**2. tipp: Heti összesítő**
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

**3. tipp: Profit factor számítás**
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

## 📚 Lásd még

- [get_deals](get_deals.md) – Történeti dealek
- [get_profit](get_profit.md) – Bruttó profit időszakra
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) – Lebegő profit