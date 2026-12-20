# symbols की कुल संख्या प्राप्त करें

> **Request:** trading platform पर उपलब्ध symbols की कुल संख्या।

**API जानकारी:**

* **Low-level API:** `MT5Account.symbols_total(...)` (`package/MetaRpcMT5/mt5_account.py` में परिभाषित)
* **gRPC सेवा:** `mt5_term_api.MarketInfo`
* **Proto परिभाषा:** `SymbolsTotal` (`mt5-term-api-market-info.proto` में परिभाषित)

### RPC

* **सेवा:** `mt5_term_api.MarketInfo`
* **विधि:** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **जनरेट किया गया Low-level client:** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 ज़रूरी बातें

* **यह क्या करता है।** platform पर उपलब्ध symbols की कुल संख्या बताता है।
* **इसकी ज़रूरत क्यों पड़ती है।** सभी उपलब्ध symbols या केवल Market Watch वाले symbols की संख्या जाँचें।
* **कब इस्तेमाल करें।** symbols की संख्या जल्दी जानने के लिए। symbols पर iterate करने के लिए कई `symbol_name()` calls की जगह एक `symbol_params_many()` call को प्राथमिकता दें।

---

## 🎯 उद्देश्य

symbols की संख्या जानने के लिए इसका उपयोग करें:

* platform पर symbols की कुल संख्या जाँचें
* Market Watch के symbols गिनें
* symbols की उपलब्धता जाँचें
* symbols पर iterate करने से पहले जल्दी जाँचें
* symbol list में बदलाव पर नज़र रखें

