# Történeti dealek (`get_deals`)

> **Sugar metódus:** Lezárt pozíciókat (dealeket) ad vissza megadott időszakra.

**API információk:**

* **Metódus:** `sugar.get_deals(period, from_date, to_date)`
* **Visszatér:** Lezárt pozíció objektumok listája
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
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
| `List` | Lezárt pozíció objektumok listája (üres, ha nincs deal) |

---

## 🏛️ Lényeg

**Mit csinál:**

- Lezárt pozíciókat hoz a történetből
- Előre definiált időszakok a `Period` enumon keresztül
- Teljes pozícióadatok (ticket, symbol, profit, commission, swap, stb.)
- Kérésenként legfeljebb 10 000 pozíció

**Kulcsviselkedések:**

- `positions_history` (profit/commission/swap is)
- Nyitási idő szerinti növekvő rendezés
- Nincs deal esetén üres lista
- `CUSTOM` időszakhoz `from_date` és `to_date` kell

---

## ⚡ A motorháztető alatt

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

**Hívási lánc:**

1. A Sugar a `Period` enumot datetime tartománnyá alakítja
2. `Service.get_positions_history()` hívás dátumtartománnyal
3. Továbbítás az `Account.positions_history()`-nak
4. gRPC kérés a terminálnak
5. Lista visszaadása (max. 10 000 pozíció)

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## Kényelmi metódusok

Ezek belsőleg a `get_deals()`-et hívják különböző időszakokkal:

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

## Mikor használd

**Használd a `get_deals()`-et, ha:**

- Kereskedési történetet elemezel
- Statisztikát számolsz (win rate, átlag profit, stb.)
- Múltbeli trade-eket nézel át
- Kereskedési naplót építesz

**Ne használd, ha:**

- Csak profit összeg kell (használd a `get_profit()`-et)
- Nyitott pozíciók kellenek (használd a `get_open_positions()`-t)
- Valós idejű adat kell (ez történeti)

---

## 🔗 Példák

### 1. példa: Mai dealek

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

### 2. példa: Heti teljesítmény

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

### 3. példa: Egyedi dátumtartomány elemzése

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

## Gyakori buktatók

**1. buktató: Hiányzó `from_date`/`to_date` CUSTOM esetén**
```python
# ERROR: CUSTOM requires dates
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```

**Megoldás:** `CUSTOM`-hoz mindig adj meg dátumokat
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**2. buktató: Feltételezés, hogy a lista soha nem üres**
```python
# ERROR: Crashes if no deals
deals = await sugar.get_deals_today()
first_deal = deals[0]  # IndexError if empty
```

**Megoldás:** Ellenőrizd, üres-e a lista
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("No deals today")
```

**3. buktató: A 10 000 pozíció limit túllépése**
```python
# Get deals for entire year
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# Returns max 10,000 positions
```

**Megoldás:** Nagy tartományokat bonts fel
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

## Pro tippek

**1. tipp: Win rate számítása**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"Win rate: {win_rate:.1f}%")
```

**2. tipp: Legjobb / legrosszabb trade**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"Best trade: #{best.ticket} ${best.profit:.2f}")
    print(f"Worst trade: #{worst.ticket} ${worst.profit:.2f}")
```

**3. tipp: Átlag profit trade-enként**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"Average per trade: ${avg_profit:.2f}")
```

---

## 📚 Lásd még

- [get_profit](get_profit.md) – Összes profit időszakra
- [get_daily_stats](get_daily_stats.md) – Átfogó napi statisztika
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) – Aktuális pozíciók