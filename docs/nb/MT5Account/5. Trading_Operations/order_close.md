# Lukk posisjon eller ordre

> **Forespørsel:** Lukk en markedsposisjon eller slett en ventende ordre.

**API-informasjon:**

* **Python-API:** `MT5Account.order_close(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.TradingHelper`
* **Proto-definisjon:** `OrderClose` (definert i `mt5-term-api-trading-helper.proto`)
* **Enum i denne metoden:** 1 enum med 3 konstanter (1 utdata)

### RPC

* **Tjeneste:** `mt5_term_api.TradingHelper`
* **Metode:** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **Lavnivåklient (generert):** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 Det viktigste

* **Hva det er.** Lukker markedsposisjoner eller sletter ventende ordre.
* **Hvorfor du trenger det.** Gå ut av posisjoner eller kanseller ventende ordre.
* **Delvis lukking.** Sett volume < posisjonsvolum for å lukke delvis, eller 0 for å lukke alt.

---

## 🎯 Formål

Bruk den til å:

* Lukke markedsposisjoner helt eller delvis
* Slette ventende ordre
* Gå raskt ut av tapende posisjoner
* Ta fortjeneste på vinnende posisjoner
* Kansellere ventende ordre som ikke er fylt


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
        Lukker en markedsordre eller ventende ordre asynkront.

        Returnerer:
            OrderCloseData: Lukkeresultatet og returkoder.
        """
```

**Forespørselsmelding:**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // Ticket for ordre/posisjon som skal lukkes
  double volume = 2;      // Volum som skal lukkes (0 = lukk alt)
  int32 slippage = 5;     // Maks slippage i punkter
}
```

---

## 🔽 Inndata

| Parameter            | Type                           | Beskrivelse                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCloseRequest`            | Lukke-forespørsel (se felt over)              |
| `deadline`           | `Optional[datetime]`           | Deadline for operasjonen (valgfri)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Hendelse for å avbryte forespørselen (valgfri)|

---

## ⬆️ Utdata

Returnerer et `OrderCloseData`-objekt.

**Felt i OrderCloseData:**

| Felt                          | Type      | Beskrivelse                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Returkode (10009 = suksess)          |
| `returned_string_code`        | `string`  | Returkode som streng                 |
| `returned_code_description`   | `string`  | Beskrivelse av returkoden            |
| `close_mode`                  | `int32`   | Lukkemodus som ble brukt             |

---

## 🧱 Relaterte enum (fra proto)

### `MRPC_ORDER_CLOSE_MODE`

Brukes i `OrderCloseData` for å angi lukkemodus.

| Konstantnavn                       | Verdi | Beskrivelse                          |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE`          | 0     | Full lukking av posisjon             |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE`  | 1     | Delvis lukking av posisjon           |
| `MRPC_PENDING_ORDER_REMOVE`        | 2     | Fjerning av ventende ordre           |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Få tilgang til enum-verdier
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**[OrderClose - Slik virker det](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Alle `MT5Account`-metoder har innebygd beskyttelse mot forbigående gRPC-feil med automatisk ny tilkobling via `execute_with_reconnect`.
* **Returkode:** Sjekk alltid `returned_code == 10009` for å bekrefte suksess.
* **Lukk alt:** Sett `volume = 0` for å lukke hele posisjonen.
* **Delvis lukking:** Sett `volume` til et bestemt beløp for å lukke delvis.
* **Slippage:** Sett passende slippage for markedsposisjoner for å tillate prisbevegelse.
* **Ventende ordre:** Slippage ignoreres når du lukker ventende ordre.
* **Ticket-nummer:** For å lukke en **posisjon**, bruk posisjons-ticket (`opened_orders().position_infos`); for å slette en **ventende ordre**, ordre-ticket (`opened_orders().opened_orders`). Det er ikke `deal` fra `order_send`.
  
---

## 🔗 Brukseksempler

### 1) Lukk hele posisjonen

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
        # Lukk posisjon med ticket 123456
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 = lukk alt
            slippage=20  # 20 punkter maks slippage
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Posisjonen er lukket!")
            print(f"  Modus: {result.close_mode}")
        else:
            print(f"[FAILED] Kode: {result.returned_code}")
            print(f"  Beskrivelse: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) Lukk alle åpne posisjoner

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
        # Hent alle åpne posisjoner
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # Lukk hver posisjon
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # Lukk alt
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[CLOSED] Posisjon #{position.ticket}")
            else:
                failed_count += 1
                print(f"[FAILED] Posisjon #{position.ticket}: "
                      f"{result.returned_code_description}")

        print(f"\n[SUMMARY] Lukket: {closed_count}, Feilet: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) Delvis lukking av posisjon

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
        # Lukk halvparten av en posisjon på 0.10 lot
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # Lukk 0.05 lot
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Delvis lukking er utført!")
            print(f"  Lukket volum: 0.05 lot")
            print(f"  Gjenstående: 0.05 lot")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) Slett ventende ordre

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
        # Slett ventende ordre
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # Slippage brukes ikke for ventende ordre
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Ventende ordre er slettet!")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) Lukk posisjoner etter symbol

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
        # Hent alle åpne posisjoner
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # Lukk posisjoner for et bestemt symbol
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
                    print(f"[CLOSED] {symbol}-posisjon #{position.ticket}")
                else:
                    failed.append(position.ticket)
                    print(f"[FAILED] #{position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] Lukket: {len(closed)}, Feilet: {len(failed)}")

    finally:
        await account.channel.close()

# Lukk alle EURUSD-posisjoner
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) Lukk med retry og feilhåndtering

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
            # Før du (på nytt) sender lukkingen, bekreft at posisjonen fortsatt er åpen
            # (beskytter mot allerede lukket eller utdatert ticket).
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] Posisjon #{ticket} er ikke lenger åpen; ingenting å lukke.")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # Tillat høyere slippage ved nye forsøk
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[SUCCESS] Posisjonen ble lukket på forsøk {attempt}!")
                    return True
                else:
                    print(f"[FAILED] Kode: {result.returned_code}")
                    print(f"  Beskrivelse: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  Prøver igjen om 1 sekund...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[ERROR] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[GIVING UP] Klarte ikke å lukke posisjonen etter {max_retries} forsøk")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 Se også

* [OrderSend](./order_send.md) - Åpne posisjoner
* [OrderModify](./order_modify.md) - Endre posisjoner/ordre
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Hent åpne posisjoner
