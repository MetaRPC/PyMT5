# Van-e nyitott pozíció (`has_open_position`)

> **Sugar metódus:** Gyors ellenőrzés, van-e nyitott pozíció (opcionálisan szimbólum szerinti szűréssel).

**API információk:**

* **Metódus:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **Visszatér:** `True`, ha van pozíció, egyébként `False`
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 Bemeneti paraméterek

| Paraméter | Típus | Kötelező | Alapérték | Leírás |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nem | `None` | Szűrés szimbólumra (`None` = bármely szimbólum) |

---

## Visszatérési érték

| Típus | Leírás |
|------|-------------|
| `bool` | `True`, ha van illeszkedő pozíció, egyébként `False` |

---

## 🏛️ Lényeg

**Mit csinál:**

- Ellenőrzi, van-e nyitott pozíció
- Opcionálisan szűr szimbólum szerint
- Logikai értéket ad vissza
- Hatékony: nem tölti le a teljes pozícióadatot

**Kulcsviselkedések:**

- Szűrő nélkül: BÁRMELY nyitott pozíció
- Szimbólummal: csak az adott szimbólum
- Kis- és nagybetű érzékeny
- Nincs pozíció esetén `False`

---

## ⚡ A motorháztető alatt

```
MT5Sugar.has_open_position()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ checks len(position_infos) > 0
    ↓ or any(pos.symbol == symbol)
    ↓ returns boolean
```

**Hívási lánc:**

1. A Sugar meghívja a `Service.get_opened_orders()`-t
2. Szűrő nélkül: `len(position_infos) > 0`
3. Szimbólummal: van-e illeszkedő pozíció
4. `True` találatnál, különben `False`

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## Mikor használd

**Használd a `has_open_position()`-et, ha:**

- Gyors létezésellenőrzés művelet előtt
- Validálod, hogy nincs pozíció
- Feltételes logika pozíció alapján
- Előzetes (pre-flight) ellenőrzés

**Ne használd, ha:**

- Darabszám kell (használd a `count_open_positions()`-t)
- Részletek kellenek (használd a `get_open_positions()`-t)
- Konkrét pozíció kell (használd a `get_position_by_ticket()`-t)

---

## 🔗 Példák

### 1. példa: Ellenőrzés nyitás előtt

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

    # Only open if no positions
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Opened position #{ticket}")
    else:
        print("Already have open positions, skipping")
```

### 2. példa: Szimbólum-specifikus ellenőrzés

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Check specific symbol
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"EURUSD positions: {'Yes' if has_eurusd else 'No'}")
    print(f"GBPUSD positions: {'Yes' if has_gbpusd else 'No'}")

    # Open only if no EURUSD
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### 3. példa: Várakozás, amíg minden lezárul

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Close all positions
    await sugar.close_all_positions()

    print("Waiting for all positions to close...")

    # Wait until no positions remain
    while await sugar.has_open_position():
        print("Still have open positions...")
        await asyncio.sleep(2)

    print("All positions closed")
```

---

## Gyakori buktatók

**1. buktató: Kis- és nagybetű a szimbólumnál**
```python
# ERROR: Symbol case matters
has_pos = await sugar.has_open_position("eurusd")
# Returns False if positions are "EURUSD"
```

**Megoldás:** Nagybetűs szimbólumok
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**2. buktató: Összekeverés a darabszámmal**
```python
# has_open_position returns bool, not count
if await sugar.has_open_position():
    # Don't know HOW MANY positions
    pass
```

**Megoldás:** Számolás, ha darab kell
```python
count = await sugar.count_open_positions()
print(f"Have {count} positions")
```

**3. buktató: Hiányzó `await` (async metódus)**
```python
# ERROR: Forgetting await
if sugar.has_open_position():  # Missing await
    pass
```

**Megoldás:** Mindig `await` az async metódusoknál
```python
if await sugar.has_open_position():
    pass
```

---

## Pro tippek

**1. tipp: Gyors előellenőrzési minta**
```python
# Common pattern: check before action
if await sugar.has_open_position("EURUSD"):
    print("Already trading EURUSD")
else:
    # Safe to open new position
    await sugar.buy_market("EURUSD", volume=0.1)
```

**2. tipp: Több szimbólum ellenőrzése**
```python
# Check multiple symbols efficiently
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: trading")
    else:
        print(f"{symbol}: flat")
```

**3. tipp: Assertként használat**
```python
# Ensure no positions before test
assert not await sugar.has_open_position(), "Must start with no positions"

# Run test logic
ticket = await sugar.buy_market(volume=0.01)

# Verify position opened
assert await sugar.has_open_position(), "Position should be open"
```

---

## 📚 Lásd még

- [count_open_positions](count_open_positions.md) – Pozíciók száma
- [get_open_positions](get_open_positions.md) – Összes pozíció
- [get_positions_by_symbol](get_positions_by_symbol.md) – Pozíciók szimbólum szerint
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) – Mind lezárása