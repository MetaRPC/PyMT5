# Megbízás vagy pozíció módosítása

> **Kérés:** Stop Loss, Take Profit, ár vagy lejárat módosítása megbízáson/pozíción.

**API információk:**

* **Python API:** `MT5Account.order_modify(...)` (definiálva: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC szolgáltatás:** `mt5_term_api.TradingHelper`
* **Proto definíció:** `OrderModify` (definiálva: `mt5-term-api-trading-helper.proto`)
* **Enumok ebben a metódusban:** 1 enum, 4 konstans (1 bemeneti)

### RPC

* **Service:** `mt5_term_api.TradingHelper`
* **Method:** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **Alacsony szintű kliens (generált):** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 Lényeg

* **Mi ez.** Meglévő megbízás/pozíció SL/TP, árának vagy lejáratának módosítása.
* **Miért kell.** Kockázatkezelési szintek vagy függő megbízás paramétereinek állítása.
* **Nullázás.** `0` eltávolítja az SL-t vagy TP-t.

---

## 🎯 Cél

Használd erre:

* Stop Loss hozzáadása vagy módosítása
* Take Profit hozzáadása vagy módosítása
* Függő megbízás árának változtatása
* Lejárati idő frissítése
* Trailing stop állítása
* SL/TP eltávolítása (0 értékkel)


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_modify(
        self,
        request: trading_pb2.OrderModifyRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Modifies an existing order or position asynchronously.

        Returns:
            OrderModifyData: Response containing updated order/deal info.
        """
```

**Kérés üzenet:**

```protobuf
OrderModifyRequest {
  uint64 ticket = 1;                             // Order/position ticket to modify
  double stop_loss = 2;                          // New Stop Loss price (0 = remove)
  double take_profit = 3;                        // New Take Profit price (0 = remove)
  double price = 4;                              // New price (for pending orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 5;  // New expiration type
  google.protobuf.Timestamp expiration_time = 6;       // New expiration time
  double stop_limit = 8;                         // New stop limit price
}
```

---

## 🔽 Bemenet

| Paraméter            | Típus                          | Leírás                                        |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderModifyRequest`           | Módosítási kérés (mezők fent)       |
| `deadline`           | `Optional[datetime]`           | Művelet határideje (opcionális)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Kérés megszakítására szolgáló esemény (opc.)        |

---

## ⬆️ Kimenet

`OrderModifyData` objektumot ad vissza.

**OrderModifyData mezők:**

| Mező                         | Típus     | Leírás                               |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Visszatérési kód (10009 = siker)        |
| `returned_string_code`        | `string`  | Szöveges visszatérési kód                   |
| `returned_code_description`   | `string`  | Visszatérési kód leírása           |
| `deal`                        | `uint64`  | Deal ticket (ha végrehajtva)            |
| `order`                       | `uint64`  | Megbízás ticket                         |
| `volume`                      | `double`  | Volume                               |
| `price`                       | `double`  | Végrehajtási ár                      |
| `bid`                         | `double`  | Current bid price                    |
| `ask`                         | `double`  | Current ask price                    |
| `comment`                     | `string`  | Broker comment                       |
| `request_id`                  | `uint64`  | Request ID                           |
| `ret_code_external`           | `uint32`  | External return code                 |

---

## 🧱 Kapcsolódó enumok (a proto-ból)

### `TMT5_ENUM_ORDER_TYPE_TIME`

Used in `OrderModifyRequest` to specify expiration time type.

| Konstans neve                   | Érték | Leírás                               |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | Good till cancelled                  |
| `TMT5_ORDER_TIME_DAY`           | 1     | Good till current trading day        |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | Good till specified date             |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | Good till specified day              |

**Használat:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Enum értékek elérése
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---


## 📚 Oktatóanyag

Részletes, sorról sorra magyarázat példákkal:
**[OrderModify  – hogyan működik](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 Megjegyzések és tippek

* **Automatikus újracsatlakozás:** minden `MT5Account` metódus védett átmeneti gRPC hibák ellen, `execute_with_reconnect`-tel.
* **Nullázás:** `stop_loss=0` vagy `take_profit=0` eltávolítja a szintet.
* **Szint megtartása:** mivel a 0 töröl, ha csak az egyiket változtatod, a másik aktuális értékét is küldd vissza (`opened_orders().position_infos`).
* **Ticketek:** pozícióhoz pozícióticket, függőhöz megbízás ticket. Az `order_send` `deal` értéke önmagában nem pozícióticket.
* **Függő megbízások:** ár és lejárat módosítható.
* **Piaci pozíciók:** csak SL/TP módosítható.
* **Min. távolság:** a bróker minimális távolságot követel az aktuális ártól SL/TP-hez.
* **Freeze level:** túl közel a piachoz nem módosítható (brókerbeállítás).

---

## 🔗 Használati példák

### 1) Stop Loss hozzáadása pozícióhoz

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def add_stop_loss():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Get current price
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # Set SL 50 pips below current price
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # Modify position to add SL
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # 0 removes the TP (to keep it, pass its current value)
            price=0         # Not used for market positions
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss added at {sl_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) SL és TP együttes módosítása

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_sl_tp():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Get current price
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        pip_size = 0.0001
        new_sl = current_bid - (30 * pip_size)  # 30 pips SL
        new_tp = current_bid + (60 * pip_size)  # 60 pips TP (2:1 R:R)

        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=new_sl,
            take_profit=new_tp,
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Modified SL/TP!")
        print(f"  New SL: {new_sl:.5f}")
        print(f"  New TP: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) Stop Loss eltávolítása

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def remove_stop_loss():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Set SL to 0 to remove it
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # Remove SL
            take_profit=0,   # 0 removes the TP (to keep it, pass its current value)
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss removed!")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) Függő megbízás árának módosítása

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_pending_order_price():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Get current price
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # New BUY LIMIT price (15 pips below current)
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # Pending order ticket
            stop_loss=0,
            take_profit=0,
            price=new_price  # New entry price
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Pending order price updated to {new_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) Trailing stop megvalósítás

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def trailing_stop(ticket: int, trail_distance_pips: int):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    pip_size = 0.0001
    last_sl = None

    try:
        while True:
            # Get current price
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # Calculate new SL
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # Only update if new SL is higher (for BUY)
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] SL updated to {new_sl:.5f}")
                last_sl = new_sl

            await asyncio.sleep(1)  # Check every second

    except KeyboardInterrupt:
        print("\nTrailing stop stopped")

    finally:
        await account.channel.close()

# Trail stop 30 pips behind price
asyncio.run(trailing_stop(123456, 30))
```

### 6) Breakeven stop loss

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def move_to_breakeven(ticket: int, breakeven_trigger_pips: int):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Get position details
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[ERROR] Position #{ticket} not found")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = BUY, 1 = SELL

        # Profit in pips depends on the position direction
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # Move SL to breakeven
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # Set SL to entry price
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAKEVEN] SL moved to entry price {entry_price:.5f}")
            print(f"  Current profit: {profit_pips:.1f} pips")
        else:
            print(f"[WAITING] Profit {profit_pips:.1f} pips < trigger {breakeven_trigger_pips} pips")

    finally:
        await account.channel.close()

# Move to breakeven when profit reaches 20 pips
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 Lásd még

* [OrderSend](./order_send.md) - Open positions
* [OrderClose](./order_close.md) - pozíciók zárása
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Get position details
