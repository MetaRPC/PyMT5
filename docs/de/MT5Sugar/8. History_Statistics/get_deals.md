# Historische Deals abrufen (`get_deals`)

> **Sugar-Methode:** Ruft geschlossene Positionen (Deals) für einen bestimmten Zeitraum ab.

**API-Informationen:**

* **Methode:** `sugar.get_deals(period, from_date, to_date)`
* **Gibt zurück:** Liste von Objekten geschlossener Positionen
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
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
| `List` | Liste von Objekten geschlossener Positionen (leere Liste, falls keine Deals vorhanden) |

---

## 🏛️ Grundlagen

**Was sie tut:**

- Ruft geschlossene Positionen aus der Historie ab
- Unterstützt vordefinierte Zeiträume über das Period-Enum
- Gibt vollständige Positionsdetails zurück (ticket, symbol, profit, commission, swap usw.)
- Ruft bis zu 10.000 Positionen pro Anfrage ab

**Wichtige Verhaltensweisen:**

- Verwendet positions_history (enthält profit/commission/swap)
- Aufsteigend nach Eröffnungszeit sortiert
- Gibt eine leere Liste zurück, falls keine Deals vorhanden sind
- Der Zeitraum CUSTOM erfordert from_date und to_date

---

## ⚡ Unter der Haube

```
MT5Sugar.get_deals()
    ↓ converts period to datetime range
MT5Sugar._get_period_range()
    ↓ calls
MT5Service.get_positions_history()
    ↓ calls
MT5Account.positions_history()
    ↓ gRPC protobuf
AccountHelperService.PositionsHistory()
    ↓ MT5 Terminal
```

**Aufrufkette:**

1. Sugar konvertiert das Period-Enum in einen datetime-Bereich
2. Sugar ruft Service.get_positions_history() mit dem Datumsbereich auf
3. Service leitet an Account.positions_history() weiter
4. Account sendet die gRPC-Anfrage an das Terminal
5. Gibt die Liste der history_positions zurück (bis zu 10.000)

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## Komfortmethoden

Alle diese Methoden rufen intern `get_deals()` mit unterschiedlichen Zeiträumen auf:

```python
# Deals von heute
deals = await sugar.get_deals_today()
# Entspricht: await sugar.get_deals(Period.TODAY)

# Deals von gestern
deals = await sugar.get_deals_yesterday()
# Entspricht: await sugar.get_deals(Period.YESTERDAY)

# Deals dieser Woche (Montag bis heute)
deals = await sugar.get_deals_this_week()
# Entspricht: await sugar.get_deals(Period.THIS_WEEK)

# Deals dieses Monats
deals = await sugar.get_deals_this_month()
# Entspricht: await sugar.get_deals(Period.THIS_MONTH)

# Benutzerdefinierter Datumsbereich
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# Entspricht: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Wann zu verwenden

**Verwenden Sie `get_deals()`, wenn:**

- Sie die Handelshistorie analysieren
- Sie Statistiken berechnen (Trefferquote, durchschnittlicher Gewinn usw.)
- Sie vergangene Trades überprüfen
- Sie ein Handelsjournal führen

**Nicht verwenden, wenn:**

- Sie nur die Gesamtsumme des Gewinns benötigen (verwenden Sie `get_profit()`)
- Sie die aktuellen offenen Positionen benötigen (verwenden Sie `get_open_positions()`)
- Sie Echtzeitdaten benötigen (dies sind historische Daten)

---

## 🔗 Beispiele

### Beispiel 1: Deals von heute

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def todays_deals():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Deals von heute abrufen
    deals = await sugar.get_deals(Period.TODAY)
    # Oder: deals = await sugar.get_deals_today()

    print(f"Heutige Deals: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lots, "
              f"Gewinn: ${deal.profit:.2f}")

# Ausgabe:
# Today's deals: 5
# #123456: EURUSD 0.1 lots, Profit: $12.50
# #123457: GBPUSD 0.05 lots, Profit: -$3.20
```

### Beispiel 2: Performance dieser Woche

```python
from datetime import date

async def weekly_performance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Deals dieser Woche abrufen
    deals = await sugar.get_deals_this_week()

    if deals:
        # Statistiken berechnen
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print(f"Performance dieser Woche:")
        print(f"  Trades gesamt: {total_trades}")
        print(f"  Trefferquote: {win_rate:.1f}%")
        print(f"  Gesamt-P&L: ${total_profit:.2f}")
```

### Beispiel 3: Analyse eines benutzerdefinierten Datumsbereichs

```python
from datetime import date

async def january_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Deals vom Januar 2024 abrufen
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # Oder: deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # Analyse nach Symbol
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("Januar 2024 nach Symbol:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: {len(symbol_deals)} Trades, ${profit:.2f}")
```

---

## Häufige Fallstricke

**Fallstrick 1: Fehlende from_date/to_date beim Zeitraum CUSTOM**
```python
# FEHLER: CUSTOM erfordert Datumsangaben
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```

**Lösung:** Geben Sie für CUSTOM immer Datumsangaben an
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**Fallstrick 2: Annehmen, dass die Liste nie leer ist**
```python
# FEHLER: stürzt ab, wenn keine Deals vorhanden sind
deals = await sugar.get_deals_today()
first_deal = deals[0]  # IndexError, wenn leer
```

**Lösung:** Prüfen Sie, ob die Liste leer ist
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("Keine Deals heute")
```

**Fallstrick 3: Überschreiten des Limits von 10.000 Positionen**
```python
# Deals für ein ganzes Jahr abrufen
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# Gibt maximal 10.000 Positionen zurück
```

**Lösung:** Teilen Sie große Datumsbereiche auf
```python
# Deals für große Bereiche Monat für Monat abrufen
from datetime import date, timedelta

all_deals = []
start = date(2023, 1, 1)
end = date(2023, 12, 31)

current = start
while current <= end:
    month_end = min(current.replace(day=28) + timedelta(days=4), end)
    month_end = month_end.replace(day=1) - timedelta(days=1)

    deals = await sugar.get_deals(Period.CUSTOM, current, month_end)
    all_deals.extend(deals)

    current = month_end + timedelta(days=1)
```

---

## Profi-Tipps

**Tipp 1: Trefferquote berechnen**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"Trefferquote: {win_rate:.1f}%")
```

**Tipp 2: Besten/schlechtesten Trade finden**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"Bester Trade: #{best.ticket} ${best.profit:.2f}")
    print(f"Schlechtester Trade: #{worst.ticket} ${worst.profit:.2f}")
```

**Tipp 3: Durchschnittlicher Gewinn pro Trade**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"Durchschnitt pro Trade: ${avg_profit:.2f}")
```

---

## 📚 Siehe auch

- [get_profit](get_profit.md) - Gesamtgewinn für einen Zeitraum abrufen
- [get_daily_stats](get_daily_stats.md) - Umfassende Tagesstatistik
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) - Aktuelle Positionen
