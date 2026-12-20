# market या pending order भेजें

> **Request:** trading server को market या pending order भेजें।

**API जानकारी:**

* **Python API:** `MT5Account.order_send(...)` (में परिभाषित `package/MetaRpcMT5/mt5_account.py`)
* **gRPC सेवा:** `mt5_term_api.TradingHelper`
* **Proto परिभाषा:** `OrderSend` (में परिभाषित `mt5-term-api-trading-helper.proto`)
* **इस method में enums:** 2 enums जिनमें 13 constants हैं (2 input)

### RPC

* **सेवा:** `mt5_term_api.TradingHelper`
* **विधि:** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **बनाया गया low-level client:** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 मुख्य बातें

* **यह क्या करता है।** MT5 trading server को market या pending orders भेजता है।
* **इसकी ज़रूरत क्यों पड़ती है।** position खोलने और pending order लगाने का मुख्य method है।
* **सफलता का code।** return code 10009 का मतलब सफलता है।

---

## 🎯 उद्देश्य

इसका उपयोग करें:

* market positions खोलने के लिए (BUY या SELL)
* pending orders लगाने के लिए (LIMIT, STOP, STOP_LIMIT)
* Stop Loss और Take Profit levels सेट करने के लिए
* order की expiration तय करने के लिए
* order comments और magic numbers जोड़ने के लिए

---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**[OrderSend - यह कैसे काम करता है](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)**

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

**Request का message:**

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

## 🔽 इनपुट

| पैरामीटर            | प्रकार                           | विवरण                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderSendRequest`             | order request (ऊपर दिए fields देखें)              |
| `deadline`           | `Optional[datetime]`           | operation की समय-सीमा (वैकल्पिक)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | request रद्द करने का event (वैकल्पिक)        |

---

## ⬆️ आउटपुट

`OrderSendData` object लौटाता है।

**OrderSendData के fields:**

| फ़ील्ड                         | प्रकार      | विवरण                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `uint32`  | return code (10009 = सफल)        |
| `deal`                        | `uint32`  | market orders के लिए deal ticket      |
| `order`                       | `uint32`  | pending orders के लिए order ticket    |
| `volume`                      | `double`  | execute हुआ volume                      |
| `price`                       | `double`  | execute होने की कीमत                      |
| `bid`                         | `double`  | मौजूदा Bid price                    |
| `ask`                         | `double`  | मौजूदा Ask price                    |
| `comment`                     | `string`  | broker का comment                       |
| `request_id`                  | `uint32`  | request ID                           |
| `ret_code_external`           | `uint64`  | बाहरी return code                 |
| `returned_string_code`        | `string`  | text के रूप में return code                   |
| `returned_code_description`   | `string`  | विवरण of return code           |

---

## 🧱 संबंधित enums (proto से)

### `TMT5_ENUM_ORDER_TYPE`

order type बताने के लिए `OrderSendRequest` में उपयोग किया जाता है।

| Constant Name                     | Value | विवरण                          |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY`             | 0     | market BUY order                     |
| `TMT5_ORDER_TYPE_SELL`            | 1     | market SELL order                    |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2     | BUY LIMIT pending order              |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3     | SELL LIMIT pending order             |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4     | BUY STOP pending order               |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5     | SELL STOP pending order              |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6     | BUY STOP LIMIT pending order         |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7     | SELL STOP LIMIT pending order        |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8     | विपरीत position के ज़रिए close करें           |

**उपयोग:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# enum मान प्राप्त करें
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

order की अवधि बताने के लिए `OrderSendRequest` में उपयोग किया जाता है।

| Constant Name                   | Value | विवरण                          |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | रद्द किए जाने तक मान्य                  |
| `TMT5_ORDER_TIME_DAY`           | 1     | मौजूदा trading day के अंत तक मान्य        |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | निर्धारित तारीख तक मान्य             |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | निर्धारित दिन तक मान्य              |

**उपयोग:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# enum मान प्राप्त करें
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---

## 🧩 नोट्स और सुझाव

