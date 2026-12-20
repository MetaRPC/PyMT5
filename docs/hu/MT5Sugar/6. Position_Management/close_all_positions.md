# Összes pozíció lezárása (`close_all_positions`)

> **Sugar metódus:** Lezár minden nyitott pozíciót, opcionálisan szimbólum szerinti szűréssel.

**API információk:**

* **Metódus:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **Visszatér:** Lezárt pozíciók száma (`int`)
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Bemeneti paraméterek

| Paraméter | Típus | Kötelező | Alapérték | Leírás |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nem | `None` | Ha megadva, csak ezen szimbólum pozícióit zárja |

---

## Visszatérési érték

| Típus | Leírás |
|------|-------------|
| `int` | Sikeresen lezárt pozíciók száma |

---

## 🏛️ Lényeg

**Mit csinál:**

- Lekéri a terminál összes nyitott pozícióját
- Egyenként lezárja őket
- Opcionálisan szűr szimbólum szerint
- Egyedi hibák esetén is folytatja a zárást

**Kulcsviselkedések:**

- A sikeresen lezárt pozíciók számát adja vissza
- Megadott `symbol` esetén szűr
- Egyedi sikertelenség esetén naplózza a hibát és megy tovább
- Üres lista esetén biztonságos (0-t ad vissza)

---

## ⚡ A motorháztető alatt

```
MT5Sugar.close_all_positions()
    ↓ fetches all positions
MT5Service.get_opened_orders()
    ↓ iterates and closes each
MT5Sugar.close_position() (for each)
    ↓ calls
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**Hívási lánc:**

1. A Sugar meghívja a `Service.get_opened_orders()`-t az összes pozíció lekéréséhez
2. Végigmegy a `position_infos` listán
3. Szűrő esetén kihagyja a nem illeszkedő szimbólumokat
4. Minden pozíciónál belsőleg `close_position()`-t hív
5. Megszámolja a sikeres zárásokat (`close_position` `True`)
6. Egyedi hibák esetén is folytat (hiba naplózva)
7. Visszaadja a sikeres zárások összesített számát

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- Belső zárás: `src/pymt5/mt5_sugar.py:1141`

---

## Mikor használd

**Használd a `close_all_positions()`-et, ha:**

- Nap/session végén takarítasz
- Vészhelyzetben mindent le kell zárnod
- Stratégia reset vagy újraindítás
- Számlaszintű kockázatkezelés

**Ne használd, ha:**

- Egy konkrét pozíciót akarsz zárni (használd a `close_position()`-t)
- Részleges zárás kell (használd a `close_position_partial()`-t)
- Néhány pozíciót nyitva akarsz hagyni

---

## 🔗 Példák

### 1. példa: Minden pozíció zárása (szűrés nélkül)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open several positions
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"Opened positions: #{ticket1}, #{ticket2}, #{ticket3}")

    # Close all positions
    closed_count = await sugar.close_all_positions()

    print(f"Closed {closed_count} positions")

# Output:
# Opened positions: #123456, #123457, #123458
# Closed 3 positions
```

### 2. példa: Egy szimbólum pozícióinak zárása

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Open positions on different symbols
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # Close only EURUSD positions
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"Closed {eurusd_closed} EURUSD positions")
    print("GBPUSD position still open")

# Output:
# Closed 2 EURUSD positions
# GBPUSD position still open
```

### 3. példa: Nap végi takarítás

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Trading logic during the day...
    # (open positions, monitor, etc.)

    # At 5 PM, close all positions
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 5:00 PM

        if now >= close_time:
            print("End of day - closing all positions")

            closed_count = await sugar.close_all_positions()
            print(f"Closed {closed_count} positions")

            # Show final balance
            balance = await sugar.get_balance()
            print(f"Final balance: ${balance}")

            break

        await asyncio.sleep(60)  # Check every minute
```

---

## Gyakori buktatók

**1. buktató: Azt várni, hogy minden pozíció bezáródik**
```python
# Some positions may fail to close
closed = await sugar.close_all_positions()

# If you had 5 positions, closed might be 4 or 3
# (some may fail due to market conditions, etc.)
```

**Megoldás:** Ellenőrizd a visszatérési értéket és validáld
```python
# Get count before closing
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# Close all
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"Warning: Only {closed_count}/{initial_count} closed")
    # Retry or investigate
```

**2. buktató: Pozíciók zárása függő megbízások mellett**
```python
# close_all_positions() only closes POSITIONS, not PENDING ORDERS
await sugar.buy_limit(price=1.0840)  # Pending order
await sugar.buy_market()              # Open position

closed = await sugar.close_all_positions()  # Only closes position
# Pending order still active!
```

**Megoldás:** A függő megbízásokat külön töröld
```python
# Close positions
await sugar.close_all_positions()

# Note: close_all_positions() closes open positions only; pending orders
# are not affected and must be cancelled through the service/account layer.
```

**3. buktató: Részleges sikertelenség kezelésének hiánya**
```python
# If 1 out of 5 fails, you might not notice
closed = await sugar.close_all_positions()
# Silently continues, returns 4 instead of 5
```

**Megoldás:** Naplózz és ellenőrizd
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"Failed to close {initial - closed} positions")

    # Check which positions remain
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"Position #{pos.ticket} still open")
```

---

## Pro tippek

**1. tipp: Teljes profit lekérése zárás előtt**
```python
# Check total profit/loss before closing all
total_profit = await sugar.get_floating_profit()

print(f"Total P&L: ${total_profit:.2f}")

# Close all positions
closed = await sugar.close_all_positions()

print(f"Closed {closed} positions with ${total_profit:.2f} P&L")
```

**2. tipp: Zárás szimbólumonként sorban**
```python
# Close positions symbol by symbol for better control
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: closed {count} positions")
    total_closed += count

print(f"Total closed: {total_closed}")
```

**3. tipp: Újrapróbálás részleges hiba esetén**
```python
# Retry closing remaining positions
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("All positions closed")
        break

    print(f"Attempt {attempt + 1}: Closing {remaining} positions")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("All positions closed")
        break

    await asyncio.sleep(2)  # Wait before retry
```

---

## 📚 Lásd még

- [close_position](close_position.md) – Konkrét pozíció zárása ticket alapján
- [close_position_partial](close_position_partial.md) – Részleges zárás
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) – Összes lebegő profit