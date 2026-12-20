# Positie of order sluiten

> **Verzoek:** een market-positie sluiten of een pending order verwijderen.

**API-informatie:**

* **Python API:** `MT5Account.order_close(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.TradingHelper`
* **Proto-definitie:** `OrderClose` (gedefinieerd in `mt5-term-api-trading-helper.proto`)
* **Enums in deze methode:** 1 enum met 3 constanten (1 uitvoer)

### RPC

* **Service:** `mt5_term_api.TradingHelper`
* **Methode:** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **Low-level client (gegenereerd):** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 Alleen het essentiële

* **Wat het is.** Sluit market-posities of verwijdert pending orders.
* **Waarom je het nodig hebt.** Posities verlaten of pending orders annuleren.
* **Gedeeltelijk sluiten.** Stel volume < positievolume in om gedeeltelijk te sluiten, of 0 om alles te sluiten.

---

## 🎯 Doel

Gebruik het om:

* Market-posities volledig of gedeeltelijk te sluiten
* Pending orders te verwijderen
* Snel uit verliesgevende posities te stappen
* Winst te nemen op winstgevende posities
* Niet-gevulde pending orders te annuleren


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
        Sluit een market- of pending order asynchroon.

        Returns:
            OrderCloseData: het sluitresultaat en de returncodes.
        """
```

**Verzoekbericht:**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // Order/position ticket to close
  double volume = 2;      // Volume to close (0 = close all)
  int32 slippage = 5;     // Max slippage in points
}
```

---

## 🔽 Invoer

| Parameter            | Type                           | Beschrijving                                  |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCloseRequest`            | Sluitverzoek (zie de velden hierboven)        |
| `deadline`           | `Optional[datetime]`           | Deadline voor de operatie (optioneel)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event om het verzoek te annuleren (optioneel) |

---

## ⬆️ Uitvoer

Geeft een `OrderCloseData`-object terug.

**OrderCloseData-velden:**

| Veld                          | Type      | Beschrijving                         |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Returncode (10009 = succes)          |
| `returned_string_code`        | `string`  | Returncode als string                |
| `returned_code_description`   | `string`  | Beschrijving van de returncode       |
| `close_mode`                  | `int32`   | Gebruikte sluitmodus                  |

---

## 🧱 Gerelateerde enums (uit proto)

### `MRPC_ORDER_CLOSE_MODE`

Wordt in `OrderCloseData` gebruikt om de sluitmodus aan te geven.

| Naam constante                     | Waarde | Beschrijving                         |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE`          | 0     | Volledige positie sluiten            |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE`  | 1     | Positie gedeeltelijk sluiten         |
| `MRPC_PENDING_ORDER_REMOVE`        | 2     | Pending order verwijderen            |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# De enum-waarden opvragen
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 Tutorial

Voor een gedetailleerde regel-voor-regel uitleg met voorbeelden, zie:
**[OrderClose - How it works](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 Opmerkingen & tips

* **Automatische herverbinding:** alle `MT5Account`-methoden hebben ingebouwde bescherming tegen tijdelijke gRPC-fouten met automatische herverbinding via `execute_with_reconnect`.
* **Returncode:** controleer altijd `returned_code == 10009` om succes te verifiëren.
* **Alles sluiten:** stel `volume = 0` in om de volledige positie te sluiten.
* **Gedeeltelijk sluiten:** stel `volume` in op een specifiek bedrag om gedeeltelijk te sluiten.
* **Slippage:** stel een passende slippage in voor market-posities om prijsbeweging toe te staan.
* **Pending orders:** slippage wordt genegeerd bij het sluiten van pending orders.
* **Ticketnummer:** om een **positie** te sluiten, gebruik je het positie-ticket (`opened_orders().position_infos`); om een **pending order** te verwijderen, het order-ticket (`opened_orders().opened_orders`). Het is niet de `deal` van `order_send`.
  
---

## 🔗 Gebruiksvoorbeelden

### 1) Een volledige positie sluiten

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
        # De positie met ticket 123456 sluiten
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 = alles sluiten
            slippage=20  # 20 points max. slippage
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Positie gesloten!")
            print(f"  Modus: {result.close_mode}")
        else:
            print(f"[FAILED] Code: {result.returned_code}")
            print(f"  Beschrijving: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) Alle open posities sluiten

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
        # Alle open posities ophalen
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # Elke positie sluiten
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # Alles sluiten
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[CLOSED] Positie #{position.ticket}")
            else:
                failed_count += 1
                print(f"[FAILED] Positie #{position.ticket}: "
                      f"{result.returned_code_description}")

        print(f"\n[SUMMARY] Gesloten: {closed_count}, Mislukt: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) Een positie gedeeltelijk sluiten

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
        # De helft van een positie van 0.10 lot sluiten
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # 0.05 lots sluiten
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Gedeeltelijke sluiting uitgevoerd!")
            print(f"  Gesloten volume: 0.05 lots")
            print(f"  Resterend: 0.05 lots")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) Een pending order verwijderen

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
        # Een pending order verwijderen
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # Slippage wordt niet gebruikt voor pending orders
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Pending order verwijderd!")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) Posities per symbool sluiten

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
        # Alle open posities ophalen
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # De posities van een specifiek symbool sluiten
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
                    print(f"[CLOSED] {symbol}-positie #{position.ticket}")
                else:
                    failed.append(position.ticket)
                    print(f"[FAILED] #{position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] Gesloten: {len(closed)}, Mislukt: {len(failed)}")

    finally:
        await account.channel.close()

# Alle EURUSD-posities sluiten
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) Sluiten met herhaling en foutafhandeling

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
            # Voordat je de sluiting (opnieuw) verzendt, bevestig je dat de positie nog open is
            # (beschermt tegen een al gesloten of verouderd ticket).
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] Positie #{ticket} is niet langer open; niets om te sluiten.")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # Hogere slippage toestaan bij herhalingen
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[SUCCESS] Positie gesloten bij poging {attempt}!")
                    return True
                else:
                    print(f"[FAILED] Code: {result.returned_code}")
                    print(f"  Beschrijving: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  Opnieuw proberen over 1 seconde...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[ERROR] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[OPGEGEVEN] Positie sluiten mislukt na {max_retries} pogingen")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 Zie ook

* [OrderSend](./order_send.md) - Posities openen
* [OrderModify](./order_modify.md) - Posities/orders wijzigen
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Open posities ophalen
