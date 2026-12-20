# Beräkna potentiell vinst/förlust

> **Begäran:** beräkna potentiell vinst eller förlust för en planerad handelsoperation.

**API-information:**

* **Python-API:** `MT5Account.order_calc_profit(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.TradeFunctions`
* **Proto-definition:** `OrderCalcProfit` (definierad i `mt5-term-api-trade-functions.proto`)
* **Enums i denna metod:** 1 enum med 9 konstanter (1 indata)

### RPC

* **Tjänst:** `mt5_term_api.TradeFunctions`
* **Metod:** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **Klient på låg nivå (genererad):** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 Bara det väsentliga

* **Vad det är.** Beräknar potentiell vinst/förlust för en affär utan att utföra den.
* **Varför du behöver det.** Planera affärer, beräkna risk/reward-kvoter, positionsstorlek.
* **Kontovaluta.** Returnerar vinst/förlust i din kontovaluta (USD, EUR osv.).

---

## 🎯 Syfte

Använd det för att:

* Beräkna vinst/förlust innan en affär öppnas
* Bestäm risk/reward-kvot
* Planera exitstrategier
* Jämför lönsamhet mellan symboler
* Beräkna pip-värde för olika lotstorlekar
* Prognoser för portföljens vinst/förlust

---

## 📚 Tutorial

För en detaljerad förklaring rad för rad med exempel, se:
**[OrderCalcProfit - Hur det fungerar](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)**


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
        Beräknar potentiell vinst/förlust för en planerad handelsoperation.

        Returns:
            OrderCalcProfitData: den potentiella vinsten/förlusten i kontovalutan.
        """
```

**Begäranmeddelande:**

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

## 🔽 Indata

| Parameter            | Typ                            | Beskrivning                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcProfitRequest`       | Begäran om vinstberäkning                     |
| `deadline`           | `Optional[datetime]`           | Tidsgräns för operationen (valfri)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Händelse för att avbryta begäran (valfri)     |

**OrderCalcProfitRequest-fält:**

| Fält          | Typ                  | Beskrivning                          |
| ------------- | -------------------- | ------------------------------------ |
| `order_type`  | `ENUM_ORDER_TYPE_TF` | Ordertyp (enum)                      |
| `symbol`      | `string`             | Symbolnamn (t.ex. "EURUSD")          |
| `volume`      | `double`             | Handelsvolym i lots                  |
| `open_price`  | `double`             | Ingångspris                          |
| `close_price` | `double`             | Utgångspris                          |

---

## ⬆️ Utdata

Returnerar ett `OrderCalcProfitData`-objekt.

**OrderCalcProfitData-fält:**

| Fält     | Typ      | Beskrivning                                   |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | Vinst/förlust i kontovalutan (negativt = förlust) |

---

## 🧱 Relaterade enums (från proto)

### `ENUM_ORDER_TYPE_TF`

Används i `OrderCalcProfitRequest` för att ange ordertyp.

| Konstantnamn             | Värde | Beskrivning                          |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`         | 0     | Marknadsorder köp                    |
| `ORDER_TYPE_TF_SELL`        | 1     | Marknadsorder sälj                   |
| `ORDER_TYPE_TF_BUY_LIMIT`   | 2     | Väntande Buy Limit-order             |
| `ORDER_TYPE_TF_SELL_LIMIT`  | 3     | Väntande Sell Limit-order            |
| `ORDER_TYPE_TF_BUY_STOP`    | 4     | Väntande Buy Stop-order              |
| `ORDER_TYPE_TF_SELL_STOP`   | 5     | Väntande Sell Stop-order             |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6 | Väntande Buy Stop Limit-order        |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | Väntande Sell Stop Limit-order       |
| `ORDER_TYPE_TF_CLOSE_BY`    | 8     | Stäng med motsatt position           |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Åtkomst till enum-värden
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 Anteckningar och tips

* **Automatisk återanslutning:** alla `MT5Account`-metoder har inbyggt skydd mot tillfälliga gRPC-fel med automatisk återanslutning via `execute_with_reconnect`.
* **Returkod:** kontrollera `returned_code == 0` för framgång (valideringsmetoder använder 0, inte 10009).
* **Positivt/Negativt:** ett positivt värde = vinst, ett negativt värde = förlust.
* **Kontovaluta:** resultatet anges alltid i kontovalutan (USD, EUR osv.).
* **Spread ingår inte:** detta beräknar teoretisk vinst – faktisk vinst kan skilja sig på grund av spread och courtage.
* **Använd för planering:** utmärkt för att beräkna risk/reward innan du går in i affärer.
* **Pip-värde:** använd för att beräkna hur mycket 1 pip är värt för din lotstorlek.

---

## 🔗 Användningsexempel

### 1) Beräkna vinst för en BUY-affär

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
        # Beräkna vinst för BUY 0.10 lots EURUSD
        # Ingång: 1.10000, Utgång: 1.10100 (10 pips vinst)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[VINSTBERÄKNING]")
        print(f"  Ingång: 1.10000")
        print(f"  Utgång: 1.10100")
        print(f"  Volym: 0.10 lots")
        print(f"  Vinst: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) Beräkna förlust för en SELL-affär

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
        # Beräkna förlust för SELL 0.01 lots EURUSD
        # Ingång: 1.10000, Utgång: 1.10050 (5 pips förlust)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # Priset gick emot oss
        )

        result = await account.order_calc_profit(request)

        print(f"[FÖRLUSTBERÄKNING]")
        print(f"  Ingång: 1.10000")
        print(f"  Utgång: 1.10050")
        print(f"  Volym: 0.01 lots")
        print(f"  Förlust: ${result.profit:.2f}")  # Blir negativt

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) Beräkna risk/reward-kvot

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

        # Beräkna potentiell förlust (om SL nås)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Beräkna potentiell vinst (om TP nås)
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
            print("[WARNING] Beräknad risk är 0; kan inte beräkna R:R-kvoten.")
            return

        rr_ratio = reward / risk

        print(f"[RISK/REWARD-ANALYS]")
        print(f"  Ingång: {entry}")
        print(f"  SL: {stop_loss} (Risk: ${risk:.2f})")
        print(f"  TP: {take_profit} (Belöning: ${reward:.2f})")
        print(f"  R:R-kvot: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) Beräkna pip-värde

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
        # Beräkna värdet av 1 pip för 0.10 lots EURUSD
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # 1 pip-rörelse
        )

        result = await account.order_calc_profit(request)

        print(f"[BERÄKNING AV PIP-VÄRDE]")
        print(f"  Symbol: EURUSD")
        print(f"  Volym: 0.10 lots")
        print(f"  1 pip = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5) Jämför lönsamhet mellan symboler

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
        print("[LÖNSAMHETSJÄMFÖRELSE]")
        print("Samma pip-rörelse (10 pips), samma lotstorlek (0.10)")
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

### 6) Positionsstorlek baserad på risk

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
        max_risk = 100.00  # Maximal risk $100
        entry = 1.10000
        stop_loss = 1.09950  # 5 pips SL

        # Testa olika lotstorlekar för att hitta lämplig storlek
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

            print(f"Volym: {volume} lots -> Risk: ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[WARNING] Även minsta volymen överskrider maxrisken på ${max_risk}")
        else:
            print(f"\n[RECOMMENDATION] Använd {recommended_size} lots för max ${max_risk} risk")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 Se även

* [OrderCalcMargin](./order_calc_margin.md) - Beräkna nödvändig marginal
* [OrderCheck](./order_check.md) - Validera order innan den skickas
* [OrderSend](./order_send.md) - Skicka marknads- eller väntande ordrar
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Hämta aktuella priser
