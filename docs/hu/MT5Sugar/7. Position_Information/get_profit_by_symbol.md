# Profit szimbólum szerint (`get_profit_by_symbol`)

> **Sugar metódus:** Egy adott szimbólum összes lebegő profit/veszteségét adja vissza.

**API információk:**

* **Metódus:** `sugar.get_profit_by_symbol(symbol)`
* **Visszatér:** A szimbólum összes lebegő P/L-je `float`-ként
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def get_profit_by_symbol(self, symbol: str) -> float
```

---

## 🔽 Bemeneti paraméterek

| Paraméter | Típus | Kötelező | Alapérték | Leírás |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Igen | - | Kereskedési szimbólum (pl. `"EURUSD"`) |

---

## Visszatérési érték

| Típus | Leírás |
|------|-------------|
| `float` | A szimbólum összes lebegő P/L-je a számla devizájában (pozitív = profit, negatív = veszteség) |

---

## 🏛️ Lényeg

**Mit csinál:**

- Összeadja a megadott szimbólum összes pozíciójának profit/veszteségét
- A szimbólum teljes lebegő P/L-jét adja vissza
- Nincs pozíció esetén `0.0`
- A számla devizájában számol

**Kulcsviselkedések:**

- Kis- és nagybetű érzékeny szimbólumegyezés
- BUY és SELL pozíciók is benne vannak
- Nincs illeszkedő pozíció esetén `0.0`
- Csak lebegő (realizálatlan) P/L

---

## ⚡ A motorháztető alatt

```
MT5Sugar.get_profit_by_symbol()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters by symbol
    ↓ sums pos.profit where pos.symbol == symbol
    ↓ returns total
```

**Hívási lánc:**

1. A Sugar meghívja a `Service.get_opened_orders()`-t
2. Szűr szimbólum szerint
3. Összeadja az illeszkedő pozíciók `profit` mezőit
4. Visszaadja az összeget (`0.0`, ha nincs találat)

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## Mikor használd

**Használd a `get_profit_by_symbol()`-et, ha:**

- Szimbólum-specifikus teljesítményt monitorozol
- Szimbólum alapú kockázatkezelés
- Szimbólumok profitabilitásának összehasonlítása
- Szimbólumközpontú stratégia

**Ne használd, ha:**

- Összes szimbólum profitja kell (használd a `get_total_profit()`-et)
- Egy pozíció profitja kell (`position.profit`)
- Realizált profit kell (történeti metódusok)

---

## 🔗 Példák

### 1. példa: Alap szimbólum P/L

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

    # Get profit for EURUSD
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"EURUSD profit: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"EURUSD loss: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD breakeven or no positions")
```

### 2. példa: Szimbólumok összehasonlítása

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

    print("Symbol Performance:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "profit" if profit > 0 else "loss"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: no positions")
```

### 3. példa: Szimbólum-specifikus stop loss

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
    max_loss = -50.0  # Close EURUSD if loss exceeds $50

    # Open EURUSD positions
    await sugar.buy_market(symbol, volume=0.1)

    print(f"Monitoring {symbol} for max loss ${max_loss}...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"{symbol} P&L: ${profit:.2f}")

        if profit <= max_loss:
            print(f"Max loss reached, closing all {symbol} positions")

            # Close all symbol positions
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Closed {closed} {symbol} positions")
            break

        await asyncio.sleep(5)
```

---

## Gyakori buktatók

**1. buktató: Kis- és nagybetű a szimbólumnál**
```python
# ERROR: Symbol case matters
profit = await sugar.get_profit_by_symbol("eurusd")
# Returns 0.0 if positions are "EURUSD"
```

**Megoldás:** Nagybetűs szimbólumok
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**2. buktató: `None` helyett `0`**
```python
# Returns 0.0 if no positions, not None
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 is falsy
    print("Have profit/loss")
```

**Megoldás:** Explicit összehasonlítás
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"EURUSD P&L: ${profit:.2f}")
else:
    print("EURUSD flat or no positions")
```

**3. buktató: Nincs ellenőrizve, hogy van-e pozíció**
```python
# Getting profit for symbol without positions
profit = await sugar.get_profit_by_symbol("XAUUSD")
# Returns 0.0, can't distinguish between:
# 1. No positions
# 2. Positions at breakeven
```

**Megoldás:** Előbb pozíciószám ellenőrzése
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD {count} positions: ${profit:.2f}")
else:
    print("No XAUUSD positions")
```

---

## Pro tippek

**1. tipp: Legjobb / legrosszabb szimbólum**
```python
# Get all traded symbols
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# Find best performer
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"Best: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"Worst: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**2. tipp: Kitettség P/L-lel**
```python
async def symbol_exposure(sugar, symbol):
    """Get complete symbol exposure info."""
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

# Usage
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']} pos, "
      f"{exposure['volume']} lots, ${exposure['profit']:.2f}")
```

**3. tipp: Veszteséges szimbólumok zárása**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """Close positions for symbols with loss > threshold."""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Closed {closed} {symbol} positions (loss: ${profit:.2f})")
```

---

## 📚 Lásd még

- [get_total_profit](get_total_profit.md) – Összes szimbólum profitja
- [get_positions_by_symbol](get_positions_by_symbol.md) – Pozíciók szimbólum szerint
- [count_open_positions](count_open_positions.md) – Számlálás szimbólum szerint
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) – Szimbólum összes pozíciójának zárása