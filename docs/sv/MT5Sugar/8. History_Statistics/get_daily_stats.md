# Hämta daglig statistik (`get_daily_stats`)

> **Sugar-metod:** Returnerar omfattande handelsstatistik för en viss dag.

**API-information:**

* **Metod:** `sugar.get_daily_stats(target_date)`
* **Returnerar:** `DailyStats`-dataklass med fullständig statistik
* **Lager:** HIGH (MT5Sugar)

---

## Metodsignatur

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 Indataparametrar

| Parameter | Typ | Obligatorisk | Standard | Beskrivning |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | Nej | `None` | Datum att hämta statistik för (None = idag) |

---

## Returvärde

`DailyStats`-dataklass med följande fält:

| Fält | Typ | Beskrivning |
|-------|------|-------------|
| `date` | `date` | Datumet för denna statistik |
| `deals_count` | `int` | Antal stängda positioner |
| `profit` | `float` | Total brutto vinst/förlust |
| `commission` | `float` | Total betald kommission |
| `swap` | `float` | Total swap (rollover) |
| `volume` | `float` | Total handlad volym i lots |

**Beräknat fält:**

- `net_profit = profit + commission + swap` (beräknas manuellt)

---

## 🏛️ Det väsentliga

**Vad den gör:**

- Hämtar alla stängda positioner för angiven dag
- Beräknar omfattande statistik
- Returnerar ett strukturerat DailyStats-objekt
- Inkluderar uppdelning av kommission och swap

**Viktiga beteenden:**

- Använder dagens datum som standard om inget datum anges
- Hämtar upp till 10 000 positioner
- Kommission är vanligtvis negativ
- Swap kan vara positiv eller negativ
- Returnerar statistik även om det inte finns några affärer (alla nollor)

---

## ⚡ Under huven

```
MT5Sugar.get_daily_stats()
    ↓ konverterar datum till datetime-intervall
    ↓ anropar
MT5Service.get_positions_history()
    ↓ itererar positioner
    ↓ summerar profit, commission, swap, volume
    ↓ returnerar DailyStats-dataklass
```

**Anropskedja:**

1. Sugar konverterar datum till datetime-intervall (00:00:00 till 23:59:59)
2. Sugar anropar Service.get_positions_history() för dagen
3. Sugar itererar genom history_positions
4. Sugar summerar: profit, commission, swap, volume
5. Returnerar DailyStats-dataklass med resultat

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## När den ska användas

**Använd `get_daily_stats()` när:**

- Du behöver en fullständig daglig uppdelning
- Du spårar kommissionskostnader
- Du analyserar nettovinst efter avgifter
- Dagliga prestandarapporter
- Volymanalys

**Använd den inte när:**

- Du bara behöver bruttovinst (använd `get_profit()`)
- Du behöver affärsdetaljer (använd `get_deals()`)
- Du behöver statistik för flera dagar (anropa flera gånger)

---

## 🔗 Exempel

### Exempel 1: Fullständig statistik för idag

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

    # Hämta dagens statistik
    stats = await sugar.get_daily_stats()

    # Beräkna nettovinst
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"Daglig rapport för {stats.date}:")
    print(f"  Affärer: {stats.deals_count}")
    print(f"  Volym: {stats.volume} lots")
    print(f"  Bruttovinst: ${stats.profit:.2f}")
    print(f"  Kommission: ${stats.commission:.2f}")
    print(f"  Swap: ${stats.swap:.2f}")
    print(f"  Nettovinst: ${net_profit:.2f}")

# Output:
# Daglig rapport för 2026-02-03:
#   Affärer: 12
#   Volym: 1.5 lots
#   Bruttovinst: $180.50
#   Kommission: $-15.30
#   Swap: $-2.10
#   Nettovinst: $163.10
```

### Exempel 2: Jämför flera dagar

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

    # Hämta de senaste 5 dagarna
    print("Prestanda för de senaste 5 dagarna:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: {stats.deals_count} affärer, "
              f"${net:+.2f} netto P&L")

# Output:
# Prestanda för de senaste 5 dagarna:
# 2026-02-03: 12 affärer, $+163.10 netto P&L
# 2026-02-02: 8 affärer, $-45.20 netto P&L
# 2026-02-01: 15 affärer, $+220.50 netto P&L
```

### Exempel 3: Kostnadsanalys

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
        # Beräkna kostnader per affär
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"Kostnadsanalys:")
        print(f"  Genomsnittlig kommission per affär: ${avg_commission:.2f}")
        print(f"  Totala handelskostnader: ${total_costs:.2f}")
        print(f"  Kostnader som % av bruttovinst: {costs_pct:.1f}%")
```

---

## Vanliga fallgropar

**Fallgrop 1: Att glömma att kommission är negativ**
```python
stats = await sugar.get_daily_stats()

# FEL: Kommission är redan negativ, dra inte av den igen
net_profit = stats.profit - stats.commission  # FEL!

# RÄTT: Kommission är negativ, så addera den
net_profit = stats.profit + stats.commission  # RÄTT
```

**Fallgrop 2: Att inte kontrollera deals_count**
```python
stats = await sugar.get_daily_stats()

# Beräkna genomsnitt utan att kontrollera för noll
avg_profit = stats.profit / stats.deals_count  # ZeroDivisionError om inga affärer
```

**Lösning:** Kontrollera alltid deals_count först
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**Fallgrop 3: Att förvänta sig att historiska data finns**
```python
# Begär ett datum innan kontot fanns
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# Returnerar alla nollor, inte ett fel
```

**Lösning:** Kontrollera om data finns
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("Inga affärer detta datum")
```

---

## Proffstips

**Tips 1: Hjälpfunktion för att beräkna nettovinst**
```python
def calculate_net(stats):
    """Beräkna nettovinst från DailyStats."""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"Nettovinst: ${net:.2f}")
```

**Tips 2: Veckosammanfattning**
```python
from datetime import date, timedelta

async def weekly_summary():
    """Aggregera veckostatistik."""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # Hämta de senaste 7 dagarna
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print(f"Veckosammanfattning:")
    print(f"  Totalt antal affärer: {total_deals}")
    print(f"  Total volym: {total_volume} lots")
    print(f"  Nettovinst: ${net_profit:.2f}")
```

**Tips 3: Beräkning av profit factor**
```python
async def profit_factor():
    """Beräkna profit factor (bruttovinst / bruttoförlust)."""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # Hämta denna månad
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
        print("Inga förlustaffärer")
```

---

## 📚 Se även

- [get_deals](get_deals.md) - Hämta historiska affärer
- [get_profit](get_profit.md) - Hämta bruttovinst för period
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Flytande vinst
