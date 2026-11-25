# Minimales Stop-Level abrufen (`get_min_stop_level`)

> **Sugar-Methode:** Gibt den minimal zulässigen Abstand für Stop Loss und Take Profit in Points zurück.

**API-Informationen:**

* **Methode:** `sugar.get_min_stop_level(symbol)`
* **Gibt zurück:** Minimales Stop-Level in Points (Ganzzahl)
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def get_min_stop_level(self, symbol: str) -> int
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
| `int` | Minimales Stop-Level in Points (0 bedeutet keine Einschränkung) |

---

## 🏛️ Grundlagen

**Was sie tut:**

- Ermittelt den minimal zulässigen Abstand zwischen Kurs und SL/TP
- Gibt den Wert in Points zurück (nicht in Pips)
- Wird zur Validierung der SL/TP-Platzierung verwendet
- Vom Broker definierte Einschränkung

**Wichtige Verhaltensweisen:**

- Gibt 0 zurück, wenn keine minimale Einschränkung besteht
- Der Wert ist in Points (EURUSD: 1 Point = 0.00001)
- Dasselbe Minimum gilt sowohl für SL als auch für TP
- Gemessen vom aktuellen Kurs, nicht vom Eröffnungskurs
- Eine Verletzung führt zur Ablehnung des Trades

---

## ⚡ Unter der Haube

```
MT5Sugar.get_min_stop_level()
    ↓ calls
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ calls
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ MT5 Terminal
    ↓ returns minimum stop level
```

**Aufrufkette:**

1. Sugar ruft Service.get_symbol_integer() mit der Eigenschaft SYMBOL_TRADE_STOPS_LEVEL auf
2. Service leitet an Account.symbol_info_integer() weiter
3. Account sendet die gRPC-Anfrage mit dem Eigenschafts-Enum
4. Das Terminal ruft das minimale Stop-Level für das Symbol ab
5. Gibt den Ganzzahlwert in Points zurück

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Wann zu verwenden

**Verwenden Sie `get_min_stop_level()`, wenn:**

- Sie SL/TP vor der Order-Platzierung validieren
- Sie sichere SL/TP-Abstände berechnen
- Sie Logik zur Order-Validierung aufbauen
- Sie Fehler im automatisierten Handel verhindern
- Sie SL/TP an die Anforderungen des Brokers anpassen

**Nicht verwenden, wenn:**

- Der Broker keine Einschränkungen hat (gibt ohnehin 0 zurück)
- Das minimale Level bereits bekannt ist
- In Orders keine SL/TP verwendet werden
- Sie nur Market-Orders ohne SL/TP ausführen

---

## 🔗 Beispiele

### Beispiel 1: Minimales Stop-Level prüfen

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_min_level():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Minimales Stop-Level abrufen
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: Keine Mindest-Stop-Level-Einschränkung")
    else:
        print(f"{symbol}: Minimales Stop-Level = {min_level} points")

        # Symbolinformationen abrufen, um Points in Kurs umzurechnen
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"Minimaler SL/TP-Abstand: {min_distance:.{info.digits}f}")

