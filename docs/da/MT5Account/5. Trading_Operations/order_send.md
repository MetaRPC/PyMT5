# Send markeds- eller afventende ordre

> **Anmodning:** Send en markeds- eller afventende ordre til handelsserveren.

**API-information:**

* **Python API:** `MT5Account.order_send(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.TradingHelper`
* **Proto-definition:** `OrderSend` (defineret i `mt5-term-api-trading-helper.proto`)
* **Enums i denne metode:** 2 enums med 13 konstanter (2 input)

### RPC

* **Tjeneste:** `mt5_term_api.TradingHelper`
* **Metode:** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **Lav-niveau-klient (genereret):** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 Kun det væsentlige

* **Hvad det er.** Sender markeds- eller afventende ordrer til MT5-handelsserveren.
* **Hvorfor du har brug for det.** Den primære metode til at åbne positioner og placere afventende ordrer.
* **Succeskode.** Returkode 10009 betyder succes.

---

## 🎯 Formål

Brug det til at:

* Åbne markedspositioner (BUY eller SELL)
* Placere afventende ordrer (LIMIT, STOP, STOP_LIMIT)
* Sætte Stop Loss- og Take Profit-niveauer
* Angive ordrens udløb
* Tilføje ordrekommentarer og magic numbers

---

## 📚 Vejledning

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**[OrderSend - How it works](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)**

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_send(
        self,
        request: trading_pb2.OrderSendRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trading_pb2.OrderSendData:
        """
        Sends a market or pending order to the trading server asynchronously.

        Returns:
            OrderSendData: Response with deal/order confirmation data.
        """
```

**Anmodningsbesked:**

```protobuf
message OrderSendRequest {
  string symbol = 1;                             // Trading symbol
  TMT5_ENUM_ORDER_TYPE operation = 2;            // Order type (BUY, SELL, BUY_LIMIT, etc.)
  double volume = 3;                             // Order volume in lots
  double price = 4;                              // Order price (for pending orders)
  uint64 slippage = 5;                           // Max slippage in points
  double stop_loss = 6;                          // Stop loss price (optional)
  double take_profit = 7;                        // Take profit price (optional)
  string comment = 8;                            // Order comment
  uint64 expert_id = 9;                          // Expert Advisor ID (magic number)
  double stop_limit_price = 10;                  // Stop limit price (for STOP_LIMIT orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 11;  // Expiration type (GTC, DAY, etc.)
  google.protobuf.Timestamp expiration_time = 12;       // Expiration time
}
```

---

## 🔽 Input

| Parameter            | Type                           | Beskrivelse                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderSendRequest`             | Ordreanmodning (se felterne ovenfor)          |
| `deadline`           | `Optional[datetime]`           | Deadline for operationen (valgfri)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event til at annullere anmodningen (valgfri)  |

---

## ⬆️ Output

Returnerer et `OrderSendData`-objekt.

**OrderSendData-felter:**

| Felt                          | Type      | Beskrivelse                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `uint32`  | Returkode (10009 = succes)           |
| `deal`                        | `uint32`  | Deal-ticket (for markedsordrer)      |
| `order`                       | `uint32`  | Ordre-ticket (for afventende ordrer) |
| `volume`                      | `double`  | Udført volumen                       |
| `price`                       | `double`  | Udførelsespris                       |
| `bid`                         | `double`  | Aktuel Bid-pris                      |
| `ask`                         | `double`  | Aktuel Ask-pris                      |
| `comment`                     | `string`  | Broker-kommentar                     |
| `request_id`                  | `uint32`  | Anmodnings-ID                        |
| `ret_code_external`           | `uint64`  | Ekstern returkode                    |
| `returned_string_code`        | `string`  | Returkode som streng                 |
| `returned_code_description`   | `string`  | Beskrivelse af returkode             |

---

## 🧱 Relaterede enums (fra proto)

### `TMT5_ENUM_ORDER_TYPE`

Bruges i `OrderSendRequest` til at angive ordretype.

| Konstantnavn                      | Værdi | Beskrivelse                          |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY`             | 0     | Markeds-BUY-ordre                    |
| `TMT5_ORDER_TYPE_SELL`            | 1     | Markeds-SELL-ordre                   |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2     | Afventende BUY LIMIT-ordre           |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3     | Afventende SELL LIMIT-ordre          |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4     | Afventende BUY STOP-ordre            |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5     | Afventende SELL STOP-ordre           |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6     | Afventende BUY STOP LIMIT-ordre      |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7     | Afventende SELL STOP LIMIT-ordre     |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8     | Luk med modsat position              |

**Brug:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Tilgå enum-værdier
trading_pb2.TMT5_ORDER_TYPE_BUY             # = 0
trading_pb2.TMT5_ORDER_TYPE_SELL            # = 1
trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT       # = 2
trading_pb2.TMT5_ORDER_TYPE_SELL_LIMIT      # = 3
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP        # = 4
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP       # = 5
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP_LIMIT  # = 6
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP_LIMIT # = 7
trading_pb2.TMT5_ORDER_TYPE_CLOSE_BY        # = 8
```

### `TMT5_ENUM_ORDER_TYPE_TIME`

Bruges i `OrderSendRequest` til at angive ordrens levetid.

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

## 🧩 Noter og tips

* **Automatisk genopkobling:** Alle `MT5Account`-metoder har indbygget beskyttelse mod forbigående gRPC-fejl med automatisk genopkobling via `execute_with_reconnect`.
* **Returkode:** Tjek altid `returned_code == 10009` for at verificere succes.
* **Marked vs. afventende:** Brug operation 0 (BUY) eller 1 (SELL) for markedsordrer, andre koder for afventende ordrer.
* **Slippage:** Angiv passende slippage for markedsordrer for at tillade prisbevægelse.
* **Volumen:** Volumen angives i lots (f.eks. 0.01 = 1 micro lot).
* **SL/TP:** Kan sættes ved ordreplacering eller modificeres senere.
* **Magic number:** Brug `expert_id` til at identificere ordrer fra din EA.
* **Resultat (deal/order):** `order_send` returnerer `deal` (deal-ID) og `order` (ticket for afventende ordre). For at modificere eller lukke den resulterende **position** må du ikke bruge `deal` som et positions-ticket: hent ticket'et fra `opened_orders().position_infos`.
* **Validering:** Brug `order_check` før afsendelse for at validere ordren.

---

## 🔗 Brugseksempler

### 1) Send markeds-BUY-ordre

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_buy():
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
        # Opret markeds-BUY-ordreanmodning
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 lots (1 micro lot)
            price=0,      # 0 for markedsordrer
            slippage=20,  # 20 points maks. slippage
            stop_loss=0,  # Ingen SL
            take_profit=0,  # Ingen TP
            comment="Market BUY",
            expert_id=12345
        )

        # Send ordre
        result = await account.order_send(request)

        # Tjek resultat
        if result.returned_code == 10009:
            print(f"[SUCCES] Ordre udført!")
            print(f"  Deal: #{result.deal}")
            print(f"  Volumen: {result.volume}")
            print(f"  Pris: {result.price}")
            print(f"  Bid: {result.bid}, Ask: {result.ask}")
        else:
            print(f"[FEJLET] Kode: {result.returned_code}")
            print(f"  Beskrivelse: {result.returned_code_description}")
            print(f"  Kommentar: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) Send markedsordre med SL/TP

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_order_with_sl_tp():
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
        # Hent først aktuel pris
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # Beregn SL/TP-niveauer (50 pips)
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # 50 pips under
        tp_price = current_ask + (50 * pip_size)  # 50 pips over

        # Opret BUY-ordre med SL/TP
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            stop_loss=sl_price,
            take_profit=tp_price,
            comment="BUY with SL/TP",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCES] Ordre med SL/TP udført!")
            print(f"  Entry: {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[FEJLET] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) Placer afventende BUY LIMIT-ordre

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_limit_order():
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

        # Placer BUY LIMIT 20 pips under den aktuelle pris
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # Opret BUY LIMIT-ordre
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # Bruges ikke for afventende ordrer
            stop_loss=0,
            take_profit=0,
            comment="BUY LIMIT order",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCES] BUY LIMIT-ordre placeret!")
            print(f"  Ordre: #{result.order}")
            print(f"  Pris: {limit_price:.5f}")
            print(f"  Aktuel: {current_bid:.5f}")
        else:
            print(f"[FEJLET] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) Placer BUY STOP-ordre med udløb

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_stop_with_expiration():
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

        current_ask = tick.ask

        # Placer BUY STOP 20 pips over den aktuelle pris
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # Sæt udløb til 1 time fra nu
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # Opret BUY STOP-ordre
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_STOP,
            volume=0.01,
            price=stop_price,
            slippage=0,
            stop_loss=0,
            take_profit=0,
            comment="BUY STOP 1h expiry",
            expert_id=12345,
            expiration_time_type=trading_pb2.TMT5_ORDER_TIME_SPECIFIED
        )
        request.expiration_time.CopyFrom(expiration_timestamp)

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCES] BUY STOP-ordre placeret!")
            print(f"  Ordre: #{result.order}")
            print(f"  Pris: {stop_price:.5f}")
            print(f"  Udløber: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[FEJLET] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) Flere ordrer med fejlhåndtering

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def multiple_orders():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    orders = [
        ("EURUSD", 0.01, "EUR order"),
        ("GBPUSD", 0.01, "GBP order"),
        ("USDJPY", 0.01, "JPY order"),
    ]

    successful = 0
    failed = 0

    try:
        for symbol, volume, comment in orders:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=volume,
                price=0,
                slippage=20,
                comment=comment,
                expert_id=12345
            )

            try:
                result = await account.order_send(request)

                if result.returned_code == 10009:
                    successful += 1
                    print(f"[OK] {symbol}: Deal #{result.deal} @ {result.price}")
                else:
                    failed += 1
                    print(f"[FEJL] {symbol}: {result.returned_code_description}")

            except Exception as e:
                failed += 1
                print(f"[FEJL] {symbol}: {e}")

        print(f"\n[OPSUMMERING] Vellykkede: {successful}, Fejlede: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) Ordre med gentagelseslogik

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def order_with_retry():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    max_retries = 3
    retry_delay = 1.0  # sekunder

    try:
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            comment="Order with retry",
            expert_id=12345
        )

        for attempt in range(1, max_retries + 1):
            print(f"[FORSØG {attempt}/{max_retries}]")

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[SUCCES] Ordre udført på forsøg {attempt}!")
                print(f"  Deal: #{result.deal}")
                print(f"  Pris: {result.price}")
                break
            else:
                print(f"[FEJLET] Kode: {result.returned_code}")
                print(f"  Beskrivelse: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  Prøver igen om {retry_delay} sekunder...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  Maks. antal forsøg nået. Opgiver.")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 Se også

* [OrderCheck](./order_check.md) - Valider ordre før afsendelse
* [OrderModify](./order_modify.md) - Modificer eksisterende ordrer
* [OrderClose](./order_close.md) - Luk positioner
* [OrderCalcMargin](./order_calc_margin.md) - Beregn påkrævet margin
* [OrderCalcProfit](./order_calc_profit.md) - Beregn potentiel fortjeneste/tab