---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**-> [symbols_total - यह कैसे काम करता है](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**

---

## Method Signature

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**Request का message:**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**Reply का message:**

```protobuf
message SymbolsTotalReply {
  oneof response {
    SymbolsTotalData data = 1;
    Error error = 2;
  }
}

message SymbolsTotalData {
  int32 total = 1;
}
```

**Parameter mapping:**
- Python का `selected_only` parameter, protobuf के `mode` field से जुड़ा है।

---

## 🔽 इनपुट

| पैरामीटर     | प्रकार                    | विवरण                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool` (required)     | True = केवल Market Watch के symbols गिनें, False = सभी symbols |
| `deadline`    | `datetime` (optional)   | gRPC call की समय-सीमा (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | operation रद्द करने के लिए event                    |

**उदाहरण:**

```python
from datetime import datetime, timedelta

# गिनें: all symbols
data = await account.symbols_total(selected_only=False)

# गिनें: only Market Watch symbols
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ आउटपुट - `SymbolsTotalData`

| फ़ील्ड   | प्रकार    | Python Type | विवरण                                      |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int`       | symbols की कुल संख्या                          |

**Return value:** method `total` field वाला `SymbolsTotalData` object लौटाता है।

---

## 🧱 संबंधित enum (proto से)

इस method में कोई enum इस्तेमाल नहीं होता।

---

## 🧩 ध्यान रखने योग्य बातें और सुझाव

* **Automatic reconnection:** अस्थायी gRPC errors से बचाव की built-in सुविधा।
* **Market Watch vs All:** `selected_only=True` पर केवल Market Watch में दिखने वाले symbols गिने जाते हैं; `False` पर सभी उपलब्ध symbols।
* **Connection required:** पहले `connect_by_host_port()` या `connect_by_server_name()` call करें।
* **Thread safety:** कई asyncio tasks से एक साथ call करना सुरक्षित है।
* **Performance:** यह हल्की call है — operations से पहले जाँच के लिए इसका उपयोग करें।
* **Return type:** यह method `SymbolsTotalData` protobuf object लौटाता है (Python types, fields के types से मेल खाते हैं)।

---

## 🔗 इस्तेमाल के उदाहरण

### 1) symbols की कुल संख्या प्राप्त करें

```python
import asyncio
from datetime import datetime, timedelta
from MetaRpcMT5.mt5_account import MT5Account

async def main():
    account = MT5Account(
        account_number=12345678,
        password="your_password",
        host="your-server.com:443"
    )

    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # गिनें: all symbols
        data_all = await account.symbols_total(selected_only=False)
        print(f"कुल उपलब्ध symbols: {data_all.total}")

        # गिनें: Market Watch symbols
        data_mw = await account.symbols_total(selected_only=True)
        print(f"Market Watch के symbols: {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Market Watch की सूची की सभी symbols से तुलना करें

```python
async def compare_symbol_counts(account: MT5Account):
    """Market Watch के symbols की तुलना सभी उपलब्ध symbols से करें।"""
    # प्राप्त करें: counts
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\nsymbol के आँकड़े:")
    print(f"  सभी उपलब्ध: {all_symbols.total}")
    print(f"  Market Watch में: {mw_symbols.total}")
    print(f"  Market Watch में नहीं: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# इस्तेमाल:
stats = await compare_symbol_counts(account)
```

### 3) जाँचें कि symbols उपलब्ध हैं या नहीं

```python
async def has_symbols(account: MT5Account) -> bool:
    """जाँचें कि कोई symbols उपलब्ध हैं या नहीं।"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] {data.total} symbols उपलब्ध हैं")
        return True
    else:
        print("[WARNING] कोई symbol उपलब्ध नहीं है")
        return False

# इस्तेमाल:
if await has_symbols(account):
    print("trading के लिए तैयार")
```

### 4) symbols की संख्या में बदलाव पर नज़र रखें

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """symbols की संख्या में बदलाव पर नज़र रखें।"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] symbol Market Watch में जोड़ा गया: कुल {count}")
                else:
                    print(f"[-] symbol Market Watch से हटाया गया: कुल {count}")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch में {count} symbols")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# इस्तेमाल:
# await monitor_symbol_count(account, interval=60.0)
```

### 5) iteration से पहले पुष्टि करें

```python
async def iterate_symbols_safe(account: MT5Account):
    """जाँच के साथ symbols पर सुरक्षित रूप से iterate करें।"""
    # जाँचें: count first
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[WARNING] Market Watch में कोई symbol नहीं है")
        return []

    print(f"[OK] {data.total} symbols मिले")

    # अब safe to iterate
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# इस्तेमाल:
symbols = await iterate_symbols_safe(account)
print(f"symbols: {symbols}")
```

### 6) Market Watch के उपयोग की गणना करें

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """Market Watch के उपयोग के आँकड़ों की गणना करें।"""
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"\nMarket Watch का उपयोग:")
    print(f"  {total} में से {used} symbols इस्तेमाल हो रहे हैं ({usage_pct:.1f}%)")

    return result

# इस्तेमाल:
usage = await calculate_mw_usage(account)
```

### 7) symbols लोड होने की प्रतीक्षा करें

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """कम-से-कम तय संख्या में symbols उपलब्ध होने तक प्रतीक्षा करें।"""
    import time
    start_time = time.time()

    print(f"कम-से-कम {min_symbols} symbols की प्रतीक्षा है...")

    while True:
        # जाँचें: timeout
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"Timeout: symbols not loaded after {timeout_seconds}s")

        # जाँचें: symbol count
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] {count} symbols load हो गए")
            return count

        print(f"[INFO] प्रतीक्षा जारी... ({count} symbols)")
        await asyncio.sleep(check_interval)

# इस्तेमाल:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 8) symbols के आँकड़े log करें

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """symbols के विस्तृत आँकड़े log करें।"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("SYMBOL STATISTICS")
    logging.info("=" * 60)
    logging.info(f"उपलब्ध symbols की कुल संख्या: {all_data.total}")
    logging.info(f"Market Watch के symbols: {mw_data.total}")
    logging.info(f"Hidden symbols: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# इस्तेमाल:
await log_symbol_statistics(account)
```

---

## आम इस्तेमाल के तरीके

### तुरंत संख्या जाँचें

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """Market Watch में symbols की संख्या प्राप्त करें।"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### जाँचें: symbols loaded

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """जाँचें कि symbols load हो गए हैं या नहीं।"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 यह भी देखें

* [symbol_params_many](./symbol_params_many.md) - सभी symbols के विस्तृत parameters प्राप्त करें (iteration के लिए RECOMMENDED)
* [symbol_name](./symbol_name.md) - index के आधार पर symbol का नाम प्राप्त करें
* [symbol_exist](./symbol_exist.md) - जाँचें कि कोई खास symbol मौजूद है या नहीं
* [symbol_select](./symbol_select.md) - Market Watch में symbol जोड़ें या हटाएँ
