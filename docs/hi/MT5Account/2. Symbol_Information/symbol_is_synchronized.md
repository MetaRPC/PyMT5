# जाँचें कि symbol synchronized है या नहीं

> **Request:** जाँचें कि symbol का data server के साथ synchronized है या नहीं।

**API जानकारी:**

* **Low-level API:** `MT5Account.symbol_is_synchronized(...)` (`package/MetaRpcMT5/mt5_account.py` में परिभाषित)
* **gRPC सेवा:** `mt5_term_api.MarketInfo`
* **Proto परिभाषा:** `SymbolIsSynchronized` (`mt5-term-api-market-info.proto` में परिभाषित)

### RPC

* **सेवा:** `mt5_term_api.MarketInfo`
* **विधि:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **जनरेट किया गया Low-level client:** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 ज़रूरी बातें

* **यह क्या करता है।** जाँचता है कि symbol का market data broker के server के साथ synchronized है या नहीं।
* **इसकी ज़रूरत क्यों पड़ती है।** कीमत query करने या order देने से पहले symbol के सही और updated data की पुष्टि करें।
* **कब इस्तेमाल करें।** symbol चुनने के बाद, tick data पढ़ने से पहले, या symbol की उपलब्धता जाँचते समय।

---

## 🎯 उद्देश्य

symbol data की उपलब्धता की पुष्टि के लिए इसका उपयोग करें:

* trading से पहले symbol का synchronization status जाँचें
* `symbol_select()` call करने के बाद symbol data की पुष्टि करें
* पुष्टि करें कि tick data मौजूदा और सही है
* अनुपलब्ध या पुराना market data ढूँढें
* symbol चुनने के लिए retry logic लागू करें
* operations से पहले symbol connection की पुष्टि करें

---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**-> [symbol_is_synchronized - यह कैसे काम करता है](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## Method Signature

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**Request का message:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**Reply का message:**

```protobuf
message SymbolIsSynchronizedReply {
  oneof response {
    SymbolIsSynchronizedData data = 1;
    Error error = 2;
  }
}

message SymbolIsSynchronizedData {
  bool synchronized = 1;
}
```

---

## 🔽 इनपुट

| पैरामीटर     | प्रकार                    | विवरण                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | जाँचने के लिए symbol का नाम                                    |
| `deadline`    | `datetime` (optional)   | gRPC call की समय-सीमा (UTC datetime)               |
| `cancellation_event` | `asyncio.Event` (optional) | operation रद्द करने के लिए event                    |

---

## ⬆️ आउटपुट

| फ़ील्ड          | प्रकार   | Python Type | विवरण                                |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool`      | symbol data synchronized होने पर True        |

**Return value:** method `synchronized` boolean field वाला `SymbolIsSynchronizedData` object लौटाता है।

---

## 🧩 ध्यान रखने योग्य बातें और सुझाव

* **Automatic reconnection:** `execute_with_reconnect` के ज़रिए अस्थायी gRPC errors से बचाव की built-in सुविधा।
* **Default timeout:** अगर `deadline` की value `None` है, तो method अनिश्चित समय तक (या server timeout होने तक) प्रतीक्षा करेगा।
* **मान प्राप्त करना:** लौटाए गए object में `.synchronized` field होता है (`.is_synchronized` नहीं)।
* **Symbol selection:** अगर `synchronized` का मान `False` हो, तो symbol को Market Watch में जोड़ने के लिए `symbol_select(symbol, True)` call करें।
* **Synchronization delay:** symbol चुनने के बाद synchronization में 1–2 सेकंड लग सकते हैं।
* **Retry logic:** synchronization की प्रतीक्षा करते समय थोड़े अंतराल से polling करें।
* **Tick data dependency:** synchronized न होने पर `symbol_info_tick()` शून्य या पुरानी values लौटा सकता है।
* **यह error नहीं है:** `False` लौटना सामान्य state है, error की स्थिति नहीं।

---

## 🔗 इस्तेमाल के उदाहरण

### 1) जाँचें कि symbol synchronized है या नहीं

```python

# जाँचें: synchronization status
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("symbol synchronized है")
else:
    print("symbol synchronized नहीं है")
```

### 2) tick लेने से पहले symbol synchronization की पुष्टि करें

```python

async def get_synchronized_tick(account, symbol: str):
    """tick data तभी प्राप्त करें जब symbol synchronized हो।"""

    # जाँचें: synchronization
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"symbol {symbol} synchronized नहीं है, select कर रहे हैं...")

        # symbol को select करें
        await account.symbol_select(symbol, True)

        # प्रतीक्षा करें: a moment for synchronization
        import asyncio
        await asyncio.sleep(1)

        # Re-check
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"Failed to synchronize {symbol}")

    # अब safe to get tick
    tick = await account.symbol_info_tick(symbol)
    return tick

