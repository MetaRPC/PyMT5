# Hämta historiska affärer (`get_deals`)

> **Sugar-metod:** Hämtar stängda positioner (affärer) för en angiven tidsperiod.

**API-information:**

* **Metod:** `sugar.get_deals(period, from_date, to_date)`
* **Returnerar:** Lista med objekt för stängda positioner
* **Lager:** HIGH (MT5Sugar)

---

## Metodsignatur

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
```

---

## 🔽 Indataparametrar

| Parameter | Typ | Obligatorisk | Standard | Beskrivning |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | Nej | `Period.TODAY` | Enum för tidsperiod (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | Nej | `None` | Startdatum (obligatoriskt om period=CUSTOM) |
| `to_date` | `Optional[date]` | Nej | `None` | Slutdatum (obligatoriskt om period=CUSTOM) |

---

## Returvärde

| Typ | Beskrivning |
|------|-------------|
| `List` | Lista med objekt för stängda positioner (tom lista om inga affärer) |

---

## 🏛️ Det väsentliga

**Vad den gör:**

- Hämtar stängda positioner från historiken
- Stöder fördefinierade perioder via Period-enum
- Returnerar fullständiga positionsdetaljer (ticket, symbol, profit, commission, swap, osv.)
- Hämtar upp till 10 000 positioner per begäran

**Viktiga beteenden:**

- Använder positions_history (inkluderar profit/commission/swap)
- Sorterade efter öppningstid i stigande ordning
- Returnerar tom lista om inga affärer
- CUSTOM-period kräver from_date och to_date

---

## ⚡ Under huven

```
MT5Sugar.get_deals()
    ↓ konverterar period till datetime-intervall
MT5Sugar._get_period_range()
    ↓ anropar
MT5Service.get_positions_history()
    ↓ anropar
MT5Account.positions_history()
    ↓ gRPC protobuf
AccountHelperService.PositionsHistory()
    ↓ MT5 Terminal
```

**Anropskedja:**

1. Sugar konverterar Period-enum till datetime-intervall
2. Sugar anropar Service.get_positions_history() med datumintervall
3. Service vidarebefordrar till Account.positions_history()
4. Account skickar gRPC-begäran till terminalen
5. Returnerar lista med history_positions (upp till 10 000)

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## Bekvämlighetsmetoder

Alla dessa metoder anropar internt `get_deals()` med olika perioder:

```python
# Dagens affärer
deals = await sugar.get_deals_today()
# Samma som: await sugar.get_deals(Period.TODAY)

# Gårdagens affärer
deals = await sugar.get_deals_yesterday()
# Samma som: await sugar.get_deals(Period.YESTERDAY)

# Denna veckas affärer (måndag till idag)
deals = await sugar.get_deals_this_week()
# Samma som: await sugar.get_deals(Period.THIS_WEEK)

# Denna månads affärer
deals = await sugar.get_deals_this_month()
# Samma som: await sugar.get_deals(Period.THIS_MONTH)

# Anpassat datumintervall
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# Samma som: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## När den ska användas

**Använd `get_deals()` när:**

- Du analyserar handelshistorik
- Du beräknar statistik (win rate, genomsnittlig vinst, osv.)
- Du granskar tidigare affärer
- Du bygger en handelsdagbok

**Använd den inte när:**

- Du bara behöver total vinst (använd `get_profit()`)
- Du behöver aktuella öppna positioner (använd `get_open_positions()`)
- Du behöver realtidsdata (detta är historiskt)

---

## 🔗 Exempel

### Exempel 1: Dagens affärer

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

    # Hämta dagens affärer
    deals = await sugar.get_deals(Period.TODAY)
    # Eller: deals = await sugar.get_deals_today()

    print(f"Dagens affärer: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lots, "
              f"Vinst: ${deal.profit:.2f}")

# Output:
# Dagens affärer: 5
# #123456: EURUSD 0.1 lots, Vinst: $12.50
# #123457: GBPUSD 0.05 lots, Vinst: -$3.20
```

### Exempel 2: Denna veckas prestanda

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

    # Hämta denna veckas affärer
    deals = await sugar.get_deals_this_week()

    if deals:
        # Beräkna statistik
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print(f"Denna veckas prestanda:")
        print(f"  Totalt antal affärer: {total_trades}")
        print(f"  Win rate: {win_rate:.1f}%")
        print(f"  Total P&L: ${total_profit:.2f}")
```

### Exempel 3: Analys av anpassat datumintervall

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

    # Hämta affärer för januari 2024
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # Eller: deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # Analysera per symbol
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("Januari 2024 per symbol:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: {len(symbol_deals)} affärer, ${profit:.2f}")
```

---

## Vanliga fallgropar

**Fallgrop 1: Saknat from_date/to_date för CUSTOM-period**
```python
# FEL: CUSTOM kräver datum
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```

**Lösning:** Ange alltid datum för CUSTOM
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**Fallgrop 2: Att anta att listan aldrig är tom**
```python
# FEL: Kraschar om inga affärer
deals = await sugar.get_deals_today()
first_deal = deals[0]  # IndexError om tom
```

**Lösning:** Kontrollera om listan är tom
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("Inga affärer idag")
```

**Fallgrop 3: Att överskrida gränsen på 10 000 positioner**
```python
# Hämta affärer för hela året
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# Returnerar max 10 000 positioner
```

**Lösning:** Dela upp stora datumintervall
```python
# Hämta affärer månad för månad för stora intervall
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

## Proffstips

**Tips 1: Beräkna win rate**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"Win rate: {win_rate:.1f}%")
```

**Tips 2: Hitta bästa/sämsta affären**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"Bästa affär: #{best.ticket} ${best.profit:.2f}")
    print(f"Sämsta affär: #{worst.ticket} ${worst.profit:.2f}")
```

**Tips 3: Genomsnittlig vinst per affär**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"Genomsnitt per affär: ${avg_profit:.2f}")
```

---

## 📚 Se även

- [get_profit](get_profit.md) - Hämta total vinst för period
- [get_daily_stats](get_daily_stats.md) - Omfattande daglig statistik
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) - Aktuella positioner