* **Automatic reconnection:** सभी `MT5Account` methods में अस्थायी gRPC errors से सुरक्षा और `execute_with_reconnect` के ज़रिए automatic reconnection की सुविधा है।
* **Return code:** सफलता की पुष्टि के लिए हमेशा `returned_code == 10009` जाँचें।
* **Market vs Pending:** Market order के लिए operation 0 (BUY) या 1 (SELL) इस्तेमाल करें; pending order के लिए दूसरे codes चुनें।
* **Slippage:** Price में उतार-चढ़ाव की गुंजाइश देने के लिए market orders में उचित slippage सेट करें।
* **मात्रा:** Volume is specified in lots (e.g., 0.01 = 1 micro lot).
* **SL/TP:** इन्हें order लगाते समय सेट कर सकते हैं या बाद में बदल सकते हैं।
* **Magic number:** अपने EA के orders पहचानने के लिए `expert_id` इस्तेमाल करें।
* **Result (deal/order):** `order_send` `deal` (deal ID) और `order` (pending order का ticket) लौटाता है। बनी हुई **position** को बदलने या बंद करने के लिए `deal` को position ticket न मानें; ticket `opened_orders().position_infos` से लें।
* **Validation:** Order भेजने से पहले उसकी जाँच के लिए `order_check` इस्तेमाल करें।

---

## 🔗 उपयोग के उदाहरण

### 1) market BUY order भेजें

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
        # market BUY order का request बनाएँ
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

        # order भेजें
        result = await account.order_send(request)

        # परिणाम जाँचें
        if result.returned_code == 10009:
            print(f"[SUCCESS] Order निष्पादित हो गया!")
            print(f"  Deal ID: #{result.deal}")
            print(f"  मात्रा: {result.volume}")
            print(f"  कीमत: {result.price}")
            print(f"  Bid: {result.bid}, Ask: {result.ask}")
        else:
            print(f"[FAILED] Code: {result.returned_code}")
            print(f"  विवरण: {result.returned_code_description}")
            print(f"  टिप्पणी: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) SL/TP के साथ market order भेजना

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
        # मौजूदा price प्राप्त करें first
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # SL/TP स्तरों की गणना करें (50 pips)
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # 50 pips below
        tp_price = current_ask + (50 * pip_size)  # 50 pips above

        # SL/TP के साथ BUY order बनाएँ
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
            print(f"[SUCCESS] SL/TP वाला order निष्पादित हो गया!")
            print(f"  प्रवेश मूल्य: {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) Pending BUY LIMIT order लगाना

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
        # मौजूदा price प्राप्त करें
        tick = await account.symbol_info_tick("EURUSD")

        current_bid = tick.bid

        # मौजूदा price से 20 pips नीचे BUY LIMIT लगाएँ
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # BUY LIMIT order बनाएँ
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
            print(f"[SUCCESS] BUY LIMIT order लगा दिया गया!")
            print(f"  order: #{result.order}")
            print(f"  कीमत: {limit_price:.5f}")
            print(f"  मौजूदा कीमत: {current_bid:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) Expiration के साथ BUY STOP order लगाना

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
        # मौजूदा price प्राप्त करें
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask

        # मौजूदा price से 20 pips ऊपर BUY STOP लगाएँ
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # समाप्ति समय अभी से 1 घंटे बाद सेट करें
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # BUY STOP order बनाएँ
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
            print(f"[SUCCESS] BUY STOP order लगा दिया गया!")
            print(f"  order: #{result.order}")
            print(f"  कीमत: {stop_price:.5f}")
            print(f"  समाप्ति समय: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) error-handling के साथ कई orders भेजना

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

        print(f"\n[SUMMARY] सफल: {successful}, विफल: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) दोबारा प्रयास के logic के साथ order भेजना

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
                print(f"[SUCCESS] Order प्रयास {attempt} में निष्पादित हुआ!")
                print(f"  Deal ID: #{result.deal}")
                print(f"  कीमत: {result.price}")
                break
            else:
                print(f"[FAILED] Code: {result.returned_code}")
                print(f"  विवरण: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  {retry_delay} सेकंड बाद फिर प्रयास होगा...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  अधिकतम retry पूरे हुए। प्रयास रोक रहे हैं।")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 यह भी देखें

* [OrderCheck](./order_check.md) - भेजने से पहले order जाँचें
* [OrderModify](./order_modify.md) - मौजूदा orders बदलें
* [OrderClose](./order_close.md) - positions बंद करें
* [OrderCalcMargin](./order_calc_margin.md) - आवश्यक margin की गणना करें
* [OrderCalcProfit](./order_calc_profit.md) - संभावित profit/loss की गणना करें
