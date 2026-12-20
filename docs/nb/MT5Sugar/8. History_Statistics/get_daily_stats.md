# Hent dagsstatistikk (`get_daily_stats`)

> **Sugar-metode:** returnerer fullstendig handelsstatistikk for en bestemt dag.

**API-informasjon:**

* **Metode:** `sugar.get_daily_stats(target_date)`
* **Returverdi:** `DailyStats`-dataclass med fullstendig statistikk
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 Inndataparametere

| Parameter | Type | Påkrevd | Standard | Beskrivelse |
|-----------|------|---------|----------|-------------|
| `target_date` | `Optional[date]` | Nei | `None` | Datoen du vil hente statistikk for (None = i dag) |

---

## Returverdi

`DailyStats`-dataclass med følgende felt:

| Felt | Type | Beskrivelse |
|-------|------|-------------|
| `date` | `date` | Datoen statistikken gjelder |
| `deals_count` | `int` | Antall lukkede posisjoner |
| `profit` | `float` | Samlet brutto gevinst/tap |
| `commission` | `float` | Samlet betalt provisjon |
| `swap` | `float` | Samlet swap (rollover) |
| `volume` | `float` | Samlet handelsvolum i lot |

**Beregnet felt:**

- `net_profit = profit + commission + swap` (beregn manuelt)

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Henter alle lukkede posisjoner for den angitte dagen
- Beregner fullstendig statistikk
- Returnerer et strukturert DailyStats-objekt
- Inkluderer oppdeling av provisjon og swap

**Viktig oppførsel:**

- Bruker i dag som standard hvis ingen dato er angitt
- Henter opptil 10 000 posisjoner
- Provisjon er vanligvis negativ
- Swap kan være positiv eller negativ
- Returnerer statistikk selv om det ikke finnes handler (alle verdier er null)

---

## ⚡ Under panseret

```
MT5Sugar.get_daily_stats()
    ↓ converts date to datetime range
    ↓ calls
MT5Service.get_positions_history()
    ↓ iterates positions
    ↓ sums profit, commission, swap, volume
    ↓ returns DailyStats dataclass
```

**Kallkjede:**

1. Sugar konverterer datoen til et datetime-intervall (00:00:00 til 23:59:59)
2. Sugar kaller Service.get_positions_history() for dagen
3. Sugar går gjennom history_positions
4. Sugar summerer: profit, commission, swap, volume
5. Returnerer DailyStats-dataclass med resultatene

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## Når du bruker den

**Bruk `get_daily_stats()` når:**

- du trenger fullstendig dagsoppdeling
- du følger med på provisjonskostnader
- du analyserer netto gevinst etter gebyrer
- du lager daglige resultatrapporter
- du analyserer volum

**Ikke bruk den når:**

- du bare trenger brutto gevinst (bruk `get_profit()`)
- du trenger detaljer om handler (bruk `get_deals()`)
- du trenger statistikk over flere dager (kall flere ganger)

---

## 🔗 Eksempler

### Eksempel 1: fullstendig statistikk for i dag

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

    # Hent statistikk for i dag
    stats = await sugar.get_daily_stats()

    # Beregn netto gevinst
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"Dagsrapport for {stats.date}:")
    print(f"  Handler: {stats.deals_count}")
    print(f"  Volum: {stats.volume} lot")
    print(f"  Brutto gevinst: ${stats.profit:.2f}")
    print(f"  Provisjon: ${stats.commission:.2f}")
    print(f"  Swap: ${stats.swap:.2f}")
    print(f"  Netto gevinst: ${net_profit:.2f}")

# Utdata:
# Dagsrapport for 2026-02-03:
#   Handler: 12
#   Volum: 1.5 lot
#   Brutto gevinst: $180.50
#   Provisjon: $-15.30
#   Swap: $-2.10
#   Netto gevinst: $163.10
```

### Eksempel 2: sammenlign flere dager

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

    # Hent de siste 5 dagene
    print("Resultat de siste 5 dagene:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: {stats.deals_count} handler, "
              f"${net:+.2f} netto P&L")

# Utdata:
# Resultat de siste 5 dagene:
# 2026-02-03: 12 handler, $+163.10 netto P&L
# 2026-02-02: 8 handler, $-45.20 netto P&L
# 2026-02-01: 15 handler, $+220.50 netto P&L
```

### Eksempel 3: kostnadsanalyse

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
        # Beregn kostnader per handel
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"Kostnadsanalyse:")
        print(f"  Gjennomsnittlig provisjon per handel: ${avg_commission:.2f}")
        print(f"  Samlede handelskostnader: ${total_costs:.2f}")
        print(f"  Kostnader som % av brutto gevinst: {costs_pct:.1f}%")
```

---

## Vanlige feil

**Feil 1: glemme at provisjon er negativ**
```python
stats = await sugar.get_daily_stats()

# FEIL: Provisjon er allerede negativ, ikke trekk den fra på nytt
net_profit = stats.profit - stats.commission  # FEIL!

# RIKTIG: Provisjon er negativ, så legg den til
net_profit = stats.profit + stats.commission  # RIKTIG
```

**Feil 2: ikke sjekke deals_count**
```python
stats = await sugar.get_daily_stats()

# Beregner gjennomsnitt uten å sjekke for null
avg_profit = stats.profit / stats.deals_count  # ZeroDivisionError hvis ingen handler
```

**Løsning:** sjekk alltid deals_count først
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**Feil 3: forvente at historiske data finnes**
```python
# Spør etter en dato før kontoen fantes
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# Returnerer bare nuller, ikke en feil
```

**Løsning:** sjekk om data finnes
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("Ingen handler på denne datoen")
```

---

## Tips

**Tips 1: hjelpefunksjon for netto gevinst**
```python
def calculate_net(stats):
    """Beregn netto gevinst fra DailyStats."""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"Netto gevinst: ${net:.2f}")
```

**Tips 2: ukentlig oppsummering**
```python
from datetime import date, timedelta

async def weekly_summary():
    """Aggreger ukentlig statistikk."""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # Hent de siste 7 dagene
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print(f"Ukentlig oppsummering:")
    print(f"  Totalt antall handler: {total_deals}")
    print(f"  Totalt volum: {total_volume} lot")
    print(f"  Netto gevinst: ${net_profit:.2f}")
```

**Tips 3: beregn profit factor**
```python
async def profit_factor():
    """Beregn profit factor (brutto gevinst / brutto tap)."""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # Hent denne måneden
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
        print(f"Profit factor: {pf:.2f}")
    else:
        print("Ingen tapende handler")
```

---

## 📚 Se også

- [get_deals](get_deals.md) — hent historiske handler
- [get_profit](get_profit.md) — hent brutto gevinst for en periode
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) — flytende gevinst
