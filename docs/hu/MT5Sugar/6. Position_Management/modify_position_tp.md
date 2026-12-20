# Pozíció Take Profit módosítása (`modify_position_tp`)

> **Sugar metódus:** Kényelmi metódus csak a pozíció Take Profit árának módosítására.

**API információk:**

* **Metódus:** `sugar.modify_position_tp(ticket, tp)`
* **Visszatér:** `True` sikeres módosítás esetén, egyébként `False`
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 Bemeneti paraméterek

| Paraméter | Típus | Kötelező | Alapérték | Leírás |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Igen | - | Pozíció ticket száma |
| `tp` | `float` | Igen | - | Új Take Profit ár |

---

## Visszatérési érték

| Típus | Leírás |
|------|-------------|
| `bool` | `True` sikeres módosítás esetén (return_code == 10009), egyébként `False` |

**Dobhat:**

- `ValueError`, ha a megadott ticketű pozíció nem található

---

## 🏛️ Lényeg

**Mit csinál:**

- Csak a Take Profit árat módosítja
- A Stop Loss változatlan marad
- Kényelmi burkoló a `modify_position_sltp()` körül
- Tisztább szintaxis, ha csak TP kell

**Kulcsviselkedések:**

- A Stop Loss nem változik
- Be kell tartani a bróker minimum stop szintjét
- A TP érvényes kell legyen a pozíció irányához
- Belsőleg: `modify_position_sltp(ticket, sl=None, tp=tp)`

---

## ⚡ A motorháztető alatt

```
MT5Sugar.modify_position_tp()
    ↓ calls
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**Hívási lánc:**

1. A Sugar meghívja a `modify_position_sltp()`-t `tp` paraméterrel és `sl=None`-mal
2. Teljes lánc: lásd [modify_position_sltp](modify_position_sltp.md)
3. A Stop Loss az aktuális pozíció értékéből marad meg

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- Belső hívás: `src/pymt5/mt5_sugar.py:1196`

---

## Mikor használd

**Használd a `modify_position_tp()`-et, ha:**

- Csak a Take Profit-ot kell változtatni
- A profitcélt kiterjeszted
- TP-t adsz TP nélküli pozícióhoz
- Az SL maradjon változatlan

**Ne használd, ha:**

- SL és TP is kell (használd a `modify_position_sltp()`-t)
- Csak SL módosítás (használd a `modify_position_sl()`-t)

---

## 🔗 Példák

### 1. példa: TP hozzáadása pozícióhoz

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open position without TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # No TP initially
    )

    print(f"Position opened: #{ticket} with SL only")

    # Later, add Take Profit
    entry = 1.0850
    tp_price = entry + 0.0100  # 100 pips TP

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP added at {tp_price}")

```

### 2. példa: Profitcél kiterjesztése

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open with conservative TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # Conservative 1:1 R:R
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"Initial TP: {initial_tp} (50 pips)")

    # If trend continues, extend TP
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # Extend TP to 100 pips
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"TP extended to {new_tp} (100 pips)")

```

### 3. példa: Dinamikus TP volatilitás alapján

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open position
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # Calculate TP based on recent price movement (simplified)
    # In real scenario, use ATR or other volatility measure
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # Set TP to 3x current spread
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"Dynamic TP set at {tp_price}")
        print(f"TP distance: {tp_distance:.5f}")

```

---

## Gyakori buktatók

**1. buktató: Az SL változatlan marad**
```python
# If position had SL at 1.0800, it stays at 1.0800
await sugar.modify_position_tp(ticket, tp=1.0950)

# SL is still 1.0800, not removed
```

**Megoldás:** SL-hez is használd a `modify_position_sltp()`-t
```python
# Modify both
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**2. buktató: Rossz TP irány**
```python
# BUY position at 1.0850
ticket = await sugar.buy_market()

# ERROR: TP below entry price
await sugar.modify_position_tp(ticket, tp=1.0800)  # Wrong direction
```

**Megoldás:** BUY-nál TP a belépő felett
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # Correct
```

**3. buktató: TP túl közel**
```python
# Broker requires minimum distance
bid = await sugar.get_bid()  # 1.0850

# ERROR: TP only 2 pips away (broker minimum is 10)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# Returns False
```

**Megoldás:** Tartsd be a bróker minimum stop szintjét
```python
bid = await sugar.get_bid()

# Use at least broker minimum (e.g., 10 pips)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## Pro tippek

**1. tipp: TP eltávolítása 0-ra állítással**
```python
# Remove Take Profit (keep SL)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**2. tipp: TP pozícióméret alapján**
```python
# Larger positions = closer TP (less risk)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # Large position: conservative TP (50 pips)
        tp = pos.price_open + 0.0050
    else:
        # Small position: aggressive TP (100 pips)
        tp = pos.price_open + 0.0100

    # For BUY positions
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**3. tipp: Fokozatos TP állítás**
```python
# Extend TP as position moves in profit
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # Progressive targets

for new_tp in tps:
    # Wait for price to move closer to current TP
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"TP extended to {new_tp}")
```

---

## 📚 Lásd még

- [modify_position_sl](modify_position_sl.md) – Csak Stop Loss módosítása
- [modify_position_sltp](modify_position_sltp.md) – SL és TP együtt
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) – Nyitás SL/TP-vel
- [close_position](close_position.md) – Pozíció zárása