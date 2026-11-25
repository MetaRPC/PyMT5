# Erforderliche Margin berechnen (`calculate_required_margin`)

> **Sugar-Methode:** Berechnet die Margin, die zum Eröffnen einer Position mit den angegebenen Parametern erforderlich ist.

**API-Informationen:**

* **Methode:** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **Rückgabe:** Erforderliche Margin in der Kontowährung (float)
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 Eingabeparameter

| Parameter | Typ | Erforderlich | Standard | Beschreibung |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol (z. B. "EURUSD") |
| `volume` | `float` | Ja | - | Positionsvolumen in Lot |
| `order_type` | `Optional[int]` | Nein | `None` | Enum des Ordertyps (Standard: BUY) |

---

## Rückgabewert

| Typ | Beschreibung |
|------|-------------|
| `float` | Erforderliche Margin in der Kontowährung (z. B. USD) |

---

## 🏛️ Grundlagen

**Was sie macht:**

- Berechnet die zum Eröffnen einer Position nötige Margin
- Verwendet die eingebaute Margin-Berechnung von MT5
- Berücksichtigt Hebel und Symbolspezifikationen
- Gibt den Betrag in der Kontowährung zurück

**Wichtiges Verhalten:**

- Nimmt standardmäßig eine BUY-Order an, wenn der Typ nicht angegeben ist
- Verwendet den aktuellen Marktkurs (ASK für BUY, BID für SELL)
- Berechnung: `margin = (volume × contract_size × price) / leverage`
- Umgeht die Service-Schicht, ruft Account direkt auf
- Gibt die tatsächliche Margin-Anforderung von MT5 zurück

**Formel:**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ Unter der Haube

```
MT5Sugar.calculate_required_margin()
    ↓ ruft auf
MT5Service.get_symbol_tick(symbol)
    ↓ erstellt OrderCalcMarginRequest
    ↓ ruft auf
MT5Account.order_calc_margin(request)
    ↓ gRPC protobuf
TradingService.OrderCalcMargin()
    ↓ MT5-Terminal berechnet die Margin
    ↓ gibt result.margin zurück
```

**Aufrufkette:**

1. Sugar ruft Service.get_symbol_tick() für den aktuellen Kurs auf
2. Sugar bestimmt den Kurs anhand von order_type (ASK für BUY, BID für SELL)
3. Sugar erstellt OrderCalcMarginRequest mit symbol, type, volume, price
4. Sugar holt die Account-Instanz vom Service
5. Sugar ruft Account.order_calc_margin() direkt auf
6. Account sendet die gRPC-Anfrage zur Margin-Berechnung
7. Das Terminal berechnet die exakte Margin-Anforderung
8. Gibt den Margin-Wert als float zurück

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:1841`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## Wann verwenden

**Verwenden Sie `calculate_required_margin()`, wenn:**

- Sie vor dem Handel die Margin-Deckung prüfen
- Sie die maximal mögliche Positionsgröße berechnen
- Risikomanagement-Berechnungen
- Vorhandelsprüfung
- Überwachung des Margin-Niveaus

**Nicht verwenden, wenn:**

- Sie keine exakte Margin benötigen (verwenden Sie eine Schätzung)
- die ungefähre Margin bereits bekannt ist
- keine Margin-Beschränkungen bestehen
- die Performance kritisch ist

---

## 🔗 Beispiele

### Beispiel 1: Margin vor dem Handel prüfen

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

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
    volume = 1.0

    # Erforderliche Margin berechnen
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # Verfügbare Margin abrufen
    free_margin = await sugar.get_free_margin()

    print(f"Erforderliche Margin: ${margin_needed:.2f}")
    print(f"Verfügbare Margin: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("Ausreichende Margin - eröffne Position")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Order eröffnet: {ticket}")
    else:
        print("Unzureichende Margin")
        shortage = margin_needed - free_margin
        print(f"Fehlbetrag: ${shortage:.2f}")

# Ausgabe:
# Required margin: $1084.32
# Available margin: $5000.00
# Sufficient margin - opening position
# Order opened: 123456789
```

### Beispiel 2: Maximal mögliches Volumen berechnen

