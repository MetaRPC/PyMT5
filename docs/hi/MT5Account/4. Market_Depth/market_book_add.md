# Market Depth (DOM) की सदस्यता लें

> **Request:** किसी symbol के Depth of Market (order book) updates की सदस्यता लें।

**API जानकारी:**

* **Python API:** `MT5Account.market_book_add(...)` (में परिभाषित `package/MetaRpcMT5/mt5_account.py`)
* **gRPC सेवा:** `mt5_term_api.MarketInfo`
* **Proto परिभाषा:** `MarketBookAdd` (`mt5-term-api-market-info.proto` में परिभाषित)
* **इस method में enums:** 0 enums (सरल boolean परिणाम)

### RPC

* **सेवा:** `mt5_term_api.MarketInfo`
* **विधि:** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **बनाया गया low-level client:** `MarketInfoStub.MarketBookAdd(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_add(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookAddData:
        """
        किसी symbol के लिए Depth of Market (DOM) खोलता है और updates की सदस्यता लेता है।

        लौटाता है:
            MarketBookAddData: सदस्यता का परिणाम।
        """
```

**Request का message:**

```protobuf
MarketBookAddRequest {
  string symbol = 1;  // symbol का नाम
}
```

---

## 🔽 इनपुट

| पैरामीटर            | प्रकार                           | विवरण                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | symbol का नाम (जैसे, "EURUSD")                  |
| `deadline`           | `Optional[datetime]`           | operation की समय-सीमा (वैकल्पिक)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | request रद्द करने का event (वैकल्पिक)        |

---

## ⬆️ आउटपुट

`MarketBookAddData` object लौटाता है।

**MarketBookAddData के fields:**

| फ़ील्ड                  | प्रकार   | विवरण                          |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully`  | `bool` | सदस्यता सफल होने पर True  |

---

## 💬 मुख्य बातें

* **यह क्या करता है।** किसी symbol के Level 2 market data (order book) के updates की सदस्यता लेता है।
* **इसकी ज़रूरत क्यों पड़ती है।** DOM data पाने के लिए `market_book_get` call करने से पहले इसकी सदस्यता लेना ज़रूरी है।
* **एक बार की subscription।** हर symbol के लिए इसे एक बार call करें, फिर data पाने के लिए `market_book_get` का उपयोग करें।

---

## 🎯 उद्देश्य

इसका उपयोग करें:

* Market Depth (DOM) updates की सदस्यता लेने के लिए
* किसी symbol के Level 2 data तक पहुँच चालू करने के लिए
* order book के विश्लेषण की तैयारी के लिए
* Bid/Ask liquidity पर नज़र रखने के लिए
* market microstructure का विश्लेषण करने के लिए

---

## 📚 ट्यूटोरियल

हर चरण की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**[market_book_add - यह कैसे काम करता है](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)**

---

## 🧩 नोट्स और सुझाव

* **Automatic reconnection:** सभी `MT5Account` methods में अस्थायी gRPC errors से सुरक्षा और `execute_with_reconnect` के ज़रिए automatic reconnection की सुविधा है।
* **सदस्यता ज़रूरी है:** `market_book_get` से पहले इसे call करें।
* **Symbol चुना होना चाहिए:** subscribe करने से पहले सुनिश्चित करें कि symbol Market Watch में चुना गया है।
* **Broker support:** सभी brokers DOM data नहीं देते।
* **Resource cleanup:** काम पूरा होने पर unsubscribe करने के लिए `market_book_release` call करें।
* **एक subscription काफ़ी है:** हर symbol के लिए केवल एक बार subscribe करें।
* **सफलता जाँचें:** हमेशा `opened_successfully == True` की पुष्टि करें।

---

## 🔗 उपयोग के उदाहरण

### 1) EURUSD DOM subscribe करें

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_dom():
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
        # DOM subscribe करें
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] EURUSD के DOM की सदस्यता ली गई")
        else:
            print(f"[FAILED] DOM की सदस्यता नहीं ली जा सकी")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) Subscribe करके पुष्टि करें

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_and_verify():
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
        symbol = "EURUSD"

        # पहले जाँच लें कि symbol Market Watch में चुना गया है
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] {symbol} को Market Watch में चुन लिया गया है")

        # अब DOM subscribe करें
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] {symbol} के DOM की सदस्यता सफलतापूर्वक ली गई")

            # DOM data लेकर पुष्टि करें
            dom_data = await account.market_book_get(symbol)
            print(f"[3] DOM में {len(dom_data.mql_book_infos)} levels हैं")
        else:
            print(f"[2] DOM की सदस्यता लेने में विफल")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) कई symbols subscribe करें

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_multiple():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        for symbol in symbols:
            result = await account.market_book_add(symbol)

            if result.opened_successfully:
                print(f"[OK] {symbol} के DOM की सदस्यता ली गई")
            else:
                print(f"[FAIL] {symbol} की सदस्यता नहीं ली जा सकी")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) error-handling के साथ subscribe करें

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def subscribe_with_error_handling():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbol = "EURUSD"

    try:
        # DOM subscribe करें
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[SUCCESS] {symbol} के DOM की सदस्यता ली गई")
            return True
        else:
            print(f"[WARNING] subscription सफल नहीं हुई (False मिला)")
            return False

    except ApiExceptionMT5 as e:
        print(f"[API त्रुटि] {e}")
        return False

    except Exception as e:
        print(f"[त्रुटि] unexpected error: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) जाँचें कि broker DOM support करता है या नहीं

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def check_dom_support():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    test_symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

    try:
        print("symbols के लिए DOM support जाँच रहे हैं:\n")
        print(f"{'symbol':<10} {'DOM support':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # DOM data पाने की कोशिश करें
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'हाँ ('+str(len(dom_data.mql_book_infos))+' levels)':<15}")
                    else:
                        print(f"{symbol:<10} {'data नहीं':<15}")

                    # सफ़ाई करें
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'समर्थित नहीं':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'त्रुटि':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) Subscribe करके DOM की निगरानी करें

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """DOM की सदस्यता लेकर तय समय तक निगरानी करें।"""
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
        # DOM subscribe करें
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] {symbol} के DOM की सदस्यता नहीं ली जा सकी")
            return

        print(f"[SUBSCRIBED] {duration} सेकंड तक {symbol} के DOM की निगरानी\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # मौजूदा DOM स्थिति प्राप्त करें
            dom_data = await account.market_book_get(symbol)

            # स्क्रीन साफ़ करें
            print("\033[2J\033[H")

            print(f"=== {symbol} का Market Depth ===")
            print(f"कुल स्तर: {len(dom_data.mql_book_infos)}\n")

            print(f"{'प्रकार':<10} {'price':<15} {'volume':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # Show first 10 levels
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # Update every second

        # काम पूरा होने पर unsubscribe करें
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] {symbol} DOM की निगरानी रोक दी गई")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 यह भी देखें

* [MarketBookGet](./market_book_get.md) - मौजूदा DOM data प्राप्त करें
* [MarketBookRelease](./market_book_release.md) - DOM unsubscribe करें
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - symbol को Market Watch में जोड़ें
