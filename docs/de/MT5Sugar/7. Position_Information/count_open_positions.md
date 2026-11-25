# Offene Positionen zählen (`count_open_positions`)

> **Sugar-Methode:** Gibt die Anzahl der offenen Positionen zurück (optional nach Symbol gefiltert).

**API-Informationen:**

* **Methode:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **Gibt zurück:** Anzahl der Positionen als Ganzzahl
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Eingabeparameter

| Parameter | Typ | Erforderlich | Standard | Beschreibung |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nein | `None` | Filter nach Symbol (None = alle zählen) |

---

## Rückgabewert

| Typ | Beschreibung |
|------|-------------|
| `int` | Anzahl der offenen Positionen (0, wenn keine vorhanden) |

---

## 🏛️ Grundlagen

**Was sie tut:**

- Zählt offene Positionen
- Filtert optional nach Symbol
- Gibt eine Ganzzahl zurück
- Gibt 0 zurück, wenn keine Positionen vorhanden sind

**Wichtige Verhaltensweisen:**

- Ohne Symbol: zählt ALLE Positionen
- Mit Symbol: zählt nur dieses Symbol
- Symbolabgleich unterscheidet Groß-/Kleinschreibung
- Gibt immer eine Ganzzahl zurück (niemals None)

---

## ⚡ Unter der Haube

```
MT5Sugar.count_open_positions()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ counts len(position_infos)
    ↓ or sum(1 for pos if pos.symbol == symbol)
    ↓ returns count
```

**Aufrufkette:**

1. Sugar ruft Service.get_opened_orders() auf
2. Wenn kein Symbol: gibt len(position_infos) zurück
3. Wenn ein Symbol angegeben ist: zählt die passenden Positionen
4. Gibt die Anzahl als Ganzzahl zurück

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## Wann zu verwenden

**Verwenden Sie `count_open_positions()`, wenn:**

- Sie die Anzahl der Positionen benötigen
- Sie die maximale Anzahl von Positionen begrenzen
- Sie die Positionsanzahl überwachen
- Statistiken und Berichte

**Nicht verwenden, wenn:**

- Sie nur die Existenz prüfen (verwenden Sie `has_open_position()`)
- Sie Positionsdetails benötigen (verwenden Sie `get_open_positions()`)
- Sie eine bestimmte Position benötigen (verwenden Sie `get_position_by_ticket()`)

---

## 🔗 Beispiele

### Beispiel 1: Grundlegende Positionszählung

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Alle Positionen zählen
    total = await sugar.count_open_positions()
    print(f"Offene Positionen gesamt: {total}")

    # Nach Symbol zählen
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### Beispiel 2: Maximale Anzahl von Positionen begrenzen

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5

    # Vor dem Eröffnen prüfen
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Position #{ticket} eröffnet ({current_count + 1}/{max_positions})")
    else:
        print(f"Maximale Positionen erreicht ({max_positions})")
```

### Beispiel 3: Symbolspezifische Limits

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    # EURUSD-Positionen zählen
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"{symbol}-Position eröffnet ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"Max. {symbol}-Positionen erreicht")
```

---

## Häufige Fallstricke

**Fallstrick 1: Symbol mit Groß-/Kleinschreibung**
```python
# FEHLER: Die Groß-/Kleinschreibung des Symbols ist relevant
count = await sugar.count_open_positions("eurusd")
# Gibt 0 zurück, wenn die Positionen auf "EURUSD" lauten
```

**Lösung:** Symbole in Großbuchstaben verwenden
```python
count = await sugar.count_open_positions("EURUSD")
```

**Fallstrick 2: None statt 0 erwarten**
```python
# count_open_positions gibt 0 zurück, nicht None
count = await sugar.count_open_positions()

if count:  # Das funktioniert (0 ist falsy)
    print("Positionen vorhanden")
```

**Lösung:** Explizit vergleichen oder die Wahrheitswertprüfung verwenden
```python
# Beides funktioniert
if count > 0:
    print("Positionen vorhanden")

if count:
    print("Positionen vorhanden")
```

**Fallstrick 3: Die Anzahl nicht zwischenspeichern**
```python
# Ineffizient: wiederholtes Zählen in einer Schleife
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # Ruft bei jeder Iteration alle Positionen ab
        pass
```

**Lösung:** Die Anzahl zwischenspeichern, wenn mehrmals geprüft wird
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # Zwischengespeicherten Wert verwenden
        pass
```

---

## Profi-Tipps

**Tipp 1: Prüfung der Positionskapazität**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """Get how many more positions can be opened."""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# Verwendung
remaining = await get_remaining_capacity(sugar)
print(f"Kann {remaining} weitere Positionen eröffnen")
```

**Tipp 2: Analyse der Verteilung über Symbole**
```python
# Verteilung der Positionen über Symbole analysieren
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} Positionen")
```

**Tipp 3: Warten, bis die Anzahl das Ziel erreicht**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """Wait until position count reaches expected."""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"{current} Positionen erreicht")
            break

        print(f"Warte... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 Siehe auch

- [has_open_position](has_open_position.md) - Prüfen, ob Positionen existieren
- [get_open_positions](get_open_positions.md) - Alle Positionen abrufen
- [get_positions_by_symbol](get_positions_by_symbol.md) - Positionen nach Symbol abrufen
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Alle schließen
