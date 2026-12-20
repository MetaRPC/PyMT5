# Hent daglig statistik (`get_daily_stats`)

> **Sugar-metode:** Returnerer omfattende handelsstatistik for en bestemt dag.

**API-information:**

* **Metode:** `sugar.get_daily_stats(target_date)`
* **Returnerer:** `DailyStats`-dataclass med komplet statistik
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 Input-parametre

| Parameter | Type | Påkrævet | Standard | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | Nej | `None` | Dato at hente statistik for (None = i dag) |

---

## Returværdi

`DailyStats`-dataclass med følgende felter:

| Felt | Type | Beskrivelse |
|-------|------|-------------|
| `date` | `date` | Datoen for denne statistik |
| `deals_count` | `int` | Antal lukkede positioner |
| `profit` | `float` | Samlet bruttofortjeneste/tab |
| `commission` | `float` | Samlet betalt commission |
| `swap` | `float` | Samlet swap (rollover) |
| `volume` | `float` | Samlet handlet volumen i lots |

**Beregnet felt:**

- `net_profit = profit + commission + swap` (beregn manuelt)

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Henter alle lukkede positioner for den angivne dag
- Beregner omfattende statistik
- Returnerer et struktureret DailyStats-objekt
- Inkluderer opdeling af commission og swap

**Vigtige adfærdstræk:**

- Bruger som standard i dag, hvis ingen dato angives
- Henter op til 10.000 positioner
- Commission er normalt negativ
- Swap kan være positiv eller negativ
- Returnerer statistik, selv hvis der ingen handler er (alle nuller)

---

## ⚡ Under motorhjelmen

```
MT5Sugar.get_daily_stats()
    ↓ konverterer dato til datetime-interval
    ↓ kalder
MT5Service.get_positions_history()
    ↓ itererer over positioner
    ↓ summerer profit, commission, swap, volume
    ↓ returnerer DailyStats-dataclass
```

**Kaldekæde:**

1. Sugar konverterer dato til datetime-interval (00:00:00 til 23:59:59)
2. Sugar kalder Service.get_positions_history() for dagen
3. Sugar itererer gennem history_positions
4. Sugar summerer: profit, commission, swap, volume
5. Returnerer DailyStats-dataclass med resultaterne

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## Hvornår bruges den

**Brug `get_daily_stats()` når:**

- Du har brug for en komplet daglig opdeling
- Du sporer commission-omkostninger
- Du analyserer nettofortjeneste efter gebyrer
- Daglige performance-rapporter
- Volumenanalyse

**Brug den ikke når:**

- Du kun har brug for bruttofortjeneste (brug `get_profit()`)
- Du har brug for handelsdetaljer (brug `get_deals()`)
- Du har brug for statistik over flere dage (kald flere gange)

---

## 🔗 Eksempler

### Eksempel 1: Dagens komplette statistik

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

    # Hent dagens statistik
    stats = await sugar.get_daily_stats()

    # Beregn nettofortjeneste
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"Daglig rapport for {stats.date}:")
    print(f"  Handler: {stats.deals_count}")
    print(f"  Volumen: {stats.volume} lots")
    print(f"  Bruttofortjeneste: ${stats.profit:.2f}")
    print(f"  Commission: ${stats.commission:.2f}")
    print(f"  Swap: ${stats.swap:.2f}")
    print(f"  Nettofortjeneste: ${net_profit:.2f}")

# Output:
# Daglig rapport for 2026-02-03:
#   Handler: 12
#   Volumen: 1.5 lots
#   Bruttofortjeneste: $180.50
#   Commission: $-15.30
#   Swap: $-2.10
#   Nettofortjeneste: $163.10
```

### Eksempel 2: Sammenlign flere dage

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

    # Hent de sidste 5 dage
    print("Performance for de sidste 5 dage:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: {stats.deals_count} handler, "
              f"${net:+.2f} netto-P&L")

# Output:
# Performance for de sidste 5 dage:
# 2026-02-03: 12 handler, $+163.10 netto-P&L
# 2026-02-02: 8 handler, $-45.20 netto-P&L
# 2026-02-01: 15 handler, $+220.50 netto-P&L
```

### Eksempel 3: Omkostningsanalyse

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
        # Beregn omkostninger pr. handel
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"Omkostningsanalyse:")
        print(f"  Gennemsnitlig commission pr. handel: ${avg_commission:.2f}")
        print(f"  Samlede handelsomkostninger: ${total_costs:.2f}")
        print(f"  Omkostninger som % af bruttofortjeneste: {costs_pct:.1f}%")
```

---

## Almindelige faldgruber

**Faldgrube 1: At glemme at commission er negativ**
```python
stats = await sugar.get_daily_stats()

# FEJL: Commission er allerede negativ, træk ikke fra igen
net_profit = stats.profit - stats.commission  # FORKERT!

# KORREKT: Commission er negativ, så læg den til
net_profit = stats.profit + stats.commission  # RIGTIGT
```

**Faldgrube 2: Ikke at tjekke deals_count**
```python
stats = await sugar.get_daily_stats()

# Beregning af gennemsnit uden at tjekke for nul
avg_profit = stats.profit / stats.deals_count  # ZeroDivisionError hvis ingen handler
```

**Løsning:** Tjek altid deals_count først
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**Faldgrube 3: At forvente, at historiske data findes**
```python
# At spørge efter en dato, før kontoen eksisterede
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# Returnerer alle nuller, ikke en fejl
```

**Løsning:** Tjek, om data findes
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("Ingen handler på denne dato")
```

---

## Pro-tips

**Tip 1: Hjælpefunktion til beregning af nettofortjeneste**
```python
def calculate_net(stats):
    """Beregn nettofortjeneste ud fra DailyStats."""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"Nettofortjeneste: ${net:.2f}")
```

**Tip 2: Ugentlig oversigt**
```python
from datetime import date, timedelta

async def weekly_summary():
    """Aggreger ugentlig statistik."""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # Hent de sidste 7 dage
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print(f"Ugentlig oversigt:")
    print(f"  Samlet antal handler: {total_deals}")
    print(f"  Samlet volumen: {total_volume} lots")
    print(f"  Nettofortjeneste: ${net_profit:.2f}")
```

**Tip 3: Beregning af profit factor**
```python
async def profit_factor():
    """Beregn profit factor (bruttofortjeneste / bruttotab)."""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # Hent denne måned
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
        print("Ingen tabsgivende handler")
```

---

## 📚 Se også

- [get_deals](get_deals.md) - Hent historiske handler
- [get_profit](get_profit.md) - Hent bruttofortjeneste for en periode
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Flydende fortjeneste
