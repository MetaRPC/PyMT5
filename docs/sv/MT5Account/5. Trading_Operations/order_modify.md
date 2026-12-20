# Modifiera order eller position

> **Begäran:** modifiera Stop Loss, Take Profit, pris eller utgång för en order/position.

**API-information:**

* **Python-API:** `MT5Account.order_modify(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.TradingHelper`
* **Proto-definition:** `OrderModify` (definierad i `mt5-term-api-trading-helper.proto`)
* **Enums i denna metod:** 1 enum med 4 konstanter (1 indata)

### RPC

* **Tjänst:** `mt5_term_api.TradingHelper`
* **Metod:** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **Klient på låg nivå (genererad):** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 Bara det väsentliga

* **Vad det är.** Modifierar SL/TP, pris eller utgång för befintliga ordrar/positioner.
* **Varför du behöver det.** Justera riskhanteringsnivåer eller parametrar för väntande ordrar.
* **Ställ till noll.** Använd 0 för att ta bort SL eller TP.

---

## 🎯 Syfte

Använd det för att:

* Lägg till eller modifiera Stop Loss-nivåer
* Lägg till eller modifiera Take Profit-nivåer
* Ändra priser på väntande ordrar
* Uppdatera orderns utgångstider
* Justera trailing stops
* Ta bort SL/TP (ställ till 0)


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
        Modifierar en befintlig order eller position asynkront.

        Returns:
            OrderModifyData: svar som innehåller uppdaterad order-/deal-information.
        """
```

**Begäranmeddelande:**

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

## 🔽 Indata

| Parameter            | Typ                            | Beskrivning                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderModifyRequest`           | Modifieringsbegäran (se fälten ovan)          |
| `deadline`           | `Optional[datetime]`           | Tidsgräns för operationen (valfri)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Händelse för att avbryta begäran (valfri)     |

---

## ⬆️ Utdata

Returnerar ett `OrderModifyData`-objekt.

**OrderModifyData-fält:**

| Fält                          | Typ       | Beskrivning                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Returkod (10009 = framgång)          |
| `returned_string_code`        | `string`  | Returkod som sträng                  |
| `returned_code_description`   | `string`  | Beskrivning av returkoden            |
| `deal`                        | `uint64`  | Deal-ticket (om utförd)              |
| `order`                       | `uint64`  | Order-ticket                         |
| `volume`                      | `double`  | Volym                                |
| `price`                       | `double`  | Utförandepris                        |
| `bid`                         | `double`  | Aktuellt bid-pris                    |
| `ask`                         | `double`  | Aktuellt ask-pris                    |
| `comment`                     | `string`  | Broker-kommentar                     |
| `request_id`                  | `uint64`  | Begärans-ID                          |
| `ret_code_external`           | `uint32`  | Extern returkod                      |

---

## 🧱 Relaterade enums (från proto)

### `TMT5_ENUM_ORDER_TYPE_TIME`

Används i `OrderModifyRequest` för att ange typ av utgångstid.

| Konstantnamn                    | Värde | Beskrivning                          |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | Giltig tills den annulleras          |
| `TMT5_ORDER_TIME_DAY`           | 1     | Giltig till aktuell handelsdag       |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | Giltig till angivet datum            |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | Giltig till angiven dag              |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Åtkomst till enum-värden
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---


## 📚 Tutorial

För en detaljerad förklaring rad för rad med exempel, se:
**[OrderModify - Hur det fungerar](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 Anteckningar och tips

* **Automatisk återanslutning:** alla `MT5Account`-metoder har inbyggt skydd mot tillfälliga gRPC-fel med automatisk återanslutning via `execute_with_reconnect`.
* **Noll för att ta bort:** ange `stop_loss=0` eller `take_profit=0` för att ta bort dem.
* **Behåll en nivå:** eftersom 0 tar bort nivån, för att ändra en och behålla den andra, skicka om det aktuella värdet för den du vill behålla (läs det från `opened_orders().position_infos`).
* **Tickets:** för en position använd position-ticket; för en väntande order, order-ticket. `deal` från `order_send` är inte i sig ett position-ticket.
* **Väntande ordrar:** pris och utgång för väntande ordrar kan modifieras.
* **Marknadspositioner:** endast SL/TP kan modifieras för marknadspositioner.
* **Minsta avstånd:** brokern kräver ett minsta avstånd från aktuellt pris för SL/TP.
* **Freeze level:** kan inte modifiera ordrar för nära marknadspriset (broker-inställning).

---

## 🔗 Användningsexempel

### 1) Lägg till Stop Loss på en position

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
        # Hämta aktuellt pris
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # Ställ SL 50 pips under aktuellt pris
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # Modifiera positionen för att lägga till SL
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # 0 tar bort TP (för att behålla det, skicka dess aktuella värde)
            price=0         # Används inte för marknadspositioner
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss tillagd vid {sl_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) Modifiera både SL och TP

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
        # Hämta aktuellt pris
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
        print(f"[SUCCESS] Modifierade SL/TP!")
        print(f"  Ny SL: {new_sl:.5f}")
        print(f"  Ny TP: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) Ta bort Stop Loss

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
        # Ställ SL till 0 för att ta bort den
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # Ta bort SL
            take_profit=0,   # 0 tar bort TP (för att behålla det, skicka dess aktuella värde)
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss borttagen!")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) Modifiera priset på en väntande order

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
        # Hämta aktuellt pris
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # Nytt BUY LIMIT-pris (15 pips under aktuellt)
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # Ticket för väntande order
            stop_loss=0,
            take_profit=0,
            price=new_price  # Nytt ingångspris
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Priset på väntande order uppdaterat till {new_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) Implementering av trailing stop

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
            # Hämta aktuellt pris
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # Beräkna ny SL
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # Uppdatera endast om ny SL är högre (för BUY)
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] SL uppdaterad till {new_sl:.5f}")
                last_sl = new_sl

            await asyncio.sleep(1)  # Kontrollera varje sekund

    except KeyboardInterrupt:
        print("\nTrailing stop stoppad")

    finally:
        await account.channel.close()

# Trailing stop 30 pips bakom priset
asyncio.run(trailing_stop(123456, 30))
```

### 6) Stop Loss vid break-even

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
        # Hämta positionsdetaljer
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[ERROR] Position #{ticket} hittades inte")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = BUY, 1 = SELL

        # Vinst i pips beror på positionens riktning
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # Flytta SL till breakeven
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # Ställ SL till ingångspriset
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAKEVEN] SL flyttad till ingångspriset {entry_price:.5f}")
            print(f"  Aktuell vinst: {profit_pips:.1f} pips")
        else:
            print(f"[WAITING] Vinst {profit_pips:.1f} pips < trigger {breakeven_trigger_pips} pips")

    finally:
        await account.channel.close()

# Flytta till breakeven när vinsten når 20 pips
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 Se även

* [OrderSend](./order_send.md) - Öppna positioner
* [OrderClose](./order_close.md) - Stäng positioner
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Hämta positionsdetaljer
