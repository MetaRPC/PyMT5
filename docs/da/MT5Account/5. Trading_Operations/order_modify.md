# Modificer ordre eller position

> **Anmodning:** Modificer Stop Loss, Take Profit, pris eller udløb for en ordre/position.

**API-information:**

* **Python API:** `MT5Account.order_modify(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.TradingHelper`
* **Proto-definition:** `OrderModify` (defineret i `mt5-term-api-trading-helper.proto`)
* **Enums i denne metode:** 1 enum med 4 konstanter (1 input)

### RPC

* **Tjeneste:** `mt5_term_api.TradingHelper`
* **Metode:** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **Lav-niveau-klient (genereret):** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 Kun det væsentlige

* **Hvad det er.** Modificerer SL/TP, pris eller udløb for eksisterende ordrer/positioner.
* **Hvorfor du har brug for det.** Juster risikostyringsniveauer eller parametre for afventende ordrer.
* **Sæt til nul.** Brug 0 til at fjerne SL eller TP.

---

## 🎯 Formål

Brug det til at:

* Tilføje eller modificere Stop Loss-niveauer
* Tilføje eller modificere Take Profit-niveauer
* Ændre priser på afventende ordrer
* Opdatere ordrers udløbstidspunkter
* Justere trailing stops
* Fjerne SL/TP (sæt til 0)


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

**Anmodningsbesked:**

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

## 🔽 Input

| Parameter            | Type                           | Beskrivelse                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderModifyRequest`           | Modifikationsanmodning (se felterne ovenfor)  |
| `deadline`           | `Optional[datetime]`           | Deadline for operationen (valgfri)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event til at annullere anmodningen (valgfri)  |

---

## ⬆️ Output

Returnerer et `OrderModifyData`-objekt.

**OrderModifyData-felter:**

| Felt                          | Type      | Beskrivelse                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Returkode (10009 = succes)           |
| `returned_string_code`        | `string`  | Returkode som streng                 |
| `returned_code_description`   | `string`  | Beskrivelse af returkode             |
| `deal`                        | `uint64`  | Deal-ticket (hvis udført)            |
| `order`                       | `uint64`  | Ordre-ticket                         |
| `volume`                      | `double`  | Volumen                              |
| `price`                       | `double`  | Udførelsespris                       |
| `bid`                         | `double`  | Aktuel bid-pris                      |
| `ask`                         | `double`  | Aktuel ask-pris                      |
| `comment`                     | `string`  | Broker-kommentar                     |
| `request_id`                  | `uint64`  | Anmodnings-ID                        |
| `ret_code_external`           | `uint32`  | Ekstern returkode                    |

---

## 🧱 Relaterede enums (fra proto)

### `TMT5_ENUM_ORDER_TYPE_TIME`

Bruges i `OrderModifyRequest` til at angive udløbstidstype.

| Konstantnavn                    | Værdi | Beskrivelse                          |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | Good till cancelled                  |
| `TMT5_ORDER_TIME_DAY`           | 1     | Good till current trading day        |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | Good till specified date             |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | Good till specified day              |

**Brug:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Tilgå enum-værdier
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---


## 📚 Vejledning

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**[OrderModify - How it works](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 Noter og tips

* **Automatisk genopkobling:** Alle `MT5Account`-metoder har indbygget beskyttelse mod forbigående gRPC-fejl med automatisk genopkobling via `execute_with_reconnect`.
* **Nul for at fjerne:** Sæt `stop_loss=0` eller `take_profit=0` for at fjerne dem.
* **Behold et niveau:** Da 0 fjerner niveauet, skal du — for at ændre det ene og beholde det andet — gensende den aktuelle værdi af det, du vil beholde (læs den fra `opened_orders().position_infos`).
* **Tickets:** For en position bruges positions-ticket'et; for en afventende ordre, ordre-ticket'et. `deal` fra `order_send` er ikke i sig selv et positions-ticket.
* **Afventende ordrer:** Pris og udløb for afventende ordrer kan modificeres.
* **Markedspositioner:** For markedspositioner kan kun SL/TP modificeres.
* **Min. afstand:** Brokeren håndhæver en minimumsafstand fra den aktuelle pris for SL/TP.
* **Freeze level:** Kan ikke modificere ordrer for tæt på markedsprisen (broker-indstilling).

---

## 🔗 Brugseksempler

### 1) Tilføj Stop Loss til en position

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
        # Hent aktuel pris
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # Sæt SL 50 pips under den aktuelle pris
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # Modificer position for at tilføje SL
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # 0 fjerner TP (for at beholde den skal du sende dens aktuelle værdi)
            price=0         # Bruges ikke for markedspositioner
        )

        result = await account.order_modify(request)
        print(f"[SUCCES] Stop Loss tilføjet ved {sl_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) Modificer både SL og TP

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
        # Hent aktuel pris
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
        print(f"[SUCCES] SL/TP modificeret!")
        print(f"  Ny SL: {new_sl:.5f}")
        print(f"  Ny TP: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) Fjern Stop Loss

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
        # Sæt SL til 0 for at fjerne den
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # Fjern SL
            take_profit=0,   # 0 fjerner TP (for at beholde den skal du sende dens aktuelle værdi)
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCES] Stop Loss fjernet!")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) Modificer pris på afventende ordre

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
        # Hent aktuel pris
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # Ny BUY LIMIT-pris (15 pips under den aktuelle)
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # Ticket for afventende ordre
            stop_loss=0,
            take_profit=0,
            price=new_price  # Ny entry-pris
        )

        result = await account.order_modify(request)
        print(f"[SUCCES] Pris på afventende ordre opdateret til {new_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) Implementering af trailing stop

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
            # Hent aktuel pris
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # Beregn ny SL
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # Opdater kun, hvis den nye SL er højere (for BUY)
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] SL opdateret til {new_sl:.5f}")
                last_sl = new_sl

            await asyncio.sleep(1)  # Tjek hvert sekund

    except KeyboardInterrupt:
        print("\nTrailing stop stoppet")

    finally:
        await account.channel.close()

# Lad stop'et følge 30 pips bag prisen
asyncio.run(trailing_stop(123456, 30))
```

### 6) Break-even Stop Loss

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
        # Hent positionsdetaljer
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[FEJL] Position #{ticket} ikke fundet")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = BUY, 1 = SELL

        # Fortjeneste i pips afhænger af positionens retning
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # Flyt SL til break-even
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # Sæt SL til entry-prisen
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAKEVEN] SL flyttet til entry-prisen {entry_price:.5f}")
            print(f"  Aktuel fortjeneste: {profit_pips:.1f} pips")
        else:
            print(f"[VENTER] Fortjeneste {profit_pips:.1f} pips < trigger {breakeven_trigger_pips} pips")

    finally:
        await account.channel.close()

# Flyt til break-even når fortjenesten når 20 pips
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 Se også

* [OrderSend](./order_send.md) - Åbn positioner
* [OrderClose](./order_close.md) - Luk positioner
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Hent positionsdetaljer
