# Positionsgröße berechnen (`calculate_position_size`)

> **Sugar-Methode:** Berechnet die optimale Positionsgröße basierend auf dem Risikoprozentsatz des Kontos und dem Stop Loss.

**API-Informationen:**

* **Methode:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **Rückgabe:** Positionsgröße in Lot (float)
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 Eingabeparameter

| Parameter | Typ | Erforderlich | Standard | Beschreibung |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol (z. B. "EURUSD") |
| `risk_percent` | `float` | Ja | - | Risiko als Prozentsatz des Kontostands (z. B. 2.0 für 2%) |
| `sl_pips` | `float` | Ja | - | Stop-Loss-Abstand in Pips |

---

## Rückgabewert

| Typ | Beschreibung |
|------|-------------|
| `float` | Optimale Positionsgröße in Lot, an die Beschränkungen des Symbols angepasst |

---

## 🏛️ Grundlagen

**Was sie macht:**

- Berechnet die Positionsgröße basierend auf einem festen Risikoprozentsatz
- Verwendet die standardmäßige Forex-Risikomanagement-Formel
- Passt sich automatisch an die Volumenbeschränkungen des Symbols an
- Gibt ein Volumen zurück, das in Orders verwendet werden kann

**Wichtiges Verhalten:**

- Formel: `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- Pip-Wert berechnet als: `point × 10 × contract_size`
- Rundet auf das volume_step des Symbols
- Begrenzt auf volume_min und volume_max
- Basiert auf dem aktuellen Kontostand

**Risikomanagement-Formel:**

1. Risikobetrag in der Kontowährung berechnen
2. Pip-Wert für 1 Lot berechnen
3. volume = risk_amount / (sl_pips × pip_value) berechnen
4. Runden und auf die Beschränkungen des Symbols begrenzen

---

## ⚡ Unter der Haube

```
MT5Sugar.calculate_position_size()
    ↓ ruft auf
MT5Sugar.get_balance()
    ↓ ruft auf
MT5Sugar.get_symbol_info(symbol)
    ↓ berechnet:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ rundet auf volume_step
    ↓ begrenzt auf volume_min/volume_max
    ↓ gibt angepasstes Volumen zurück
```

**Aufrufkette:**

1. Sugar ruft get_balance() auf, um den aktuellen Kontostand zu erhalten
2. Sugar ruft get_symbol_info() für die Symbolparameter auf
3. Sugar berechnet risk_amount aus Kontostand und risk_percent
4. Sugar berechnet pip_value mit point und contract_size
5. Sugar berechnet das Rohvolumen mit der Formel
6. Sugar rundet das Volumen auf volume_step
7. Sugar begrenzt auf volume_min und volume_max
8. Gibt das endgültige Volumen zurück

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- Verwendet: get_balance (Zeile 386), get_symbol_info (Zeile 1615)

---

## Wann verwenden

**Verwenden Sie `calculate_position_size()`, wenn:**

- Sie ein Risikomanagement mit festem Prozentsatz implementieren
- Sie automatisierte Handelssysteme aufbauen
- Sie sichere Positionsgrößen berechnen
- Sie die Positionsgröße risikobasiert bestimmen
- Sie Money-Management-Regeln befolgen

**Nicht verwenden, wenn:**

- Sie feste Lot-Größen verwenden
- Sie die Positionsgröße manuell bestimmen
- Sie keinen Stop Loss verwenden
- Sie komplexere Risikoberechnungen benötigen
- die Positionsgröße vorgegeben ist

---

## 🔗 Beispiele

### Beispiel 1: Einfaches 2%-Risiko pro Trade

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def risk_based_trading():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0  # Risiko 2% pro Trade
    sl_pips = 50  # Stop Loss von 50 Pips

    # Positionsgröße berechnen
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # Kontoinformationen abrufen
    balance = await sugar.get_balance()

    print(f"Kontostand: ${balance:.2f}")
    print(f"Risiko pro Trade: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"Stop Loss: {sl_pips} pips")
    print(f"Positionsgröße: {volume} lots")

    # Order mit berechneter Größe platzieren
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"Order platziert: {ticket}")

# Ausgabe:
# Account balance: $10000.00
# Risk per trade: 2.0% = $200.00
# Stop loss: 50 pips
# Position size: 0.4 lots
# Order placed: 123456789
```

### Beispiel 2: Verschiedene Risikostufen

