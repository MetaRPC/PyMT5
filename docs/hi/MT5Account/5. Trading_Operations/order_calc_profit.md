# संभावित profit/loss की गणना करें

> **Request:** नियोजित trade operation का संभावित profit या loss निकालें।

**API जानकारी:**

* **Python API:** `MT5Account.order_calc_profit(...)` (में परिभाषित `package/MetaRpcMT5/mt5_account.py`)
* **gRPC सेवा:** `mt5_term_api.TradeFunctions`
* **Proto परिभाषा:** `OrderCalcProfit` (में परिभाषित `mt5-term-api-trade-functions.proto`)
* **इस method में enums:** 1 enum जिसमें 9 constants हैं (1 input)

### RPC

* **सेवा:** `mt5_term_api.TradeFunctions`
* **विधि:** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **बनाया गया low-level client:** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 मुख्य बातें

* **यह क्या करता है।** trade execute किए बिना उसका संभावित profit/loss निकालता है।
* **इसकी ज़रूरत क्यों पड़ती है।** trade की योजना बनाने, risk/reward ratio और position size की गणना के लिए।
* **Account currency।** profit/loss आपके account की currency में लौटाता है (USD, EUR आदि)।

---

## 🎯 उद्देश्य

इसका उपयोग करें:

* trade खोलने से पहले profit/loss निकालने के लिए
* risk/reward ratio तय करने के लिए
* exit strategy की योजना बनाने के लिए
* अलग-अलग symbols की profitability की तुलना करने के लिए
* अलग-अलग lot size के लिए pip value निकालने के लिए
* portfolio के संभावित profit/loss का अनुमान लगाने के लिए

---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**[OrderCalcProfit - यह कैसे काम करता है](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)**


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

**Request का message:**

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

## 🔽 इनपुट

| पैरामीटर            | प्रकार                           | विवरण                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcProfitRequest`       | profit की गणना के लिए request                    |
| `deadline`           | `Optional[datetime]`           | operation की समय-सीमा (वैकल्पिक)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | request रद्द करने का event (वैकल्पिक)        |

**OrderCalcProfitRequest के fields:**

| फ़ील्ड         | प्रकार                 | विवरण                          |
| ------------- | -------------------- | ------------------------------------ |
| `order_type`  | `ENUM_ORDER_TYPE_TF` | order का type (enum)                    |
| `symbol`      | `string`             | symbol का नाम (जैसे, "EURUSD")         |
| `volume`      | `double`             | lots में trade का volume                 |
| `open_price`  | `double`             | entry price                          |
| `close_price` | `double`             | exit price                           |

---

## ⬆️ आउटपुट

`OrderCalcProfitData` object लौटाता है।

**OrderCalcProfitData के fields:**

| फ़ील्ड    | प्रकार     | विवरण                                   |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | Account currency में profit/loss (ऋणात्मक = loss) |

---

## 🧱 संबंधित enums (proto से)

### `ENUM_ORDER_TYPE_TF`

order type बताने के लिए `OrderCalcProfitRequest` में उपयोग किया जाता है।

| Constant Name            | Value | विवरण                          |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`         | 0     | market BUY order                     |
| `ORDER_TYPE_TF_SELL`        | 1     | market SELL order                    |
| `ORDER_TYPE_TF_BUY_LIMIT`   | 2     | BUY LIMIT pending order              |
| `ORDER_TYPE_TF_SELL_LIMIT`  | 3     | SELL LIMIT pending order             |
| `ORDER_TYPE_TF_BUY_STOP`    | 4     | BUY STOP pending order               |
| `ORDER_TYPE_TF_SELL_STOP`   | 5     | SELL STOP pending order              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6 | BUY STOP LIMIT pending order         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | SELL STOP LIMIT pending order        |
| `ORDER_TYPE_TF_CLOSE_BY`    | 8     | विपरीत position के ज़रिए close करें           |

**उपयोग:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum मान प्राप्त करें
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 नोट्स और सुझाव

