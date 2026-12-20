# Market- of pending order verzenden

> **Verzoek:** een market- of pending order naar de handelsserver verzenden.

**API-informatie:**

* **Python API:** `MT5Account.order_send(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.TradingHelper`
* **Proto-definitie:** `OrderSend` (gedefinieerd in `mt5-term-api-trading-helper.proto`)
* **Enums in deze methode:** 2 enums met 13 constanten (2 invoer)

### RPC

* **Service:** `mt5_term_api.TradingHelper`
* **Methode:** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **Low-level client (gegenereerd):** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 Alleen het essentiële

* **Wat het is.** Verzendt market- of pending orders naar de MT5-handelsserver.
* **Waarom je het nodig hebt.** De primaire methode voor het openen van posities en het plaatsen van pending orders.
* **Succescode.** Returncode 10009 betekent succes.

---

## 🎯 Doel

Gebruik het om:

* Market-posities te openen (BUY of SELL)
* Pending orders te plaatsen (LIMIT, STOP, STOP_LIMIT)
* Stop Loss- en Take Profit-niveaus in te stellen
* De ordervervaldatum op te geven
* Order-commentaren en magic numbers toe te voegen

---

## 📚 Tutorial

Voor een gedetailleerde regel-voor-regel uitleg met voorbeelden, zie:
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
        Verzendt een market- of pending order asynchroon naar de handelsserver.

        Returns:
            OrderSendData: antwoord met deal-/orderbevestigingsgegevens.
        """
```

**Verzoekbericht:**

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

## 🔽 Invoer

| Parameter            | Type                           | Beschrijving                                  |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderSendRequest`             | Orderverzoek (zie de velden hierboven)        |
| `deadline`           | `Optional[datetime]`           | Deadline voor de operatie (optioneel)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event om het verzoek te annuleren (optioneel) |

---

## ⬆️ Uitvoer

Geeft een `OrderSendData`-object terug.

**OrderSendData-velden:**

| Veld                          | Type      | Beschrijving                         |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `uint32`  | Returncode (10009 = succes)          |
| `deal`                        | `uint32`  | Deal-ticket (voor market-orders)     |
| `order`                       | `uint32`  | Order-ticket (voor pending orders)   |
| `volume`                      | `double`  | Uitgevoerd volume                    |
| `price`                       | `double`  | Uitvoeringsprijs                     |
| `bid`                         | `double`  | Huidige Bid-prijs                    |
| `ask`                         | `double`  | Huidige Ask-prijs                    |
| `comment`                     | `string`  | Broker-commentaar                    |
| `request_id`                  | `uint32`  | Verzoek-ID                           |
| `ret_code_external`           | `uint64`  | Externe returncode                   |
| `returned_string_code`        | `string`  | Returncode als string                |
| `returned_code_description`   | `string`  | Beschrijving van de returncode       |

---

## 🧱 Gerelateerde enums (uit proto)

### `TMT5_ENUM_ORDER_TYPE`

Wordt in `OrderSendRequest` gebruikt om het ordertype op te geven.

| Naam constante                    | Waarde | Beschrijving                         |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY`             | 0     | Market buy-order                     |
| `TMT5_ORDER_TYPE_SELL`            | 1     | Market sell-order                    |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2     | Buy limit pending order              |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3     | Sell limit pending order             |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4     | Buy stop pending order               |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5     | Sell stop pending order              |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6     | Buy stop limit pending order         |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7     | Sell stop limit pending order        |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8     | Sluiten met een tegenovergestelde positie |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# De enum-waarden opvragen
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

Wordt in `OrderSendRequest` gebruikt om de levensduur van de order op te geven.

| Naam constante                  | Waarde | Beschrijving                         |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | Good till cancelled                  |
| `TMT5_ORDER_TIME_DAY`           | 1     | Good till current trading day        |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | Good till specified date             |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | Good till specified day              |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# De enum-waarden opvragen
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---

## 🧩 Opmerkingen & tips

* **Automatische herverbinding:** alle `MT5Account`-methoden hebben ingebouwde bescherming tegen tijdelijke gRPC-fouten met automatische herverbinding via `execute_with_reconnect`.
* **Returncode:** controleer altijd `returned_code == 10009` om succes te verifiëren.
* **Market vs pending:** gebruik operation 0 (BUY) of 1 (SELL) voor market-orders, andere codes voor pending orders.
* **Slippage:** stel een passende slippage in voor market-orders om prijsbeweging toe te staan.
* **Volume:** het volume wordt in lots opgegeven (bijv. 0.01 = 1 micro lot).
* **SL/TP:** kan tijdens het plaatsen van de order worden ingesteld of later worden gewijzigd.
* **Magic number:** gebruik `expert_id` om orders van je EA te identificeren.
* **Resultaat (deal/order):** `order_send` geeft `deal` (deal-ID) en `order` (pending-order-ticket) terug. Om de resulterende **positie** te wijzigen of te sluiten, gebruik je `deal` niet als positie-ticket: haal het ticket op uit `opened_orders().position_infos`.
* **Validatie:** gebruik `order_check` vóór het verzenden om de order te valideren.

---

## 🔗 Gebruiksvoorbeelden

### 1) Market BUY-order verzenden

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
        # Een verzoek voor een market BUY-order aanmaken
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 lots (1 micro lot)
            price=0,      # 0 voor market-orders
            slippage=20,  # 20 points max. slippage
            stop_loss=0,  # Geen SL
            take_profit=0,  # Geen TP
            comment="Market BUY",
            expert_id=12345
        )

        # De order verzenden
        result = await account.order_send(request)

        # Het resultaat controleren
        if result.returned_code == 10009:
            print(f"[SUCCESS] Order uitgevoerd!")
            print(f"  Deal: #{result.deal}")
            print(f"  Volume: {result.volume}")
            print(f"  Prijs: {result.price}")
            print(f"  Bid: {result.bid}, Ask: {result.ask}")
        else:
            print(f"[FAILED] Code: {result.returned_code}")
            print(f"  Beschrijving: {result.returned_code_description}")
            print(f"  Commentaar: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) Market-order met SL/TP verzenden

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
        # Eerst de huidige prijs ophalen
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # De SL/TP-niveaus berekenen (50 pips)
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # 50 pips eronder
        tp_price = current_ask + (50 * pip_size)  # 50 pips erboven

        # Een BUY-order met SL/TP aanmaken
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
            print(f"[SUCCESS] Order met SL/TP uitgevoerd!")
            print(f"  Entry: {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) Een pending BUY LIMIT-order plaatsen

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
        # De huidige prijs ophalen
        tick = await account.symbol_info_tick("EURUSD")

        current_bid = tick.bid

        # BUY LIMIT 20 pips onder de huidige prijs plaatsen
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # Een BUY LIMIT-order aanmaken
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # Niet gebruikt voor pending orders
            stop_loss=0,
            take_profit=0,
            comment="BUY LIMIT order",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] BUY LIMIT-order geplaatst!")
            print(f"  Order: #{result.order}")
            print(f"  Prijs: {limit_price:.5f}")
            print(f"  Huidig: {current_bid:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) Een BUY STOP-order met vervaldatum plaatsen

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
        # De huidige prijs ophalen
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask

        # BUY STOP 20 pips boven de huidige prijs plaatsen
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # De vervaldatum op 1 uur vanaf nu instellen
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # Een BUY STOP-order aanmaken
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
            print(f"[SUCCESS] BUY STOP-order geplaatst!")
            print(f"  Order: #{result.order}")
            print(f"  Prijs: {stop_price:.5f}")
            print(f"  Verloopt: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) Meerdere orders met foutafhandeling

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

        print(f"\n[SUMMARY] Geslaagd: {successful}, Mislukt: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) Order met herhaallogica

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
    retry_delay = 1.0  # seconden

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
                print(f"[SUCCESS] Order uitgevoerd bij poging {attempt}!")
                print(f"  Deal: #{result.deal}")
                print(f"  Prijs: {result.price}")
                break
            else:
                print(f"[FAILED] Code: {result.returned_code}")
                print(f"  Beschrijving: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  Opnieuw proberen over {retry_delay} seconden...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  Maximaal aantal herhalingen bereikt. Opgegeven.")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 Zie ook

* [OrderCheck](./order_check.md) - Order valideren vóór het verzenden
* [OrderModify](./order_modify.md) - Bestaande orders wijzigen
* [OrderClose](./order_close.md) - Posities sluiten
* [OrderCalcMargin](./order_calc_margin.md) - De vereiste marge berekenen
* [OrderCalcProfit](./order_calc_profit.md) - Potentiële winst/verlies berekenen
