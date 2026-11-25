# Positionen nach Symbol abrufen (`get_positions_by_symbol`)

> **Sugar-Methode:** Gibt alle Positionen für ein bestimmtes Symbol zurück.

**API-Informationen:**

* **Methode:** `sugar.get_positions_by_symbol(symbol)`
* **Gibt zurück:** Liste der Positionen für das Symbol (kann leer sein)
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def get_positions_by_symbol(self, symbol: str)
```

---

## 🔽 Eingabeparameter

| Parameter | Typ | Erforderlich | Standard | Beschreibung |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol (z. B. "EURUSD") |

---

## Rückgabewert

| Typ | Beschreibung |
|------|-------------|
| `list[PositionInfo]` | Liste der Positionen für das Symbol (leere Liste, falls keine) |

---

## 🏛️ Grundlagen

**Was sie tut:**

- Filtert alle offenen Positionen nach Symbol
- Gibt eine Liste der passenden Positionen zurück
- Gibt eine leere Liste zurück, falls keine Treffer vorliegen
- Symbolvergleich beachtet Groß-/Kleinschreibung

**Wichtige Verhaltensweisen:**

- Gibt eine Liste zurück (kann leer sein)
- Eine exakte Symbolübereinstimmung ist erforderlich
- Schließt sowohl BUY- als auch SELL-Positionen ein
- Mehrere Positionen für dasselbe Symbol werden unterstützt

---

## ⚡ Unter der Haube

```
MT5Sugar.get_positions_by_symbol()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters position_infos
    ↓ pos.symbol == symbol
    ↓ returns filtered list
```

**Aufrufkette:**

1. Sugar ruft Service.get_opened_orders() auf
2. Sugar filtert position_infos nach Symbol
3. Gibt die Liste der passenden Positionen zurück
4. Gibt eine leere Liste zurück, falls keine Treffer vorliegen

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## Wann zu verwenden

**Verwenden Sie `get_positions_by_symbol()`, wenn:**

- Sie Positionen für ein bestimmtes Symbol verwalten
- Sie das symbolspezifische Exposure berechnen
- Sie alle Positionen für ein Symbol schließen
- Symbolfokussierte Strategien

**Nicht verwenden, wenn:**

- Sie alle Positionen benötigen (verwenden Sie `get_open_positions()`)
- Sie nur die Anzahl benötigen (verwenden Sie `count_open_positions(symbol)`)
- Sie nur das Vorhandensein prüfen (verwenden Sie `has_open_position(symbol)`)

---

## 🔗 Beispiele

### Beispiel 1: EURUSD-Positionen abrufen

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def eurusd_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Alle EURUSD-Positionen abrufen
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("Keine EURUSD-Positionen")
    else:
        print(f"EURUSD-Positionen: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lots, "
                  f"${pos.profit:.2f}")

# Ausgabe:
# EURUSD positions: 2
#   #123456: BUY 0.1 lots, $12.50
#   #123457: SELL 0.05 lots, -$3.20
```

### Beispiel 2: Alle Positionen eines Symbols schließen

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "GBPUSD"

    # Alle GBPUSD-Positionen abrufen
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"Schließe {len(positions)} {symbol}-Positionen...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"Geschlossen #{pos.ticket}")

    print(f"{closed}/{len(positions)} Positionen geschlossen")
```

### Beispiel 3: Analyse des Symbol-Exposures

```python
async def symbol_exposure():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    positions = await sugar.get_positions_by_symbol(symbol)

    if positions:
        # Netto-Exposure berechnen
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # G/V berechnen
        total_profit = sum(p.profit for p in positions)

        print(f"{symbol} Exposure:")
        print(f"  BUY: {buy_volume} lots")
        print(f"  SELL: {sell_volume} lots")
        print(f"  NETTO: {net_volume:+.2f} lots")
        print(f"  P&L: ${total_profit:.2f}")
```

---

## Häufige Fallstricke

**Fallstrick 1: Groß-/Kleinschreibung**
```python
# FEHLER: die Groß-/Kleinschreibung des Symbols ist relevant
positions = await sugar.get_positions_by_symbol("eurusd")
# Gibt [] zurück, wenn die Positionen auf "EURUSD" lauten
```

**Lösung:** Verwenden Sie Symbolnamen in Großbuchstaben
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# oder
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**Fallstrick 2: Annehmen, dass die Liste nie leer ist**
```python
# FEHLER: stürzt ab, wenn keine Positionen vorhanden sind
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # IndexError, wenn leer
```

**Lösung:** Prüfen Sie, ob die Liste leer ist
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("Keine EURUSD-Positionen")
```

**Fallstrick 3: Ändern während der Iteration**
```python
# FEHLER: Positionen während der Iteration schließen
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # Die Liste aktualisiert sich während der Iteration nicht
```

**Lösung:** Sammeln Sie zuerst die Tickets
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## Profi-Tipps

**Tipp 1: Netto-Position berechnen**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# Netto-Exposure berechnen (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"Netto LONG: {net} lots")
elif net < 0:
    print(f"Netto SHORT: {abs(net)} lots")
else:
    print("Glatt (abgesichert)")
```

**Tipp 2: Größte Position finden**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"Größte Position: #{largest.ticket} ({largest.volume} lots)")
```

**Tipp 3: Alle Symbole auf einmal prüfen**
```python
async def analyze_all_symbols(sugar):
    """Analysiert das Exposure für alle gehandelten Symbole."""
    all_positions = await sugar.get_open_positions()

    # Nach Symbol gruppieren
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} Pos., "
              f"{total_volume} lots, ${total_profit:.2f}")
```

---

## 📚 Siehe auch

- [get_open_positions](get_open_positions.md) - Alle Positionen abrufen
- [get_position_by_ticket](get_position_by_ticket.md) - Bestimmte Position abrufen
- [count_open_positions](count_open_positions.md) - Nach Symbol zählen
- [get_profit_by_symbol](get_profit_by_symbol.md) - Gewinn nach Symbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Alle für ein Symbol schließen
