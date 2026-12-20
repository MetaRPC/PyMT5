# Market Depth की सदस्यता समाप्त करें

> **Request:** किसी symbol के Depth of Market (order book) updates की सदस्यता समाप्त करें।

**API जानकारी:**

* **Python API:** `MT5Account.market_book_release(...)` (में परिभाषित `package/MetaRpcMT5/mt5_account.py`)
* **gRPC सेवा:** `mt5_term_api.MarketInfo`
* **Proto परिभाषा:** `MarketBookRelease` (`mt5-term-api-market-info.proto` में परिभाषित)
* **इस method में enums:** 0 enums (सरल boolean परिणाम)

### RPC

* **सेवा:** `mt5_term_api.MarketInfo`
* **विधि:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **बनाया गया low-level client:** `MarketInfoStub.MarketBookRelease(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_release(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookReleaseData:
        """
        किसी symbol का Depth of Market (DOM) बंद करता है और updates की सदस्यता समाप्त करता है।

        लौटाता है:
            MarketBookReleaseData: सदस्यता समाप्त करने का परिणाम।
        """
```

**Request का message:**

```protobuf
MarketBookReleaseRequest {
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

`MarketBookReleaseData` object लौटाता है।

**MarketBookReleaseData के fields:**

| फ़ील्ड                  | प्रकार   | विवरण                          |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` | सदस्यता समाप्त करना सफल होने पर True|

---

## 💬 मुख्य बातें

* **यह क्या करता है।** किसी symbol के Level 2 market data (order book) की सदस्यता समाप्त करता है।
* **इसकी ज़रूरत क्यों पड़ती है।** ज़रूरत खत्म होने पर resources साफ़ करने और DOM updates लेना बंद करने के लिए।
* **अच्छा तरीका।** DOM monitoring पूरी होने पर resources खाली करने के लिए इसे call करें।

---

## 🎯 उद्देश्य

इसका उपयोग करें:

* DOM updates unsubscribe करने के लिए
* system resources खाली करने के लिए
* DOM analysis के बाद सफ़ाई करने के लिए
* Market Depth monitoring रोकने के लिए
* subscription lifecycle संभालने के लिए
* bandwidth का उपयोग घटाने के लिए

---

## 📚 ट्यूटोरियल

