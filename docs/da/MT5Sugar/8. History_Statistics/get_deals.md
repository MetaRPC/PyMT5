# Hent historiske handler (`get_deals`)

> **Sugar-metode:** Henter lukkede positioner (handler) for en angivet tidsperiode.

**API-information:**

* **Metode:** `sugar.get_deals(period, from_date, to_date)`
* **Returnerer:** Liste over objekter for lukkede positioner
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
```

---

## 🔽 Input-parametre

| Parameter | Type | Påkrævet | Standard | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | Nej | `Period.TODAY` | Tidsperiode-enum (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | Nej | `None` | Startdato (påkrævet hvis period=CUSTOM) |
| `to_date` | `Optional[date]` | Nej | `None` | Slutdato (påkrævet hvis period=CUSTOM) |

---

## Returværdi

| Type | Beskrivelse |
|------|-------------|
| `List` | Liste over objekter for lukkede positioner (tom liste hvis ingen handler) |

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Henter lukkede positioner fra historikken
- Understøtter foruddefinerede perioder via Period-enum
- Returnerer fulde positionsdetaljer (ticket, symbol, profit, commission, swap osv.)
- Henter op til 10.000 positioner pr. anmodning

**Vigtige adfærdstræk:**

- Bruger positions_history (inkluderer profit/commission/swap)
- Sorteret efter åbningstidspunkt i stigende rækkefølge
- Returnerer en tom liste hvis ingen handler
- CUSTOM-perioden kræver from_date og to_date

---

## ⚡ Under motorhjelmen

```
MT5Sugar.get_deals()
    ↓ konverterer periode til datetime-interval
MT5Sugar._get_period_range()
    ↓ kalder
MT5Service.get_positions_history()
    ↓ kalder
MT5Account.positions_history()
    ↓ gRPC protobuf
AccountHelperService.PositionsHistory()
    ↓ MT5 Terminal
```

**Kaldekæde:**

1. Sugar konverterer Period-enum til datetime-interval
2. Sugar kalder Service.get_positions_history() med datointerval
3. Service videresender til Account.positions_history()
4. Account sender gRPC-anmodning til terminalen
5. Returnerer en liste over history_positions (op til 10.000)

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## Praktiske metoder

Alle disse metoder kalder internt `get_deals()` med forskellige perioder:

```python
# Dagens handler
deals = await sugar.get_deals_today()
# Samme som: await sugar.get_deals(Period.TODAY)

# Gårsdagens handler
deals = await sugar.get_deals_yesterday()
# Samme som: await sugar.get_deals(Period.YESTERDAY)

# Denne uges handler (mandag til i dag)
deals = await sugar.get_deals_this_week()
# Samme som: await sugar.get_deals(Period.THIS_WEEK)

# Denne måneds handler
deals = await sugar.get_deals_this_month()
# Samme som: await sugar.get_deals(Period.THIS_MONTH)

# Brugerdefineret datointerval
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# Samme som: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Hvornår bruges den

**Brug `get_deals()` når:**

- Du analyserer handelshistorik
- Du beregner statistik (gevinstrate, gennemsnitlig fortjeneste osv.)
- Du gennemgår tidligere handler
- Du opbygger en handelsjournal

**Brug den ikke når:**

- Du kun har brug for den samlede fortjeneste (brug `get_profit()`)
- Du har brug for aktuelle åbne positioner (brug `get_open_positions()`)
- Du har brug for realtidsdata (dette er historisk)

---

## 🔗 Eksempler

### Eksempel 1: Dagens handler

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

    # Hent dagens handler
    deals = await sugar.get_deals(Period.TODAY)
    # Eller: deals = await sugar.get_deals_today()

    print(f"Dagens handler: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lots, "
              f"Fortjeneste: ${deal.profit:.2f}")

# Output:
# Dagens handler: 5
# #123456: EURUSD 0.1 lots, Fortjeneste: $12.50
# #123457: GBPUSD 0.05 lots, Fortjeneste: -$3.20
```

### Eksempel 2: Denne uges performance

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

    # Hent denne uges handler
    deals = await sugar.get_deals_this_week()

    if deals:
        # Beregn statistik
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print(f"Denne uges performance:")
        print(f"  Samlet antal handler: {total_trades}")
        print(f"  Gevinstrate: {win_rate:.1f}%")
        print(f"  Samlet P&L: ${total_profit:.2f}")
```

### Eksempel 3: Analyse af brugerdefineret datointerval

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

    # Hent handler for januar 2024
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # Eller: deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # Analyser efter symbol
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("Januar 2024 efter symbol:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: {len(symbol_deals)} handler, ${profit:.2f}")
```

---

## Almindelige faldgruber

**Faldgrube 1: Manglende from_date/to_date for CUSTOM-perioden**
```python
# FEJL: CUSTOM kræver datoer
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```

**Løsning:** Angiv altid datoer for CUSTOM
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**Faldgrube 2: At antage, at listen aldrig er tom**
```python
# FEJL: Går ned hvis ingen handler
deals = await sugar.get_deals_today()
first_deal = deals[0]  # IndexError hvis tom
```

**Løsning:** Tjek, om listen er tom
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("Ingen handler i dag")
```

**Faldgrube 3: At overskride grænsen på 10.000 positioner**
```python
# Hent handler for et helt år
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# Returnerer maks. 10.000 positioner
```

**Løsning:** Opdel store datointervaller
```python
# Hent handler måned for måned for store intervaller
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

## Pro-tips

**Tip 1: Beregn gevinstrate**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"Gevinstrate: {win_rate:.1f}%")
```

**Tip 2: Find bedste/værste handel**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"Bedste handel: #{best.ticket} ${best.profit:.2f}")
    print(f"Værste handel: #{worst.ticket} ${worst.profit:.2f}")
```

**Tip 3: Gennemsnitlig fortjeneste pr. handel**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"Gennemsnit pr. handel: ${avg_profit:.2f}")
```

---

## 📚 Se også

- [get_profit](get_profit.md) - Hent samlet fortjeneste for en periode
- [get_daily_stats](get_daily_stats.md) - Omfattende daglig statistik
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) - Aktuelle positioner
