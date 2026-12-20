# Hent historiske handler (`get_deals`)

> **Sugar-metode:** henter lukkede posisjoner (handler) for en angitt tidsperiode.

**API-informasjon:**

* **Metode:** `sugar.get_deals(period, from_date, to_date)`
* **Returverdi:** liste med lukkede posisjonsobjekter
* **Lag:** høyt (MT5Sugar)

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

## 🔽 Inndataparametere

| Parameter | Type | Påkrevd | Standard | Beskrivelse |
|-----------|------|---------|----------|-------------|
| `period` | `Period` | Nei | `Period.TODAY` | Tidsperiode-enum (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | Nei | `None` | Startdato (påkrevd hvis period=CUSTOM) |
| `to_date` | `Optional[date]` | Nei | `None` | Sluttdato (påkrevd hvis period=CUSTOM) |

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `List` | Liste med lukkede posisjonsobjekter (tom liste hvis det ikke finnes handler) |

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Henter lukkede posisjoner fra historikken
- Støtter forhåndsdefinerte perioder via Period-enum
- Returnerer fulle posisjonsdetaljer (ticket, symbol, profit, commission, swap osv.)
- Henter opptil 10 000 posisjoner per forespørsel

**Viktig oppførsel:**

- Bruker positions_history (inkluderer profit/commission/swap)
- Sortert etter åpningstid stigende
- Returnerer tom liste hvis det ikke finnes handler
- CUSTOM-periode krever from_date og to_date

---

## ⚡ Under panseret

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

**Kallkjede:**

1. Sugar konverterer Period-enum til datetime-intervall
2. Sugar kaller Service.get_positions_history() med datointervall
3. Service sender videre til Account.positions_history()
4. Account sender en gRPC-forespørsel til terminalen
5. Returnerer liste med history_positions (opptil 10 000)

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## Praktiske metoder

Alle disse metodene kaller `get_deals()` med ulike perioder:

```python
# Dagens handler
deals = await sugar.get_deals_today()
# Samme som: await sugar.get_deals(Period.TODAY)

# Gårsdagens handler
deals = await sugar.get_deals_yesterday()
# Samme som: await sugar.get_deals(Period.YESTERDAY)

# Denne ukens handler (mandag til i dag)
deals = await sugar.get_deals_this_week()
# Samme som: await sugar.get_deals(Period.THIS_WEEK)

# Denne månedens handler
deals = await sugar.get_deals_this_month()
# Samme som: await sugar.get_deals(Period.THIS_MONTH)

# Eget datointervall
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# Samme som: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Når du bruker den

**Bruk `get_deals()` når:**

- du analyserer handelshistorikk
- du beregner statistikk (treffrate, gjennomsnittlig gevinst osv.)
- du gjennomgår tidligere handler
- du bygger en handelsjournal

**Ikke bruk den når:**

- du bare trenger samlet gevinst (bruk `get_profit()`)
- du trenger åpne posisjoner nå (bruk `get_open_positions()`)
- du trenger sanntidsdata (dette er historikk)

---

## 🔗 Eksempler

### Eksempel 1: dagens handler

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
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lot, "
              f"Gevinst: ${deal.profit:.2f}")

# Utdata:
# Dagens handler: 5
# #123456: EURUSD 0.1 lot, Gevinst: $12.50
# #123457: GBPUSD 0.05 lot, Gevinst: -$3.20
```

### Eksempel 2: denne ukens resultat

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

    # Hent denne ukens handler
    deals = await sugar.get_deals_this_week()

    if deals:
        # Beregn statistikk
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print(f"Denne ukens resultat:")
        print(f"  Totalt antall handler: {total_trades}")
        print(f"  Treffrate: {win_rate:.1f}%")
        print(f"  Samlet P&L: ${total_profit:.2f}")
```

### Eksempel 3: analyse av eget datointervall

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

    # Analyser per symbol
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("Januar 2024 per symbol:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: {len(symbol_deals)} handler, ${profit:.2f}")
```

---

## Vanlige feil

**Feil 1: mangler from_date/to_date for CUSTOM-periode**
```python
# FEIL: CUSTOM krever datoer
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```

**Løsning:** angi alltid datoer for CUSTOM
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**Feil 2: anta at listen aldri er tom**
```python
# FEIL: Krasjer hvis det ikke finnes handler
deals = await sugar.get_deals_today()
first_deal = deals[0]  # IndexError hvis tom
```

**Løsning:** sjekk om listen er tom
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("Ingen handler i dag")
```

**Feil 3: overskride grensen på 10 000 posisjoner**
```python
# Hent handler for hele året
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# Returnerer maks 10 000 posisjoner
```

**Løsning:** del opp store datointervaller
```python
# Hent handler måned for måned ved store intervaller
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

## Tips

**Tips 1: beregn treffrate**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"Treffrate: {win_rate:.1f}%")
```

**Tips 2: finn beste og dårligste handel**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"Beste handel: #{best.ticket} ${best.profit:.2f}")
    print(f"Dårligste handel: #{worst.ticket} ${worst.profit:.2f}")
```

**Tips 3: gjennomsnittlig gevinst per handel**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"Gjennomsnitt per handel: ${avg_profit:.2f}")
```

---

## 📚 Se også

- [get_profit](get_profit.md) — hent samlet gevinst for en periode
- [get_daily_stats](get_daily_stats.md) — fullstendig dagsstatistikk
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) — åpne posisjoner nå