# इस्तेमाल:
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid: {tick.bid}, Ask: {tick.ask}")
```

### 3) timeout के साथ synchronization की प्रतीक्षा करें

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """timeout तक symbol के synchronized होने की प्रतीक्षा करें।"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # जाँचें: current status
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} synchronized है")
            return True

        # जाँचें: timeout
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"{symbol} synchronization की प्रतीक्षा का timeout हो गया")
            return False

        # प्रतीक्षा करें: before next check
        await asyncio.sleep(check_interval)

# इस्तेमाल:
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("trading के लिए तैयार")
else:
    print("symbol उपलब्ध नहीं है")
```

### 4) कई symbols की एक साथ जाँच करें

```python

async def check_symbols_sync(account, symbols: list[str]):
    """कई symbols का synchronization status जाँचें।"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"{symbol} की जाँच करते समय error: {e}")
            results[symbol] = False

    # दिखाएँ: results
    print(f"{'Symbol':<10} {'Status':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "Synchronized" if is_synced else "Not synced"
        print(f"{symbol:<10} {status:<15}")

    return results

# इस्तेमाल:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) symbol चुनें और synchronization की प्रतीक्षा करें

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """symbol को select करें और उसके synchronized होने की प्रतीक्षा करें।"""

    # पहले जाँचें कि symbol पहले से synchronized है या नहीं
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} पहले से synchronized है")
        return True

    # symbol को select करें
    print(f"{symbol} को select किया जा रहा है...")
    await account.symbol_select(symbol, True)

    # exponential backoff के साथ दोबारा प्रयास करें
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5s, 1s, 1.5s, 2s, 2.5s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{attempt + 1} प्रयासों के बाद {symbol} synchronized हुआ")
            return True

        print(f"कोशिश {attempt + 1}/{max_retries}: अभी भी इंतज़ार है...")

    print(f"{max_retries} प्रयासों के बाद {symbol} synchronized नहीं हुआ")
    return False

# इस्तेमाल:
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Tick: {tick.bid}/{tick.ask}")
```

### 6) timeout parameter के साथ synchronization जाँचें

```python
from datetime import datetime, timedelta, timezone

# call के लिए deadline तय करें
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("symbol synchronized है")
    else:
        print("symbol को synchronize करना होगा")
except Exception as e:
    print(f"timeout या error: {e}")
```

### 7) trading operation से पहले पुष्टि करें

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    Comprehensive check that symbol is ready for trading.
    Returns True only if symbol exists, is selected, and synchronized.
    """

    # चरण 1: जाँचें कि symbol मौजूद है या नहीं
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"symbol {symbol} मौजूद नहीं है")
        return False
    print(f"symbol मौजूद है")

    # चरण 2: जाँचें कि symbol select किया गया है या नहीं
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"symbol select नहीं है; Market Watch में जोड़ रहे हैं...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # चरण 3: synchronization जाँचें
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"synchronization की प्रतीक्षा है...")

        # प्रतीक्षा करें: up to 5 seconds
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"symbol {symbol} synchronize नहीं हुआ")
            return False

    print(f"symbol {symbol} trading के लिए तैयार है")
    return True

# इस्तेमाल:
if await validate_symbol_ready(account, "EURUSD"):
    # अब order देना सुरक्षित है
    print("trade आगे बढ़ाया जा रहा है...")
else:
    print("trade नहीं कर सकते — symbol तैयार नहीं है")
```

---

## 📚 यह भी देखें

* [symbol_select](./symbol_select.md) - Market Watch में symbol को select या deselect करें
* [symbol_exist](./symbol_exist.md) - जाँचें कि symbol मौजूद है या नहीं
* [symbol_info_tick](./symbol_info_tick.md) - मौजूदा tick data प्राप्त करें (symbol का synchronized होना ज़रूरी है)
* [symbol_info_integer](./symbol_info_integer.md) - symbol की integer properties प्राप्त करें
