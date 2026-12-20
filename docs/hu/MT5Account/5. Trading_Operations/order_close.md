# Pozíció vagy megbízás zárása

> **Kérés:** piaci pozíció zárása vagy függő megbízás törlése.

**API információk:**

* **Python API:** `MT5Account.order_close(...)` (definiálva: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC szolgáltatás:** `mt5_term_api.TradingHelper`
* **Proto definíció:** `OrderClose` (definiálva: `mt5-term-api-trading-helper.proto`)
* **Enumok ebben a metódusban:** 1 enum, 3 konstans (1 kimeneti)

### RPC

* **Service:** `mt5_term_api.TradingHelper`
* **Method:** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **Alacsony szintű kliens (generált):** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 Lényeg

* **Mi ez.** Piaci pozíciók zárása vagy függő megbízások törlése.
* **Miért kell.** Kilépés pozícióból vagy függő megbízás visszavonása.
* **Részleges zárás.** Ha a volume kisebb a pozíciónál – részleges zárás; `0` = teljes zárás.

---

## 🎯 Cél

Használd erre:

* Piaci pozíció teljes vagy részleges zárása
* Függő megbízás törlése
* Vesztő pozíció gyors zárása
* Profit realizálása nyerő pozíción
* Kitöltetlen függő megbízás visszavonása


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2


class MT5Account:
    # ...

    async def order_close(
        self,
        request: trading_pb2.OrderCloseRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Closes a market or pending order asynchronously.

        Returns:
            OrderCloseData: The close result and return codes.
        """
```

**Kérés üzenet:**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // Order/position ticket to close
  double volume = 2;      // Volume to close (0 = close all)
  int32 slippage = 5;     // Max slippage in points
}
```

---

## 🔽 Bemenet

| Paraméter            | Típus                          | Leírás                                        |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCloseRequest`            | Zárási kérés (mezők fent)              |
| `deadline`           | `Optional[datetime]`           | Művelet határideje (opcionális)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Kérés megszakítására szolgáló esemény (opc.)        |

---

## ⬆️ Kimenet

`OrderCloseData` objektumot ad vissza.

**OrderCloseData mezők:**

| Mező                         | Típus     | Leírás                               |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Visszatérési kód (10009 = siker)        |
| `returned_string_code`        | `string`  | Szöveges visszatérési kód                   |
| `returned_code_description`   | `string`  | Visszatérési kód leírása           |
| `close_mode`                  | `int32`   | Használt zárási mód                      |

---

## 🧱 Kapcsolódó enumok (a proto-ból)

### `MRPC_ORDER_CLOSE_MODE`

Used in `OrderCloseData` to indicate the close mode.

| Konstans neve                      | Érték | Leírás                               |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE`          | 0     | Full position close                  |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE`  | 1     | Partial position close               |
| `MRPC_PENDING_ORDER_REMOVE`        | 2     | Pending order removal                |

**Használat:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Enum értékek elérése
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 Oktatóanyag

Részletes, sorról sorra magyarázat példákkal:
**[OrderClose  – hogyan működik](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 Megjegyzések és tippek

* **Automatikus újracsatlakozás:** minden `MT5Account` metódus védett átmeneti gRPC hibák ellen, `execute_with_reconnect`-tel.
* **Visszatérési kód:** mindig ellenőrizd a `returned_code == 10009` értéket.
* **Teljes zárás:** `volume = 0` a teljes pozíció zárásához.
* **Részleges zárás:** add meg a konkrét `volume` értéket.
* **Slippage:** piaci pozícióknál állíts reális csúszást.
* **Függő megbízások:** függő törlésénél a slippage figyelmen kívül marad.
* **Ticket:** **pozíció** zárásához a pozícióticket (`opened_orders().position_infos`); **függő** törléséhez a megbízás ticket (`opened_orders().opened_orders`). Nem az `order_send` `deal` értéke.
  
---

## 🔗 Használati példák

### 1) Teljes pozíció zárása

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_position():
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
        # Close position with ticket 123456
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 = close all
            slippage=20  # 20 points max slippage
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Position closed!")
            print(f"  Mode: {result.close_mode}")
        else:
            print(f"[FAILED] Code: {result.returned_code}")
            print(f"  Description: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) Összes nyitott pozíció zárása

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_all_positions():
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
        # Get all open positions
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # Close each position
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # Close all
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[CLOSED] Position #{position.ticket}")
            else:
                failed_count += 1
                print(f"[FAILED] Position #{position.ticket}: "
                      f"{result.returned_code_description}")

        print(f"\n[SUMMARY] Closed: {closed_count}, Failed: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) Részleges pozíciózárás

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def partial_close():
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
        # Close half of a 0.10 lot position
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # Close 0.05 lots
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Partial close executed!")
            print(f"  Closed volume: 0.05 lots")
            print(f"  Remaining: 0.05 lots")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) Függő megbízás törlése

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def delete_pending_order():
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
        # Delete pending order
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # Slippage not used for pending orders
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Pending order deleted!")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) Pozíciók zárása szimbólum szerint

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_by_symbol(symbol: str):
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
        # Get all open positions
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # pozíciók zárása for specific symbol
        for position in positions_data.position_infos:
            if position.symbol == symbol:
                close_req = trading_pb2.OrderCloseRequest(
                    ticket=position.ticket,
                    volume=0,
                    slippage=20
                )

                result = await account.order_close(close_req)

                if result.returned_code == 10009:
                    closed.append(position.ticket)
                    print(f"[CLOSED] {symbol} position #{position.ticket}")
                else:
                    failed.append(position.ticket)
                    print(f"[FAILED] #{position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] Closed: {len(closed)}, Failed: {len(failed)}")

    finally:
        await account.channel.close()

# Close all EURUSD positions
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) Zárás újrapróbálkozással és hibakezeléssel

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_with_retry(ticket: int, max_retries=3):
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
        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")
            # Before (re)sending the close, confirm the position is still open
            # (guards against an already-closed or stale ticket).
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] Position #{ticket} is no longer open; nothing to close.")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # Allow higher slippage for retries
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[SUCCESS] Position closed on attempt {attempt}!")
                    return True
                else:
                    print(f"[FAILED] Code: {result.returned_code}")
                    print(f"  Description: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  Retrying in 1 second...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[ERROR] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[GIVING UP] Failed to close position after {max_retries} attempts")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 Lásd még

* [OrderSend](./order_send.md) - Open positions
* [OrderModify](./order_modify.md) - pozíciók/megbízások módosítása
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Get open positions
