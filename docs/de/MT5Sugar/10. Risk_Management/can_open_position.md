# Kann Position eröffnet werden (`can_open_position`)

> **Sugar-Methode:** Prüft, ob eine Position mit den angegebenen Parametern eröffnet werden kann.

**API-Informationen:**

* **Methode:** `sugar.can_open_position(symbol, volume)`
* **Rückgabe:** Tupel (can_open: bool, reason: str)
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 Eingabeparameter

| Parameter | Typ | Erforderlich | Standard | Beschreibung |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol (z. B. "EURUSD") |
| `volume` | `float` | Ja | - | Positionsvolumen in Lot |

---

## Rückgabewert

| Typ | Beschreibung |
|------|-------------|
| `Tuple[bool, str]` | Erstes Element: True, wenn eröffnet werden kann, andernfalls False. Zweites Element: Begründungstext ("OK" oder Fehlerbeschreibung) |

---

## 🏛️ Grundlagen

**Was sie macht:**

- Prüft die Order vor der tatsächlichen Platzierung
- Prüft die Margin-Anforderungen
- Prüft die Verfügbarkeit des Symbols
- Prüft die Volumenbeschränkungen
- Gibt das Prüfergebnis mit Begründung zurück

**Wichtiges Verhalten:**

- Simuliert eine BUY-Order zum aktuellen ASK-Kurs
- Platziert die Order NICHT tatsächlich
- Verwendet die order_check-Funktion von MT5
- Gibt ein Tupel (success, message) zurück
- Rückgabecode 0 = OK
- Rückgabecode ungleich null = Prüfung fehlgeschlagen

---

## ⚡ Unter der Haube

```
MT5Sugar.can_open_position()
    ↓ ruft auf
MT5Service.get_symbol_tick(symbol)
    ↓ erstellt MrpcMqlTradeRequest (BUY zu ASK)
    ↓ umhüllt mit OrderCheckRequest
    ↓ ruft auf
MT5Service.check_order(request)
    ↓ ruft auf
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ MT5-Terminal prüft die Order
    ↓ gibt (returned_code, comment) zurück
```

**Aufrufkette:**

1. Sugar ruft Service.get_symbol_tick() für den aktuellen Kurs auf
2. Sugar erstellt MrpcMqlTradeRequest mit einer BUY-Order
3. Sugar umhüllt die Anfrage mit OrderCheckRequest
4. Sugar ruft Service.check_order() auf
5. Service leitet an Account.order_check() weiter
6. Account sendet die gRPC-Anfrage zur Order-Prüfung
7. Das Terminal prüft die Order-Parameter
8. Gibt das Ergebnis mit Code und Kommentar zurück
9. Sugar gibt ein Tupel (success: bool, reason: str) zurück

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## Wann verwenden

**Verwenden Sie `can_open_position()`, wenn:**
- Sie Orders vor der Platzierung prüfen
- Sie die Margin-Verfügbarkeit prüfen
- Vorabprüfungen in Handelssystemen
- Fehlervermeidung
- Aufbau sicherer Handelsanwendungen

**Nicht verwenden, wenn:**
- Sie bereits sicher sind, dass die Order erfolgreich ist
- die Performance kritisch ist (fügt einen zusätzlichen Aufruf hinzu)
- die Order-Prüfung überflüssig ist
- Sie mit einem Demo-Konto testen

---

## 🔗 Beispiele

### Beispiel 1: Vor dem Eröffnen prüfen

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

    symbol = "EURUSD"
    volume = 1.0

    # Prüfen, ob eröffnet werden kann
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"Validierung bestanden: {reason}")

        # Sicher zu eröffnen
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Order eröffnet: {ticket}")
    else:
        print(f"Position kann nicht eröffnet werden: {reason}")

