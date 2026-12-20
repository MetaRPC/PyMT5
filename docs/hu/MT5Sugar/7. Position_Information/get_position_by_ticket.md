# Pozíció lekérése ticket alapján (`get_position_by_ticket`)

> **Sugar metódus:** Konkrét pozíciót ad vissza ticket szám alapján.

**API információk:**

* **Metódus:** `sugar.get_position_by_ticket(ticket)`
* **Visszatér:** Pozíció objektum vagy `None`, ha nincs találat
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 Bemeneti paraméterek

| Paraméter | Típus | Kötelező | Alapérték | Leírás |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Igen | - | A keresett pozíció ticket száma |

---

## Visszatérési érték

| Típus | Leírás |
|------|-------------|
| `PositionInfo \| None` | Pozíció objektum találatnál, `None` ha nincs |

---

## 🏛️ Lényeg

**Mit csinál:**

- Megadott ticket számú pozíciót keres
- Találatnál teljes pozícióinformációt ad vissza
- Nincs találatnál `None`
- Az összes nyitott pozíció között keres

**Kulcsviselkedések:**

- Nincs találatnál `None` (nem exception)
- Csak nyitott pozíciók (lezártak nem)
- Első egyezés (a ticket egyedi)
- Teljes objektum minden mezővel

---

## ⚡ A motorháztető alatt

```
MT5Sugar.get_position_by_ticket()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ iterates position_infos
    ↓ matches ticket
    ↓ returns position or None
```

**Hívási lánc:**

1. A Sugar meghívja a `Service.get_opened_orders()`-t
2. Végigmegy a `position_infos` listán
3. Összeveti `pos.ticket` értékét a céltickettel
4. Egyezésnél visszaadja a pozíciót
5. Nincs egyezésnél `None`

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## Mikor használd

**Használd a `get_position_by_ticket()`-et, ha:**

- Egy konkrét pozíció részletei kellenek
- Van ticket egy korábbi műveletből
- Ellenőrzöd, hogy adott pozíció még nyitva van-e
- Egy adott trade monitorozása

**Ne használd, ha:**

- Minden pozíció kell (használd a `get_open_positions()`-t)
- Csak létezés (használd a `has_open_position()`-t)
- Szimbólum szerinti lista (használd a `get_positions_by_symbol()`-t)

---

## 🔗 Példák

### 1. példa: Pozíció állapot ellenőrzése

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_position():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Open position
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Opened position #{ticket}")

    # Later: get position details
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"Position found:")
        print(f"  Symbol: {position.symbol}")
        print(f"  Volume: {position.volume}")
        print(f"  Profit: ${position.profit:.2f}")
    else:
        print(f"Position #{ticket} not found (already closed?)")
```

### 2. példa: Monitorozás célig

```python
import asyncio

async def monitor_until_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Open position
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"Monitoring position #{ticket} until ${target_profit} profit")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("Position closed (SL/TP hit or manually closed)")
            break

        print(f"Current profit: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("Target reached, closing position")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### 3. példa: Több pozíció ellenőrzése

```python
async def verify_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Open several positions
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # Later: verify all still open
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"Still open: {len(still_open)}")
    print(f"Closed: {len(closed)}")
```

---

## Gyakori buktatók

**1. buktató: `None` nincs kezelve**
```python
# ERROR: Crashes if position closed
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # AttributeError if None
```

**Megoldás:** Mindig ellenőrizd a `None`-t
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("Position not found")
```

**2. buktató: Rossz ticket**
```python
# Ticket from order placement (pending order)
order_ticket = await sugar.buy_limit(price=1.0840)

# ERROR: Pending order ticket != position ticket
position = await sugar.get_position_by_ticket(order_ticket)
# Returns None until order fills
```

**Megoldás:** Különítsd el a megbízás és pozíció ticketet
```python
# When limit order fills, it becomes position with SAME ticket
order_ticket = await sugar.buy_limit(price=1.0840)

# Wait for order to fill...
# Then it becomes position
position = await sugar.get_position_by_ticket(order_ticket)
```

**3. buktató: Ismételt hívások szűk ciklusban**
```python
# Inefficient: fetching all positions repeatedly
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # Fetches ALL positions every iteration
    await asyncio.sleep(0.1)  # 10 times per second!
```

**Megoldás:** Ésszerű polling intervallum
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # Once every 5 seconds
```

---

## Pro tippek

**1. tipp: Pozícióadat cache-elése**

```python
# Avoid repeated lookups
position = await sugar.get_position_by_ticket(ticket)

if position:
    # Use cached data for multiple operations
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lots = ${profit:.2f}")
```

**2. tipp: Pozíció követése műveletek között**
```python
# Open and track position
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# After some time
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"Moved {pips_moved:.1f} pips from entry")
```

**3. tipp: Több ticket batch ellenőrzése**

```python
async def check_tickets(sugar, tickets):
    """Check multiple tickets efficiently."""
    # Get all positions once
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # Filter in memory
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# Usage
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"Found {len(positions)} of {len(tickets)} positions")
```

---

## 📚 Lásd még

- [get_open_positions](get_open_positions.md) – Összes pozíció
- [get_positions_by_symbol](get_positions_by_symbol.md) – Szűrés szimbólumra
- [has_open_position](has_open_position.md) – Van-e pozíció
- [close_position](../6.%20Position_Management/close_position.md) – Pozíció zárása