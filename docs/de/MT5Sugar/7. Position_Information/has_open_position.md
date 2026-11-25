# Prüfen, ob Positionen existieren (`has_open_position`)

> **Sugar-Methode:** Schnelle Prüfung, ob offene Positionen vorhanden sind (optional nach Symbol gefiltert).

**API-Informationen:**

* **Methode:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **Gibt zurück:** `True`, wenn Positionen existieren, andernfalls `False`
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 Eingabeparameter

| Parameter | Typ | Erforderlich | Standard | Beschreibung |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nein | `None` | Filter nach Symbol (None = beliebiges Symbol prüfen) |

---

## Rückgabewert

| Typ | Beschreibung |
|------|-------------|
| `bool` | `True`, wenn Positionen existieren (passend zum Filter), andernfalls `False` |

---

## 🏛️ Grundlagen

**Was sie tut:**

- Prüft, ob offene Positionen vorhanden sind
- Filtert optional nach Symbol
- Gibt einen booleschen Wert zurück (True/False)
- Effiziente Prüfung ohne Abruf der vollständigen Details

**Wichtige Verhaltensweisen:**

- Ohne Symbol: prüft auf EINE BELIEBIGE offene Position
- Mit Symbol: prüft nur Positionen für dieses Symbol
- Symbolvergleich beachtet Groß-/Kleinschreibung
- Gibt False zurück, falls keine Positionen vorliegen

---

## ⚡ Unter der Haube

```
MT5Sugar.has_open_position()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ checks len(position_infos) > 0
    ↓ or any(pos.symbol == symbol)
    ↓ returns boolean
```

**Aufrufkette:**

1. Sugar ruft Service.get_opened_orders() auf
2. Ohne Symbol: prüft, ob die Länge von position_infos > 0 ist
3. Wenn ein Symbol angegeben ist: prüft, ob eine Position dem Symbol entspricht
4. Gibt True zurück, falls gefunden, andernfalls False

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## Wann zu verwenden

**Verwenden Sie `has_open_position()`, wenn:**

- Schnelle Existenzprüfung vor Operationen
- Prüfung, dass keine Positionen vorliegen, vor einer Aktion
- Bedingte Logik auf Basis von Positionen
- Vorab-Prüfungen

**Nicht verwenden, wenn:**

- Sie die Anzahl der Positionen benötigen (verwenden Sie `count_open_positions()`)
- Sie Positionsdetails benötigen (verwenden Sie `get_open_positions()`)
- Sie eine bestimmte Position benötigen (verwenden Sie `get_position_by_ticket()`)

---

## 🔗 Beispiele

### Beispiel 1: Prüfung vor dem Eröffnen

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Nur eröffnen, wenn keine Positionen vorhanden sind
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Position eröffnet #{ticket}")
    else:
        print("Bereits offene Positionen vorhanden, wird übersprungen")
```

### Beispiel 2: Symbolspezifische Prüfung

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Bestimmtes Symbol prüfen
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"EURUSD-Positionen: {'Yes' if has_eurusd else 'No'}")
    print(f"GBPUSD-Positionen: {'Yes' if has_gbpusd else 'No'}")

    # Nur eröffnen, wenn kein EURUSD vorhanden ist
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### Beispiel 3: Warten, bis alles geschlossen ist

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Alle Positionen schließen
    await sugar.close_all_positions()

    print("Warte, bis alle Positionen geschlossen sind...")

    # Warten, bis keine Positionen mehr übrig sind
    while await sugar.has_open_position():
        print("Noch offene Positionen vorhanden...")
        await asyncio.sleep(2)

    print("Alle Positionen geschlossen")
```

---

## Häufige Fallstricke

**Fallstrick 1: Symbol beachtet Groß-/Kleinschreibung**
```python
# FEHLER: die Groß-/Kleinschreibung des Symbols ist relevant
has_pos = await sugar.has_open_position("eurusd")
# Gibt False zurück, wenn die Positionen auf "EURUSD" lauten
```

**Lösung:** Verwenden Sie Symbole in Großbuchstaben
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**Fallstrick 2: Verwechslung mit der Anzahl**
```python
# has_open_position gibt bool zurück, keine Anzahl
if await sugar.has_open_position():
    # unbekannt, WIE VIELE Positionen
    pass
```

**Lösung:** Verwenden Sie count, wenn Sie eine Zahl benötigen
```python
count = await sugar.count_open_positions()
print(f"{count} Positionen vorhanden")
```

**Fallstrick 3: Kein await (asynchrone Methode)**
```python
# FEHLER: await vergessen
if sugar.has_open_position():  # await fehlt
    pass
```

**Lösung:** Verwenden Sie bei asynchronen Methoden immer await
```python
if await sugar.has_open_position():
    pass
```

---

## Profi-Tipps

**Tipp 1: Muster für schnelle Vorab-Prüfung**
```python
# Gängiges Muster: Prüfung vor der Aktion
if await sugar.has_open_position("EURUSD"):
    print("EURUSD wird bereits gehandelt")
else:
    # Sicher, eine neue Position zu eröffnen
    await sugar.buy_market("EURUSD", volume=0.1)
```

**Tipp 2: Prüfung mehrerer Symbole**
```python
# Mehrere Symbole effizient prüfen
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: im Handel")
    else:
        print(f"{symbol}: glatt")
```

**Tipp 3: Als Assertion verwenden**
```python
# Sicherstellen, dass vor dem Test keine Positionen vorhanden sind
assert not await sugar.has_open_position(), "Must start with no positions"

# Testlogik ausführen
ticket = await sugar.buy_market(volume=0.01)

# Prüfen, dass die Position eröffnet wurde
assert await sugar.has_open_position(), "Position should be open"
```

---

## 📚 Siehe auch

- [count_open_positions](count_open_positions.md) - Anzahl der Positionen abrufen
- [get_open_positions](get_open_positions.md) - Alle Positionen abrufen
- [get_positions_by_symbol](get_positions_by_symbol.md) - Positionen eines Symbols abrufen
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Alle schließen