* **Automatic reconnection:** सभी `MT5Account` methods में अस्थायी gRPC errors से सुरक्षा और `execute_with_reconnect` के ज़रिए automatic reconnection की सुविधा है।
* **Return code:** सफलता के लिए `returned_code == 0` जाँचें (validation methods में 0 होता है, 10009 नहीं)।
* **धनात्मक/ऋणात्मक परिणाम:** धनात्मक profit लाभ है और ऋणात्मक profit loss।
* **Account currency:** परिणाम हमेशा account currency में होता है (USD, EUR आदि)।
* **Spread शामिल नहीं है:** यह सैद्धांतिक profit निकालता है; spread और commissions के कारण वास्तविक profit अलग हो सकता है।
* **योजना बनाने में उपयोग करें:** trade शुरू करने से पहले risk/reward निकालने के लिए उपयोगी है।
* **Pip value:** अपने lot size के लिए 1 pip का मूल्य निकालने में इसका उपयोग करें।

---

## 🔗 उपयोग के उदाहरण

### 1) के लिए profit की गणना करें: a BUY trade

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
        # के लिए profit की गणना करें: BUY 0.10 lots EURUSD
        # प्रवेश मूल्य: 1.10000, निकास मूल्य: 1.10100 (10 pips profit)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[PROFIT CALCULATION]")
        print(f"  प्रवेश मूल्य: 1.10000")
        print(f"  निकास मूल्य: 1.10100")
        print(f"  मात्रा: 0.10 lots")
        print(f"  लाभ (Profit): ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) के लिए loss की गणना करें: a SELL trade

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
        # के लिए loss की गणना करें: SELL 0.01 lots EURUSD
        # प्रवेश मूल्य: 1.10000, निकास मूल्य: 1.10050 (5 pips loss)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # Price went against us
        )

        result = await account.order_calc_profit(request)

        print(f"[LOSS CALCULATION]")
        print(f"  प्रवेश मूल्य: 1.10000")
        print(f"  निकास मूल्य: 1.10050")
        print(f"  मात्रा: 0.01 lots")
        print(f"  हानि (Loss): ${result.profit:.2f}")  # यह ऋणात्मक होगा

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) Risk/reward ratio की गणना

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

        # संभावित loss की गणना करें (SL hit होने पर)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # संभावित profit की गणना करें (TP hit होने पर)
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
            print("[WARNING] गणना की गई risk 0 है; R:R ratio नहीं निकाला जा सकता।")
            return

        rr_ratio = reward / risk

        print(f"[RISK/REWARD ANALYSIS]")
        print(f"  प्रवेश मूल्य: {entry}")
        print(f"  SL: {stop_loss} (Risk: ${risk:.2f})")
        print(f"  TP: {take_profit} (Reward: ${reward:.2f})")
        print(f"  R:R Ratio: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) Pip के मूल्य की गणना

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
        # EURUSD के 0.10 lots के लिए 1 pip के मूल्य की गणना करें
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
        print(f"  symbol: EURUSD")
        print(f"  मात्रा: 0.10 lots")
        print(f"  1 pip = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5) अलग-अलग symbols की profitability की तुलना करने के लिए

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
        print("pip का बदलाव समान (10 pips), lot size भी समान (0.10)")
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

### 6) Risk के आधार पर position size तय करना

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

        # उपयुक्त size खोजने के लिए अलग-अलग lot sizes जाँचें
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

            print(f"मात्रा: {volume} lots -> Risk: ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[WARNING] न्यूनतम volume पर भी risk, ${max_risk} की तय सीमा से अधिक है")
        else:
            print(f"\n[RECOMMENDATION] अधिकतम ${max_risk} risk के लिए {recommended_size} lots का उपयोग करें")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 यह भी देखें

* [OrderCalcMargin](./order_calc_margin.md) - आवश्यक margin की गणना करें
* [OrderCheck](./order_check.md) - भेजने से पहले order जाँचें
* [OrderSend](./order_send.md) - Market या pending orders भेजें
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - मौजूदा prices प्राप्त करें
