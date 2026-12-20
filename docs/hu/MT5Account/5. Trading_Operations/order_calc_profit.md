# Várható profit/veszteség kiszámítása

> **Kérés:** a tervezett kereskedési művelet várható profitjának vagy veszteségének kiszámítása.

**API információk:**

* **Python API:** `MT5Account.order_calc_profit(...)` (definiálva: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC szolgáltatás:** `mt5_term_api.TradeFunctions`
* **Proto definíció:** `OrderCalcProfit` (definiálva: `mt5-term-api-trade-functions.proto`)
* **Enumok ebben a metódusban:** 1 enum, 9 konstans (1 bemeneti)

### RPC

* **Service:** `mt5_term_api.TradeFunctions`
* **Method:** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **Alacsony szintű kliens (generált):** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 Lényeg

* **Mi ez.** Várható profit/veszteség számítása végrehajtás nélkül.
* **Miért kell.** Ügylet tervezése, kockázat/nyereség arány, pozícióméret.
* **Számlapénznem.** A P/L a számla pénznemében jön vissza (USD, EUR stb.).

---

## 🎯 Cél

Használd erre:

* Profit/veszteség számítása nyitás előtt
* Kockázat/nyereség arány meghatározása
* Kilépési stratégia tervezése
* Jövedelmezőség összehasonlítása szimbólumok között
* Pip érték számítása különböző lotméretekhez
* Portfólió P/L előrevetítése

---

## 📚 Oktatóanyag

Részletes, sorról sorra magyarázat példákkal:
**[OrderCalcProfit – hogyan működik](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_profit(
        self,
        request: trade_pb2.OrderCalcProfitRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcProfitData:
        """
        Calculates potential profit/loss for a planned trade operation.

        Returns:
            OrderCalcProfitData: The potential profit/loss in account currency.
        """
```

**Kérés üzenet:**

```protobuf
message OrderCalcProfitRequest {
  ENUM_ORDER_TYPE_TF order_type = 1;  // Order type
  string symbol = 2;                  // Symbol name
  double volume = 3;                  // Trade volume in lots
  double open_price = 4;              // Entry price
  double close_price = 5;             // Exit price
}
```

---

## 🔽 Bemenet

| Paraméter            | Típus                          | Leírás                                        |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcProfitRequest`       | Profit calculation request                    |
| `deadline`           | `Optional[datetime]`           | Művelet határideje (opcionális)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Kérés megszakítására szolgáló esemény (opc.)        |

**OrderCalcProfitRequest mezők:**

| Mező         | Típus                | Leírás                               |
| ------------- | -------------------- | ------------------------------------ |
| `order_type`  | `ENUM_ORDER_TYPE_TF` | Order type (enum)                    |
| `symbol`      | `string`             | Symbol name (e.g., "EURUSD")         |
| `volume`      | `double`             | Trade volume in lots                 |
| `open_price`  | `double`             | Entry price                          |
| `close_price` | `double`             | Exit price                           |

---

## ⬆️ Kimenet

`OrderCalcProfitData` objektumot ad vissza.

**OrderCalcProfitData mezők:**

| Field    | Type     | Description                                   |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | Profit/loss in account currency (negative = loss) |

---

## 🧱 Kapcsolódó enumok (a proto-ból)

### `ENUM_ORDER_TYPE_TF`

Used in `OrderCalcProfitRequest` to specify order type.

| Konstans neve            | Érték | Leírás                               |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`         | 0     | Market buy order                     |
| `ORDER_TYPE_TF_SELL`        | 1     | Market sell order                    |
| `ORDER_TYPE_TF_BUY_LIMIT`   | 2     | Buy limit pending order              |
| `ORDER_TYPE_TF_SELL_LIMIT`  | 3     | Sell limit pending order             |
| `ORDER_TYPE_TF_BUY_STOP`    | 4     | Buy stop pending order               |
| `ORDER_TYPE_TF_SELL_STOP`   | 5     | Sell stop pending order              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6 | Buy stop limit pending order         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | Sell stop limit pending order        |
| `ORDER_TYPE_TF_CLOSE_BY`    | 8     | Zárás ellentétes pozícióval           |

**Használat:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Enum értékek elérése
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 Megjegyzések és tippek

* **Automatikus újracsatlakozás:** minden `MT5Account` metódus védett átmeneti gRPC hibák ellen, `execute_with_reconnect`-tel.
* **Visszatérési kód:** sikerhez `returned_code == 0` (ellenőrző metódusoknál 0, nem 10009).
* **Előjel:** pozitív = nyereség, negatív = veszteség.
* **Számlapénznem:** az eredmény mindig a számla pénznemében van (USD, EUR stb.).
* **Spread nincs benne:** elméleti P/L; a tényleges eltérhet spread és jutalék miatt.
* **Tervezéshez:** kockázat/nyereség számítás belépés előtt.
* **Pip érték:** így számolhatod, mennyit ér 1 pip a lotméretedhez.

---

## 🔗 Használati példák

### 1) Profit számítása BUY ügylethez

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_buy_profit():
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
        # Calculate profit for BUY 0.10 lots EURUSD
        # Entry: 1.10000, Exit: 1.10100 (10 pips profit)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[PROFIT CALCULATION]")
        print(f"  Entry: 1.10000")
        print(f"  Exit: 1.10100")
        print(f"  Volume: 0.10 lots")
        print(f"  Profit: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) Veszteség számítása SELL ügylethez

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_sell_loss():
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
        # Calculate loss for SELL 0.01 lots EURUSD
        # Entry: 1.10000, Exit: 1.10050 (5 pips loss)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # Price went against us
        )

        result = await account.order_calc_profit(request)

        print(f"[LOSS CALCULATION]")
        print(f"  Entry: 1.10000")
        print(f"  Exit: 1.10050")
        print(f"  Volume: 0.01 lots")
        print(f"  Loss: ${result.profit:.2f}")  # Will be negative

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) Kockázat/nyereség arány

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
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
        entry = 1.10000
        stop_loss = 1.09950  # 5 pips SL
        take_profit = 1.10100  # 10 pips TP

        # Calculate potential loss (hitting SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Calculate potential profit (hitting TP)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        if risk == 0:
            print("[WARNING] Calculated risk is 0; cannot compute the R:R ratio.")
            return

        rr_ratio = reward / risk

        print(f"[RISK/REWARD ANALYSIS]")
        print(f"  Entry: {entry}")
        print(f"  SL: {stop_loss} (Risk: ${risk:.2f})")
        print(f"  TP: {take_profit} (Reward: ${reward:.2f})")
        print(f"  R:R Ratio: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) Pip érték számítása

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_pip_value():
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
        # Calculate value of 1 pip for 0.10 lots EURUSD
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # 1 pip movement
        )

        result = await account.order_calc_profit(request)

        print(f"[PIP VALUE CALCULATION]")
        print(f"  Symbol: EURUSD")
        print(f"  Volume: 0.10 lots")
        print(f"  1 pip = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5) Jövedelmezőség összehasonlítása szimbólumok között

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = [
        ("EURUSD", 1.10000, 1.10100),
        ("GBPUSD", 1.30000, 1.30100),
        ("USDJPY", 150.000, 150.100),
    ]

    try:
        print("[PROFITABILITY COMPARISON]")
        print("Same pip movement (10 pips), same lot size (0.10)")
        print()

        for symbol, entry, exit in symbols:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol=symbol,
                volume=0.10,
                open_price=entry,
                close_price=exit
            )

            result = await account.order_calc_profit(request)

            print(f"{symbol}: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_symbols())
```

### 6) Pozícióméret kockázat alapján

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_position_size():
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
        max_risk = 100.00  # Maximum $100 risk
        entry = 1.10000
        stop_loss = 1.09950  # 5 pips SL

        # Test different lot sizes to find appropriate size
        recommended_size = None
        for volume in [0.01, 0.05, 0.10, 0.20]:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol="EURUSD",
                volume=volume,
                open_price=entry,
                close_price=stop_loss
            )

            result = await account.order_calc_profit(request)
            risk = abs(result.profit)

            print(f"Volume: {volume} lots -> Risk: ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[WARNING] Even the minimum volume exceeds the ${max_risk} max risk")
        else:
            print(f"\n[RECOMMENDATION] Use {recommended_size} lots for max ${max_risk} risk")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 Lásd még

* [OrderCalcMargin](./order_calc_margin.md) – szükséges margin számítása
* [OrderCheck](./order_check.md) - megbízás ellenőrzése küldés előtt
* [OrderSend](./order_send.md) - Send market or pending orders
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Get current prices