हर चरण की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**[MarketBookRelease - यह कैसे काम करता है](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 नोट्स और सुझाव

* **Automatic reconnection:** सभी `MT5Account` methods में अस्थायी gRPC errors से सुरक्षा और `execute_with_reconnect` के ज़रिए automatic reconnection की सुविधा है।
* **Resource cleanup:** DOM monitoring पूरी होने पर इसे call करना न भूलें।
* **subscribe न होने पर भी error नहीं:** अभी subscribe न होने पर भी इसे call करना सुरक्षित है।
* **हर symbol अलग:** हर symbol की subscription अलग से समाप्त करनी होगी।
* **add के साथ release भी करें:** हर `market_book_add` के साथ `market_book_release` भी call करें।
* **Session cleanup:** subscription को समाप्त करने या session खत्म होने तक वह सक्रिय रहती है।
* **सफलता जाँचें:** हमेशा `closed_successfully == True` की पुष्टि करें।

---

## 🔗 उपयोग के उदाहरण

### 1) सामान्य तरीके से unsubscribe करें

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def unsubscribe_dom():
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

        # DOM subscribe करें
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[SUBSCRIBED] {symbol} के DOM updates की सदस्यता ली गई")

        # थोड़ा analysis करें...
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] DOM में {len(dom_data.mql_book_infos)} levels")

        # काम पूरा होने पर unsubscribe करें
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[UNSUBSCRIBED] {symbol} के DOM updates की सदस्यता समाप्त हुई")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) context manager का तरीका

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """DOM subscription को अपने-आप साफ़ करने वाला context manager।"""
    try:
        # subscribe करें
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"सदस्यता लेने में विफल: {symbol} DOM")

        print(f"[SUBSCRIBED] {symbol} के DOM updates की सदस्यता ली गई")
        yield
    finally:
        # exit होने पर हमेशा unsubscribe करें
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} के DOM updates की सदस्यता समाप्त की गई")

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

    try:
        async with dom_subscription(account, "EURUSD"):
            # यहाँ DOM सक्रिय है
            dom_data = await account.market_book_get("EURUSD")
            print(f"[ANALYSIS] DOM में {len(dom_data.mql_book_infos)} levels")
        # यहाँ DOM अपने-आप unsubscribe हो जाता है

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) कई symbols की subscription समाप्त करें

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def release_multiple_symbols():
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
        # कई symbols subscribe करें
        print("[SUBSCRIBING] कई symbols के लिए...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] {symbol} की subscription ली गई")

        # analysis करें...
        await asyncio.sleep(5)

        # सभी symbols की subscription समाप्त करें
        print("\n[RELEASING] सभी subscriptions...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] {symbol} की subscription समाप्त की गई")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) error-handling और cleanup

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def safe_dom_usage():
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
    subscribed = False

    try:
        # subscribe करें
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[त्रुटि] सदस्यता लेने में विफल: {symbol}")
            return

        subscribed = True
        print(f"[SUBSCRIBED] {symbol} के DOM updates की सदस्यता ली गई")

        # analysis करें
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} levels")

    except ApiExceptionMT5 as e:
        print(f"[API त्रुटि] {e}")

    except Exception as e:
        print(f"[त्रुटि] अनपेक्षित error: {e}")

    finally:
        # subscribe किया हो तो हमेशा सफ़ाई करें
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[CLEANUP] {symbol} DOM subscription सफलतापूर्वक समाप्त हुई")
                else:
                    print(f"[WARNING] {symbol} के DOM की सदस्यता समाप्त नहीं हो सकी")
            except Exception as e:
                print(f"[CLEANUP त्रुटि] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) subscription management class

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """DOM subscription लेकर उसका record रखें।"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[SUBSCRIBED] {symbol} (कुल: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] सदस्यता नहीं ली जा सकी: {symbol}")
            return False

    async def unsubscribe(self, symbol: str):
        """DOM subscription समाप्त करें।"""
        if symbol not in self.active_subscriptions:
            print(f"[WARNING] {symbol} की कोई active subscription नहीं है")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[UNSUBSCRIBED] {symbol} की सदस्यता समाप्त हुई (बाकी: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] unsubscribe नहीं किया जा सका: {symbol}")
            return False

    async def release_all(self):
        """सभी सक्रिय subscriptions समाप्त करें।"""
        print(f"[RELEASING] कुल {len(self.active_subscriptions)} subscriptions...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[DONE] सभी subscriptions समाप्त कर दी गईं")

    def list_active(self):
        """सभी सक्रिय subscriptions की सूची दें।"""
        return list(self.active_subscriptions)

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

    manager = DOMSubscriptionManager(account)

    try:
        # कई symbols subscribe करें
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[ACTIVE] सब्सक्रिप्शन: {manager.list_active()}")

        # analysis करें...
        await asyncio.sleep(5)

        # किसी खास symbol को release करें
        await manager.unsubscribe("GBPUSD")

        # बाकी सभी को release करें
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) अस्थायी DOM snapshot helper

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    Helper function to get a quick DOM snapshot with automatic cleanup.
    Subscribe -> Get data -> Release
    """
    try:
        # subscribe करें
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[त्रुटि] सदस्यता लेने में विफल: {symbol}")
            return None

        # DOM data प्राप्त करें
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # हमेशा unsubscribe करें
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[WARNING] सफ़ाई के दौरान error: {e}")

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

    try:
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        for symbol in symbols:
            print(f"\n[SNAPSHOT] {symbol} DOM data लिया जा रहा है...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  स्तर: {len(dom_data.mql_book_infos)}")
                print(f"  BUY volume: {buy_volume:.2f} lots")
                print(f"  SELL volume: {sell_volume:.2f} lots")

            await asyncio.sleep(1)  # Brief pause between snapshots

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 यह भी देखें

* [MarketBookAdd](./market_book_add.md) - DOM updates subscribe करें
* [MarketBookGet](./market_book_get.md) - DOM data प्राप्त करें
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Market Watch symbols प्रबंधित करें
