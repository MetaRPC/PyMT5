# Dagelijkse statistieken ophalen (`get_daily_stats`)

> **Sugar-methode:** retourneert uitgebreide handelsstatistieken voor een specifieke dag.

**API-informatie:**

* **Methode:** `sugar.get_daily_stats(target_date)`
* **Retourneert:** `DailyStats`-dataclass met volledige statistieken
* **Laag:** HIGH (MT5Sugar)

---

## Handtekening van de methode

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 Invoerparameters

| Parameter | Type | Vereist | Standaard | Beschrijving |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | Nee | `None` | Datum waarvoor statistieken worden opgehaald (None = vandaag) |

---

## Retourwaarde

`DailyStats`-dataclass met de volgende velden:

| Veld | Type | Beschrijving |
|-------|------|-------------|
| `date` | `date` | De datum van deze statistieken |
| `deals_count` | `int` | Aantal gesloten posities |
| `profit` | `float` | Totale bruto winst/verlies |
| `commission` | `float` | Totaal betaalde commissie |
| `swap` | `float` | Totale swap (rollover) |
| `volume` | `float` | Totaal verhandeld volume in lots |

**Berekend veld:**

- `net_profit = profit + commission + swap` (handmatig berekenen)

---

## 🏛️ Essentiële begrippen

**Wat het doet:**

- Haalt alle gesloten posities voor de opgegeven dag op
- Berekent uitgebreide statistieken
- Retourneert een gestructureerd DailyStats-object
- Bevat een uitsplitsing van commissie en swap

**Belangrijkste gedrag:**

- Gebruikt standaard vandaag als er geen datum is opgegeven
- Haalt maximaal 10.000 posities op
- Commissie is meestal negatief
- Swap kan positief of negatief zijn
- Retourneert statistieken ook als er geen deals zijn (alles nul)

---

## ⚡ Onder de motorkap

```
MT5Sugar.get_daily_stats()
    ↓ converteert de datum naar een datetime-bereik
    ↓ roept aan
MT5Service.get_positions_history()
    ↓ doorloopt de posities
    ↓ telt profit, commission, swap, volume op
    ↓ retourneert de DailyStats-dataclass
```

**Aanroepketen:**

1. Sugar converteert de datum naar een datetime-bereik (00:00:00 tot 23:59:59)
2. Sugar roept Service.get_positions_history() aan voor de dag
3. Sugar doorloopt history_positions
4. Sugar telt op: profit, commission, swap, volume
5. Retourneert de DailyStats-dataclass met de resultaten

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## Wanneer te gebruiken

**Gebruik `get_daily_stats()` wanneer:**

- Je een volledige dagelijkse uitsplitsing nodig hebt
- Je commissiekosten bijhoudt
- Je de nettowinst na kosten analyseert
- Voor dagelijkse prestatierapporten
- Voor volumeanalyse

**Gebruik het niet wanneer:**

- Je alleen de brutowinst nodig hebt (gebruik `get_profit()`)
- Je dealdetails nodig hebt (gebruik `get_deals()`)
- Je statistieken over meerdere dagen nodig hebt (roep meerdere keren aan)

---

## 🔗 Voorbeelden

### Voorbeeld 1: volledige statistieken van vandaag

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

    # Haal de statistieken van vandaag op
    stats = await sugar.get_daily_stats()

    # Bereken de nettowinst
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"Dagrapport voor {stats.date}:")
    print(f"  Trades: {stats.deals_count}")
    print(f"  Volume: {stats.volume} lots")
    print(f"  Brutowinst: ${stats.profit:.2f}")
    print(f"  Commissie: ${stats.commission:.2f}")
    print(f"  Swap: ${stats.swap:.2f}")
    print(f"  Nettowinst: ${net_profit:.2f}")

# Uitvoer:
# Dagrapport voor 2026-02-03:
#   Trades: 12
#   Volume: 1.5 lots
#   Brutowinst: $180.50
#   Commissie: $-15.30
#   Swap: $-2.10
#   Nettowinst: $163.10
```

### Voorbeeld 2: meerdere dagen vergelijken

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

    # Haal de laatste 5 dagen op
    print("Prestatie van de laatste 5 dagen:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: {stats.deals_count} trades, "
              f"${net:+.2f} netto P&L")

# Uitvoer:
# Prestatie van de laatste 5 dagen:
# 2026-02-03: 12 trades, $+163.10 netto P&L
# 2026-02-02: 8 trades, $-45.20 netto P&L
# 2026-02-01: 15 trades, $+220.50 netto P&L
```

### Voorbeeld 3: kostenanalyse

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
        # Bereken de kosten per trade
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"Kostenanalyse:")
        print(f"  Gemiddelde commissie per trade: ${avg_commission:.2f}")
        print(f"  Totale handelskosten: ${total_costs:.2f}")
        print(f"  Kosten als % van de brutowinst: {costs_pct:.1f}%")
```

---

## Veelgemaakte fouten

**Fout 1: vergeten dat commissie negatief is**
```python
stats = await sugar.get_daily_stats()

# FOUT: commissie is al negatief, trek deze niet nogmaals af
net_profit = stats.profit - stats.commission  # FOUT!

# CORRECT: commissie is negatief, dus tel deze op
net_profit = stats.profit + stats.commission  # GOED
```

**Fout 2: deals_count niet controleren**
```python
stats = await sugar.get_daily_stats()

# Gemiddelde berekenen zonder op nul te controleren
avg_profit = stats.profit / stats.deals_count  # ZeroDivisionError als er geen deals zijn
```

**Oplossing:** controleer altijd eerst deals_count
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**Fout 3: verwachten dat er historische gegevens bestaan**
```python
# Een datum opvragen van vóór het bestaan van de account
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# Retourneert alles nul, geen fout
```

**Oplossing:** controleer of er gegevens bestaan
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("Geen trades op deze datum")
```

---

## Pro-tips

**Tip 1: hulpfunctie om de nettowinst te berekenen**
```python
def calculate_net(stats):
    """Bereken de nettowinst uit DailyStats."""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"Nettowinst: ${net:.2f}")
```

**Tip 2: weekoverzicht**
```python
from datetime import date, timedelta

async def weekly_summary():
    """Aggregeer de wekelijkse statistieken."""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # Haal de laatste 7 dagen op
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print(f"Weekoverzicht:")
    print(f"  Totaal aantal trades: {total_deals}")
    print(f"  Totaal volume: {total_volume} lots")
    print(f"  Nettowinst: ${net_profit:.2f}")
```

**Tip 3: profit factor berekenen**
```python
async def profit_factor():
    """Bereken de profit factor (brutowinst / brutoverlies)."""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # Haal deze maand op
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
        print("Geen verlieslatende trades")
```

---

## 📚 Zie ook

- [get_deals](get_deals.md) - Historische deals ophalen
- [get_profit](get_profit.md) - Brutowinst over een periode ophalen
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Floating winst
