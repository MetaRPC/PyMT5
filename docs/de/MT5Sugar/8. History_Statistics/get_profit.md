# Historischen Gewinn abrufen (`get_profit`)

> **Sugar-Methode:** Berechnet den gesamten realisierten Gewinn/Verlust für einen bestimmten Zeitraum.

**API-Informationen:**

* **Methode:** `sugar.get_profit(period, from_date, to_date)`
* **Gibt zurück:** Gesamtgewinn als float
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
```

---

## 🔽 Eingabeparameter

| Parameter | Typ | Erforderlich | Standard | Beschreibung |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | Nein | `Period.TODAY` | Zeitraum-Enum (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | Nein | `None` | Startdatum (erforderlich, wenn period=CUSTOM) |
| `to_date` | `Optional[date]` | Nein | `None` | Enddatum (erforderlich, wenn period=CUSTOM) |

---

## Rückgabewert

| Typ | Beschreibung |
|------|-------------|
| `float` | gesamter realisierter Gewinn/Verlust in Kontowährung (positiv = Gewinn, negativ = Verlust) |

---

## 🏛️ Grundlagen

**Was sie tut:**

- Ruft geschlossene Positionen für den Zeitraum ab
- Summiert das Feld profit über alle Deals
- Gibt den gesamten realisierten G/V zurück
- Gibt 0.0 zurück, falls keine Deals vorhanden sind

**Wichtige Verhaltensweisen:**

- Nur geschlossene Positionen (realisierter Gewinn)
- Schließt sowohl Gewinne als auch Verluste ein
- Zieht KEINE Kommission/Swap ab (verwenden Sie `get_daily_stats` für den Nettowert)
- Gibt 0.0 zurück, falls keine Deals vorhanden sind (nicht None)

---

## ⚡ Unter der Haube

```
MT5Sugar.get_profit()
    ↓ calls
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ sums order.profit for all deals
    ↓ returns total
```

**Aufrufkette:**

1. Sugar ruft get_deals() auf, um die Positionen abzurufen
2. Sugar summiert das Feld order.profit über alle Positionen
3. Gibt die Gesamtsumme zurück

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- Ruft get_deals auf: `src/pymt5/mt5_sugar.py:1437`

---

## Komfortmethoden

Alle diese Methoden rufen intern `get_profit()` mit unterschiedlichen Zeiträumen auf:

```python
# Gewinn von heute
profit = await sugar.get_profit_today()
# Entspricht: await sugar.get_profit(Period.TODAY)

# Gewinn dieser Woche (Montag bis heute)
profit = await sugar.get_profit_this_week()
# Entspricht: await sugar.get_profit(Period.THIS_WEEK)

# Gewinn dieses Monats
profit = await sugar.get_profit_this_month()
# Entspricht: await sugar.get_profit(Period.THIS_MONTH)

# Benutzerdefinierter Datumsbereich
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Wann zu verwenden

**Verwenden Sie `get_profit()`, wenn:**

- Sie eine schnelle Gewinnprüfung für einen Zeitraum benötigen
- Sie die tägliche/wöchentliche/monatliche Performance verfolgen
- Sie die Profitabilität über Zeiträume hinweg vergleichen
- Sie Performance-Berichte erstellen

**Nicht verwenden, wenn:**

- Sie Deal-Details benötigen (verwenden Sie `get_deals()`)
- Sie eine Aufschlüsselung nach Kommission/Swap benötigen (verwenden Sie `get_daily_stats()`)
- Sie den schwebenden Gewinn benötigen (verwenden Sie `get_total_profit()`)

---

## 🔗 Beispiele

### Beispiel 1: Performance von heute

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

    # Gewinn von heute abrufen
    profit = await sugar.get_profit(Period.TODAY)
    # Oder: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"Heutiger Gewinn: ${profit:.2f}")
    elif profit < 0:
        print(f"Heutiger Verlust: ${abs(profit):.2f}")
    else:
        print("Breakeven oder keine Trades heute")

