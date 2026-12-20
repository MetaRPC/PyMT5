# Pozíció SL/TP módosítása (`modify_position_sltp`)

> **Sugar metódus:** Egy nyitott pozíció Stop Loss és/vagy Take Profit értékének módosítása.

**API információk:**

* **Metódus:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **Visszatér:** `True` sikeres módosítás esetén, egyébként `False`
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 Bemeneti paraméterek

| Paraméter | Típus | Kötelező | Alapérték | Leírás |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Igen | - | Pozíció ticket száma |
| `sl` | `Optional[float]` | Nem | `None` | Új Stop Loss ár (`None` = marad az aktuális) |
| `tp` | `Optional[float]` | Nem | `None` | Új Take Profit ár (`None` = marad az aktuális) |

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

- Lekéri a pozíciót ticket alapján
- Módosítja a Stop Loss és/vagy Take Profit értéket
- A nem módosított értékeket megőrzi
- A terminállal validáltatja a módosítást

**Kulcsviselkedések:**

- `None` = az aktuális SL vagy TP változatlan
- Be kell tartani a bróker minimum stop szintjét
- Az SL/TP érvényes kell legyen a pozíció irányához
- Sikertelen módosítás esetén `False`

---

## ⚡ A motorháztető alatt

```
MT5Sugar.modify_position_sltp()
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ finds position, preserves current SL/TP
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ calls
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**Hívási lánc:**

1. A Sugar lekéri a pozíciókat a `Service.get_opened_orders()`-en keresztül
2. Megkeresi a ticket egyező pozíciót
3. Ha nincs találat, `ValueError`
4. `None` esetén megőrzi az aktuális SL/TP-t
5. `OrderModifyRequest` tickettel és új SL/TP-vel
6. `Service.modify_order()` hívás
7. `Account.order_modify()` továbbítás
8. `True`, ha returned_code == 10009, különben `False`

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## Mikor használd

**Használd a `modify_position_sltp()`-et, ha:**

- Az SL-t állítod, miután a pozíció profitba került
- TP-t állítasz nyitás után
- Trailing stop stratégia
- Kockázatkezelési finomhangolás

**Ne használd, ha:**

- Csak SL kell (érdemes a `modify_position_sl()` az egyértelműségért)
- Csak TP kell (használd a `modify_position_tp()`-t)
- A pozíció már le van zárva

---

## 🔗 Példák

### 1. példa: SL/TP hozzáadása meglévő pozícióhoz

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open position without SL/TP
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Position opened: #{ticket}")

    # Add SL/TP after opening
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # Stop Loss at 1.0800
        tp=1.0950   # Take Profit at 1.0950
    )

    if success:
        print("SL/TP added successfully")
    else:
        print("Failed to add SL/TP")

```

### 2. példa: Stop Loss breakevenre

```python
async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open BUY position at 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Initial SL 50 pips
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Monitor position
    while True:
        current_price = await sugar.get_bid()

        # Move SL to breakeven when in 30 pips profit
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # Move SL to entry (breakeven)
                tp=None          # Keep TP unchanged
            )

            if success:
                print("Stop Loss moved to breakeven")
                break

        await asyncio.sleep(5)

```

### 3. példa: Trailing stop

```python
async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open BUY position
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pips

    best_price = entry_price
    current_sl = entry_price - 0.0050  # Initial SL 50 pips

    # Set initial SL
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # Trail the stop
    while True:
        current_price = await sugar.get_bid()

        # Update best price
        if current_price > best_price:
            best_price = current_price

            # Calculate new SL
            new_sl = best_price - trailing_distance

            # Only move SL up, never down
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"SL trailed to {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Gyakori buktatók

**1. buktató: Rossz SL/TP irány**
```python
# BUY position opened at 1.0850
ticket = await sugar.buy_market()

# ERROR: SL above entry, TP below entry (backwards!)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # WRONG: SL above entry
    tp=1.0800   # WRONG: TP below entry
)
# Modification will likely fail
```

**Megoldás:** BUY-nál SL alatt, TP felett
```python
# BUY position at 1.0850
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # Correct: SL below entry
    tp=1.0950   # Correct: TP above entry
)
```

**2. buktató: Pozíció nem található nincs kezelve**
```python
# Position already closed or invalid ticket
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**Megoldás:** Előbb ellenőrizd, hogy létezik-e a pozíció
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"Position {ticket} not found")
```

**3. buktató: SL/TP túl közel az aktuális árhoz**
```python
# Broker requires minimum 10 pips stop level
bid = await sugar.get_bid()  # 1.0850

# ERROR: SL only 2 pips away (broker minimum is 10)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # Too close!
)
# Returns False
```

**Megoldás:** Tartsd be a bróker minimum stop szintjét
```python
bid = await sugar.get_bid()

# Use at least broker minimum (e.g., 10 pips)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # 10 pips away
)
```

---

## Pro tippek

**1. tipp: Csak amit kell módosíts**
```python
# Only modify SL, keep TP unchanged
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# Only modify TP, keep SL unchanged
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# Modify both
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**2. tipp: SL/TP eltávolítása 0-ra állítással**
```python
# Remove Stop Loss and Take Profit
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**3. tipp: Több pozíció batch módosítása**
```python
# Modify SL for all positions
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # Move SL to breakeven for all profitable positions
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # Entry price
            tp=None
        )
        print(f"Position #{pos.ticket} moved to breakeven")
```

---

## 📚 Lásd még

- [modify_position_sl](modify_position_sl.md) – Csak Stop Loss módosítása
- [modify_position_tp](modify_position_tp.md) – Csak Take Profit módosítása
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) – Nyitás SL/TP-vel
- [close_position](close_position.md) – Pozíció teljes lezárása