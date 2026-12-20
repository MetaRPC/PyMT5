# Historische winst ophalen (`get_profit`)

> **Sugar-methode:** berekent de totale gerealiseerde winst/verlies voor een opgegeven tijdsperiode.

**API-informatie:**

* **Methode:** `sugar.get_profit(period, from_date, to_date)`
* **Retourneert:** totale winst als float
* **Laag:** HIGH (MT5Sugar)

---

## Handtekening van de methode

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
```

---

## 🔽 Invoerparameters

| Parameter | Type | Vereist | Standaard | Beschrijving |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | Nee | `Period.TODAY` | Enum met tijdsperiode (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | Nee | `None` | Startdatum (vereist als period=CUSTOM) |
| `to_date` | `Optional[date]` | Nee | `None` | Einddatum (vereist als period=CUSTOM) |

---

## Retourwaarde

| Type | Beschrijving |
|------|-------------|
| `float` | Totale gerealiseerde winst/verlies in de accountvaluta (positief = winst, negatief = verlies) |

---

## 🏛️ Essentiële begrippen

**Wat het doet:**

- Haalt gesloten posities voor de periode op
- Telt het profit-veld van alle deals op
- Retourneert de totale gerealiseerde P&L
- Retourneert 0.0 als er geen deals zijn

**Belangrijkste gedrag:**

- Alleen gesloten posities (gerealiseerde winst)
- Bevat zowel winsten als verliezen
- Trekt GEEN commission/swap af (gebruik `get_daily_stats` voor netto)
- Retourneert 0.0 als er geen deals zijn (niet None)

---

## ⚡ Onder de motorkap

```
MT5Sugar.get_profit()
    ↓ roept aan
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ telt order.profit op voor alle deals
    ↓ retourneert het totaal
```

**Aanroepketen:**

1. Sugar roept get_deals() aan om posities op te halen
2. Sugar telt het order.profit-veld van alle posities op
3. Retourneert de totale som

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- Roept get_deals aan: `src/pymt5/mt5_sugar.py:1437`

---

## Gemaksmethodes

Al deze methodes roepen intern `get_profit()` aan met verschillende perioden:

```python
# Winst van vandaag
profit = await sugar.get_profit_today()
# Hetzelfde als: await sugar.get_profit(Period.TODAY)

# Winst van deze week (maandag tot vandaag)
profit = await sugar.get_profit_this_week()
# Hetzelfde als: await sugar.get_profit(Period.THIS_WEEK)

# Winst van deze maand
profit = await sugar.get_profit_this_month()
# Hetzelfde als: await sugar.get_profit(Period.THIS_MONTH)

# Aangepast datumbereik
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Wanneer te gebruiken

**Gebruik `get_profit()` wanneer:**

- Je snel de winst voor een periode wilt controleren
- Voor dagelijkse/wekelijkse/maandelijkse prestatietracking
- Je de winstgevendheid tussen perioden vergelijkt
- Voor prestatierapporten

**Gebruik het niet wanneer:**

- Je dealdetails nodig hebt (gebruik `get_deals()`)
- Je een uitsplitsing van commission/swap nodig hebt (gebruik `get_daily_stats()`)
- Je de floating winst nodig hebt (gebruik `get_total_profit()`)

---

## 🔗 Voorbeelden

### Voorbeeld 1: prestatie van vandaag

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

    # Haal de winst van vandaag op
    profit = await sugar.get_profit(Period.TODAY)
    # Of: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"Winst van vandaag: ${profit:.2f}")
    elif profit < 0:
        print(f"Verlies van vandaag: ${abs(profit):.2f}")
    else:
        print("Breakeven of geen trades vandaag")

# Uitvoer:
# Winst van vandaag: $125.50
```

### Voorbeeld 2: wekelijkse voortgang bijhouden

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

    # Haal de winst van deze week op
    weekly = await sugar.get_profit_this_week()

    # Haal het saldo op om het percentage te berekenen
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"Prestatie van deze week:")
    print(f"  Winst: ${weekly:.2f}")
    print(f"  Rendement: {weekly_pct:+.2f}%")
```

### Voorbeeld 3: maandelijkse vergelijking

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

    # Vergelijk de laatste 3 maanden
    months = [
        ("Januari", date(2024, 1, 1), date(2024, 1, 31)),
        ("Februari", date(2024, 2, 1), date(2024, 2, 29)),
        ("Maart", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("Maandelijkse prestatie:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")

# Uitvoer:
# Maandelijkse prestatie:
#   Januari: $+250.30
#   Februari: $-45.20
#   Maart: $+180.50
```

---

## Veelgemaakte fouten

**Fout 1: verwarring met floating winst**
```python
# get_profit() = GEREALISEERDE winst (gesloten posities)
realized = await sugar.get_profit_today()

# get_total_profit() = FLOATING winst (open posities)
floating = await sugar.get_total_profit()

# Ze zijn verschillend!
print(f"Gerealiseerd: ${realized:.2f}")
print(f"Floating: ${floating:.2f}")
```

**Fout 2: None verwachten in plaats van 0**
```python
# Retourneert 0.0 als er geen trades zijn, niet None
profit = await sugar.get_profit_today()

if profit:  # 0.0 is falsy, maar geldig
    print("Winst/verlies gemaakt")
```

**Oplossing:** vergelijk expliciet
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"Winst: ${profit:.2f}")
elif profit < 0:
    print(f"Verlies: ${abs(profit):.2f}")
else:
    print("Geen trades of breakeven")
```

**Fout 3: geen rekening houden met commission/swap**
```python
# get_profit() telt alleen het order.profit-veld op
# Trekt commission en swap niet apart af
profit = await sugar.get_profit_today()
# Dit is brutowinst, niet netto
```

**Oplossing:** gebruik get_daily_stats voor de uitsplitsing
```python
stats = await sugar.get_daily_stats()
print(f"Brutowinst: ${stats.total_profit:.2f}")
print(f"Commissie: ${stats.total_commission:.2f}")
print(f"Swap: ${stats.total_swap:.2f}")
print(f"Nettowinst: ${stats.net_profit:.2f}")
```

---

## Pro-tips

**Tip 1: dagelijks winstdoel**
```python
# Stel een dagelijks winstdoel in
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"Doel bereikt: ${profit:.2f}")

    # Stop met handelen voor vandaag
    await sugar.close_all_positions()
```

**Tip 2: vandaag versus gisteren vergelijken**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"Vandaag: ${today:.2f}")
print(f"Gisteren: ${yesterday:.2f}")
print(f"Verandering: ${change:+.2f}")
```

**Tip 3: winst per weekdag**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """Bereken de gemiddelde winst per weekdag."""
    from collections import defaultdict

    # Haal de gegevens van de afgelopen maand op
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.time_open.weekday()  # 0=ma, 6=zo
        by_weekday[weekday].append(deal.profit)

    days = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day}: ${avg:.2f} gem.")
```

---

## 📚 Zie ook

- [get_deals](get_deals.md) - Historische deals (posities) ophalen
- [get_daily_stats](get_daily_stats.md) - Uitgebreide dagelijkse statistieken met commission/swap
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Floating winst (open posities)
