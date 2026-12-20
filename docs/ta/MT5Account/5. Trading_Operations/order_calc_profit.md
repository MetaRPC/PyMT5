# சாத்தியமான லாபம்/நட்டத்தைக் கணக்கிடுதல்

> திட்டமிட்ட வர்த்தகத்தில் கிடைக்கக்கூடிய லாபம் அல்லது ஏற்படக்கூடிய இழப்பைக் கணக்கிடலாம்.

**API தகவல்:**

* **Python API:** `MT5Account.order_calc_profit(...)` (`package/MetaRpcMT5/mt5_account.py`-இல் வரையறுக்கப்பட்டுள்ளது)
* **gRPC சேவை:** `mt5_term_api.TradeFunctions`
* **Protobuf வரையறை:** `OrderCalcProfit` (`mt5-term-api-trade-functions.proto`-இல் வரையறுக்கப்பட்டுள்ளது)
* **இந்த method-இல் உள்ள enum-கள்:** 9 constant-களைக் கொண்ட 1 enum (1 உள்ளீடு)

### RPC

* **Service:** `mt5_term_api.TradeFunctions`
* **Method:** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **Low-level client (தானாக உருவாக்கப்பட்டது):** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 முக்கியமானவை மட்டும்

* **இது என்ன?** ஆர்டர் அனுப்புவதற்கு முன்பே சாத்தியமான லாபம் அல்லது இழப்பைக் கணக்கிடுகிறது.
* **எதற்கு?** வர்த்தகங்களைத் திட்டமிடவும், risk/reward விகிதத்தையும் position அளவையும் கணக்கிடவும்.
* **கணக்கின் நாணயம்:** லாபம்/நட்டத்தை உங்கள் கணக்கின் நாணயத்தில் (USD, EUR போன்றவை) வழங்குகிறது.

---

## 🎯 பயன்பாடு

இந்த method மூலம்:

