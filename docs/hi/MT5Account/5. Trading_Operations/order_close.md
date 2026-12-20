# position बंद करें या order हटाएँ

> **Request:** market position बंद करें या pending order हटाएँ।

**API जानकारी:**

* **Python API:** `MT5Account.order_close(...)` (में परिभाषित `package/MetaRpcMT5/mt5_account.py`)
* **gRPC सेवा:** `mt5_term_api.TradingHelper`
* **Proto परिभाषा:** `OrderClose` (में परिभाषित `mt5-term-api-trading-helper.proto`)
* **इस method में enums:** 1 enum जिसमें 3 constants हैं (1 output)

### RPC

* **सेवा:** `mt5_term_api.TradingHelper`
* **विधि:** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **बनाया गया low-level client:** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 मुख्य बातें

* **यह क्या करता है।** market positions बंद करता है या pending orders हटाता है।
* **इसकी ज़रूरत क्यों पड़ती है।** position से बाहर निकलने या pending order रद्द करने के लिए।
* **आंशिक close।** position का कुछ हिस्सा बंद करने के लिए `volume` को कुल position volume से कम रखें; पूरी position बंद करने के लिए 0 दें।

---

## 🎯 उद्देश्य

इसका उपयोग करें:

* market positions पूरी या आंशिक रूप से बंद करने के लिए
* pending orders हटाने के लिए
* घाटे वाली positions से जल्दी बाहर निकलने के लिए
* मुनाफ़े वाली positions का profit लेने के लिए
* execute न हुए pending orders रद्द करने के लिए


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2


class MT5Account:
    # ...

    async def order_close(
        self,
        request: trading_pb2.OrderCloseRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Closes a market or pending order asynchronously.

        Returns:
            OrderCloseData: The close result and return codes.
        """
```

**Request का message:**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // Order/position ticket to close
  double volume = 2;      // Volume to close (0 = close all)
  int32 slippage = 5;     // Max slippage in points
}
```

---

## 🔽 इनपुट

| पैरामीटर            | प्रकार                           | विवरण                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCloseRequest`            | close करने की request (ऊपर दिए fields देखें)              |
| `deadline`           | `Optional[datetime]`           | operation की समय-सीमा (वैकल्पिक)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | request रद्द करने का event (वैकल्पिक)        |

---

## ⬆️ आउटपुट

`OrderCloseData` object लौटाता है।

**OrderCloseData के fields:**

| फ़ील्ड                         | प्रकार      | विवरण                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | return code (10009 = सफल)        |
| `returned_string_code`        | `string`  | text के रूप में return code                   |
| `returned_code_description`   | `string`  | विवरण of return code           |
| `close_mode`                  | `int32`   | इस्तेमाल किया गया close mode                      |

---

## 🧱 संबंधित enums (proto से)

### `MRPC_ORDER_CLOSE_MODE`

close mode बताने के लिए `OrderCloseData` में उपयोग किया जाता है।

| Constant Name                      | Value | विवरण                          |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE`          | 0     | पूरी position बंद करना                  |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE`  | 1     | position का कुछ हिस्सा बंद करना               |
| `MRPC_PENDING_ORDER_REMOVE`        | 2     | pending order हटाना                |

**उपयोग:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# enum मान प्राप्त करें
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**[OrderClose - यह कैसे काम करता है](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 नोट्स और सुझाव

* **Automatic reconnection:** सभी `MT5Account` methods में अस्थायी gRPC errors से सुरक्षा और `execute_with_reconnect` के ज़रिए automatic reconnection की सुविधा है।
* **Return code:** सफलता की पुष्टि के लिए हमेशा `returned_code == 10009` जाँचें।
* **पूरी position बंद करें:** पूरी position बंद करने के लिए `volume = 0` रखें।
* **आंशिक close:** position का कुछ हिस्सा बंद करने के लिए `volume` में वह मात्रा दें।
* **Slippage:** price movement की गुंजाइश रखने के लिए market positions में उचित slippage सेट करें।
* **Pending orders:** pending order हटाते समय slippage को अनदेखा किया जाता है।
* **Ticket number:** **position** बंद करने के लिए उसका position ticket (`opened_orders().position_infos`) लें; **pending order** हटाने के लिए order ticket (`opened_orders().opened_orders`) लें। `order_send` से मिला `deal` ticket इसके लिए नहीं है।
  
---

## 🔗 उपयोग के उदाहरण

### 1) पूरी position बंद करना

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_position():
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
        # इस ticket वाली position बंद करें 123456
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 = close all
            slippage=20  # 20 points max slippage
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Position बंद हो गई!")
            print(f"  Mode: {result.close_mode}")
        else:
            print(f"[FAILED] Code: {result.returned_code}")
            print(f"  विवरण: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) सभी खुली positions बंद करना

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_all_positions():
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
        # सभी खुली positions प्राप्त करें
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # हर position बंद करें
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # Close all
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[CLOSED] Position #{position.ticket}")
            else:
                failed_count += 1
                print(f"[FAILED] Position #{position.ticket}: "
                      f"{result.returned_code_description}")

        print(f"\n[SUMMARY] बंद: {closed_count}, विफल: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) position का कुछ हिस्सा बंद करना

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def partial_close():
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
        # का आधा बंद करें 0.10 lot position
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # Close 0.05 lots
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] आंशिक रूप से position बंद हो गई!")
            print(f"  बंद की गई मात्रा: 0.05 lots")
            print(f"  शेष मात्रा: 0.05 lots")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) लंबित order हटाएँ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def delete_pending_order():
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
        # लंबित order हटाएँ
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # Slippage not used for pending orders
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] लंबित order हटा दिया गया!")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) position बंद करेंs by symbol

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_by_symbol(symbol: str):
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
        # सभी खुली positions प्राप्त करें
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # निर्दिष्ट symbol की positions बंद करें
        for position in positions_data.position_infos:
            if position.symbol == symbol:
                close_req = trading_pb2.OrderCloseRequest(
                    ticket=position.ticket,
                    volume=0,
                    slippage=20
                )

                result = await account.order_close(close_req)

                if result.returned_code == 10009:
                    closed.append(position.ticket)
                    print(f"[CLOSED] {symbol} position #{position.ticket}")
                else:
                    failed.append(position.ticket)
                    print(f"[FAILED] #{position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] बंद: {len(closed)}, विफल: {len(failed)}")

    finally:
        await account.channel.close()

# EURUSD की सभी positions बंद करें
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) दोबारा प्रयास और error-handling के साथ position बंद करना

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_with_retry(ticket: int, max_retries=3):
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
        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")
            # close request दोबारा भेजने से पहले पुष्टि करें कि position अभी भी खुली है
            # (इससे पहले ही बंद हो चुके या पुराने ticket से बचाव होता है)।
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] #{ticket} ticket वाली position अब खुली नहीं है; बंद करने के लिए कुछ नहीं है।")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # Allow higher slippage for retries
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[SUCCESS] प्रयास {attempt} में position बंद हो गई!")
                    return True
                else:
                    print(f"[FAILED] Code: {result.returned_code}")
                    print(f"  विवरण: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  1 सेकंड बाद फिर प्रयास होगा...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[ERROR] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[GIVING UP] {max_retries} प्रयासों के बाद भी position बंद नहीं हुई")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 यह भी देखें

* [OrderSend](./order_send.md) - positions खोलें
* [OrderModify](./order_modify.md) - Positions/orders में बदलाव करें
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - खुली positions देखें
