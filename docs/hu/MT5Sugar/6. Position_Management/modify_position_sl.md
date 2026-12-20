# Pozíció Stop Loss módosítása (`modify_position_sl`)

> **Sugar metódus:** Kényelmi metódus csak a pozíció Stop Loss árának módosítására.

**API információk:**

* **Metódus:** `sugar.modify_position_sl(ticket, sl)`
* **Visszatér:** `True` sikeres módosítás esetén, egyébként `False`
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 Bemeneti paraméterek

| Paraméter | Típus | Kötelező | Alapérték | Leírás |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Igen | - | Pozíció ticket száma |
| `sl` | `float` | Igen | - | Új Stop Loss ár |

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

- Csak a Stop Loss árat módosítja
- A Take Profit változatlan marad
- Kényelmi burkoló a `modify_position_sltp()` körül
- Tisztább szintaxis, ha csak SL kell

**Kulcsviselkedések:**

- A Take Profit nem változik
- Be kell tartani a bróker minimum stop szintjét
- Az SL érvényes kell legyen a pozíció irányához
- Belsőleg: `modify_position_sltp(ticket, sl=sl, tp=None)`

---

## ⚡ A motorháztető alatt

```
MT5Sugar.modify_position_sl()
    ↓ calls
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**Hívási lánc:**

1. A Sugar meghívja a `modify_position_sltp()`-t `sl` paraméterrel és `tp=None`-mal
2. Teljes lánc: lásd [modify_position_sltp](modify_position_sltp.md)
3. A Take Profit az aktuális pozíció értékéből marad meg

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- Belső hívás: `src/pymt5/mt5_sugar.py:1196`

---

## Mikor használd

**Használd a `modify_position_sl()`-t, ha:**

- Csak a Stop Loss-t kell változtatni
- Trailing stop stratégia
- SL breakevenre húzása
- A Take Profit maradjon változatlan

**Ne használd, ha:**

- SL és TP is kell (használd a `modify_position_sltp()`-t)
- Csak TP módosítás (használd a `modify_position_tp()`-t)

---

## 🔗 Példák

### 1. példa: SL breakevenre

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open position at 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Wait for 30 pips profit
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # Move SL to breakeven (TP stays at original target)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"SL moved to breakeven: {entry_price}")
                break

        await asyncio.sleep(5)

```

### 2. példa: Stop Loss szűkítése

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open with 50 pip SL
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pips

    print(f"Initial SL: {initial_sl}")

    # After some time, tighten to 30 pips
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pips
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"SL tightened to: {new_sl}")

```

### 3. példa: Egyszerű trailing stop

```python
async def simple_trailing():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open position
    ticket = await sugar.buy_market(volume=0.1)

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pips

    current_sl = entry - 0.0050  # Initial SL
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # Trail the stop
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # Only move SL up
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"SL trailed to: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Gyakori buktatók

**1. buktató: A TP változatlan marad**
```python
# If position had TP at 1.0950, it stays at 1.0950
await sugar.modify_position_sl(ticket, sl=1.0800)

# TP is still 1.0950, not removed
```

**Megoldás:** TP-hez is használd a `modify_position_sltp()`-t
```python
# Modify both
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**2. buktató: Rossz SL irány**
```python
# BUY position at 1.0850
ticket = await sugar.buy_market()

# ERROR: SL above entry price
await sugar.modify_position_sl(ticket, sl=1.0900)  # Wrong direction
```

**Megoldás:** BUY-nál SL a belépő alatt
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # Correct
```

**3. buktató: Visszatérési érték nincs ellenőrizve**
```python
# Modification may fail (broker limits, etc.)
await sugar.modify_position_sl(ticket, sl=1.0800)
# SL may not have changed if it failed
```

**Megoldás:** Ellenőrizd a visszatérési értéket
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("SL modification failed")
```

---

## Pro tippek

**1. tipp: SL eltávolítása 0-ra állítással**
```python
# Remove Stop Loss (keep TP)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**2. tipp: SL batch módosítás minden pozíción**
```python
# Move all positions to breakeven
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # Move SL to entry price
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"Position #{pos.ticket} moved to breakeven")
```

**3. tipp: Fokozatos SL szűkítés**
```python
# Gradually tighten SL as price moves
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # Progressively tighter

for new_sl in stops:
    # Wait for price to justify tighter SL
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"SL tightened to {new_sl}")
```

---

## 📚 Lásd még

- [modify_position_tp](modify_position_tp.md) – Csak Take Profit módosítása
- [modify_position_sltp](modify_position_sltp.md) – SL és TP együtt
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) – Nyitás SL/TP-vel
- [close_position](close_position.md) – Pozíció zárása