# Nyitott pozíciók számolása (`count_open_positions`)

> **Sugar metódus:** A nyitott pozíciók számát adja vissza (opcionálisan szimbólum szerinti szűréssel).

**API információk:**

* **Metódus:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **Visszatér:** Pozíciók száma egész számként
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Bemeneti paraméterek

| Paraméter | Típus | Kötelező | Alapérték | Leírás |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nem | `None` | Szűrés szimbólumra (`None` = mind számolása) |

---

## Visszatérési érték

| Típus | Leírás |
|------|-------------|
| `int` | Nyitott pozíciók száma (0, ha nincs) |

---

## 🏛️ Lényeg

**Mit csinál:**

- Megszámolja a nyitott pozíciókat
- Opcionálisan szűr szimbólum szerint
- Egész számot ad vissza
- Nincs pozíció esetén 0

**Kulcsviselkedések:**

- Szűrő nélkül: MINDEN pozíció
- Szimbólummal: csak az adott szimbólum
- Kis- és nagybetű érzékeny egyezés
- Mindig `int` (soha nem `None`)

---

## ⚡ A motorháztető alatt

```
MT5Sugar.count_open_positions()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ counts len(position_infos)
    ↓ or sum(1 for pos if pos.symbol == symbol)
    ↓ returns count
```

**Hívási lánc:**

1. A Sugar meghívja a `Service.get_opened_orders()`-t
2. Szűrő nélkül: `len(position_infos)`
3. Szimbólummal: illeszkedő pozíciók száma
4. Egész szám visszaadása

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## Mikor használd

**Használd a `count_open_positions()`-et, ha:**

- Pozíciók számára van szükséged
- Maximum pozíciószámot korlátozol
- A pozíciószámot monitorozod
- Statisztika és riport

**Ne használd, ha:**

- Csak létezést ellenőrzöl (használd a `has_open_position()`-t)
- Részletek kellenek (használd a `get_open_positions()`-t)
- Konkrét pozíció kell (használd a `get_position_by_ticket()`-t)

---

## 🔗 Példák

### 1. példa: Alap számlálás

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Count all positions
    total = await sugar.count_open_positions()
    print(f"Total open positions: {total}")

    # Count by symbol
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### 2. példa: Maximum pozíciókorlát

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5

    # Check before opening
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Opened position #{ticket} ({current_count + 1}/{max_positions})")
    else:
        print(f"Maximum positions reached ({max_positions})")
```

### 3. példa: Szimbólum-specifikus korlátok

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    # Count EURUSD positions
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Opened {symbol} position ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"Max {symbol} positions reached")
```

---

## Gyakori buktatók

**1. buktató: Kis- és nagybetű a szimbólumnál**
```python
# ERROR: Symbol case matters
count = await sugar.count_open_positions("eurusd")
# Returns 0 if positions are "EURUSD"
```

**Megoldás:** Nagybetűs szimbólumok
```python
count = await sugar.count_open_positions("EURUSD")
```

**2. buktató: `None` helyett `0`**
```python
# count_open_positions returns 0, not None
count = await sugar.count_open_positions()

if count:  # This works (0 is falsy)
    print("Have positions")
```

**Megoldás:** Explicit összehasonlítás vagy truthiness
```python
# Both work
if count > 0:
    print("Have positions")

if count:
    print("Have positions")
```

**3. buktató: A számlálás nincs cache-elve**
```python
# Inefficient: counting repeatedly in loop
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # Fetches all positions every iteration
        pass
```

**Megoldás:** Cache-eld, ha többször ellenőrzöd
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # Use cached value
        pass
```

---

## Pro tippek

**1. tipp: Pozíciókapacitás ellenőrzése**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """Get how many more positions can be opened."""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# Usage
remaining = await get_remaining_capacity(sugar)
print(f"Can open {remaining} more positions")
```

**2. tipp: Szimbólumeloszlás elemzése**
```python
# Analyze position distribution across symbols
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} positions")
```

**3. tipp: Várakozás cél számig**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """Wait until position count reaches expected."""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"Reached {current} positions")
            break

        print(f"Waiting... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 Lásd még

- [has_open_position](has_open_position.md) – Van-e nyitott pozíció
- [get_open_positions](get_open_positions.md) – Összes pozíció
- [get_positions_by_symbol](get_positions_by_symbol.md) – Pozíciók szimbólum szerint
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) – Mind lezárása