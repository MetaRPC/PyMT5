# Pozíciók lekérése szimbólum szerint (`get_positions_by_symbol`)

> **Sugar metódus:** Egy adott szimbólum összes pozícióját adja vissza.

**API információk:**

* **Metódus:** `sugar.get_positions_by_symbol(symbol)`
* **Visszatér:** A szimbólum pozícióinak listája (lehet üres)
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def get_positions_by_symbol(self, symbol: str)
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
| `list[PositionInfo]` | A szimbólum pozíciói (üres lista, ha nincs) |

---

## 🏛️ Lényeg

**Mit csinál:**

- Az összes nyitott pozíciót szűri szimbólumra
- Illeszkedő pozíciók listáját adja vissza
- Nincs találatnál üres lista
- Kis- és nagybetű érzékeny egyezés

**Kulcsviselkedések:**

- Lista visszaadása (lehet üres)
- Pontos szimbólumegyezés kell
- BUY és SELL pozíciók is benne vannak
- Több pozíció ugyanazon a szimbólumon támogatott

---

## ⚡ A motorháztető alatt

```
MT5Sugar.get_positions_by_symbol()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters position_infos
    ↓ pos.symbol == symbol
    ↓ returns filtered list
```

**Hívási lánc:**

1. A Sugar meghívja a `Service.get_opened_orders()`-t
2. Szűri a `position_infos`-t szimbólum szerint
3. Visszaadja az illeszkedő pozíciók listáját
4. Nincs egyezésnél üres lista

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## Mikor használd

**Használd a `get_positions_by_symbol()`-et, ha:**

- Egy szimbólum pozícióit kezeled
- Szimbólum-specifikus kitettséget számolsz
- Minden pozíciót lezársz egy szimbólumon
- Szimbólumközpontú stratégia

**Ne használd, ha:**

- Minden pozíció kell (használd a `get_open_positions()`-t)
- Csak darabszám (használd a `count_open_positions(symbol)`-t)
- Csak létezés (használd a `has_open_position(symbol)`-t)

---

## 🔗 Példák

### 1. példa: EURUSD pozíciók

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

    # Get all EURUSD positions
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("No EURUSD positions")
    else:
        print(f"EURUSD positions: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lots, "
                  f"${pos.profit:.2f}")

# Output:
# EURUSD positions: 2
#   #123456: BUY 0.1 lots, $12.50
#   #123457: SELL 0.05 lots, -$3.20
```

### 2. példa: Szimbólum összes pozíciójának zárása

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

    # Get all GBPUSD positions
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"Closing {len(positions)} {symbol} positions...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"Closed #{pos.ticket}")

    print(f"Closed {closed}/{len(positions)} positions")
```

### 3. példa: Szimbólum kitettség elemzése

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
        # Calculate net exposure
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # Calculate P&L
        total_profit = sum(p.profit for p in positions)

        print(f"{symbol} Exposure:")
        print(f"  BUY: {buy_volume} lots")
        print(f"  SELL: {sell_volume} lots")
        print(f"  NET: {net_volume:+.2f} lots")
        print(f"  P&L: ${total_profit:.2f}")
```

---

## Gyakori buktatók

**1. buktató: Kis- és nagybetű**
```python
# ERROR: Symbol case matters
positions = await sugar.get_positions_by_symbol("eurusd")
# Returns [] if positions are "EURUSD"
```

**Megoldás:** Nagybetűs szimbólumnevek
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# or
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**2. buktató: Feltételezés, hogy a lista soha nem üres**
```python
# ERROR: Crashes if no positions
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # IndexError if empty
```

**Megoldás:** Ellenőrizd, üres-e a lista
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("No EURUSD positions")
```

**3. buktató: Módosítás iterálás közben**
```python
# ERROR: Closing positions while iterating
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # List won't update during iteration
```

**Megoldás:** Előbb gyűjtsd a ticketeket
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## Pro tippek

**1. tipp: Nettó pozíció számítása**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# Calculate net exposure (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"Net LONG: {net} lots")
elif net < 0:
    print(f"Net SHORT: {abs(net)} lots")
else:
    print("Flat (hedged)")
```

**2. tipp: Legnagyobb pozíció**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"Largest position: #{largest.ticket} ({largest.volume} lots)")
```

**3. tipp: Összes szimbólum egyszerre**
```python
async def analyze_all_symbols(sugar):
    """Analyze exposure for all traded symbols."""
    all_positions = await sugar.get_open_positions()

    # Group by symbol
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} pos, "
              f"{total_volume} lots, ${total_profit:.2f}")
```

---

## 📚 Lásd még

- [get_open_positions](get_open_positions.md) – Összes pozíció
- [get_position_by_ticket](get_position_by_ticket.md) – Konkrét pozíció
- [count_open_positions](count_open_positions.md) – Számlálás szimbólum szerint
- [get_profit_by_symbol](get_profit_by_symbol.md) – Szimbólum profitja
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) – Szimbólum összes pozíciójának zárása