# Ausgabe:
# Today's profit: $125.50
```

### Beispiel 2: Wöchentliche Fortschrittsverfolgung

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

    # Gewinn dieser Woche abrufen
    weekly = await sugar.get_profit_this_week()

    # Kontostand abrufen, um den Prozentsatz zu berechnen
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"Performance dieser Woche:")
    print(f"  Gewinn: ${weekly:.2f}")
    print(f"  Rendite: {weekly_pct:+.2f}%")
```

### Beispiel 3: Monatsvergleich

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

    # Die letzten 3 Monate vergleichen
    months = [
        ("January", date(2024, 1, 1), date(2024, 1, 31)),
        ("February", date(2024, 2, 1), date(2024, 2, 29)),
        ("March", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("Monatliche Performance:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")

# Ausgabe:
# Monthly Performance:
#   January: $+250.30
#   February: $-45.20
#   March: $+180.50
```

---

## Häufige Fallstricke

**Fallstrick 1: Verwechslung mit dem schwebenden Gewinn**
```python
# get_profit() = REALISIERTER Gewinn (geschlossene Positionen)
realized = await sugar.get_profit_today()

# get_total_profit() = SCHWEBENDER Gewinn (offene Positionen)
floating = await sugar.get_total_profit()

# Das sind verschiedene Dinge!
print(f"Realisiert: ${realized:.2f}")
print(f"Schwebend: ${floating:.2f}")
```

**Fallstrick 2: None statt 0 erwarten**
```python
# Gibt 0.0 zurück, wenn keine Trades vorhanden sind, nicht None
profit = await sugar.get_profit_today()

if profit:  # 0.0 ist falsy, aber gültig
    print("Gewinn/Verlust erzielt")
```

**Lösung:** Explizit vergleichen
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"Gewinn: ${profit:.2f}")
elif profit < 0:
    print(f"Verlust: ${abs(profit):.2f}")
else:
    print("Keine Trades oder Breakeven")
```

**Fallstrick 3: Kommission/Swap nicht berücksichtigen**
```python
# get_profit() summiert nur das Feld order.profit
# Zieht Kommission und Swap nicht separat ab
profit = await sugar.get_profit_today()
# Dies ist der Brutto-Gewinn, nicht der Netto-Gewinn
```

**Lösung:** Verwenden Sie get_daily_stats für die Aufschlüsselung
```python
stats = await sugar.get_daily_stats()
print(f"Bruttogewinn: ${stats.total_profit:.2f}")
print(f"Provision: ${stats.total_commission:.2f}")
print(f"Swap: ${stats.total_swap:.2f}")
print(f"Nettogewinn: ${stats.net_profit:.2f}")
```

---

## Profi-Tipps

**Tipp 1: Tägliches Gewinnziel**
```python
# Tägliches Gewinnziel festlegen
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"Ziel erreicht: ${profit:.2f}")

    # Den Handel für den Tag beenden
    await sugar.close_all_positions()
```

**Tipp 2: Heute mit gestern vergleichen**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"Heute: ${today:.2f}")
print(f"Gestern: ${yesterday:.2f}")
print(f"Änderung: ${change:+.2f}")
```

**Tipp 3: Gewinn nach Wochentag**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """Calculate average profit by day of week."""
    from collections import defaultdict

    # Daten des letzten Monats abrufen
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.time_open.weekday()  # 0=Mo, 6=So
        by_weekday[weekday].append(deal.profit)

    days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day}: ${avg:.2f} Durchschn.")
```

---

## 📚 Siehe auch

- [get_deals](get_deals.md) - Historische Deals (Positionen) abrufen
- [get_daily_stats](get_daily_stats.md) - Umfassende Tagesstatistik mit Kommission/Swap
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Schwebender Gewinn (offene Positionen)
