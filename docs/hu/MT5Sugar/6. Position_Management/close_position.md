# Pozíció teljes lezárása (`close_position`)

> **Sugar metódus:** Egy hívással lezár egy nyitott pozíciót ticket szám alapján.

**API információk:**

* **Metódus:** `sugar.close_position(ticket: int)`
* **Visszatér:** `True` sikeres zárás esetén, egyébként `False`
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 Bemeneti paraméterek

| Paraméter | Típus | Kötelező | Alapérték | Leírás |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Igen | - | A lezárandó pozíció ticket száma |

---

## Visszatérési érték

| Típus | Leírás |
|------|-------------|
| `bool` | `True`, ha a pozíció lezárult (return_code == 10009), egyébként `False` |

---

## 🏛️ Lényeg

**Mit csinál:**

- Ticket szám alapján a teljes pozíciót lezárja
- Automatikusan ellentétes market megbízást hoz létre (BUY→SELL, SELL→BUY)
- Logikai sikerállapotot ad vissza
- A terminál return code-ját ellenőrzi

**Kulcsviselkedések:**

- BUY pozíciók SELL-lel záródnak BID áron
- SELL pozíciók BUY-val záródnak ASK áron
- Sikertelen zárás esetén `False` (nincs exception)
- Siker esetén a pozíció törlődik a terminálból

---

## ⚡ A motorháztető alatt

```
MT5Sugar.close_position()
    ↓ builds OrderCloseRequest
MT5Service.close_order()
    ↓ calls
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**Hívási lánc:**

1. A Sugar `OrderCloseRequest`-et készít tickettel
2. A Sugar meghívja a `Service.close_order()`-t
3. A Service továbbítja az `Account.order_close()`-nak
4. Az Account gRPC kérést küld a terminálnak
5. A terminál ellentétes market megbízást hoz létre a záráshoz
6. A Sugar ellenőrzi, hogy return_code == 10009 (TRADE_RETCODE_DONE)
7. Siker esetén `True`, hiba esetén `False`

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## Mikor használd

**Használd a `close_position()`-et, ha:**

- Teljesen ki kell lépned a pozícióból
- Manuálisan realizálsz profitot vagy vágod a veszteséget
- Vészhelyzeti pozíciózárás kell
- A trading session végén takarítasz

**Ne használd, ha:**

- Részleges zárást akarsz (használd a `close_position_partial()`-t)
- Minden pozíciót le akarsz zárni (használd a `close_all_positions()`-t)
- A pozíció már le van zárva

---

## 🔗 Példák

### 1. példa: Alap pozíciózárás

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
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
    print(f"Position opened: #{ticket}")

    # Close position
    success = await sugar.close_position(ticket)

    if success:
        print(f"Position #{ticket} closed successfully")
    else:
        print(f"Failed to close position #{ticket}")
```

### 2. példa: Zárás profitellenőrzéssel

```python
async def close_with_profit_check():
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

    # Monitor profit
    while True:
        profit = await sugar.get_floating_profit()
        print(f"Current profit: ${profit:.2f}")

        # Close if profit >= $50 or loss >= $20
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"Position closed at ${profit:.2f}")
                break
            else:
                print("Close failed, retrying...")

        await asyncio.sleep(5)
```

### 3. példa: Több pozíció zárása

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open multiple positions
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"Position {i+1}: #{ticket}")

    # Close each position
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"Closed #{ticket}")
        else:
            print(f"Failed #{ticket}")
```

---

## Gyakori buktatók

**1. buktató: A visszatérési érték nincs ellenőrizve**
```python
# BAD: Assuming close always succeeds
await sugar.close_position(ticket)
# Position may still be open if close failed!
```

**Megoldás:** Mindig ellenőrizd a visszatérési értéket
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"Position {ticket} failed to close")
    # Handle failure (retry, alert, etc.)
```

**2. buktató: Már lezárt pozíció újrazárása**
```python
# Close position
await sugar.close_position(ticket)

# ERROR: Trying to close again
await sugar.close_position(ticket)  # Returns False
```

**Megoldás:** Kövesd a lezárt pozíciókat
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# Later: check before closing
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**3. buktató: Piaci feltételek figyelmen kívül hagyása**
```python
# Market closed on weekend
success = await sugar.close_position(ticket)  # Returns False
```

**Megoldás:** Ellenőrizd a piaci órákat, vagy kezeld gracefully
```python
success = await sugar.close_position(ticket)

if not success:
    # Could be market closed, connection issue, etc.
    print("Close failed - check market status")
```

---

## Pro tippek

**1. tipp: try-except a robusztusságért**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("Position closed")
    else:
        print("Close returned False")

except Exception as e:
    print(f"Exception during close: {e}")
```

**2. tipp: Kombináld pozícióprofittal**
```python
# Get final profit before closing
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"Closed with profit: ${profit:.2f}")
```

**3. tipp: Zárás magic szám szerint**
```python
# Get all positions
positions_data = await sugar._service.get_opened_orders()

# Close only positions with specific magic
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"Closed magic {magic_to_close}: #{pos.ticket}")
```

---

## 📚 Lásd még

- [close_all_positions](close_all_positions.md) – Összes nyitott pozíció lezárása
- [close_position_partial](close_position_partial.md) – Részleges pozíciózárás
- [buy_market](../4.%20Simple_Trading/buy_market.md) – BUY pozíció nyitása
- [sell_market](../4.%20Simple_Trading/sell_market.md) – SELL pozíció nyitása