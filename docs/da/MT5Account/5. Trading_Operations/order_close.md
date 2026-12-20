# Luk position eller ordre

> **Anmodning:** Luk en markedsposition eller slet en afventende ordre.

**API-information:**

* **Python API:** `MT5Account.order_close(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.TradingHelper`
* **Proto-definition:** `OrderClose` (defineret i `mt5-term-api-trading-helper.proto`)
* **Enums i denne metode:** 1 enum med 3 konstanter (1 output)

### RPC

* **Tjeneste:** `mt5_term_api.TradingHelper`
* **Metode:** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **Lav-niveau-klient (genereret):** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 Kun det væsentlige

* **Hvad det er.** Lukker markedspositioner eller sletter afventende ordrer.
* **Hvorfor du har brug for det.** Afslut positioner eller annuller afventende ordrer.
* **Delvis lukning.** Sæt volume < positionens volumen for at lukke delvist, eller 0 for at lukke alt.

---

## 🎯 Formål

Brug det til at:

* Lukke markedspositioner helt eller delvist
* Slette afventende ordrer
* Hurtigt afslutte tabsgivende positioner
* Tage fortjeneste på vindende positioner
* Annullere uudfyldte afventende ordrer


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

**Anmodningsbesked:**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // Order/position ticket to close
  double volume = 2;      // Volume to close (0 = close all)
  int32 slippage = 5;     // Max slippage in points
}
```

---

## 🔽 Input

| Parameter            | Type                           | Beskrivelse                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCloseRequest`            | Lukkeanmodning (se felterne ovenfor)          |
| `deadline`           | `Optional[datetime]`           | Deadline for operationen (valgfri)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event til at annullere anmodningen (valgfri)  |

---

## ⬆️ Output

Returnerer et `OrderCloseData`-objekt.

**OrderCloseData-felter:**

| Felt                          | Type      | Beskrivelse                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Returkode (10009 = succes)           |
| `returned_string_code`        | `string`  | Returkode som streng                 |
| `returned_code_description`   | `string`  | Beskrivelse af returkode             |
| `close_mode`                  | `int32`   | Anvendt lukketilstand                |

---

## 🧱 Relaterede enums (fra proto)

### `MRPC_ORDER_CLOSE_MODE`

Bruges i `OrderCloseData` til at angive lukketilstanden.

| Konstantnavn                       | Værdi | Beskrivelse                          |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE`          | 0     | Fuld lukning af position             |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE`  | 1     | Delvis lukning af position           |
| `MRPC_PENDING_ORDER_REMOVE`        | 2     | Fjernelse af afventende ordre        |

**Brug:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Tilgå enum-værdier
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 Vejledning

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**[OrderClose - How it works](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 Noter og tips

* **Automatisk genopkobling:** Alle `MT5Account`-metoder har indbygget beskyttelse mod forbigående gRPC-fejl med automatisk genopkobling via `execute_with_reconnect`.
* **Returkode:** Tjek altid `returned_code == 10009` for at verificere succes.
* **Luk alt:** Sæt `volume = 0` for at lukke hele positionen.
* **Delvis lukning:** Sæt `volume` til et bestemt beløb for at lukke delvist.
* **Slippage:** Angiv passende slippage for markedspositioner for at tillade prisbevægelse.
* **Afventende ordrer:** Slippage ignoreres ved lukning af afventende ordrer.
* **Ticket-nummer:** For at lukke en **position** skal du bruge positions-ticket'et (`opened_orders().position_infos`); for at slette en **afventende ordre** skal du bruge ordre-ticket'et (`opened_orders().opened_orders`). Det er ikke `deal` fra `order_send`.
  
---

## 🔗 Brugseksempler

### 1) Luk hele positionen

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
        # Luk position med ticket 123456
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 = luk alt
            slippage=20  # 20 points maks. slippage
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCES] Position lukket!")
            print(f"  Tilstand: {result.close_mode}")
        else:
            print(f"[FEJLET] Kode: {result.returned_code}")
            print(f"  Beskrivelse: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) Luk alle åbne positioner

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
        # Hent alle åbne positioner
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # Luk hver position
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # Luk alt
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[LUKKET] Position #{position.ticket}")
            else:
                failed_count += 1
                print(f"[FEJLET] Position #{position.ticket}: "
                      f"{result.returned_code_description}")

        print(f"\n[OPSUMMERING] Lukket: {closed_count}, Fejlet: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) Delvis lukning af position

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
        # Luk halvdelen af en position på 0.10 lots
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # Luk 0.05 lots
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCES] Delvis lukning udført!")
            print(f"  Lukket volumen: 0.05 lots")
            print(f"  Resterende: 0.05 lots")
        else:
            print(f"[FEJLET] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) Slet afventende ordre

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
        # Slet afventende ordre
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # Slippage bruges ikke for afventende ordrer
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCES] Afventende ordre slettet!")
        else:
            print(f"[FEJLET] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) Luk positioner efter symbol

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
        # Hent alle åbne positioner
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # Luk positioner for et bestemt symbol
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
                    print(f"[LUKKET] {symbol}-position #{position.ticket}")
                else:
                    failed.append(position.ticket)
                    print(f"[FEJLET] #{position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] Lukket: {len(closed)}, Fejlet: {len(failed)}")

    finally:
        await account.channel.close()

# Luk alle EURUSD-positioner
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) Lukning med gentagelse og fejlhåndtering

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
            print(f"[FORSØG {attempt}/{max_retries}]")
            # Før (gen)afsendelse af lukningen bekræftes det, at positionen stadig er åben
            # (beskytter mod et allerede lukket eller forældet ticket).
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] Position #{ticket} er ikke længere åben; intet at lukke.")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # Tillad højere slippage ved gentagelser
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[SUCCES] Position lukket på forsøg {attempt}!")
                    return True
                else:
                    print(f"[FEJLET] Kode: {result.returned_code}")
                    print(f"  Beskrivelse: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  Prøver igen om 1 sekund...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[FEJL] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[OPGIVER] Kunne ikke lukke positionen efter {max_retries} forsøg")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 Se også

* [OrderSend](./order_send.md) - Åbn positioner
* [OrderModify](./order_modify.md) - Modificer positioner/ordrer
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Hent åbne positioner
