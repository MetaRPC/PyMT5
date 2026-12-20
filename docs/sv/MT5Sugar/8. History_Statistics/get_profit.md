# Hämta historisk vinst (`get_profit`)

> **Sugar-metod:** Beräknar total realiserad vinst/förlust för en angiven tidsperiod.

**API-information:**

* **Metod:** `sugar.get_profit(period, from_date, to_date)`
* **Returnerar:** Total vinst som float
* **Lager:** HIGH (MT5Sugar)

---

## Metodsignatur

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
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
| `float` | Total realiserad vinst/förlust i kontots valuta (positivt = vinst, negativt = förlust) |

---

## 🏛️ Det väsentliga

**Vad den gör:**

- Hämtar stängda positioner för perioden
- Summerar profit-fältet från alla affärer
- Returnerar total realiserad P&L
- Returnerar 0.0 om inga affärer

**Viktiga beteenden:**

- Endast stängda positioner (realiserad vinst)
- Inkluderar både vinster och förluster
- Drar INTE av commission/swap (använd `get_daily_stats` för netto)
- Returnerar 0.0 om inga affärer (inte None)

---

## ⚡ Under huven

```
MT5Sugar.get_profit()
    ↓ anropar
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ summerar order.profit för alla affärer
    ↓ returnerar total
```

**Anropskedja:**

1. Sugar anropar get_deals() för att hämta positioner
2. Sugar summerar order.profit-fältet från alla positioner
3. Returnerar total summa

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- Anropar get_deals: `src/pymt5/mt5_sugar.py:1437`

---

## Bekvämlighetsmetoder

Alla dessa metoder anropar internt `get_profit()` med olika perioder:

```python
# Dagens vinst
profit = await sugar.get_profit_today()
# Samma som: await sugar.get_profit(Period.TODAY)

# Denna veckas vinst (måndag till idag)
profit = await sugar.get_profit_this_week()
# Samma som: await sugar.get_profit(Period.THIS_WEEK)

# Denna månads vinst
profit = await sugar.get_profit_this_month()
# Samma som: await sugar.get_profit(Period.THIS_MONTH)

# Anpassat datumintervall
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## När den ska användas

**Använd `get_profit()` när:**

- Snabb vinstkontroll för en period
- Daglig/veckovis/månatlig prestandaspårning
- Jämförelse av lönsamhet över perioder
- Prestandarapporter

**Använd den inte när:**

- Du behöver affärsdetaljer (använd `get_deals()`)
- Du behöver uppdelning av commission/swap (använd `get_daily_stats()`)
- Du behöver flytande vinst (använd `get_total_profit()`)

---

## 🔗 Exempel

### Exempel 1: Dagens prestanda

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

    # Hämta dagens vinst
    profit = await sugar.get_profit(Period.TODAY)
    # Eller: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"Dagens vinst: ${profit:.2f}")
    elif profit < 0:
        print(f"Dagens förlust: ${abs(profit):.2f}")
    else:
        print("Nollresultat eller inga affärer idag")

# Output:
# Dagens vinst: $125.50
```

### Exempel 2: Veckovis förloppsspårning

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

    # Hämta denna veckas vinst
    weekly = await sugar.get_profit_this_week()

    # Hämta saldo för att beräkna procent
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"Denna veckas prestanda:")
    print(f"  Vinst: ${weekly:.2f}")
    print(f"  Avkastning: {weekly_pct:+.2f}%")
```

### Exempel 3: Månatlig jämförelse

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

    # Jämför de senaste 3 månaderna
    months = [
        ("Januari", date(2024, 1, 1), date(2024, 1, 31)),
        ("Februari", date(2024, 2, 1), date(2024, 2, 29)),
        ("Mars", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("Månatlig prestanda:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")

# Output:
# Månatlig prestanda:
#   Januari: $+250.30
#   Februari: $-45.20
#   Mars: $+180.50
```

---

## Vanliga fallgropar

**Fallgrop 1: Att förväxla med flytande vinst**
```python
# get_profit() = REALISERAD vinst (stängda positioner)
realized = await sugar.get_profit_today()

# get_total_profit() = FLYTANDE vinst (öppna positioner)
floating = await sugar.get_total_profit()

# De är olika!
print(f"Realiserad: ${realized:.2f}")
print(f"Flytande: ${floating:.2f}")
```

**Fallgrop 2: Att förvänta sig None istället för 0**
```python
# Returnerar 0.0 om inga affärer, inte None
profit = await sugar.get_profit_today()

if profit:  # 0.0 är falsy, men giltigt
    print("Gjorde vinst/förlust")
```

**Lösning:** Jämför explicit
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"Vinst: ${profit:.2f}")
elif profit < 0:
    print(f"Förlust: ${abs(profit):.2f}")
else:
    print("Inga affärer eller nollresultat")
```

**Fallgrop 3: Att inte ta hänsyn till commission/swap**
```python
# get_profit() summerar bara order.profit-fältet
# Drar inte av commission och swap separat
profit = await sugar.get_profit_today()
# Detta är bruttovinst, inte netto
```

**Lösning:** Använd get_daily_stats för uppdelning
```python
stats = await sugar.get_daily_stats()
print(f"Bruttovinst: ${stats.total_profit:.2f}")
print(f"Kommission: ${stats.total_commission:.2f}")
print(f"Swap: ${stats.total_swap:.2f}")
print(f"Nettovinst: ${stats.net_profit:.2f}")
```

---

## Proffstips

**Tips 1: Dagligt vinstmål**
```python
# Sätt ett dagligt vinstmål
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"Mål uppnått: ${profit:.2f}")

    # Sluta handla för dagen
    await sugar.close_all_positions()
```

**Tips 2: Jämför idag med igår**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"Idag: ${today:.2f}")
print(f"Igår: ${yesterday:.2f}")
print(f"Förändring: ${change:+.2f}")
```

**Tips 3: Vinst per veckodag**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """Beräkna genomsnittlig vinst per veckodag."""
    from collections import defaultdict

    # Hämta förra månadens data
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.time_open.weekday()  # 0=Mån, 6=Sön
        by_weekday[weekday].append(deal.profit)

    days = ['Mån', 'Tis', 'Ons', 'Tor', 'Fre', 'Lör', 'Sön']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day}: ${avg:.2f} snitt")
```

---

## 📚 Se även

- [get_deals](get_deals.md) - Hämta historiska affärer (positioner)
- [get_daily_stats](get_daily_stats.md) - Omfattande daglig statistik med commission/swap
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Flytande vinst (öppna positioner)