```python
async def max_affordable_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Verfügbare Margin abrufen
    free_margin = await sugar.get_free_margin()

    print(f"Verfügbare Margin: ${free_margin:.2f}")

    # Binäre Suche nach dem maximalen Volumen
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= free_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Auf den Symbolschritt runden
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"Maximal erschwingliches Volumen: {best_volume} lots")
    print(f"Erforderliche Margin: ${margin_for_best:.2f}")

# Ausgabe:
# Available margin: $5000.00
# Maximum affordable volume: 4.61 lots
# Margin required: $4998.23
```

### Beispiel 3: Margin für verschiedene Symbole vergleichen

```python
async def compare_margin_requirements():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 1.0

    print(f"Erforderliche Margin für {volume} lot:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    # Verfügbare Margin abrufen
    free_margin = await sugar.get_free_margin()
    print(f"\nVerfügbare Margin: ${free_margin:.2f}")

    # Günstigstes Symbol finden
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\nGünstigster Handel: {cheapest} (${margins[cheapest]:.2f})")

# Ausgabe:
# Margin required for 1.0 lot:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# Available margin: $5000.00
#
# Cheapest to trade: EURUSD ($1084.32)
```

---

## Typische Fehler

**Fehler 1: Bestehende Positionen nicht berücksichtigen**
```python
# FEHLER: die freie Margin berücksichtigt bereits offene Positionen
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# Das ist korrekt - free_margin ist bereits um offene Positionen reduziert
if margin_needed <= free_margin:
    # Sicher zu eröffnen
```

**Fehler 2: Veraltete Margin-Berechnung verwenden**
```python
# FEHLER: der Kurs ändert sich - die Margin ändert sich
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# Die Margin-Berechnung ist jetzt veraltet
if margin <= free_margin:  # Alter Margin-Wert
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Lösung:** Unmittelbar vor dem Handel berechnen
```python
# Frische Margin direkt vor dem Trade berechnen
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # Sofort ausführen
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Fehler 3: Parameter order_type ignorieren**
```python
# In den meisten Fällen ist die Margin für BUY/SELL gleich
# Bei manchen Symbolen kann es jedoch richtungsabhängige Margin-Unterschiede geben

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# Standard: BUY
```

**Lösung:** Geben Sie bei Bedarf den Ordertyp an
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Für BUY
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# Für SELL
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## Profi-Tipps

**Tipp 1: Helfer zur Margin-Prüfung**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """Check if sufficient margin for position."""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"Insufficient margin: need ${margin_needed:.2f}, "
            f"have ${free_margin:.2f}, short ${shortage:.2f}"
        )

    return True

# Verwendung
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"Eröffnen nicht möglich: {e}")
```

**Tipp 2: Margin-Niveau nach dem Trade berechnen**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """Show how margin level would change after trade."""
    # Aktueller Zustand
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # Zusätzlich erforderliche Margin berechnen
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # Simulierter Zustand nach dem Trade
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("Aktueller Zustand:")
    print(f"  Margin: ${margin:.2f}")
    print(f"  Freie Margin: ${free_margin:.2f}")
    print(f"  Margin-Level: {margin_level:.2f}%")

    print(f"\nNach Eröffnung von {volume} lots {symbol}:")
    print(f"  Margin: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  Freie Margin: ${new_free_margin:.2f}")
    print(f"  Margin-Level: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\nWARNUNG: Margin-Level würde unter 100% fallen!")

# Verwendung
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**Tipp 3: Optimales Volumen für ein Ziel-Margin-Niveau finden**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """Calculate volume that maintains target margin level."""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # Maximal zulässige zusätzliche Margin berechnen
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print(f"Bereits unter dem Ziel-Margin-Level")
        return 0.0

    # Binäre Suche nach dem Volumen
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= max_additional_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Auf den Symbolschritt runden
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# Verwendung
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"Sicheres Volumen zur Aufrechterhaltung von 200% Margin-Level: {volume} lots")
```

---

## 📚 Siehe auch

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Verfügbare Margin abrufen
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) - Margin-Niveau in Prozent abrufen
- [can_open_position](can_open_position.md) - Prüfen, ob eine Position eröffnet werden kann
- [calculate_position_size](calculate_position_size.md) - Positionsgröße nach Risiko berechnen
