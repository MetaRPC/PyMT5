# Hent historisk fortjeneste (`get_profit`)

> **Sugar-metode:** Beregner den samlede realiserede fortjeneste/tab for en angivet tidsperiode.

**API-information:**

* **Metode:** `sugar.get_profit(period, from_date, to_date)`
* **Returnerer:** Samlet fortjeneste som float
* **Lag:** HIGH (MT5Sugar)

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
| `float` | Samlet realiseret fortjeneste/tab i kontovaluta (positiv = fortjeneste, negativ = tab) |

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Henter lukkede positioner for perioden
- Summerer profit-feltet fra alle handler
- Returnerer den samlede realiserede P&L
- Returnerer 0.0 hvis ingen handler

**Vigtige adfærdstræk:**

- Kun lukkede positioner (realiseret fortjeneste)
- Inkluderer både fortjenester og tab
- Fratrækker IKKE commission/swap (brug `get_daily_stats` for netto)
- Returnerer 0.0 hvis ingen handler (ikke None)

---

## ⚡ Under motorhjelmen

```
MT5Sugar.get_profit()
    ↓ kalder
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ summerer order.profit for alle handler
    ↓ returnerer total
```

**Kaldekæde:**

1. Sugar kalder get_deals() for at hente positioner
2. Sugar summerer order.profit-feltet fra alle positioner
3. Returnerer den samlede sum

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- Kalder get_deals: `src/pymt5/mt5_sugar.py:1437`

---

## Praktiske metoder

Alle disse metoder kalder internt `get_profit()` med forskellige perioder:

```python
# Dagens fortjeneste
profit = await sugar.get_profit_today()
# Samme som: await sugar.get_profit(Period.TODAY)

# Denne uges fortjeneste (mandag til i dag)
profit = await sugar.get_profit_this_week()
# Samme som: await sugar.get_profit(Period.THIS_WEEK)

# Denne måneds fortjeneste
profit = await sugar.get_profit_this_month()
# Samme som: await sugar.get_profit(Period.THIS_MONTH)

# Brugerdefineret datointerval
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Hvornår bruges den

**Brug `get_profit()` når:**

- Hurtigt tjek af fortjenesten for en periode
- Daglig/ugentlig/månedlig performance-sporing
- Sammenligning af profitabilitet på tværs af perioder
- Performance-rapporter

**Brug den ikke når:**

- Du har brug for handelsdetaljer (brug `get_deals()`)
- Du har brug for opdeling af commission/swap (brug `get_daily_stats()`)
- Du har brug for flydende fortjeneste (brug `get_total_profit()`)

---

## 🔗 Eksempler

### Eksempel 1: Dagens performance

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

    # Hent dagens fortjeneste
    profit = await sugar.get_profit(Period.TODAY)
    # Eller: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"Dagens fortjeneste: ${profit:.2f}")
    elif profit < 0:
        print(f"Dagens tab: ${abs(profit):.2f}")
    else:
        print("Breakeven eller ingen handler i dag")

# Output:
# Dagens fortjeneste: $125.50
```

### Eksempel 2: Ugentlig fremskridtssporing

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

    # Hent denne uges fortjeneste
    weekly = await sugar.get_profit_this_week()

    # Hent saldo for at beregne procent
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"Denne uges performance:")
    print(f"  Fortjeneste: ${weekly:.2f}")
    print(f"  Afkast: {weekly_pct:+.2f}%")
```

### Eksempel 3: Månedlig sammenligning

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

    # Sammenlign de sidste 3 måneder
    months = [
        ("Januar", date(2024, 1, 1), date(2024, 1, 31)),
        ("Februar", date(2024, 2, 1), date(2024, 2, 29)),
        ("Marts", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("Månedlig performance:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")

# Output:
# Månedlig performance:
#   Januar: $+250.30
#   Februar: $-45.20
#   Marts: $+180.50
```

---

## Almindelige faldgruber

**Faldgrube 1: Forveksling med flydende fortjeneste**
```python
# get_profit() = REALISERET fortjeneste (lukkede positioner)
realized = await sugar.get_profit_today()

# get_total_profit() = FLYDENDE fortjeneste (åbne positioner)
floating = await sugar.get_total_profit()

# De er forskellige!
print(f"Realiseret: ${realized:.2f}")
print(f"Flydende: ${floating:.2f}")
```

**Faldgrube 2: At forvente None i stedet for 0**
```python
# Returnerer 0.0 hvis ingen handler, ikke None
profit = await sugar.get_profit_today()

if profit:  # 0.0 er falsy, men gyldig
    print("Lavede fortjeneste/tab")
```

**Løsning:** Sammenlign eksplicit
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"Fortjeneste: ${profit:.2f}")
elif profit < 0:
    print(f"Tab: ${abs(profit):.2f}")
else:
    print("Ingen handler eller breakeven")
```

**Faldgrube 3: Ikke at tage højde for commission/swap**
```python
# get_profit() summerer kun order.profit-feltet
# Fratrækker ikke commission og swap separat
profit = await sugar.get_profit_today()
# Dette er bruttofortjeneste, ikke netto
```

**Løsning:** Brug get_daily_stats for en opdeling
```python
stats = await sugar.get_daily_stats()
print(f"Bruttofortjeneste: ${stats.total_profit:.2f}")
print(f"Commission: ${stats.total_commission:.2f}")
print(f"Swap: ${stats.total_swap:.2f}")
print(f"Nettofortjeneste: ${stats.net_profit:.2f}")
```

---

## Pro-tips

**Tip 1: Dagligt fortjenestemål**
```python
# Sæt et dagligt fortjenestemål
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"Mål nået: ${profit:.2f}")

    # Stop handel for dagen
    await sugar.close_all_positions()
```

**Tip 2: Sammenlign i dag mod i går**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"I dag: ${today:.2f}")
print(f"I går: ${yesterday:.2f}")
print(f"Ændring: ${change:+.2f}")
```

**Tip 3: Fortjeneste pr. ugedag**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """Beregn gennemsnitlig fortjeneste pr. ugedag."""
    from collections import defaultdict

    # Hent sidste måneds data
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
            print(f"{day}: ${avg:.2f} gns.")
```

---

## 📚 Se også

- [get_deals](get_deals.md) - Hent historiske handler (positioner)
- [get_daily_stats](get_daily_stats.md) - Omfattende daglig statistik med commission/swap
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Flydende fortjeneste (åbne positioner)
