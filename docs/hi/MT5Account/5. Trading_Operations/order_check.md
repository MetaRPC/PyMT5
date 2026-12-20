# order की वैधता जाँचें

> **Request:** मौजूदा market conditions में जाँचें कि trade request execute की जा सकती है या नहीं।

**API जानकारी:**

* **Python API:** `MT5Account.order_check(...)` (में परिभाषित `package/MetaRpcMT5/mt5_account.py`)
* **gRPC सेवा:** `mt5_term_api.TradeFunctions`
* **Proto परिभाषा:** `OrderCheck` (में परिभाषित `mt5-term-api-trade-functions.proto`)
* **इस method में enums:** 4 enums जिनमें 23 constants हैं (4 input)

### RPC

* **सेवा:** `mt5_term_api.TradeFunctions`
* **विधि:** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **बनाया गया low-level client:** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 मुख्य बातें

* **यह क्या करता है।** execute करने से पहले trade request की जाँच करता है।
* **यह क्यों उपयोगी है।** इससे पता चलता है कि account में पर्याप्त margin है या नहीं और order के parameters सही हैं या नहीं।
* **भेजने से पहले जाँचें।** order reject होने से बचाने के लिए भेजने से पहले उसकी जाँच करें।

---

## 🎯 उद्देश्य

इसका उपयोग करें:

