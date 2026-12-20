# Stäng position eller order

> **Begäran:** stäng en marknadsposition eller ta bort en väntande order.

**API-information:**

* **Python-API:** `MT5Account.order_close(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.TradingHelper`
* **Proto-definition:** `OrderClose` (definierad i `mt5-term-api-trading-helper.proto`)
* **Enums i denna metod:** 1 enum med 3 konstanter (1 utdata)

### RPC

* **Tjänst:** `mt5_term_api.TradingHelper`
* **Metod:** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **Klient på låg nivå (genererad):** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 Bara det väsentliga

* **Vad det är.** Stänger marknadspositioner eller tar bort väntande ordrar.
* **Varför du behöver det.** Gå ur positioner eller avbryt väntande ordrar.
* **Delvis stängning.** Ange volym < positionens volym för att stänga delvis, eller 0 för att stänga allt.

---

## 🎯 Syfte

Använd det för att:

* Stäng marknadspositioner helt eller delvis
* Ta bort väntande ordrar
* Gå snabbt ur förlustpositioner
* Ta vinst på vinstpositioner
* Avbryt väntande ordrar som inte fyllts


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
        Stänger en marknadsorder eller väntande order asynkront.

        Returns:
            OrderCloseData: resultatet av stängningen och returkoderna.
        """
```

**Begäranmeddelande:**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // Order/position ticket to close
  double volume = 2;      // Volume to close (0 = close all)
  int32 slippage = 5;     // Max slippage in points
}
```

---

## 🔽 Indata

| Parameter            | Typ                            | Beskrivning                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCloseRequest`            | Stängningsbegäran (se fälten ovan)            |
| `deadline`           | `Optional[datetime]`           | Tidsgräns för operationen (valfri)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Händelse för att avbryta begäran (valfri)     |

---

## ⬆️ Utdata

Returnerar ett `OrderCloseData`-objekt.

**OrderCloseData-fält:**

| Fält                          | Typ       | Beskrivning                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Returkod (10009 = framgång)          |
| `returned_string_code`        | `string`  | Returkod som sträng                  |
| `returned_code_description`   | `string`  | Beskrivning av returkoden            |
| `close_mode`                  | `int32`   | Använt stängningsläge                |

---

## 🧱 Relaterade enums (från proto)

### `MRPC_ORDER_CLOSE_MODE`

Används i `OrderCloseData` för att ange stängningsläget.

| Konstantnamn                       | Värde | Beskrivning                          |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE`          | 0     | Fullständig stängning av position    |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE`  | 1     | Delvis stängning av position         |
| `MRPC_PENDING_ORDER_REMOVE`        | 2     | Borttagning av väntande order        |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Åtkomst till enum-värden
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 Tutorial

För en detaljerad förklaring rad för rad med exempel, se:
**[OrderClose - Hur det fungerar](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 Anteckningar och tips

* **Automatisk återanslutning:** alla `MT5Account`-metoder har inbyggt skydd mot tillfälliga gRPC-fel med automatisk återanslutning via `execute_with_reconnect`.
* **Returkod:** kontrollera alltid `returned_code == 10009` för att verifiera framgång.
* **Stäng allt:** ange `volume = 0` för att stänga hela positionen.
* **Delvis stängning:** ange `volume` till en specifik mängd för att stänga delvis.
* **Slippage:** ange lämplig slippage för marknadspositioner för att tillåta prisrörelse.
* **Väntande ordrar:** slippage ignoreras vid stängning av väntande ordrar.
* **Ticketnummer:** för att stänga en **position**, använd position-ticket (`opened_orders().position_infos`); för att ta bort en **väntande order**, order-ticket (`opened_orders().opened_orders`). Det är inte `deal` från `order_send`.

---

## 🔗 Användningsexempel

### 1) Stäng hela positionen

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
        # Stäng positionen med ticket 123456
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 = stäng allt
            slippage=20  # 20 points max slippage
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Position stängd!")
            print(f"  Läge: {result.close_mode}")
        else:
            print(f"[FAILED] Kod: {result.returned_code}")
            print(f"  Beskrivning: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) Stäng alla öppna positioner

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
        # Hämta alla öppna positioner
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # Stäng varje position
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # Stäng allt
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

        print(f"\n[SUMMARY] Stängda: {closed_count}, Misslyckade: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) Delvis stängning av position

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
        # Stäng halva en position på 0.10 lots
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # Stäng 0.05 lots
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Delvis stängning utförd!")
            print(f"  Stängd volym: 0.05 lots")
            print(f"  Återstående: 0.05 lots")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) Ta bort väntande order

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
        # Ta bort väntande order
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # Slippage används inte för väntande ordrar
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Väntande order borttagen!")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) Stäng positioner per symbol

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
        # Hämta alla öppna positioner
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # Stäng positioner för specifik symbol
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

        print(f"\n[{symbol}] Stängda: {len(closed)}, Misslyckade: {len(failed)}")

    finally:
        await account.channel.close()

# Stäng alla EURUSD-positioner
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) Stäng med återförsök och felhantering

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
            # Innan stängningen (åter)skickas, bekräfta att positionen fortfarande är öppen
            # (skyddar mot ett redan stängt eller inaktuellt ticket).
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] Position #{ticket} är inte längre öppen; inget att stänga.")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # Tillåt högre slippage vid återförsök
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[SUCCESS] Position stängd vid försök {attempt}!")
                    return True
                else:
                    print(f"[FAILED] Kod: {result.returned_code}")
                    print(f"  Beskrivning: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  Återförsöker om 1 sekund...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[ERROR] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[GER UPP] Kunde inte stänga positionen efter {max_retries} försök")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 Se även

* [OrderSend](./order_send.md) - Öppna positioner
* [OrderModify](./order_modify.md) - Modifiera positioner/ordrar
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Hämta öppna positioner
