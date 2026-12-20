# Pozíció részleges lezárása (`close_position_partial`)

> **Sugar metódus:** Megadott volumenű részt zár le egy nyitott pozícióból.

**API információk:**

* **Metódus:** `sugar.close_position_partial(ticket, volume)`
* **Visszatér:** `True` sikeres részleges zárás esetén, egyébként `False`
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 Bemeneti paraméterek

| Paraméter | Típus | Kötelező | Alapérték | Leírás |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Igen | - | Pozíció ticket száma |
| `volume` | `float` | Igen | - | Lezárandó volumen (kisebb kell legyen, mint a pozíció volumene) |

---

## Visszatérési érték

| Típus | Leírás |
|------|-------------|
| `bool` | `True` sikeres részleges zárás esetén (return_code == 10009), egyébként `False` |

**Dobhat:**

- `ValueError`, ha a pozíció nem található
- `ValueError`, ha `volume` >= pozíció volumene

---

## 🏛️ Lényeg

**Mit csinál:**

- A megadott volumenű részt zárja le a nyitott pozícióból
- A maradék volumen az eredeti pozícióban marad
- Ellentétes market megbízást hoz létre a megadott volumenre
- Az eredeti ticket csökkentett volumennel marad

**Kulcsviselkedések:**

- A volumennek kisebbnek kell lennie a pozíció volumenénél
- BUY: SELL-lel zár BID áron
- SELL: BUY-val zár ASK áron
- A maradék pozíció megtartja a ticket számot
- Alapértelmezett 10 pont slippage-et használ

---

## ⚡ A motorháztető alatt

```
MT5Sugar.close_position_partial()
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ validates volume < position.volume
    ↓ determines opposite order type
    ↓ fetches current price
MT5Service.get_symbol_tick()
    ↓ builds OrderSendRequest (opposite direction)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Hívási lánc:**

1. A Sugar lekéri a pozíciókat a ticket megtalálásához
2. `ValueError`, ha nincs ilyen pozíció
3. Ellenőrzi: `volume` < `position.volume` (különben `ValueError`)
4. Ellentétes típus (BUY→SELL, SELL→BUY)
5. Aktuális tick (SELL-nél BID, BUY-nál ASK)
6. `OrderSendRequest` ellentétes iránnyal és részleges volumennel
7. `Service.place_order()`-en keresztül
8. `True`, ha returned_code == 10009

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Mikor használd

**Használd a `close_position_partial()`-et, ha:**

- Részleges profitot veszel ki céláron
- Fokozatosan lépsz ki pozícióból
- Csökkented a kitettséget, de tartasz pozíciót
- Szintezett kilépési stratégia

**Ne használd, ha:**

- Teljes zárás kell (használd a `close_position()`-t)
- A volumen egyenlő vagy nagyobb a pozíció volumenénél
- A pozíció már zárva van

---

## 🔗 Példák

### 1. példa: Fele profit realizálása

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open 0.1 lot position
    ticket = await sugar.buy_market(volume=0.10)
    print(f"Position opened: #{ticket}, 0.10 lots")

    # Wait for profit (simplified)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # Close half the position
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("Closed 0.05 lots, 0.05 lots remaining")
    else:
        print("Partial close failed")

```

### 2. példa: Szintezett kilépés

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open 0.3 lot position
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"Position: #{ticket}, 0.30 lots at {entry_price}")

    # Exit in 3 stages
    targets = [
        (entry_price + 0.0030, 0.10, "Target 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "Target 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "Target 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        # Wait for price to reach target
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} - Closed {close_volume} lots")
                    break

            await asyncio.sleep(5)

    print("All targets hit, position fully closed")

```

### 3. példa: Kockázat csökkentése profitnál

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open position
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # Close 75% when in 50 pips profit, let 25% run
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # Close 0.15 lots (75%), keep 0.05 lots (25%)
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("Closed 75%, letting 25% run with trailing stop")

                # Move remaining 0.05 lots to breakeven
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## Gyakori buktatók

**1. buktató: Túl nagy volumen**
```python
# Position has 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# ERROR: Can't close 0.10 or more
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**Megoldás:** Mindig kevesebbet zárj, mint a teljes volumen
```python
# Close part, not all
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**2. buktató: Maradék volumen nincs követve**
```python
# Open 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# Close 0.05 lots
await sugar.close_position_partial(ticket, volume=0.05)

# ERROR: Can't close 0.06 (only 0.05 remaining)
await sugar.close_position_partial(ticket, volume=0.06)
```

**Megoldás:** Kövesd vagy ellenőrizd a maradék volumet
```python
# Check position volume before closing
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"Remaining volume: {remaining}")

        # Close only what remains
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**3. buktató: Több részleges zárás volumenfrissítés nélkül**
```python
# Open 0.30 lots
ticket = await sugar.buy_market(volume=0.30)

# Close in steps
await sugar.close_position_partial(ticket, 0.10)  # 0.20 left
await sugar.close_position_partial(ticket, 0.10)  # 0.10 left
await sugar.close_position_partial(ticket, 0.10)  # 0.00 left

# ERROR: Position fully closed, ticket invalid for further partials
await sugar.close_position_partial(ticket, 0.05)
```

**Megoldás:** Ellenőrizd, hogy a pozíció még létezik-e
```python
# After each partial close, verify position exists
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # Check if position still exists
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("Position fully closed")
```

---

## Pro tippek

**1. tipp: Kilépés százalékosan**
```python
# Get current position volume
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # Close 50% of position
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"Closed 50%: {close_volume} lots")
```

**2. tipp: Kombinálás SL állítással**
```python
# Close partial and move SL to breakeven
entry_price = 1.0850

# Close 50%
await sugar.close_position_partial(ticket, volume=0.05)

# Move SL to breakeven for remaining
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**3. tipp: Piramis kilépés**
```python
# Exit in pyramid fashion (larger amounts first)
total_volume = 0.30

exits = [
    (0.15, "50%"),  # Close half
    (0.10, "33%"),  # Close third of remaining
    (0.05, "17%")   # Let small amount run
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"Closed {label}: {volume} lots")

    await asyncio.sleep(60)  # Wait between exits
```

---

## 📚 Lásd még

- [close_position](close_position.md) – Teljes pozíció lezárása
- [close_all_positions](close_all_positions.md) – Összes pozíció zárása
- [modify_position_sltp](modify_position_sltp.md) – SL/TP módosítása
- [buy_market](../4.%20Simple_Trading/buy_market.md) – BUY pozíció nyitása