* position खोलने से पहले पर्याप्त margin की पुष्टि करने के लिए
* order के parameters (price, volume, SL/TP) जाँचने के लिए
* broker की पाबंदियाँ जाँचने के लिए
* margin requirements की गणना करने के लिए
* balance/equity में संभावित बदलाव का अनुमान लगाने के लिए
* orders reject होने से बचाने के लिए


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_check(
        self,
        request: trade_pb2.OrderCheckRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCheckData:
        """
        Checks whether a trade request can be successfully executed.

        Returns:
            OrderCheckData: Result of the trade request check.
        """
```

**Request का message:**

```protobuf
message OrderCheckRequest {
  MrpcMqlTradeRequest mql_trade_request = 1;  // Trade request to validate
}

message MrpcMqlTradeRequest {
  MRPC_ENUM_TRADE_REQUEST_ACTIONS action = 1;  // Trade operation type
  uint64 expert_advisor_magic_number = 2;      // Expert Advisor ID
  uint64 order = 3;                            // Order ticket
  string symbol = 4;                           // Symbol name
  double volume = 5;                           // Volume in lots
  double price = 6;                            // Price
  double stop_limit = 7;                       // Stop limit price
  double stop_loss = 8;                        // Stop loss price
  double take_profit = 9;                      // Take profit price
  uint64 deviation = 10;                       // Maximum deviation from price
  ENUM_ORDER_TYPE_TF order_type = 11;          // Order type
  MRPC_ENUM_ORDER_TYPE_FILLING type_filling = 12;  // Filling mode
  MRPC_ENUM_ORDER_TYPE_TIME type_time = 13;    // Order lifetime
  google.protobuf.Timestamp expiration = 14;   // Expiration time
  string comment = 15;                         // Comment
  uint64 position = 16;                        // Position ticket
  uint64 position_by = 17;                     // Opposite position ticket
  google.protobuf.Timestamp expiration_utc = 18;  // Expiration time (UTC)
}
```

---

## 🔽 इनपुट

| पैरामीटर            | प्रकार                           | विवरण                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCheckRequest`            | जाँचने के लिए trade request                     |
| `deadline`           | `Optional[datetime]`           | operation की समय-सीमा (वैकल्पिक)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | request रद्द करने का event (वैकल्पिक)        |

---

## ⬆️ आउटपुट

validation results के साथ `OrderCheckData` object लौटाता है।

**OrderCheckData के fields:**

| फ़ील्ड                    | प्रकार                          | विवरण                          |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult`     | जाँच के परिणाम की structure          |

**MrpcMqlTradeCheckResult के fields:**

| फ़ील्ड                | प्रकार      | विवरण                          |
| -------------------- | --------- | ------------------------------------ |
| `returned_code`      | `uint32`  | Return code (0 = सफल)            |
| `balance_after_deal` | `double`  | Order execute होने के बाद का balance        |
| `equity_after_deal`  | `double`  | Order execute होने के बाद की equity         |
| `profit`             | `double`  | अनुमानित profit/loss                |
| `margin`             | `double`  | आवश्यक margin                      |
| `free_margin`        | `double`  | Order के बाद उपलब्ध margin              |
| `margin_level`       | `double`  | Margin level का प्रतिशत              |
| `comment`            | `string`  | Comment या error का विवरण         |

---

## 🧱 संबंधित enums (proto से)

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

trade operation का type बताने के लिए `MrpcMqlTradeRequest` में उपयोग किया जाता है।

| Constant Name           | Value | विवरण                          |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL`     | 0     | market order लगाएँ                   |
| `TRADE_ACTION_PENDING`  | 1     | pending order लगाएँ                  |
| `TRADE_ACTION_SLTP`     | 2     | SL/TP बदलें                         |
| `TRADE_ACTION_MODIFY`   | 3     | order बदलें                         |
| `TRADE_ACTION_REMOVE`   | 4     | order हटाएँ                         |
| `TRADE_ACTION_CLOSE_BY` | 5     | विपरीत position के ज़रिए close करें           |

**उपयोग:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum मान प्राप्त करें
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

order type बताने के लिए `MrpcMqlTradeRequest` में उपयोग किया जाता है।

| Constant Name                  | Value | विवरण                          |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`            | 0     | market BUY order                     |
| `ORDER_TYPE_TF_SELL`           | 1     | market SELL order                    |
| `ORDER_TYPE_TF_BUY_LIMIT`      | 2     | BUY LIMIT pending order              |
| `ORDER_TYPE_TF_SELL_LIMIT`     | 3     | SELL LIMIT pending order             |
| `ORDER_TYPE_TF_BUY_STOP`       | 4     | BUY STOP pending order               |
| `ORDER_TYPE_TF_SELL_STOP`      | 5     | SELL STOP pending order              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6     | BUY STOP LIMIT pending order         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7     | SELL STOP LIMIT pending order        |
| `ORDER_TYPE_TF_CLOSE_BY`       | 8     | विपरीत position के ज़रिए close करें           |

**उपयोग:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum मान प्राप्त करें
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

order filling mode बताने के लिए `MrpcMqlTradeRequest` में उपयोग किया जाता है।

| Constant Name           | Value | विवरण                          |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK`     | 0     | पूरा भरें या रद्द करें (Fill or Kill)                         |
| `ORDER_FILLING_IOC`     | 1     | तुरंत भरें या रद्द करें (Immediate or Cancel)                  |
| `ORDER_FILLING_RETURN`  | 2     | उपलब्ध volume execute करें और बाकी को system में रहने दें                         |
| `ORDER_FILLING_BOC`     | 3     | order book में रखें या रद्द करें (Book or Cancel)                       |

**उपयोग:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum मान प्राप्त करें
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

order की अवधि बताने के लिए `MrpcMqlTradeRequest` में उपयोग किया जाता है।

| Constant Name              | Value | विवरण                          |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC`           | 0     | रद्द किए जाने तक मान्य                  |
| `ORDER_TIME_DAY`           | 1     | मौजूदा trading day के अंत तक मान्य        |
| `ORDER_TIME_SPECIFIED`     | 2     | निर्धारित तारीख और समय तक मान्य             |
| `ORDER_TIME_SPECIFIED_DAY` | 3     | निर्धारित दिन तक मान्य              |

**उपयोग:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum मान प्राप्त करें
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**[OrderCheck - यह कैसे काम करता है](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 नोट्स और सुझाव

* **Automatic reconnection:** सभी `MT5Account` methods में अस्थायी gRPC errors से सुरक्षा और `execute_with_reconnect` के ज़रिए automatic reconnection की सुविधा है।
* **Order execute नहीं होता:** यह method order को execute नहीं करता, केवल उसकी जाँच करता है।
* **Nested structure:** request में `OrderCheckRequest` होता है, जिसके भीतर `MrpcMqlTradeRequest` रहता है।
* **Margin check:** यह आवश्यक margin और order के बाद बचा free margin लौटाता है।
* **Return code:** `returned_code` field जाँचें (0 = सफलता)।
* **अच्छा तरीका:** भेजने से पहले हमेशा जाँचें, खासकर बड़े volume वाले orders।
* **Execution की गारंटी नहीं:** जाँच सफल होने से order fill होने की गारंटी नहीं मिलती; `order_send` से पहले market conditions (price, spread, margin) बदल सकती हैं।

---

## 🔗 उपयोग के उदाहरण

### 1) Order की बुनियादी जाँच

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_order():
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
        # order जाँचने के लिए request बनाएँ
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = 0.10
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        request.mql_trade_request.comment = "Check order"

        # order की वैधता जाँचें
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 = valid
            print(f"[VALID] order execute किया जा सकता है!")
            print(f"  आवश्यक margin: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  इसके बाद उपलब्ध margin: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  इसके बाद balance: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[INVALID] order execute नहीं किया जा सकता!")
            print(f"  Code: {result.mql_trade_check_result.returned_code}")
            print(f"  टिप्पणी: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) जाँचने और भेजने का तरीका

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def check_and_send():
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
        # order जाँचने के लिए request बनाएँ
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        check_request.mql_trade_request.symbol = "EURUSD"
        check_request.mql_trade_request.volume = 0.05
        check_request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        check_request.mql_trade_request.price = 0.0
        check_request.mql_trade_request.deviation = 20
        check_request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        check_request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        check_request.mql_trade_request.comment = "Checked order"

        # पहले order की जाँच करें
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[CHECK PASSED] order मान्य है")
            print(f"  Margin: ${check_result.mql_trade_check_result.margin:.2f}")

            # अब order को market order के रूप में भेजें।
            # OrderSendRequest flat है (इसमें mql_trade_request नहीं होता) और trading_helper में परिभाषित है।
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=0.05,
                price=0.0,
                slippage=20,
                comment="Checked order",
            )
            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] order execute हो गया!")
                print(f"  Deal ID: #{send_result.deal}")
                print(f"  कीमत: {send_result.price}")
            else:
                print(f"[FAILED] {send_result.returned_code_description}")
        else:
            print(f"[CHECK FAILED] order नहीं भेजा जा सकता")
            print(f"  Reason: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) कई volumes की जाँच

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_multiple_volumes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    try:
        print("के लिए मात्रा जाँची जा रही है EURUSD BUY:")
        print("-" * 60)

        for volume in volumes:
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = volume
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if result.mql_trade_check_result.returned_code == 0:
                print(f"[OK] {volume:>6.2f} lots - "
                      f"Margin: ${result.mql_trade_check_result.margin:>10,.2f}, "
                      f"Free: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[FAIL] {volume:>6.2f} lots - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4) अधिकतम volume ढूँढ़ना

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def find_max_volume():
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
        max_volume = 0.01
        step = 0.01

        # अधिकतम volume खोजने के लिए binary search
        current = 0.01

        while current <= 10.0:  # Max check up to 10 lots
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = current
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if (result.mql_trade_check_result.returned_code == 0 and
                result.mql_trade_check_result.free_margin > 0):
                max_volume = current
                current += step
            else:
                break

        print(f"[RESULT] अधिकतम मात्रा: {max_volume:.2f} lots")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5) Margin उपयोग calculator

> **ध्यान दें:** आवश्यक margin, trade का अधिकतम loss नहीं है। यह **margin उपयोग** मापता है, risk नहीं। वास्तविक risk (SL तक का loss) जानने के लिए `order_calc_profit` इस्तेमाल करें।

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calculate_margin_usage_percent(volume: float):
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
        # मौजूदा balance प्राप्त करें
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # Order की जाँच करें
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            margin_required = result.mql_trade_check_result.margin
            margin_use_percent = (margin_required / current_balance) * 100

            print(f"[MARGIN USAGE] margin का उपयोग")
            print(f"  मात्रा: {volume:.2f} lots")
            print(f"  मौजूदा balance: ${current_balance:,.2f}")
            print(f"  आवश्यक margin: ${margin_required:,.2f}")
            print(f"  Margin उपयोग: {margin_use_percent:.2f}% खाते के balance का")
            print(f"  इसके बाद उपलब्ध margin: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[ERROR] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) Automated trading से पहले order की जाँच

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """execute करने से पहले order की जाँच करें।"""

        # Order की जाँच करें
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # उपलब्ध margin की न्यूनतम सीमा जाँचें (उदाहरण: 30%)
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': 'Insufficient free margin (< 30%)'
            }

        # order निष्पादित करें। OrderSendRequest flat है (इसमें mql_trade_request नहीं होता) और
        # in trading_helper में रहता है; जाँचे गए fields को map करें (TF और TMT5 order
        # types के numeric values समान हैं, इसलिए order_type -> operation सुरक्षित है)।
        send_request = trading_pb2.OrderSendRequest(
            symbol=trade_request.symbol,
            operation=trade_request.order_type,
            volume=trade_request.volume,
            price=trade_request.price,
            slippage=trade_request.deviation,
            stop_loss=trade_request.stop_loss,
            take_profit=trade_request.take_profit,
            comment=trade_request.comment,
        )
        send_result = await self.account.order_send(send_request)

        if send_result.returned_code == 10009:
            return {
                'success': True,
                'deal': send_result.deal,
                'price': send_result.price
            }
        else:
            return {
                'success': False,
                'stage': 'execution',
                'error': send_result.returned_code_description
            }

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    validator = OrderValidator(account)

    try:
        # trade request बनाएँ
        trade_request = trade_pb2.MrpcMqlTradeRequest()
        trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        trade_request.symbol = "EURUSD"
        trade_request.volume = 0.05
        trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        trade_request.price = 0.0
        trade_request.deviation = 20
        trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await validator.validate_and_execute(trade_request)

        if result['success']:
            print(f"[SUCCESS] deal ID: #{result['deal']}, कीमत: {result['price']}")
        else:
            print(f"[FAILED] चरण: {result['stage']}, error: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 यह भी देखें

* [OrderSend](./order_send.md) - जाँच के बाद orders भेजें
* [OrderCalcMargin](./order_calc_margin.md) - margin की गणना करें only
* [OrderCalcProfit](./order_calc_profit.md) - संभावित profit/loss की गणना करें
* [AccountSummary](../1.%20Account_Information/account_summary.md) - खाते का balance प्राप्त करें/margin
