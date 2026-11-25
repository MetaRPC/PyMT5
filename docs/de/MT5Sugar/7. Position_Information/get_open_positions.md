# Alle offenen Positionen abrufen (`get_open_positions`)

> **Sugar-Methode:** Gibt eine Liste aller aktuell offenen Positionen zurück.

**API-Informationen:**

* **Methode:** `sugar.get_open_positions()`
* **Gibt zurück:** Liste von Positionsobjekten
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def get_open_positions(self)
```

---

## 🔽 Eingabeparameter

Keine

---

## Rückgabewert

| Typ | Beschreibung |
|------|-------------|
| `list[PositionInfo]` | Liste aller offenen Positionen (leere Liste, falls keine) |

---

## 🏛️ Grundlagen

**Was sie tut:**

- Ruft alle aktuell offenen Positionen aus dem Terminal ab
- Gibt sie als Python-Liste zurück
- Jede Position enthält vollständige Informationen (ticket, symbol, volume, profit usw.)
- Gibt eine leere Liste zurück, falls keine Positionen offen sind

**Wichtige Verhaltensweisen:**

- Gibt tatsächliche Positionsobjekte zurück (keine Zusammenfassung)
- Die Liste kann leer sein (keine Positionen)
- Jede Position hat: ticket, symbol, type, volume, price_open, profit, sl, tp usw.
- Sortiert nach dem Standard-Sortiermodus (0)

---

## ⚡ Unter der Haube

```
MT5Sugar.get_open_positions()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ calls
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ MT5 Terminal
    ↓ returns position_infos list
```

**Aufrufkette:**

1. Sugar ruft Service.get_opened_orders() mit sort_mode=0 auf
2. Service leitet an Account.opened_orders() weiter
3. Account sendet die gRPC-Anfrage an das Terminal
4. Das Terminal gibt alle offenen Positionen zurück
5. Sugar wandelt position_infos in eine Python-Liste um
6. Gibt die Liste zurück (kann leer sein)

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## Wann zu verwenden

**Verwenden Sie `get_open_positions()`, wenn:**

- Sie alle Positionen durchlaufen müssen
- Sie Positionsdetails prüfen
- Sie eigene Positionsfilter aufbauen
- Sie alle aktiven Trades überwachen

**Nicht verwenden, wenn:**

- Sie nur die Positionsanzahl benötigen (verwenden Sie `count_open_positions()`)
- Sie nur prüfen, ob Positionen existieren (verwenden Sie `has_open_position()`)
- Sie nur eine bestimmte Position benötigen (verwenden Sie `get_position_by_ticket()`)

---

## 🔗 Beispiele

### Beispiel 1: Alle Positionen auflisten

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Alle Positionen abrufen
    positions = await sugar.get_open_positions()

    if not positions:
        print("Keine offenen Positionen")
    else:
        print(f"Offene Positionen: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lots, "
                  f"Gewinn: ${pos.profit:.2f}")

# Ausgabe:
# Open positions: 3
# #123456: EURUSD 0.1 lots, Profit: $12.50
# #123457: GBPUSD 0.05 lots, Profit: -$5.30
# #123458: USDJPY 0.2 lots, Profit: $25.80
```

### Beispiel 2: Statistiken berechnen

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        # Statistik berechnen
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"Positionen gesamt: {len(positions)}")
        print(f"Gesamtvolumen: {total_volume} lots")
        print(f"Gesamtgewinn: ${total_profit:.2f}")
        print(f"Profitabel: {profitable}, Verlierend: {losing}")
```

### Beispiel 3: Alle profitablen Positionen schließen

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"#{pos.ticket} mit ${pos.profit:.2f} Gewinn geschlossen")

    print(f"{closed_count} profitable Positionen geschlossen")
```

---

## Häufige Fallstricke

**Fallstrick 1: Annehmen, dass die Positionsliste nie leer ist**
```python
# FEHLER: stürzt ab, wenn keine Positionen vorhanden sind
positions = await sugar.get_open_positions()
first_position = positions[0]  # IndexError, wenn leer
```

**Lösung:** Prüfen Sie immer, ob die Liste leer ist
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("Keine Positionen offen")
```

**Fallstrick 2: Ändern während der Iteration**
```python
# FEHLER: Ändern der Liste während der Iteration
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # Die Liste kann sich während der Iteration ändern
```

**Lösung:** Iterieren Sie über eine Kopie oder sammeln Sie zuerst die Tickets
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**Fallstrick 3: Positionstypen werden nicht behandelt**
```python
# Alle Positionen werden als BUY behandelt
for pos in positions:
    # pos.type könnte SELL sein!
    pass
```

**Lösung:** Prüfen Sie den Positionstyp
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"BUY-Position: {pos.symbol}")
    else:  # SELL
        print(f"SELL-Position: {pos.symbol}")
```

---

## Profi-Tipps

**Tipp 1: Nach mehreren Kriterien filtern**
```python
positions = await sugar.get_open_positions()

# Große profitable EUR-Positionen abrufen
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"{len(eur_profitable)} große profitable EUR-Positionen gefunden")
```

**Tipp 2: Nach Symbol gruppieren**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# Positionen nach Symbol gruppieren
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} Pos., "
          f"{total_volume} lots, ${total_profit:.2f}")
```

**Tipp 3: Nach Gewinn sortieren**

```python
positions = await sugar.get_open_positions()

# Nach Gewinn sortieren (absteigend)
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("Beste Performer:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 Siehe auch

- [get_position_by_ticket](get_position_by_ticket.md) - Bestimmte Position abrufen
- [get_positions_by_symbol](get_positions_by_symbol.md) - Nach Symbol filtern
- [count_open_positions](count_open_positions.md) - Positionsanzahl abrufen
- [has_open_position](has_open_position.md) - Prüfen, ob Positionen existieren