* வர்த்தகத்தைத் திறப்பதற்கு முன் லாபம்/நட்டத்தைக் கணக்கிடுதல்
* risk/reward விகிதத்தைக் கணக்கிடுதல்
* வெளியேறும் உத்திகளைத் திட்டமிடுதல்
* symbol-களின் லாபத் திறனை ஒப்பிடுதல்
* வெவ்வேறு lot அளவுகளுக்கான pip மதிப்பைக் கணக்கிடுதல்
* portfolio-வின் சாத்தியமான லாபம்/நட்டத்தைக் கணித்தல்

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியையும் விளக்கும் எடுத்துக்காட்டுகளுக்கு இந்த வழிகாட்டியைப் பார்க்கவும்:
**[OrderCalcProfit - செயல்படும் விதம்](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)**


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
        திட்டமிட்ட வர்த்தகத்தின் சாத்தியமான லாபம் அல்லது நட்டத்தைக் கணக்கிடுகிறது.

        திருப்பும் மதிப்பு:
            OrderCalcProfitData: கணக்கின் நாணயத்தில் சாத்தியமான லாபம் அல்லது நட்டம்.
        """
```

**Request செய்தி:**

```protobuf
message OrderCalcProfitRequest {
  ENUM_ORDER_TYPE_TF order_type = 1;  // Order type
  string symbol = 2;                  // Symbol name
  double volume = 3;                  // வர்த்தக volume lot-களில்
  double open_price = 4;              // நுழைவு விலை
  double close_price = 5;             // வெளியேறும் விலை
}
```

---

## 🔽 உள்ளீடு

| அளவுரு                | வகை                           | விளக்கம்                                      |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcProfitRequest`       | profit கணக்கீட்டு request                    |
| `deadline`           | `Optional[datetime]`           | செயல்பாட்டிற்கான deadline (விருப்பமானது)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | கோரிக்கையை ரத்து செய்யும் நிகழ்வு (விருப்பம்)        |

**OrderCalcProfitRequest புலங்கள்:**

| புலம்           | வகை                  | விளக்கம்                               |
| ------------- | -------------------- | ------------------------------------ |
| `order_type`  | `ENUM_ORDER_TYPE_TF` | order வகை (enum)                    |
| `symbol`      | `string`             | symbol பெயர் (எ.கா., "EURUSD")         |
| `volume`      | `double`             | வர்த்தக volume lot-களில்                 |
| `open_price`  | `double`             | நுழைவு விலை                          |
| `close_price` | `double`             | வெளியேறும் விலை                           |

---

## ⬆️ வெளியீடு

`OrderCalcProfitData` object-ஐ வழங்குகிறது.

**OrderCalcProfitData புலங்கள்:**

| புலம்     | வகை     | விளக்கம்                                   |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | கணக்கின் நாணயத்தில் லாபம்/நட்டம் (எதிர்மறை = நட்டம்) |

---

## 🧱 தொடர்புடைய enum-கள் (proto-விலிருந்து)

### `ENUM_ORDER_TYPE_TF`

order வகையைக் குறிப்பிட `OrderCalcProfitRequest`-இல் பயன்படுத்தப்படுகிறது.

| மாறிலியின் பெய            | மதிப்பு | விளக்கம்                               |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`         | 0     | சந்தை விலையில் வாங்கும் ஆர்டர் (BUY)                     |
| `ORDER_TYPE_TF_SELL`        | 1     | சந்தை விலையில் விற்கும் ஆர்டர் (SELL)                    |
| `ORDER_TYPE_TF_BUY_LIMIT`   | 2     | நிலுவையில் உள்ள BUY LIMIT order              |
| `ORDER_TYPE_TF_SELL_LIMIT`  | 3     | நிலுவையில் உள்ள SELL LIMIT order             |
| `ORDER_TYPE_TF_BUY_STOP`    | 4     | நிலுவையில் உள்ள BUY STOP order               |
| `ORDER_TYPE_TF_SELL_STOP`   | 5     | நிலுவையில் உள்ள SELL STOP order              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6 | நிலுவையில் உள்ள BUY STOP LIMIT order         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | நிலுவையில் உள்ள SELL STOP LIMIT order        |
| `ORDER_TYPE_TF_CLOSE_BY`    | 8     | எதிர் position-ஐக் கொண்டு மூடுதல்           |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum மதிப்புகளை அணுகுதல்
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானாக மீண்டும் இணைதல்:** தற்காலிக gRPC பிழை ஏற்பட்டால், `MT5Account` செயல்முறைகள் `execute_with_reconnect` மூலம் தானாக மீண்டும் இணைக்க முயலும்.
* **Return code:** வெற்றியை உறுதிப்படுத்த `returned_code == 0` என்பதைச் சரிபார்க்கவும் (validation method-கள் 10009 அல்ல, 0-ஐப் பயன்படுத்துகின்றன).
* **நேர்மறை/எதிர்மறை:** நேர்மறை profit என்பது லாபம்; எதிர்மறை profit என்பது நட்டம்.
* **கணக்கின் நாணயம்:** முடிவு எப்போதும் கணக்கின் நாணயத்தில் (USD, EUR போன்றவை) கிடைக்கும்.
* **மதிப்பீடு:** கொடுத்த விலைகளை வைத்து லாபம் அல்லது இழப்பைக் கணக்கிடுகிறது. உண்மையான விலை இடைவெளியும் தரகுக் கட்டணமும் இறுதி முடிவைப் பாதிக்கலாம்.
* **திட்டமிடப் பயன்படுத்தவும்:** வர்த்தகத்தில் நுழைவதற்கு முன் risk/reward-ஐக் கணக்கிட உதவும்.
* **Pip மதிப்பு:** உங்கள் lot அளவில் 1 pip-இன் மதிப்பைக் கணக்கிட இதைப் பயன்படுத்தவும்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) BUY வர்த்தகத்திற்கான லாபத்தைக் கணக்கிடுதல்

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
        # EURUSD-இல் 0.10 lot BUY-க்கான லாபத்தைக் கணக்கிடுதல்
        # நுழைவு: 1.10000, வெளியேற்றம்: 1.10100 (10 pip லாபம்)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[லாபக் கணக்கீடு]")
        print(f"  நுழைவு: 1.10000")
        print(f"  வெளியேற்றம்: 1.10100")
        print(f"  வர்த்தக அளவு: 0.10 lot")
        print(f"  லாபம்: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) SELL வர்த்தகத்திற்கான நட்டத்தைக் கணக்கிடுதல்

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
        # EURUSD-இல் 0.01 lot SELL-க்கான நட்டத்தைக் கணக்கிடுதல்
        # நுழைவு: 1.10000, வெளியேற்றம்: 1.10050 (5 pip நட்டம்)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # விலை நமக்கு எதிராக நகர்ந்தது
        )

        result = await account.order_calc_profit(request)

        print(f"[நட்டக் கணக்கீடு]")
        print(f"  நுழைவு: 1.10000")
        print(f"  வெளியேற்றம்: 1.10050")
        print(f"  வர்த்தக அளவு: 0.01 lots")
        print(f"  நட்டம்: ${result.profit:.2f}")  # மதிப்பு எதிர்மறையாக இருக்கும்

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) risk/reward விகிதத்தைக் கணக்கிடுதல்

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
        stop_loss = 1.09950  # 5 pip SL
        take_profit = 1.10100  # 10 pip TP

        # SL அடைந்தால் ஏற்படும் சாத்தியமான நட்டத்தைக் கணக்கிடுதல்
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # TP அடைந்தால் கிடைக்கும் சாத்தியமான லாபத்தைக் கணக்கிடுதல்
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
            print("[எச்சரிக்கை] கணக்கிடப்பட்ட risk 0; R:R விகிதத்தைக் கணக்கிட முடியாது.")
            return

        rr_ratio = reward / risk

        print(f"[risk/reward பகுப்பாய்வு]")
        print(f"  நுழைவு: {entry}")
        print(f"  SL: {stop_loss} (Risk: ${risk:.2f})")
        print(f"  TP: {take_profit} (Reward: ${reward:.2f})")
        print(f"  R:R விகிதம்: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) pip மதிப்பைக் கணக்கிடுதல்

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
        # EURUSD-இல் 0.10 lot-க்கான 1 pip மதிப்பைக் கணக்கிடுதல்
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # 1 pip விலை மாற்றம்
        )

        result = await account.order_calc_profit(request)

        print(f"[pip மதிப்புக் கணக்கீடு]")
        print(f"  வர்த்தகக் குறியீடு: EURUSD")
        print(f"  வர்த்தக அளவு: 0.10 lot")
        print(f"  1 pip = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5) symbol-களின் லாபத் திறனை ஒப்பிடுதல்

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
        print("[லாபத் திறன் ஒப்பீடு]")
        print("ஒரே pip மாற்றம் (10 pip), ஒரே lot அளவு (0.10)")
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

### 6) risk-இன் அடிப்படையில் position அளவை நிர்ணயித்தல்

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
        max_risk = 100.00  # அதிகபட்ச risk $100
        entry = 1.10000
        stop_loss = 1.09950  # 5 pip SL

        # பொருத்தமான அளவைக் கண்டறிய வெவ்வேறு lot அளவுகளைச் சோதித்தல்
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

            print(f"வர்த்தக அளவு: {volume} lot -> risk: ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[எச்சரிக்கை] குறைந்தபட்ச volume கூட அதிகபட்ச risk ${max_risk}-ஐ மீறுகிறது")
        else:
            print(f"\n[RECOMMENDATION] அதிகபட்ச risk ${max_risk}-க்கு {recommended_size} lot பயன்படுத்தவும்")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 தொடர்புடைய பக்கங்கள்

* [OrderCalcMargin](./order_calc_margin.md) - தேவையான margin-ஐக் கணக்கிடுதல்
* [OrderCheck](./order_check.md) - அனுப்புவதற்கு முன் order-ஐச் சரிபார்த்தல்
* [OrderSend](./order_send.md) - market அல்லது pending order-களை அனுப்புதல்
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - தற்போதைய விலைகளைப் பெறுதல்
