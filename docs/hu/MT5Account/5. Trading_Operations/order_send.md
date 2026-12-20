# Piaci vagy függő megbízás küldése

> **Kérés:** piaci vagy függő megbízás küldése a kereskedési szerverre.

**API információk:**

* **Python API:** `MT5Account.order_send(...)` (definiálva: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC szolgáltatás:** `mt5_term_api.TradingHelper`
* **Proto definíció:** `OrderSend` (definiálva: `mt5-term-api-trading-helper.proto`)
* **Enumok ebben a metódusban:** 2 enum, 13 konstans (2 bemeneti)

### RPC

* **Service:** `mt5_term_api.TradingHelper`
* **Method:** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **Alacsony szintű kliens (generált):** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 Lényeg

* **Mi ez.** Piaci vagy függő megbízást küld az MT5 kereskedési szerverre.
* **Miért kell.** Elsődleges metódus pozíció nyitásához és függő megbízások elhelyezéséhez.
* **Sikerkód.** A `10009` visszatérési kód sikert jelent.

---

## 🎯 Cél

Használd erre:

* Piaci pozíció nyitása (BUY vagy SELL)
* Függő megbízás (LIMIT, STOP, STOP_LIMIT)
* Stop Loss és Take Profit szintek megadása
* Megbízás lejáratának beállítása
* Megjegyzés és magic number hozzáadása

---

## 📚 Oktatóanyag

Részletes, sorról sorra magyarázat példákkal:
**[OrderSend – hogyan működik](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)**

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

**Kérés üzenet:**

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

## 🔽 Bemenet

| Paraméter            | Típus                          | Leírás                                        |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderSendRequest`             | Megbízás kérése (mezők fent)                  |
| `deadline`           | `Optional[datetime]`           | Művelet határideje (opcionális)               |
| `cancellation_event` | `Optional[asyncio.Event]`      | Kérés megszakítására szolgáló esemény (opc.)  |

---

## ⬆️ Kimenet

`OrderSendData` objektumot ad vissza.

**OrderSendData mezők:**

| Mező                         | Típus     | Leírás                               |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `uint32`  | Visszatérési kód (10009 = siker)     |
| `deal`                        | `uint32`  | Deal ticket (piaci megbízásoknál)    |
| `order`                       | `uint32`  | Megbízás ticket (függőnél)           |
| `volume`                      | `double`  | Végrehajtott volumen                 |
| `price`                       | `double`  | Végrehajtási ár                      |
| `bid`                         | `double`  | Aktuális Bid ár                      |
| `ask`                         | `double`  | Aktuális Ask ár                      |
| `comment`                     | `string`  | Bróker megjegyzés                    |
| `request_id`                  | `uint32`  | Kérés azonosító                      |
| `ret_code_external`           | `uint64`  | Külső visszatérési kód               |
| `returned_string_code`        | `string`  | Szöveges visszatérési kód            |
| `returned_code_description`   | `string`  | Visszatérési kód leírása             |

---

## 🧱 Kapcsolódó enumok (a proto-ból)

### `TMT5_ENUM_ORDER_TYPE`

Az `OrderSendRequest`-ben a megbízás típusát adja meg.

| Konstans neve                     | Érték | Leírás                               |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY`             | 0     | Piaci BUY megbízás                   |
| `TMT5_ORDER_TYPE_SELL`            | 1     | Piaci SELL megbízás                  |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2     | BUY LIMIT függő megbízás             |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3     | SELL LIMIT függő megbízás            |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4     | BUY STOP függő megbízás              |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5     | SELL STOP függő megbízás             |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6     | BUY STOP LIMIT függő megbízás        |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7     | SELL STOP LIMIT függő megbízás       |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8     | Zárás ellentétes pozícióval          |

**Használat:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Enum értékek elérése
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

Az `OrderSendRequest`-ben a megbízás élettartamát adja meg.

| Konstans neve                   | Érték | Leírás                               |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | Érvényes visszavonásig (GTC)         |
| `TMT5_ORDER_TIME_DAY`           | 1     | Érvényes a nap végéig                |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | Érvényes megadott időpontig          |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | Érvényes megadott napig              |

**Használat:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Enum értékek elérése
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---

## 🧩 Megjegyzések és tippek

* **Automatikus újracsatlakozás:** minden `MT5Account` metódus védett átmeneti gRPC hibák ellen, `execute_with_reconnect`-tel.
* **Visszatérési kód:** mindig ellenőrizd a `returned_code == 10009` értéket a sikerhez.
* **Piaci vs függő:** piacihoz 0 (BUY) vagy 1 (SELL); a többi kód függő megbízás.
* **Slippage:** piaci megbízásoknál állíts reális csúszást az ármozgás miatt.
* **Volume:** lotban van megadva (pl. 0,01 = 1 micro lot).
* **SL/TP:** megadható küldéskor, vagy később `order_modify`-jal.
* **Magic number:** az `expert_id` az EA megbízásainak azonosítására szolgál.
* **Eredmény (deal/order):** `order_send` visszaadja a `deal`-t (deal ID) és az `order`-t (függő ticket). A keletkező **pozíció** módosításához/zárásához ne a `deal`-t használd ticketként: vedd a ticketet `opened_orders().position_infos`-ból.
* **Ellenőrzés:** küldés előtt használd az `order_check`-et.

---

## 🔗 Használati példák

### 1) Piaci BUY megbízás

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
        # Create market BUY order request
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 lots (1 micro lot)
            price=0,      # 0 for market orders
            slippage=20,  # 20 points max slippage
            stop_loss=0,  # No SL
            take_profit=0,  # No TP
            comment="Market BUY",
            expert_id=12345
        )

        # Send order
        result = await account.order_send(request)

        # Check result
        if result.returned_code == 10009:
            print(f"[SUCCESS] Order executed!")
            print(f"  Deal: #{result.deal}")
            print(f"  Volume: {result.volume}")
            print(f"  Price: {result.price}")
            print(f"  Bid: {result.bid}, Ask: {result.ask}")
        else:
            print(f"[FAILED] Code: {result.returned_code}")
            print(f"  Description: {result.returned_code_description}")
            print(f"  Comment: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) Piaci megbízás SL/TP-vel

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
        # Get current price first
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # Calculate SL/TP levels (50 pips)
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # 50 pips below
        tp_price = current_ask + (50 * pip_size)  # 50 pips above

        # Create BUY order with SL/TP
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
            print(f"[SUCCESS] Order with SL/TP executed!")
            print(f"  Entry: {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) Függő BUY LIMIT megbízás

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
        # Get current price
        tick = await account.symbol_info_tick("EURUSD")

        current_bid = tick.bid

        # Place BUY LIMIT 20 pips below current price
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # Create BUY LIMIT order
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # Not used for pending orders
            stop_loss=0,
            take_profit=0,
            comment="BUY LIMIT order",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] BUY LIMIT order placed!")
            print(f"  Order: #{result.order}")
            print(f"  Price: {limit_price:.5f}")
            print(f"  Current: {current_bid:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) BUY STOP lejárattal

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
        # Get current price
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask

        # Place BUY STOP 20 pips above current price
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # Set expiration to 1 hour from now
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # Create BUY STOP order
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
            print(f"[SUCCESS] BUY STOP order placed!")
            print(f"  Order: #{result.order}")
            print(f"  Price: {stop_price:.5f}")
            print(f"  Expires: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) Több megbízás hibakezeléssel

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

        print(f"\n[SUMMARY] Successful: {successful}, Failed: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) Megbízás újrapróbálkozással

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
    retry_delay = 1.0  # seconds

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
                print(f"[SUCCESS] Order executed on attempt {attempt}!")
                print(f"  Deal: #{result.deal}")
                print(f"  Price: {result.price}")
                break
            else:
                print(f"[FAILED] Code: {result.returned_code}")
                print(f"  Description: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  Retrying in {retry_delay} seconds...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  Max retries reached. Giving up.")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 Lásd még

* [OrderCheck](./order_check.md) – megbízás ellenőrzése küldés előtt
* [OrderModify](./order_modify.md) – meglévő megbízások módosítása
* [OrderClose](./order_close.md) – pozíciók zárása
* [OrderCalcMargin](./order_calc_margin.md) – szükséges margin számítása
* [OrderCalcProfit](./order_calc_profit.md) – várható profit/veszteség számítása