# Ausgabe:
# EURUSD: Minimum stop level = 20 points
# Minimum SL/TP distance: 0.00020
```

### Beispiel 2: SL/TP vor der Order validieren

```python
async def validate_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Aktuellen Kurs und minimales Level abrufen
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # Gewünschter SL 10 Points vom Kurs entfernt
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # Validieren
    if min_level > 0 and desired_sl_points < min_level:
        print(f"FEHLER: SL zu nah am Preis")
        print(f"Gewünscht: {desired_sl_points} points")
        print(f"Minimum: {min_level} points")

        # Auf das Minimum anpassen
        adjusted_sl = bid - (min_level * info.point)
        print(f"Angepasster SL: {adjusted_sl:.{info.digits}f}")
    else:
        print(f"SL-Validierung bestanden")

        # Order kann sicher platziert werden
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# Ausgabe:
# ERROR: SL too close to price
# Desired: 10 points
# Minimum: 20 points
# Adjusted SL: 1.08412
```

### Beispiel 3: Rechner für sichere SL/TP

```python
async def calculate_safe_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Anforderungen abrufen
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # Benutzer möchte 50 Pips SL/TP
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 Points

    # Gegen das Minimum prüfen
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Angepasst von {desired_pips} auf {actual_points/10} pips (Broker-Minimum)")

    # SL/TP für eine BUY-Order berechnen
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"Einstieg: {ask:.{info.digits}f}")
    print(f"SL: {sl_price:.{info.digits}f} ({actual_points} points)")
    print(f"TP: {tp_price:.{info.digits}f} ({actual_points} points)")

    # Order platzieren
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"Order platziert: {ticket}")
```

---

## Häufige Fallstricke

**Fallstrick 1: Points und Pips verwechseln**
```python
# FEHLER: min_level ist in Points, nicht in Pips
min_level = await sugar.get_min_stop_level("EURUSD")
# Gibt 20 (Points) zurück, nicht 2 (Pips)

# SL 20 Pips entfernt statt 20 Points setzen
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # FALSCH! Zu weit
```

**Lösung:** Points direkt verwenden
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# Richtig: min_level ist bereits in Points
sl = bid - (min_level * info.point)
```

**Fallstrick 2: Nicht auf Null prüfen**
```python
# Annahme, dass immer ein Minimum existiert
min_level = await sugar.get_min_stop_level("EURUSD")

# Wenn 0 zurückgegeben wird, ist kein Minimum erforderlich
# Ihre Validierungslogik könnte fehlschlagen
if desired_points < min_level:  # Immer False, wenn min_level=0
    print("Zu nah")
```

**Lösung:** Explizit auf Null prüfen
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"Zu nah, Minimum ist {min_level} points")
```

**Fallstrick 3: Eröffnungskurs statt aktuellem Kurs verwenden**
```python
# FEHLER: Das Minimum gilt ab dem AKTUELLEN Kurs, nicht ab dem Eröffnungskurs
open_price = 1.08500
sl = open_price - (min_level * info.point)

# Wenn sich der aktuelle Kurs bewegt hat, kann dieser SL das Minimum verletzen
```

**Lösung:** Immer den aktuellen Marktkurs verwenden
```python
# Für eine BUY-Position (Prüfung gegen BID)
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# Für eine SELL-Position (Prüfung gegen ASK)
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## Profi-Tipps

**Tipp 1: Helfer zur SL/TP-Validierung**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """Validate SL/TP meet minimum distance requirement."""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # Keine Einschränkung

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # SL prüfen
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL zu nah: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # TP prüfen
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP zu nah: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# Verwendung
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 Points

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**Tipp 2: Automatisch auf das Minimum anpassen**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """Ensure SL/TP meets minimum requirement."""
    min_level = await sugar.get_min_stop_level(symbol)

    # Den größeren Wert aus gewünscht oder Minimum verwenden
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Angepasst von {desired_points} auf {actual_points} points (Broker-Minimum)")

    return actual_points

# Verwendung
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**Tipp 3: Helfer zur Umrechnung von Points in Kurs**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """Calculate SL/TP prices ensuring minimum distance."""
    # Minimum abrufen und anpassen
    min_level = await sugar.get_min_stop_level(symbol)
    actual_points = max(distance_points, min_level)

    info = await sugar.get_symbol_info(symbol)
    distance = actual_points * info.point

    if order_type == "BUY":
        price = info.ask
        sl = price - distance
        tp = price + distance
    else:  # SELL
        price = info.bid
        sl = price + distance
        tp = price - distance

    return {
        "entry": price,
        "sl": sl,
        "tp": tp,
        "distance_points": actual_points
    }

# Verwendung
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"Einstieg: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 Siehe auch

- [get_symbol_info](get_symbol_info.md) - Symbolparameter einschließlich Point-Wert abrufen
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - BUY mit SL/TP eröffnen
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - SL/TP einer Position ändern