# Ausgabe:
# Validation passed: OK
# Order opened: 123456789
```

### Beispiel 2: Margin vor dem Handel prüfen

```python
async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Möchten eine große Position eröffnen
    desired_volume = 10.0

    # Prüfen, ob möglich
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"{desired_volume} lots können nicht eröffnet werden: {reason}")

        # Kleinere Größe versuchen
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"Kann {volume} lots eröffnen")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"Eröffnet: {ticket}")
                break
    else:
        print(f"Kann volle {desired_volume} lots eröffnen")

# Ausgabe:
# Cannot open 10.0 lots: Check failed: code=1
# Can open 2.0 lots
# Opened: 123456789
```

### Beispiel 3: Mehrere Symbole prüfen

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Mehrere Symbole prüfen
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("Prüfe, welche Symbole gehandelt werden können:")

    tradable = []
    not_tradable = []

    for symbol in symbols:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            tradable.append(symbol)
            print(f"  {symbol}: OK")
        else:
            not_tradable.append(symbol)
            print(f"  {symbol}: {reason}")

    print(f"\nHandelbar ({len(tradable)}): {tradable}")
    print(f"Nicht handelbar ({len(not_tradable)}): {not_tradable}")
```

---

## Typische Fehler

**Fehler 1: Detaillierte Fehlermeldungen erwarten**
```python
# FEHLER: der Begründungstext ist möglicherweise nicht sehr aussagekräftig
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # Kann einfach "Check failed: code=1" sein
```

**Lösung:** Prüfen Sie bestimmte Bedingungen separat
```python
# Margin separat prüfen
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"Unzureichende Margin: benötigt ${margin_needed:.2f}, vorhanden ${free_margin:.2f}")
```

**Fehler 2: Annahme, dass die Prüfung Erfolg garantiert**
```python
# Prüfung bestanden, aber die Order kann dennoch fehlschlagen
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Die Marktbedingungen können sich zwischen Prüfung und Ausführung ändern
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # Kann dennoch fehlschlagen
```

**Lösung:** Behandeln Sie Order-Fehler
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"Order trotz Validierung fehlgeschlagen: {e}")
```

**Fehler 3: Nur BUY-Orders prüfen**
```python
# can_open_position prüft nur BUY-Orders
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# Sie möchten aber möglicherweise SELL eröffnen
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**Lösung:** Die Prüfung ist für die Margin richtungsunabhängig
```python
# Für Margin-Zwecke ist die BUY/SELL-Prüfung ähnlich
# Volumen- und Margin-Anforderungen sind gleich
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Beide Richtungen sollten funktionieren
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## Profi-Tipps

**Tipp 1: Wrapper für sicheren Handel**
```python
async def safe_buy_market(sugar, symbol, volume):
    """Open BUY position with validation."""
    # Zuerst prüfen
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"Cannot open position: {reason}")

    # Position eröffnen
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# Verwendung
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"Eröffnet: {ticket}")
except ValueError as e:
    print(f"Fehler: {e}")
```

**Tipp 2: Maximal handelbares Volumen finden**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """Find maximum volume that can be opened."""
    volume = start_volume

    # Binäre Suche nach dem Maximum
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # Hälfte versuchen
        volume = volume / 2

    return 0.01  # Minimum

# Verwendung
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"Maximales Volumen: {max_vol} lots")
```

**Tipp 3: Checkliste für die Vorhandelsprüfung**
```python
async def validate_trade(sugar, symbol, volume):
    """Complete trade validation."""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # Prüfung 1: Symbol existiert
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "Symbol not available"

    # Prüfung 2: Position kann eröffnet werden
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"Validation failed: {reason}"

    # Prüfung 3: Margin-Prüfung
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"Insufficient margin: ${margin_needed:.2f} needed, ${free_margin:.2f} available"

    return checks, "All checks passed"

# Verwendung
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"Validierung: {message}")
print(f"Prüfungen: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 Siehe auch

- [calculate_required_margin](calculate_required_margin.md) - Erforderliche Margin berechnen
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Verfügbare Margin prüfen
- [buy_market](../4.%20Simple_Trading/buy_market.md) - BUY-Position eröffnen
- [calculate_position_size](calculate_position_size.md) - Sichere Positionsgröße berechnen
