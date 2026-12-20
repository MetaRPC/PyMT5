# Skicka marknads- eller väntande order

> **Begäran:** skicka en marknads- eller väntande order till handelsservern.

**API-information:**

* **Python-API:** `MT5Account.order_send(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.TradingHelper`
* **Proto-definition:** `OrderSend` (definierad i `mt5-term-api-trading-helper.proto`)
* **Enums i denna metod:** 2 enums med 13 konstanter (2 indata)

### RPC

* **Tjänst:** `mt5_term_api.TradingHelper`
* **Metod:** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **Klient på låg nivå (genererad):** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 Bara det väsentliga

* **Vad det är.** Skickar marknads- eller väntande ordrar till MT5-handelsservern.
* **Varför du behöver det.** Primär metod för att öppna positioner och lägga väntande ordrar.
* **Framgångskod.** Returkod 10009 betyder framgång.

---

## 🎯 Syfte

Använd det för att:

* Öppna marknadspositioner (BUY eller SELL)
* Lägg väntande ordrar (LIMIT, STOP, STOP_LIMIT)
* Ställ in Stop Loss- och Take Profit-nivåer
* Ange orderns utgång
* Lägg till orderkommentarer och magic numbers

---

## 📚 Tutorial

För en detaljerad förklaring rad för rad med exempel, se:
**[OrderSend - Hur det fungerar](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)**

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
        Skickar en marknads- eller väntande order till handelsservern asynkront.

        Returns:
            OrderSendData: svar med deal-/orderbekräftelsedata.
        """
```

**Begäranmeddelande:**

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

## 🔽 Indata

| Parameter            | Typ                            | Beskrivning                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderSendRequest`             | Orderbegäran (se fälten ovan)                 |
| `deadline`           | `Optional[datetime]`           | Tidsgräns för operationen (valfri)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Händelse för att avbryta begäran (valfri)     |

---

## ⬆️ Utdata

Returnerar ett `OrderSendData`-objekt.

**OrderSendData-fält:**

| Fält                          | Typ       | Beskrivning                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `uint32`  | Returkod (10009 = framgång)          |
| `deal`                        | `uint32`  | Deal-ticket (för marknadsordrar)     |
| `order`                       | `uint32`  | Order-ticket (för väntande ordrar)   |
| `volume`                      | `double`  | Utförd volym                         |
| `price`                       | `double`  | Utförandepris                        |
| `bid`                         | `double`  | Aktuellt Bid-pris                    |
| `ask`                         | `double`  | Aktuellt Ask-pris                    |
| `comment`                     | `string`  | Broker-kommentar                     |
| `request_id`                  | `uint32`  | Begärans-ID                          |
| `ret_code_external`           | `uint64`  | Extern returkod                      |
| `returned_string_code`        | `string`  | Returkod som sträng                  |
| `returned_code_description`   | `string`  | Beskrivning av returkoden            |

---

## 🧱 Relaterade enums (från proto)

### `TMT5_ENUM_ORDER_TYPE`

Används i `OrderSendRequest` för att ange ordertyp.

| Konstantnamn                      | Värde | Beskrivning                          |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY`             | 0     | Marknadsorder köp                    |
| `TMT5_ORDER_TYPE_SELL`            | 1     | Marknadsorder sälj                   |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2     | Väntande Buy Limit-order             |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3     | Väntande Sell Limit-order            |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4     | Väntande Buy Stop-order              |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5     | Väntande Sell Stop-order             |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6     | Väntande Buy Stop Limit-order        |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7     | Väntande Sell Stop Limit-order       |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8     | Stäng med motsatt position           |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Åtkomst till enum-värden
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

Används i `OrderSendRequest` för att ange orderns livslängd.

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

## 🧩 Anteckningar och tips

* **Automatisk återanslutning:** alla `MT5Account`-metoder har inbyggt skydd mot tillfälliga gRPC-fel med automatisk återanslutning via `execute_with_reconnect`.
* **Returkod:** kontrollera alltid `returned_code == 10009` för att verifiera framgång.
* **Marknad vs väntande:** använd operation 0 (BUY) eller 1 (SELL) för marknadsordrar, andra koder för väntande ordrar.
* **Slippage:** ange lämplig slippage för marknadsordrar för att tillåta prisrörelse.
* **Volym:** volym anges i lots (t.ex. 0.01 = 1 micro lot).
* **SL/TP:** kan ställas in när ordern läggs eller modifieras senare.
* **Magic number:** använd `expert_id` för att identifiera ordrar från din EA.
* **Resultat (deal/order):** `order_send` returnerar `deal` (deal-ID) och `order` (ticket för väntande order). För att modifiera eller stänga den resulterande **positionen**, använd inte `deal` som position-ticket: hämta ticket från `opened_orders().position_infos`.
* **Validering:** använd `order_check` före skickande för att validera ordern.

---

## 🔗 Användningsexempel

### 1) Skicka marknadsorder BUY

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
        # Skapa begäran om marknadsorder BUY
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 lots (1 micro lot)
            price=0,      # 0 för marknadsordrar
            slippage=20,  # 20 points max slippage
            stop_loss=0,  # Ingen SL
            take_profit=0,  # Ingen TP
            comment="Market BUY",
            expert_id=12345
        )

        # Skicka order
        result = await account.order_send(request)

        # Kontrollera resultatet
        if result.returned_code == 10009:
            print(f"[SUCCESS] Order utförd!")
            print(f"  Deal: #{result.deal}")
            print(f"  Volym: {result.volume}")
            print(f"  Pris: {result.price}")
            print(f"  Bid: {result.bid}, Ask: {result.ask}")
        else:
            print(f"[FAILED] Kod: {result.returned_code}")
            print(f"  Beskrivning: {result.returned_code_description}")
            print(f"  Kommentar: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) Skicka marknadsorder med SL/TP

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
        # Hämta först aktuellt pris
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # Beräkna SL/TP-nivåer (50 pips)
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # 50 pips under
        tp_price = current_ask + (50 * pip_size)  # 50 pips över

        # Skapa BUY-order med SL/TP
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
            print(f"[SUCCESS] Order med SL/TP utförd!")
            print(f"  Ingång: {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) Lägg väntande order BUY LIMIT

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
        # Hämta aktuellt pris
        tick = await account.symbol_info_tick("EURUSD")

        current_bid = tick.bid

        # Lägg BUY LIMIT 20 pips under aktuellt pris
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # Skapa BUY LIMIT-order
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # Används inte för väntande ordrar
            stop_loss=0,
            take_profit=0,
            comment="BUY LIMIT order",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] BUY LIMIT-order lagd!")
            print(f"  Order: #{result.order}")
            print(f"  Pris: {limit_price:.5f}")
            print(f"  Aktuellt: {current_bid:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) Lägg BUY STOP-order med utgång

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
        # Hämta aktuellt pris
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask

        # Lägg BUY STOP 20 pips över aktuellt pris
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # Ställ in utgång 1 timme framåt
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # Skapa BUY STOP-order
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
            print(f"[SUCCESS] BUY STOP-order lagd!")
            print(f"  Order: #{result.order}")
            print(f"  Pris: {stop_price:.5f}")
            print(f"  Löper ut: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) Flera ordrar med felhantering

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
                    print(f"[FAIL] {symbol}: {result.returned_code_description}")

            except Exception as e:
                failed += 1
                print(f"[ERROR] {symbol}: {e}")

        print(f"\n[SUMMARY] Lyckade: {successful}, Misslyckade: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) Order med återförsökslogik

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
            print(f"[ATTEMPT {attempt}/{max_retries}]")

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[SUCCESS] Order utförd vid försök {attempt}!")
                print(f"  Deal: #{result.deal}")
                print(f"  Pris: {result.price}")
                break
            else:
                print(f"[FAILED] Kod: {result.returned_code}")
                print(f"  Beskrivning: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  Återförsöker om {retry_delay} sekunder...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  Max antal återförsök nått. Ger upp.")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 Se även

* [OrderCheck](./order_check.md) - Validera order innan den skickas
* [OrderModify](./order_modify.md) - Modifiera befintliga ordrar
* [OrderClose](./order_close.md) - Stäng positioner
* [OrderCalcMargin](./order_calc_margin.md) - Beräkna nödvändig marginal
* [OrderCalcProfit](./order_calc_profit.md) - Beräkna potentiell vinst/förlust
