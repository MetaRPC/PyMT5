# Tagesstatistik abrufen (`get_daily_stats`)

> **Sugar-Methode:** Gibt umfassende Handelsstatistiken für einen bestimmten Tag zurück.

**API-Informationen:**

* **Methode:** `sugar.get_daily_stats(target_date)`
* **Gibt zurück:** `DailyStats`-Dataclass mit vollständiger Statistik
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 Eingabeparameter

| Parameter | Typ | Erforderlich | Standard | Beschreibung |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | Nein | `None` | Datum, für das die Statistik abgerufen werden soll (None = heute) |

---

## Rückgabewert

`DailyStats`-Dataclass mit den folgenden Feldern:

| Feld | Typ | Beschreibung |
|-------|------|-------------|
| `date` | `date` | Das Datum dieser Statistik |
| `deals_count` | `int` | Anzahl der geschlossenen Positionen |
| `profit` | `float` | Gesamter Bruttogewinn/-verlust |
| `commission` | `float` | Insgesamt gezahlte Kommission |
| `swap` | `float` | Gesamter Swap (Rollover) |
| `volume` | `float` | Gesamtes gehandeltes Volumen in Lots |

**Berechnetes Feld:**

- `net_profit = profit + commission + swap` (manuell berechnen)

---

## 🏛️ Grundlagen

**Was sie tut:**

- Ruft alle geschlossenen Positionen für den angegebenen Tag ab
- Berechnet umfassende Statistiken
- Gibt ein strukturiertes DailyStats-Objekt zurück
- Enthält eine Aufschlüsselung nach Kommission und Swap

**Wichtige Verhaltensweisen:**

- Verwendet standardmäßig den heutigen Tag, wenn kein Datum angegeben ist
- Ruft bis zu 10.000 Positionen ab
- Die Kommission ist in der Regel negativ
- Der Swap kann positiv oder negativ sein
- Gibt auch bei fehlenden Deals Statistiken zurück (alles Nullen)

---

## ⚡ Unter der Haube

```
MT5Sugar.get_daily_stats()
    ↓ converts date to datetime range
    ↓ calls
MT5Service.get_positions_history()
    ↓ iterates positions
    ↓ sums profit, commission, swap, volume
    ↓ returns DailyStats dataclass
```

**Aufrufkette:**

1. Sugar wandelt das Datum in einen datetime-Bereich um (00:00:00 bis 23:59:59)
2. Sugar ruft Service.get_positions_history() für den Tag auf
3. Sugar durchläuft history_positions
4. Sugar summiert: profit, commission, swap, volume
5. Gibt die DailyStats-Dataclass mit den Ergebnissen zurück

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## Wann zu verwenden

**Verwenden Sie `get_daily_stats()`, wenn:**

- Sie eine vollständige tägliche Aufschlüsselung benötigen
- Sie die Kommissionskosten verfolgen
- Sie den Nettogewinn nach Gebühren analysieren
- Berichte zur Tagesperformance
- Volumenanalyse

**Nicht verwenden, wenn:**

- Sie nur den Bruttogewinn benötigen (verwenden Sie `get_profit()`)
- Sie Deal-Details benötigen (verwenden Sie `get_deals()`)
- Sie mehrtägige Statistiken benötigen (mehrfach aufrufen)

---

## 🔗 Beispiele

### Beispiel 1: Vollständige Statistik für heute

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

    # Statistik für heute abrufen
    stats = await sugar.get_daily_stats()

    # Nettogewinn berechnen
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"Tagesbericht für {stats.date}:")
    print(f"  Trades: {stats.deals_count}")
    print(f"  Volumen: {stats.volume} lots")
    print(f"  Bruttogewinn: ${stats.profit:.2f}")
    print(f"  Provision: ${stats.commission:.2f}")
    print(f"  Swap: ${stats.swap:.2f}")
    print(f"  Nettogewinn: ${net_profit:.2f}")

# Ausgabe:
# Daily Report for 2026-02-03:
#   Trades: 12
#   Volume: 1.5 lots
#   Gross Profit: $180.50
#   Commission: $-15.30
#   Swap: $-2.10
#   Net Profit: $163.10
```

### Beispiel 2: Mehrere Tage vergleichen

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

    # Die letzten 5 Tage abrufen
    print("Performance der letzten 5 Tage:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: {stats.deals_count} Trades, "
              f"${net:+.2f} Netto-P&L")

# Ausgabe:
# Last 5 Days Performance:
# 2026-02-03: 12 trades, $+163.10 net P&L
# 2026-02-02: 8 trades, $-45.20 net P&L
# 2026-02-01: 15 trades, $+220.50 net P&L
```

### Beispiel 3: Kostenanalyse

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
        # Kosten pro Trade berechnen
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"Kostenanalyse:")
        print(f"  Durchschnittliche Provision pro Trade: ${avg_commission:.2f}")
        print(f"  Handelskosten gesamt: ${total_costs:.2f}")
        print(f"  Kosten in % des Bruttogewinns: {costs_pct:.1f}%")
```

---

## Häufige Fallstricke

**Fallstrick 1: Vergessen, dass die Kommission negativ ist**
```python
stats = await sugar.get_daily_stats()

# FEHLER: die Kommission ist bereits negativ, nicht erneut abziehen
net_profit = stats.profit - stats.commission  # FALSCH!

# RICHTIG: die Kommission ist negativ, also addieren
net_profit = stats.profit + stats.commission  # RICHTIG
```

**Fallstrick 2: deals_count nicht prüfen**
```python
stats = await sugar.get_daily_stats()

# Durchschnitt berechnen, ohne auf Null zu prüfen
avg_profit = stats.profit / stats.deals_count  # ZeroDivisionError, wenn keine Deals
```

**Lösung:** Prüfen Sie immer zuerst deals_count
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**Fallstrick 3: Erwarten, dass historische Daten existieren**
```python
# Abfrage eines Datums vor Bestehen des Kontos
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# Gibt alles Nullen zurück, keinen Fehler
```

**Lösung:** Prüfen Sie, ob Daten vorhanden sind
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("Keine Trades an diesem Datum")
```

---

## Profi-Tipps

**Tipp 1: Helfer zur Berechnung des Nettogewinns**
```python
def calculate_net(stats):
    """Berechnet den Nettogewinn aus DailyStats."""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"Nettogewinn: ${net:.2f}")
```

**Tipp 2: Wochenzusammenfassung**
```python
from datetime import date, timedelta

async def weekly_summary():
    """Aggregiert die Wochenstatistik."""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # Die letzten 7 Tage abrufen
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print(f"Wöchentliche Zusammenfassung:")
    print(f"  Trades gesamt: {total_deals}")
    print(f"  Gesamtvolumen: {total_volume} lots")
    print(f"  Nettogewinn: ${net_profit:.2f}")
```

**Tipp 3: Berechnung des Profitfaktors**
```python
async def profit_factor():
    """Berechnet den Profitfaktor (Bruttogewinn / Bruttoverlust)."""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # Diesen Monat abrufen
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
        print(f"Profit-Faktor: {pf:.2f}")
    else:
        print("Keine Verlust-Trades")
```

---

## 📚 Siehe auch

- [get_deals](get_deals.md) - Historische Deals abrufen
- [get_profit](get_profit.md) - Bruttogewinn für einen Zeitraum abrufen
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Schwebender Gewinn
