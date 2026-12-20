# Market Watch में symbol जोड़ें या हटाएँ

> **Request:** trading और data subscription के लिए symbol को उपलब्ध कराने हेतु उसे Market Watch window में जोड़ें या हटाएँ।

**API जानकारी:**

* **Low-level API:** `MT5Account.symbol_select(...)` (`package/MetaRpcMT5/mt5_account.py` में परिभाषित)
* **gRPC सेवा:** `mt5_term_api.MarketInfo`
* **Proto परिभाषा:** `SymbolSelect` (`mt5-term-api-market-info.proto` में परिभाषित)

### RPC

* **सेवा:** `mt5_term_api.MarketInfo`
* **विधि:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **जनरेट किया गया Low-level client:** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 ज़रूरी बातें

* **यह क्या करता है।** symbol को Market Watch में जोड़ता या हटाता है, जिससे trading और subscriptions के लिए उसकी उपलब्धता बदलती है।
* **इसकी ज़रूरत क्यों पड़ती है।** trading या symbol data subscribe करने से पहले यह ज़रूरी है — MT5 केवल Market Watch में मौजूद symbols पर operations की अनुमति देता है।
* **कब इस्तेमाल करें।** symbol पर trading या data subscription शुरू करने से पहले, या इस्तेमाल न होने वाले symbols हटाते समय।

---

## 🎯 उद्देश्य

Market Watch manage करने के लिए इसका उपयोग करें:

* trading से पहले symbol को Market Watch में जोड़ें
* quote subscriptions के लिए symbol चालू करें
* अतिरिक्त load घटाने के लिए इस्तेमाल न होने वाले symbols हटाएँ
* trading environment को programmatically तैयार करें
* trading session के बाद Market Watch साफ़ करें
* operations के लिए symbol की उपलब्धता जाँचें

---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**-> [symbol_select - यह कैसे काम करता है](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**

---

## Method Signature

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**Request का message:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**Reply का message:**

```protobuf
message SymbolSelectReply {
  oneof response {
    SymbolSelectData data = 1;
    Error error = 2;
  }
}

message SymbolSelectData {
  bool success = 1;
}
```

---

## 🔽 इनपुट

| पैरामीटर     | प्रकार                    | विवरण                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | symbol का नाम (जैसे "EURUSD", "BTCUSD")                  |
| `select`      | `bool` (required)       | `True` = Market Watch में जोड़ें, `False` = हटाएँ          |
| `deadline`    | `datetime` (optional)   | gRPC call की समय-सीमा (UTC datetime)               |
| `cancellation_event` | `asyncio.Event` (optional) | operation रद्द करने के लिए event                    |

---

## ⬆️ आउटपुट

| फ़ील्ड     | प्रकार   | Python Type | विवरण                                              |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool`      | operation सफल होने पर `True`, असफल होने पर `False`         |

**Return value:** method success status वाला `SymbolSelectData` object लौटाता है।

---

## 🧱 संबंधित enum

इस method में कोई enum इस्तेमाल नहीं होता।

---

## 🧩 ध्यान रखने योग्य बातें और सुझाव

* **trading से पहले ज़रूरी:** symbol पर trade करने या उसका data subscribe करने से पहले उसका Market Watch में होना ज़रूरी है।
* **Idempotent operation:** पहले से चुने symbol को फिर जोड़ने या हटाए गए symbol को फिर हटाने पर भी success मिलता है।
* **मौजूद न होने वाले symbols:** ऐसा symbol चुनने पर `success=False` लौटता है।
* **Market Watch management:** MT5 में कौन-से symbols दिखें, इसे programmatically manage करने के लिए इस method का उपयोग करें।
* **Performance:** Market Watch से इस्तेमाल न होने वाले symbols हटाने पर performance बेहतर होती है और network traffic घटता है।
* **Symbol groups:** कुछ brokers symbols को groups में रखते हैं — suffix सहित symbol का सही नाम दें।
* **Case sensitive:** symbol के नाम में uppercase और lowercase का फ़र्क मायने रखता है (आमतौर पर uppercase)।
* **Success indicator:** operation सफल हुआ या नहीं, इसकी पुष्टि के लिए हमेशा `data.success` जाँचें।

---

## 🔗 इस्तेमाल के उदाहरण

### 1) Market Watch में symbol जोड़ें (अनुशंसित)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """trading से पहले symbol को Market Watch में जोड़ें।"""

    # जोड़ें: symbol
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"{symbol} को Market Watch में जोड़ दिया गया")
        return True
    else:
        print(f"{symbol} को Market Watch में नहीं जोड़ सके")
        return False

# इस्तेमाल:
success = await add_to_market_watch(account, "EURUSD")
```

### 2) Market Watch से symbol हटाएँ

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """सूची साफ़ करने के लिए symbol को Market Watch से हटाएँ।"""

    # हटाएँ: symbol
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"{symbol} को Market Watch से हटा दिया गया")
        return True
    else:
        print(f"{symbol} को हटाया नहीं जा सका")
        return False

