# Hent historisk gevinst (`get_profit`)

> **Sugar-metode:** beregner samlet realisert gevinst/tap for en angitt tidsperiode.

**API-informasjon:**

* **Metode:** `sugar.get_profit(period, from_date, to_date)`
* **Returverdi:** samlet gevinst som float
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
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
| `float` | Samlet realisert gevinst/tap i kontovaluta (positiv = gevinst, negativ = tap) |

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Henter lukkede posisjoner for perioden
- Summerer profit-feltet fra alle handler
- Returnerer samlet realisert P&L
- Returnerer 0.0 hvis det ikke finnes handler

**Viktig oppførsel:**

- Bare lukkede posisjoner (realisert gevinst)
- Inkluderer både gevinst og tap
- Trekker IKKE fra provisjon/swap (bruk `get_daily_stats` for netto)
- Returnerer 0.0 hvis det ikke finnes handler (ikke None)

---

## ⚡ Under panseret

```
MT5Sugar.get_profit()
    ↓ calls
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ sums order.profit for all deals
    ↓ returns total
```

**Kallkjede:**

1. Sugar kaller get_deals() for å hente posisjoner
2. Sugar summerer order.profit-feltet fra alle posisjoner
3. Returnerer samlet sum

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- Kaller get_deals: `src/pymt5/mt5_sugar.py:1437`

---

## Praktiske metoder

Alle disse metodene kaller `get_profit()` med ulike perioder:

```python
# Dagens gevinst
profit = await sugar.get_profit_today()
# Samme som: await sugar.get_profit(Period.TODAY)

# Denne ukens gevinst (mandag til i dag)
profit = await sugar.get_profit_this_week()
# Samme som: await sugar.get_profit(Period.THIS_WEEK)

# Denne månedens gevinst
profit = await sugar.get_profit_this_month()
# Samme som: await sugar.get_profit(Period.THIS_MONTH)

# Eget datointervall
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Når du bruker den

**Bruk `get_profit()` når:**

- du raskt skal sjekke gevinst for en periode
- du følger daglig/ukentlig/månedlig resultat
- du sammenligner lønnsomhet på tvers av perioder
- du lager resultatrapporter

**Ikke bruk den når:**

- du trenger detaljer om handler (bruk `get_deals()`)
- du trenger oppdeling av provisjon/swap (bruk `get_daily_stats()`)
- du trenger flytende gevinst (bruk `get_total_profit()`)

---

## 🔗 Eksempler

### Eksempel 1: dagens resultat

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

    # Hent dagens gevinst
    profit = await sugar.get_profit(Period.TODAY)
    # Eller: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"Dagens gevinst: ${profit:.2f}")
    elif profit < 0:
        print(f"Dagens tap: ${abs(profit):.2f}")
    else:
        print("Nullpunkt eller ingen handler i dag")

# Utdata:
# Dagens gevinst: $125.50
```

### Eksempel 2: ukentlig fremdrift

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

    # Hent denne ukens gevinst
    weekly = await sugar.get_profit_this_week()

    # Hent saldo for å beregne prosent
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"Denne ukens resultat:")
    print(f"  Gevinst: ${weekly:.2f}")
    print(f"  Avkastning: {weekly_pct:+.2f}%")
```

### Eksempel 3: månedlig sammenligning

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

    # Sammenlign de siste 3 månedene
    months = [
        ("Januar", date(2024, 1, 1), date(2024, 1, 31)),
        ("Februar", date(2024, 2, 1), date(2024, 2, 29)),
        ("Mars", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("Månedlig resultat:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")

# Utdata:
# Månedlig resultat:
#   Januar: $+250.30
#   Februar: $-45.20
#   Mars: $+180.50
```

---

## Vanlige feil

**Feil 1: forveksle med flytende gevinst**
```python
# get_profit() = REALISERT gevinst (lukkede posisjoner)
realized = await sugar.get_profit_today()

# get_total_profit() = FLYTENDE gevinst (åpne posisjoner)
floating = await sugar.get_total_profit()

# De er ulike!
print(f"Realisert: ${realized:.2f}")
print(f"Flytende: ${floating:.2f}")
```

**Feil 2: forvente None i stedet for 0**
```python
# Returnerer 0.0 hvis ingen handler, ikke None
profit = await sugar.get_profit_today()

if profit:  # 0.0 er falsy, men gyldig
    print("Hadde gevinst/tap")
```

**Løsning:** sammenlign eksplisitt
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"Gevinst: ${profit:.2f}")
elif profit < 0:
    print(f"Tap: ${abs(profit):.2f}")
else:
    print("Ingen handler eller nullpunkt")
```

**Feil 3: ikke ta hensyn til provisjon/swap**
```python
# get_profit() summerer bare order.profit-feltet
# Trekker ikke fra provisjon og swap separat
profit = await sugar.get_profit_today()
# Dette er brutto gevinst, ikke netto
```

**Løsning:** bruk get_daily_stats for oppdeling
```python
stats = await sugar.get_daily_stats()
print(f"Brutto gevinst: ${stats.total_profit:.2f}")
print(f"Provisjon: ${stats.total_commission:.2f}")
print(f"Swap: ${stats.total_swap:.2f}")
print(f"Netto gevinst: ${stats.net_profit:.2f}")
```

---

## Tips

**Tips 1: daglig gevinstmål**
```python
# Sett daglig gevinstmål
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"Målet er nådd: ${profit:.2f}")

    # Stopp handelen for dagen
    await sugar.close_all_positions()
```

**Tips 2: sammenlign i dag mot i går**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"I dag: ${today:.2f}")
print(f"I går: ${yesterday:.2f}")
print(f"Endring: ${change:+.2f}")
```

**Tips 3: gevinst per ukedag**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """Beregn gjennomsnittlig gevinst per ukedag."""
    from collections import defaultdict

    # Hent data for denne måneden
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.time_open.weekday()  # 0=man, 6=søn
        by_weekday[weekday].append(deal.profit)

    days = ['Man', 'Tir', 'Ons', 'Tor', 'Fre', 'Lør', 'Søn']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day}: ${avg:.2f} snitt")
```

---

## 📚 Se også

- [get_deals](get_deals.md) — hent historiske handler (posisjoner)
- [get_daily_stats](get_daily_stats.md) — fullstendig dagsstatistikk med provisjon/swap
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) — flytende gevinst (åpne posisjoner)
