# Gewinn nach Symbol abrufen (`get_profit_by_symbol`)

> **Sugar-Methode:** Gibt den gesamten nicht realisierten Gewinn/Verlust für ein bestimmtes Symbol zurück.

**API-Informationen:**

* **Methode:** `sugar.get_profit_by_symbol(symbol)`
* **Gibt zurück:** Gesamter schwebender G/V für das Symbol als float
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def get_profit_by_symbol(self, symbol: str) -> float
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
| `float` | Gesamter schwebender G/V für das Symbol in Kontowährung (positiv = Gewinn, negativ = Verlust) |

---

## 🏛️ Grundlagen

**Was sie tut:**

- Summiert Gewinn/Verlust über alle Positionen des angegebenen Symbols
- Gibt den gesamten nicht realisierten G/V für dieses Symbol zurück
- Gibt 0.0 zurück, falls keine Positionen für das Symbol vorliegen
- Wird in Kontowährung berechnet

**Wichtige Verhaltensweisen:**

- Symbolvergleich beachtet Groß-/Kleinschreibung
- Schließt sowohl BUY- als auch SELL-Positionen ein
- Gibt 0.0 zurück, wenn keine passenden Positionen vorliegen
- Nur schwebender (nicht realisierter) G/V

---

## ⚡ Unter der Haube

```
MT5Sugar.get_profit_by_symbol()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters by symbol
    ↓ sums pos.profit where pos.symbol == symbol
    ↓ returns total
```

**Aufrufkette:**

1. Sugar ruft Service.get_opened_orders() auf
2. Sugar filtert position_infos nach Symbol
3. Summiert pos.profit für die passenden Positionen
4. Gibt die Gesamtsumme zurück (0.0, falls keine Treffer)

**Zugehörige Dateien:**
- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## Wann zu verwenden

**Verwenden Sie `get_profit_by_symbol()`, wenn:**

- Sie die symbolspezifische Performance überwachen
- Symbolbasiertes Risikomanagement
- Sie die Profitabilität über Symbole hinweg vergleichen
- Symbolfokussierte Strategien

**Nicht verwenden, wenn:**

- Sie den Gesamtgewinn für alle Symbole benötigen (verwenden Sie `get_total_profit()`)
- Sie den Gewinn für eine bestimmte Position benötigen (verwenden Sie position.profit)
- Sie den realisierten Gewinn benötigen (verwenden Sie die History-Methoden)

---

## 🔗 Beispiele

### Beispiel 1: Einfacher G/V nach Symbol

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Gewinn für EURUSD abrufen
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"EURUSD Gewinn: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"EURUSD Verlust: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD Breakeven oder keine Positionen")
```

### Beispiel 2: Symbol-Performance vergleichen

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    print("Symbol-Performance:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "profit" if profit > 0 else "loss"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: keine Positionen")
```

### Beispiel 3: Symbolspezifischer Stop Loss

```python
import asyncio

async def symbol_stop_loss():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_loss = -50.0  # EURUSD schließen, wenn der Verlust $50 übersteigt

    # EURUSD-Positionen eröffnen
    await sugar.buy_market(symbol, volume=0.1)

    print(f"Überwache {symbol} auf max. Verlust ${max_loss}...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"{symbol} P&L: ${profit:.2f}")

        if profit <= max_loss:
            print(f"Max. Verlust erreicht, schließe alle {symbol}-Positionen")

            # Alle Positionen des Symbols schließen
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"{closed} {symbol}-Positionen geschlossen")
            break

        await asyncio.sleep(5)
```

---

## Häufige Fallstricke

**Fallstrick 1: Symbol beachtet Groß-/Kleinschreibung**
```python
# FEHLER: die Groß-/Kleinschreibung des Symbols ist relevant
profit = await sugar.get_profit_by_symbol("eurusd")
# Gibt 0.0 zurück, wenn die Positionen auf "EURUSD" lauten
```

**Lösung:** Verwenden Sie Symbole in Großbuchstaben
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**Fallstrick 2: None statt 0 erwarten**
```python
# Gibt 0.0 zurück, wenn keine Positionen vorliegen, nicht None
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 ist falsy
    print("Gewinn/Verlust vorhanden")
```

**Lösung:** Vergleichen Sie explizit
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"EURUSD P&L: ${profit:.2f}")
else:
    print("EURUSD glatt oder keine Positionen")
```

**Fallstrick 3: Nicht prüfen, ob Positionen existieren**
```python
# Gewinn für ein Symbol ohne Positionen abrufen
profit = await sugar.get_profit_by_symbol("XAUUSD")
# Gibt 0.0 zurück, es lässt sich nicht unterscheiden zwischen:
# 1. Keine Positionen
# 2. Positionen im Break-even
```

**Lösung:** Prüfen Sie zuerst die Anzahl der Positionen
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD {count} Positionen: ${profit:.2f}")
else:
    print("Keine XAUUSD-Positionen")
```

---

## Profi-Tipps

**Tipp 1: Bestes/schlechtestes Symbol nach Performance finden**
```python
# Alle gehandelten Symbole abrufen
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# Bestes Symbol finden
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"Bester: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"Schlechtester: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**Tipp 2: Symbol-Exposure zusammen mit G/V**
```python
async def symbol_exposure(sugar, symbol):
    """Ruft vollständige Informationen zum Symbol-Exposure ab."""
    count = await sugar.count_open_positions(symbol)
    profit = await sugar.get_profit_by_symbol(symbol)

    positions = await sugar.get_positions_by_symbol(symbol)
    total_volume = sum(p.volume for p in positions)

    return {
        "symbol": symbol,
        "count": count,
        "volume": total_volume,
        "profit": profit
    }

# Verwendung
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']} Pos., "
      f"{exposure['volume']} lots, ${exposure['profit']:.2f}")
```

**Tipp 3: Symbol schließen, wenn es unprofitabel ist**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """Schließt Positionen für Symbole mit Verlust > Schwellenwert."""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"{closed} {symbol}-Positionen geschlossen (Verlust: ${profit:.2f})")
```

---

## 📚 Siehe auch

- [get_total_profit](get_total_profit.md) - Gesamtgewinn aller Symbole
- [get_positions_by_symbol](get_positions_by_symbol.md) - Positionen eines Symbols abrufen
- [count_open_positions](count_open_positions.md) - Nach Symbol zählen
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Alle für ein Symbol schließen
