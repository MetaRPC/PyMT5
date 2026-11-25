# Symbolinformationen abrufen (`get_symbol_info`)

> **Sugar-Methode:** Gibt die vollständigen Handelsparameter eines Symbols zurück.

**API-Informationen:**

* **Methode:** `sugar.get_symbol_info(symbol)`
* **Gibt zurück:** `SymbolInfo`-Dataclass mit Handelsparametern
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 Eingabeparameter

| Parameter | Typ | Erforderlich | Standard | Beschreibung |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol (z. B. "EURUSD") |

---

## Rückgabewert

`SymbolInfo`-Dataclass mit den folgenden Feldern:

| Feld | Typ | Beschreibung |
|-------|------|-------------|
| `name` | `str` | Symbolname |
| `bid` | `float` | Aktueller BID-Kurs |
| `ask` | `float` | Aktueller ASK-Kurs |
| `spread` | `int` | Aktueller Spread in Points |
| `digits` | `int` | Dezimalstellen im Kurs |
| `point` | `float` | Minimale Kursänderung (0.00001 für EURUSD) |
| `volume_min` | `float` | Minimales Volumen in Lots |
| `volume_max` | `float` | Maximales Volumen in Lots |
| `volume_step` | `float` | Volumenschritt (z. B. 0.01) |
| `contract_size` | `float` | Kontraktgröße (100.000 für Standard-Forex) |

**Raises:**

- `ValueError`, wenn das Symbol nicht gefunden wird

---

## 🏛️ Grundlagen

**Was sie tut:**

- Ruft die vollständigen Symbolparameter in einem einzigen Aufruf ab
- Gibt ein strukturiertes SymbolInfo-Objekt zurück
- Effizienter als mehrere separate Aufrufe
- Enthält aktuelle Kurse und Handelsbeschränkungen

**Wichtige Verhaltensweisen:**

- Löst ValueError aus, wenn das Symbol nicht existiert
- Gibt die aktuellen Kurse zurück (bid/ask)
- Enthält Volumenbeschränkungen zur Validierung
- Kontraktgröße für Margin-/Pip-Berechnungen

---

## ⚡ Unter der Haube

```
MT5Sugar.get_symbol_info()
    ↓ calls
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ calls
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extracts 10 key fields into SymbolInfo
```

**Aufrufkette:**

1. Sugar ruft Service.get_symbol_params_many() mit Symbolfilter auf
2. Service leitet an Account.symbol_params_many() weiter
3. Account sendet die gRPC-Anfrage an das Terminal
4. Sugar extrahiert 10 Schlüsselfelder aus SymbolParams
5. Gibt die SymbolInfo-Dataclass zurück

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- SymbolInfo-Dataclass: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Wann zu verwenden

**Verwenden Sie `get_symbol_info()`, wenn:**

- Sie mehrere Symbolparameter benötigen
- Sie das Volumen vor dem Handel validieren
- Sie Pip-Werte berechnen
- Sie Kurse mit der korrekten Stellenzahl formatieren
- Sie Handelsbeschränkungen prüfen

**Nicht verwenden, wenn:**

- Sie nur den aktuellen Kurs benötigen (verwenden Sie `get_bid()`/`get_ask()`)
- Sie nur einen Parameter benötigen (verwenden Sie spezifische Methoden)
- Sie alle Symbole benötigen (verwenden Sie `get_all_symbols()`)

---

## 🔗 Beispiele

### Beispiel 1: Grundlegende Symbolinformationen

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_details():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Informationen zu EURUSD abrufen
    info = await sugar.get_symbol_info("EURUSD")

    print(f"Symbol: {info.name}")
    print(f"BID: {info.bid:.{info.digits}f}")
    print(f"ASK: {info.ask:.{info.digits}f}")
    print(f"Spread: {info.spread} points")
    print(f"Nachkommastellen: {info.digits}")
    print(f"Point: {info.point}")
    print(f"Volumen-Grenzen: {info.volume_min} - {info.volume_max}")
    print(f"Volumen-Schritt: {info.volume_step}")
    print(f"Kontraktgröße: {info.contract_size}")

# Ausgabe:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 13 points
# Digits: 5
# Point: 0.00001
# Volume limits: 0.01 - 100.0
# Volume step: 0.01
# Contract size: 100000.0
```

### Beispiel 2: Volumenvalidierung

```python
async def validate_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 0.15

    # Symbolinformationen abrufen
    info = await sugar.get_symbol_info(symbol)

    # Volumen validieren
    if desired_volume < info.volume_min:
        print(f"Volumen zu klein (min: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"Volumen zu groß (max: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # Auf den nächsten Schritt runden
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"Volumen angepasst: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # Jetzt ist der Handel sicher
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### Beispiel 3: Pip-Wert berechnen

```python
async def calculate_pip_value():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    info = await sugar.get_symbol_info(symbol)

    # Pip-Wert für 1 Lot berechnen
    # Für Forex: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"{symbol} Pip-Wert (1 lot):")
    print(f"  Point: {info.point}")
    print(f"  Kontraktgröße: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # Für 0.1 Lot
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot: ${pip_value_mini:.2f} pro pip")

# Ausgabe:
# EURUSD Pip Value (1 lot):
#   Point: 1e-05
#   Contract size: 100000.0
#   1 pip = $10.00
#   0.1 lot: $1.00 per pip
```

---

## Häufige Fallstricke

**Fallstrick 1: ValueError nicht behandeln**
```python
# FEHLER: Symbol existiert nicht
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```

**Lösung:** In try-except kapseln oder zuerst prüfen
```python
# Zuerst Existenz prüfen
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**Fallstrick 2: Veraltete Kurse verwenden**
```python
# Die Kurse in SymbolInfo sind eine Momentaufnahme
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# info.bid und info.ask sind jetzt 60 Sekunden alt!
```

**Lösung:** info aktualisieren oder get_bid()/get_ask() verwenden
```python
# Für den aktuellen Kurs die dedizierten Methoden verwenden
current_bid = await sugar.get_bid("EURUSD")

# Oder die Symbolinformationen aktualisieren
info = await sugar.get_symbol_info("EURUSD")
```

**Fallstrick 3: point und Pip verwechseln**
```python
# Point != Pip
info = await sugar.get_symbol_info("EURUSD")

# Point = minimale Kursänderung (0.00001)
# Pip = 10 Points (0.0001)

# Pips aus Points berechnen
spread_pips = info.spread / 10  # Points in Pips umrechnen
```

---

## Profi-Tipps

**Tipp 1: Kurse korrekt formatieren**
```python
info = await sugar.get_symbol_info("EURUSD")

# digits zur Formatierung verwenden
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"Preis: {formatted}")  # 1.08432 (5 Dezimalstellen)
```

**Tipp 2: Volumen validieren und anpassen**
```python
def adjust_volume(desired, info):
    """Adjust volume to symbol constraints."""
    # Auf min/max begrenzen
    volume = max(info.volume_min, min(desired, info.volume_max))

    # Auf den Schritt runden
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**Tipp 3: Symbolinformationen zwischenspeichern**
```python
# Häufig verwendete Symbole zwischenspeichern
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """Get symbol info with caching."""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# Zwischengespeicherte Informationen verwenden
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 Siehe auch

- [get_all_symbols](get_all_symbols.md) - Alle verfügbaren Symbole auflisten
- [is_symbol_available](is_symbol_available.md) - Prüfen, ob ein Symbol existiert
- [get_symbol_digits](get_symbol_digits.md) - Nur die Dezimalstellen abrufen
- [get_min_stop_level](get_min_stop_level.md) - Minimalen SL/TP-Abstand abrufen
