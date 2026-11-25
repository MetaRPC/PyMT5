# Maximale Lot-Größe abrufen (`get_max_lot_size`)

> **Sugar-Methode:** Gibt die maximal zulässige Positionsgröße für ein Handelssymbol zurück.

**API-Informationen:**

* **Methode:** `sugar.get_max_lot_size(symbol)`
* **Rückgabe:** Maximales Volumen in Lot (float)
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def get_max_lot_size(self, symbol: str) -> float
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
| `float` | Maximales Volumen in Lot (z. B. 100.0 für die meisten Forex-Paare) |

---

## 🏛️ Grundlagen

**Was sie macht:**

- Ruft die maximal zulässige Lot-Größe des Brokers ab
- Symbolspezifische Beschränkung
- Unverzichtbar für die Volumenprüfung
- Teil der Handelsparameter des Symbols

**Wichtiges Verhalten:**

- Gibt das vom Broker definierte Maximum zurück
- Typischerweise 100.0 Lot für Forex-Majors
- Kann je nach Symboltyp variieren
- Das Überschreiten dieses Limits führt zur Ablehnung der Order
- Identisch mit SymbolInfo.volume_max

---

## ⚡ Unter der Haube

```
MT5Sugar.get_max_lot_size()
    ↓ ruft auf
MT5Service.get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ ruft auf
MT5Account.symbol_info_double()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoDouble(property=SYMBOL_VOLUME_MAX)
    ↓ MT5 Terminal
    ↓ gibt das maximale Volumen zurück
```

**Aufrufkette:**

1. Sugar ruft Service.get_symbol_double() mit der Eigenschaft SYMBOL_VOLUME_MAX auf
2. Service leitet an Account.symbol_info_double() weiter
3. Account sendet die gRPC-Anfrage mit dem Eigenschafts-Enum
4. Das Terminal ruft das maximale Volumen für das Symbol ab
5. Gibt den float-Wert zurück (maximale Lot)

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:1821`
- Service: `src/pymt5/mt5_service.py:474`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## Wann verwenden

**Verwenden Sie `get_max_lot_size()`, wenn:**

- Sie große Positionsgrößen prüfen
- Sie Positionsgrößen-Validatoren aufbauen
- Sie Handelslimits prüfen
- Sie berechnete Volumina begrenzen
- Sie Risikomanagement-Systeme aufbauen

**Nicht verwenden, wenn:**

- Sie bereits SymbolInfo haben (verwenden Sie info.volume_max)
- Sie kleine Positionen handeln (unwahrscheinlich, das Limit zu erreichen)
- das Maximum fest kodiert und bekannt ist
- Sie keine Volumina prüfen

---

## 🔗 Beispiele

### Beispiel 1: Maximale Lot-Größe prüfen

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_max_lots():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "XAUUSD", "BTCUSD"]

    print("Maximale Lot-Größen:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lots")

# Ausgabe:
# Maximum lot sizes:
#   EURUSD: 100.0 lots
#   XAUUSD: 50.0 lots
#   BTCUSD: 10.0 lots
```

### Beispiel 2: Volumen vor dem Handel prüfen

```python
async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 150.0  # Zu groß

    # Maximum abrufen
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"FEHLER: {desired_volume} lots überschreitet das Maximum von {max_volume}")
        print(f"Reduziere auf Maximum: {max_volume}")
        desired_volume = max_volume

    # Jetzt sicher zu handeln
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"Order platziert: {ticket} ({desired_volume} lots)")

# Ausgabe:
# ERROR: 150.0 lots exceeds maximum of 100.0
# Reducing to maximum: 100.0
# Order placed: 123456789 (100.0 lots)
```

### Beispiel 3: Berechnetes Volumen begrenzen

```python
async def calculate_and_clamp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Positionsgröße basierend auf dem Risiko berechnen
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # Hohes Risiko
        sl_pips=10  # Enger SL
    )

    print(f"Berechnetes Volumen: {calculated_volume} lots")

    # Limits abrufen
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # Auf den Bereich begrenzen
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"Volumen begrenzt auf: {final_volume} lots")

    # Mit sicherem Volumen handeln
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"Order platziert: {ticket}")

# Ausgabe:
# Calculated volume: 200.0 lots
# Volume clamped to: 100.0 lots
# Order placed: 123456789
```

---

## Typische Fehler

**Fehler 1: Annahme des gleichen Maximums für alle Symbole**
```python
# FEHLER: das Maximum variiert je nach Symbol
max_forex = 100.0  # Fest kodiert für Forex

# Kryptowährungen können ein anderes Maximum haben
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # Kann fehlschlagen
```

**Lösung:** Rufen Sie es stets dynamisch ab
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**Fehler 2: Das Minimum nicht ebenfalls prüfen**
```python
# Es wird nur das Maximum geprüft
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# Aber das Minimum ist möglicherweise 0.01
await sugar.buy_market("EURUSD", volume=volume)  # Schlägt fehl
```

**Lösung:** Prüfen Sie sowohl min als auch max
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**Fehler 3: Überschreitung durch kleinen Rundungsfehler**
```python
# Die Berechnung kann aufgrund von Fließkomma leicht überschreiten
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# Der strenge Vergleich schlägt fehl
if calculated > max_vol:
    # Rundet unnötig ab
```

**Lösung:** Runden Sie zuerst auf den Volumenschritt
```python
info = await sugar.get_symbol_info("EURUSD")

# Auf den Schritt runden
volume = round(calculated / info.volume_step) * info.volume_step

# Dann begrenzen
volume = min(volume, info.volume_max)
```

---

## Profi-Tipps

**Tipp 1: Helfer zur Volumenprüfung**
```python
async def validate_volume(sugar, symbol, volume):
    """Validate and adjust volume to constraints."""
    info = await sugar.get_symbol_info(symbol)

    # Auf den Schritt runden
    volume = round(volume / info.volume_step) * info.volume_step

    # Auf den Bereich begrenzen
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# Verwendung
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"Angepasst von {desired} auf {safe_volume}")
```

**Tipp 2: Alle Volumenbeschränkungen abrufen**
```python
async def get_volume_constraints(sugar, symbol):
    """Get all volume-related constraints."""
    info = await sugar.get_symbol_info(symbol)

    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# Verwendung
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"Volumen-Bereich: {constraints['range']}")
print(f"Schritt: {constraints['step']}")
print(f"Mögliche Werte: {constraints['step_count']}")

# Ausgabe:
# Volume range: 0.01 - 100.0
# Step: 0.01
# Possible values: 9991
```

**Tipp 3: Rechner für sicheres Volumen**
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """Calculate volume ensuring all constraints."""
    info = await sugar.get_symbol_info(symbol)

    # Auf den Schritt runden
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # Auf den Bereich begrenzen
    if volume < info.volume_min:
        print(f"Volumen {desired_volume} unter Minimum {info.volume_min}, nutze Minimum")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"Volumen {desired_volume} über Maximum {info.volume_max}, nutze Maximum")
        volume = info.volume_max

    # Abschließende Prüfung
    if volume != desired_volume:
        print(f"Angepasstes Volumen: {desired_volume} → {volume}")

    return volume

# Verwendung
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# Ausgabe: Volume 150.0 above maximum 100.0, using maximum
# Ausgabe: Adjusted volume: 150.0 → 100.0
```

---

## 📚 Siehe auch

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Vollständige Symbolinformationen abrufen (enthält volume_max)
- [calculate_position_size](calculate_position_size.md) - Positionsgröße mit Risiko berechnen
- [can_open_position](can_open_position.md) - Prüfen, ob eine Position eröffnet werden kann
