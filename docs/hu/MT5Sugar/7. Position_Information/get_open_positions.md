# Összes nyitott pozíció (`get_open_positions`)

> **Sugar metódus:** Az összes jelenleg nyitott pozíció listáját adja vissza.

**API információk:**

* **Metódus:** `sugar.get_open_positions()`
* **Visszatér:** Pozíció objektumok listája
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def get_open_positions(self)
```

---

## 🔽 Bemeneti paraméterek

Nincs

---

## Visszatérési érték

| Típus | Leírás |
|------|-------------|
| `list[PositionInfo]` | Összes nyitott pozíció (üres lista, ha nincs) |

---

## 🏛️ Lényeg

**Mit csinál:**

- Lekéri a terminál összes nyitott pozícióját
- Python listaként adja vissza
- Minden pozíció teljes adatot tartalmaz (ticket, symbol, volume, profit, stb.)
- Nincs nyitott pozíció esetén üres lista

**Kulcsviselkedések:**

- Valódi pozíció objektumok (nem összesítő)
- A lista lehet üres
- Mezők: ticket, symbol, type, volume, price_open, profit, sl, tp, stb.
- Alapértelmezett rendezési mód (0) szerint

---

## ⚡ A motorháztető alatt

```
MT5Sugar.get_open_positions()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ calls
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ MT5 Terminal
    ↓ returns position_infos list
```

**Hívási lánc:**

1. A Sugar meghívja a `Service.get_opened_orders()`-t `sort_mode=0`-val
2. A Service továbbítja az `Account.opened_orders()`-nak
3. Az Account gRPC kérést küld a terminálnak
4. A terminál visszaadja az összes nyitott pozíciót
5. A Sugar a `position_infos`-ból Python listát készít
6. Visszaadja a listát (lehet üres)

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## Mikor használd

**Használd a `get_open_positions()`-et, ha:**

- Végig kell menned az összes pozíción
- Pozíció részleteket ellenőrzöl
- Egyedi pozíciószűrőket építesz
- Az összes aktív trade monitorozása

**Ne használd, ha:**

- Csak darabszám kell (használd a `count_open_positions()`-t)
- Csak létezés (használd a `has_open_position()`-t)
- Egy konkrét pozíció (használd a `get_position_by_ticket()`-t)

---

## 🔗 Példák

### 1. példa: Összes pozíció listázása

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Get all positions
    positions = await sugar.get_open_positions()

    if not positions:
        print("No open positions")
    else:
        print(f"Open positions: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lots, "
                  f"Profit: ${pos.profit:.2f}")

# Output:
# Open positions: 3
# #123456: EURUSD 0.1 lots, Profit: $12.50
# #123457: GBPUSD 0.05 lots, Profit: -$5.30
# #123458: USDJPY 0.2 lots, Profit: $25.80
```

### 2. példa: Statisztika számítása

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        # Calculate stats
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"Total positions: {len(positions)}")
        print(f"Total volume: {total_volume} lots")
        print(f"Total profit: ${total_profit:.2f}")
        print(f"Profitable: {profitable}, Losing: {losing}")
```

### 3. példa: Minden nyereséges pozíció zárása

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"Closed #{pos.ticket} with ${pos.profit:.2f} profit")

    print(f"Closed {closed_count} profitable positions")
```

---

## Gyakori buktatók

**1. buktató: Feltételezés, hogy a lista soha nem üres**
```python
# ERROR: Crashes if no positions
positions = await sugar.get_open_positions()
first_position = positions[0]  # IndexError if empty
```

**Megoldás:** Mindig ellenőrizd, üres-e a lista
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("No positions open")
```

**2. buktató: Módosítás iterálás közben**
```python
# ERROR: Modifying list while iterating
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # List may change during iteration
```

**Megoldás:** Másolaton iterálj vagy gyűjts ticketeket
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**3. buktató: Pozíciótípus nincs kezelve**
```python
# Treating all positions as BUY
for pos in positions:
    # pos.type might be SELL!
    pass
```

**Megoldás:** Ellenőrizd a pozíció típusát
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"BUY position: {pos.symbol}")
    else:  # SELL
        print(f"SELL position: {pos.symbol}")
```

---

## Pro tippek

**1. tipp: Több kritérium szerinti szűrés**
```python
positions = await sugar.get_open_positions()

# Get large profitable EUR positions
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"Found {len(eur_profitable)} large profitable EUR positions")
```

**2. tipp: Csoportosítás szimbólum szerint**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# Group positions by symbol
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} pos, "
          f"{total_volume} lots, ${total_profit:.2f}")
```

**3. tipp: Rendezés profit szerint**

```python
positions = await sugar.get_open_positions()

# Sort by profit (descending)
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("Best performers:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 Lásd még

- [get_position_by_ticket](get_position_by_ticket.md) – Konkrét pozíció
- [get_positions_by_symbol](get_positions_by_symbol.md) – Szűrés szimbólumra
- [count_open_positions](count_open_positions.md) – Pozíciók száma
- [has_open_position](has_open_position.md) – Van-e nyitott pozíció