# इस्तेमाल:
await remove_from_market_watch(account, "GBPJPY")
```

### 3) error-handling के साथ कई symbols जोड़ें

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """कई symbols को Market Watch में जोड़ें।"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\nजोड़े गए: {len(results['added'])}, विफल: {len(results['failed'])}")
    return results

# इस्तेमाल:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) trading environment सेट करें

```python
async def setup_trading_symbols(account: MT5Account):
    """trading session से पहले symbols तैयार करें।"""

    # ज़रूरी symbols तय करें
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("trading environment सेट किया जा रहा है...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} तैयार है")
        else:
            print(f"  {symbol} विफल — symbol का नाम जाँचें")
            return False

    print("सभी symbols trading के लिए तैयार हैं!")
    return True

# इस्तेमाल:
if await setup_trading_symbols(account):
    print("trading strategy शुरू की जा रही है...")
```

### 5) इस्तेमाल न होने वाले symbols हटाएँ

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """दिए गए symbols को छोड़कर बाकी सभी हटाएँ।"""

    # प्राप्त करें: all symbols currently in Market Watch

    # प्राप्त करें: total symbols
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # पहले सभी नाम इकट्ठा करें: symbols हटाने पर indices बदल जाते हैं,
    # इसलिए list को index से iterate करते समय इसे न हटाएँ।
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # फिर अलग loop में उन symbols को हटाएँ जो keep list में नहीं हैं
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"हटाया गया: {symbol}")

    print(f"\nMarket Watch से {len(removed)} symbols हटाए गए")
    return removed

# इस्तेमाल:
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) timeout के साथ symbol selection की पुष्टि करें

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """timeout के साथ symbol select करें।"""

    # गणना करें: deadline
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "added to" if select else "removed from"
        verb = "add" if select else "remove"
        if data.success:
            print(f"{symbol} {action} Market Watch")
        else:
            print(f"{symbol} को {verb} नहीं कर सके")

        return data.success

    except Exception as e:
        print(f"{symbol} को select करते समय timeout या error: {e}")
        return False

# इस्तेमाल:
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) strategy के लिए symbols तैयार करें

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    Prepare Market Watch for trading strategy

    Args:
        strategy_symbols: Dict of {symbol: should_select}
    """

    print("strategy के लिए Market Watch configure कर रहे हैं...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "Adding" if should_select else "Removing"

        data = await account.symbol_select(
            symbol=symbol,
            select=should_select
        )

        if data.success:
            status = "[OK]"
            success_count += 1
        else:
            status = "[FAIL]"
            fail_count += 1

        action_word = "to" if should_select else "from"
        print(f"{status} {symbol} को Market Watch में {action} किया")

    print(f"\nनतीजे: {success_count} सफल, {fail_count} विफल")

    if fail_count > 0:
        print("चेतावनी: कुछ symbols पर कार्रवाई विफल रही — उनके नाम जाँचें")
        return False

    return True

# इस्तेमाल:
strategy_config = {
    "EURUSD": True,   # Add
    "GBPUSD": True,   # Add
    "USDJPY": True,   # Add
    "XAUUSD": False,  # Remove
    "BTCUSD": False   # Remove
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("Market Watch सफलतापूर्वक configure हो गया!")
```

---

## 📚 यह भी देखें

* [symbol_exist](./symbol_exist.md) - जाँचें कि symbol server पर मौजूद है या नहीं
* [symbol_name](./symbol_name.md) - index के आधार पर symbol का नाम प्राप्त करें
* [symbols_total](./symbols_total.md) - symbols की कुल संख्या प्राप्त करें
* [symbol_info_tick](./symbol_info_tick.md) - symbol का tick data प्राप्त करें (पहले symbol select करना ज़रूरी है)