```python
async def compare_risk_levels():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    sl_pips = 30

    # Verschiedene Risikostufen ausprobieren
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"Positionsgrößen für {symbol} mit {sl_pips} pip SL:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  {risk_pct}% Risiko: {volume} lots")

# Ausgabe:
# Position sizes for EURUSD with 30 pip SL:
#   0.5% risk: 0.17 lots
#   1.0% risk: 0.33 lots
#   2.0% risk: 0.67 lots
#   5.0% risk: 1.67 lots
```

### Beispiel 3: Enger vs. weiter Stop Loss

```python
async def compare_stop_losses():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0

    # Verschiedene Stop-Loss-Größen
    stop_losses = [20, 50, 100, 200]

    print(f"Positionsgrößen bei {risk_percent}% Risiko:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  {sl_pips} pip SL: {volume} lots")

# Ausgabe:
# Position sizes at 2.0% risk:
#   20 pip SL: 1.0 lots
#   50 pip SL: 0.4 lots
#   100 pip SL: 0.2 lots
#   200 pip SL: 0.1 lots
```

---

## Typische Fehler

**Fehler 1: Verwendung von Points statt Pips**
```python
# FEHLER: sl_pips erwartet Pips, nicht Points
sl_points = 200  # 200 Points = 20 Pips für EURUSD

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# Rechnet mit 200 Pips statt 20 Pips, das Volumen wird 10-mal zu klein
```

**Lösung:** Rechnen Sie Points in Pips um
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 Pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**Fehler 2: Mindestvolumen nicht prüfen**
```python
# Sehr enger SL oder geringes Risiko kann ein Volumen < Minimum ergeben
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# Gibt volume_min (0.01) zurück, selbst wenn die Berechnung 0.001 ergibt
```

**Lösung:** Prüfen Sie den erhaltenen Wert
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"Warnung: Nutze minimales Volumen {volume}")
    print("Erwägen Sie, das Risiko% zu erhöhen oder den Stop Loss auszuweiten")
```

**Fehler 3: Kontostand ändert sich während des Handels**
```python
# Volumen auf Basis des Anfangs-Kontostands berechnet
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Nach mehreren Trades hat sich der Kontostand geändert
# Es wird jedoch die alte Volumenberechnung verwendet
await sugar.buy_market("EURUSD", volume=volume)  # Kann mehr/weniger als 2% riskieren
```

**Lösung:** Vor jedem Trade neu berechnen
```python
# Vor jedem Trade stets neu berechnen
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Sofort verwenden
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## Profi-Tipps

**Tipp 1: Sichere Positionsgrößenberechnung mit Validierung**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """Calculate position size with validation."""
    # Berechnen
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Beschränkungen abrufen
    info = await sugar.get_symbol_info(symbol)

    # Prüfen, ob am Minimum
    if volume == info.volume_min:
        print(f"WARNUNG: Bei minimalem Volumen {volume}")
        print(f"Tatsächliches Risiko könnte höher als {risk_pct}% sein")

    # Prüfen, ob am Maximum
    if volume == info.volume_max:
        print(f"WARNUNG: Bei maximalem Volumen {volume}")
        print(f"Risiko überschreitet {risk_pct}% - Risiko reduzieren oder SL erweitern")

    return volume

# Verwendung
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**Tipp 2: Tatsächliches Dollar-Risiko berechnen**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """Calculate and display dollar risk."""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Symbolinformationen abrufen
    info = await sugar.get_symbol_info(symbol)

    # Pip-Wert berechnen
    pip_value = info.point * 10 * info.contract_size

    # Dollar-Risiko berechnen
    dollar_risk = sl_pips * pip_value * volume

    print(f"Kontostand: ${balance:.2f}")
    print(f"Risiko: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"Volumen: {volume} lots")
    print(f"SL: {sl_pips} pips")
    print(f"Tatsächliches Risiko: ${dollar_risk:.2f}")

# Verwendung
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**Tipp 3: Risikoverteilung auf mehrere Positionen**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """Allocate total risk across multiple positions."""
    # Risiko gleichmäßig aufteilen
    risk_per_position = total_risk_pct / len(positions)

    sizes = {}
    for pos in positions:
        symbol = pos["symbol"]
        sl_pips = pos["sl_pips"]

        volume = await sugar.calculate_position_size(
            symbol,
            risk_per_position,
            sl_pips
        )

        sizes[symbol] = volume

    return sizes

# Verwendung
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# Jede Position riskiert 2% (6% / 3 Positionen)

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lots")
```

---

## 📚 Siehe auch

- [calculate_required_margin](calculate_required_margin.md) - Margin für eine Position berechnen
- [can_open_position](can_open_position.md) - Prüfen, ob eine Position eröffnet werden kann
- [get_balance](../2.%20Account_Properties/get_balance.md) - Kontostand abrufen
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Symbolparameter abrufen
