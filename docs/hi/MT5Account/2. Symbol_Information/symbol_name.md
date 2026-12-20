# index से symbol का नाम प्राप्त करें

> **Request:** index position के आधार पर symbol का नाम प्राप्त करें।

**API जानकारी:**

* **Low-level API:** `MT5Account.symbol_name(...)` (`package/MetaRpcMT5/mt5_account.py` में परिभाषित)
* **gRPC सेवा:** `mt5_term_api.MarketInfo`
* **Proto परिभाषा:** `SymbolName` (`mt5-term-api-market-info.proto` में परिभाषित)

### RPC

* **सेवा:** `mt5_term_api.MarketInfo`
* **विधि:** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **जनरेट किया गया Low-level client:** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 ज़रूरी बातें

* **यह क्या करता है।** symbol list में numeric index के आधार पर symbol का नाम देता है।
* **इसकी ज़रूरत क्यों पड़ती है।** उपलब्ध symbols को क्रम से programmatically enumerate और iterate करने के लिए।
* **कब इस्तेमाल करें।** सभी symbols या Market Watch symbols पर iterate करने के लिए इसे `symbols_total()` के साथ इस्तेमाल करें।

---

## 🎯 उद्देश्य

symbols की सूची पाने के लिए इसका उपयोग करें:

* सभी उपलब्ध symbols पर iterate करें
* index के आधार पर Market Watch symbols प्राप्त करें
* programmatically symbols की सूची बनाएँ
* symbol चयन के लिए UI बनाएँ
* उपलब्ध trading instruments खोजें
* index position को symbol name से जोड़ें

---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**-> [symbol_name - यह कैसे काम करता है](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**

---

## Method Signature

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**Request का message:**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**Reply का message:**

```protobuf
message SymbolNameReply {
  oneof response {
    SymbolNameData data = 1;
    Error error = 2;
  }
}

message SymbolNameData {
  string name = 1;
}
```

---

## 🔽 इनपुट

| पैरामीटर     | प्रकार                    | विवरण                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index`       | `int` (required)        | symbol का index (शून्य से शुरू, पहला index 0)                |
| `selected`    | `bool` (required)       | True = केवल Market Watch, False = सभी उपलब्ध symbols |
| `deadline`    | `datetime` (optional)   | gRPC call की समय-सीमा (UTC datetime)               |
| `cancellation_event` | `asyncio.Event` (optional) | operation रद्द करने के लिए event                    |

---

## ⬆️ आउटपुट

| फ़ील्ड  | प्रकार     | Python Type | विवरण                        |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str`       | दिए गए index पर symbol का नाम |

**Return value:** method `name` field में symbol का नाम रखने वाला `SymbolNameData` object लौटाता है।

---

## 🧩 ध्यान रखने योग्य बातें और सुझाव

* **Automatic reconnection:** `execute_with_reconnect` के ज़रिए अस्थायी gRPC errors से बचाव की built-in सुविधा।
* **Default timeout:** अगर `deadline` की value `None` है, तो method अनिश्चित समय तक (या server timeout होने तक) प्रतीक्षा करेगा।
* **मान प्राप्त करना:** लौटाए गए object के `.name` field में symbol name string होता है।
* **Index range:** मान्य indices 0 से `symbols_total() - 1` तक हैं। सीमा से बाहर index देने पर error होगा।
* **Selected vs all:** Market Watch के symbols के लिए `selected=True` और broker के सभी symbols के लिए `selected=False` रखें।
* **क्रम में बदलाव:** Market Watch बदलने पर calls के बीच symbols का क्रम बदल सकता है।
* **Zero-based indexing:** पहला symbol index 0 पर होता है, 1 पर नहीं।
* **`symbols_total` के साथ इस्तेमाल करें:** मान्य index range जानने के लिए पहले `symbols_total()` call करें।

---

## 🔗 इस्तेमाल के उदाहरण

### 1) Market Watch के सभी symbols प्राप्त करें

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """Market Watch के सभी symbols की सूची प्राप्त करें।"""

    # प्राप्त करें: total count of Market Watch symbols
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"Market Watch में {total} symbols मिले")

    # क्रम से पढ़ें: and collect all symbol names
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# इस्तेमाल:
mw_symbols = await get_all_market_watch_symbols(account)
print(f"Market Watch के symbols: {mw_symbols}")
```

### 2) broker से उपलब्ध सभी symbols प्राप्त करें

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """broker पर उपलब्ध सभी symbols की सूची प्राप्त करें।"""

    # प्राप्त करें: total count of all symbols
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"broker से कुल {total} symbols मिले")

    # क्रम से पढ़ें: and collect all symbol names
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# इस्तेमाल:
all_symbols = await get_all_broker_symbols(account)
print(f"कुल उपलब्ध symbols: {len(all_symbols)}")
```

### 3) Market Watch के पहले 10 symbols दिखाएँ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """Market Watch के पहले N symbols दिखाएँ।"""

    print(f"Market Watch के पहले {count} symbols:")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[ERROR] Index {i}: {e}")
            break

# इस्तेमाल:
await print_first_symbols(account, count=10)
```

### 4) pattern से मेल खाते symbols खोजें

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """दिए गए text pattern से मेल खाने वाले symbols खोजें।"""

    # प्राप्त करें: total count
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # मेल खाने वाले symbols खोजें
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# इस्तेमाल:
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"'USD' वाले {len(usd_symbols)} symbols मिले: {usd_symbols}")
```

### 5) Market Watch के symbols की पूरी सूची से तुलना करें

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """Market Watch के symbols की तुलना सभी उपलब्ध symbols से करें।"""

    # प्राप्त करें: Market Watch symbols
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # प्राप्त करें: all broker symbols
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"symbol के आँकड़े:")
    print(f"  Market Watch में: {mw_total} symbols")
    print(f"  broker पर उपलब्ध: {all_total} symbols")
    print(f"  Market Watch में नहीं: {all_total - mw_total} symbols")

# इस्तेमाल:
await compare_symbol_lists(account)
```

### 6) error-handling के साथ symbols प्राप्त करें

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """मज़बूत error-handling के साथ symbols प्राप्त करें।"""

    symbols = []

    try:
        # प्राप्त करें: total count
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # क्रम से पढ़ें: with error handling
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"index {i} पर symbol प्राप्त करते समय error: {e}")
                # अगले symbol के साथ आगे बढ़ें
                continue

        print(f"कुल {total} में से {len(symbols)} symbols सफलतापूर्वक प्राप्त हुए")

    except Exception as e:
        print(f"symbols की संख्या प्राप्त करते समय error: {e}")

    return symbols

# इस्तेमाल:
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) timeout के साथ symbol का नाम प्राप्त करें

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# deadline तय करें
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"पहला symbol: {symbol_data.name}")
except Exception as e:
    print(f"timeout या error: {e}")
```

### 8) metadata के साथ symbol dictionary बनाएँ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """indices को symbol की जानकारी से जोड़ने वाली dictionary बनाएँ।"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # प्राप्त करें: additional info
        digits_data = await account.symbol_info_integer(
            symbol=symbol_name,
            property=market_info_pb2.SYMBOL_DIGITS
        )

        symbol_dict[i] = {
            'name': symbol_name,
            'index': i,
            'digits': digits_data.value
        }

    return symbol_dict

# इस्तेमाल:
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']} (digits={info['digits']})")
```

---

## 📚 यह भी देखें

* [symbols_total](./symbols_total.md) - symbols की कुल संख्या प्राप्त करें (`symbol_name` call करने से पहले इस्तेमाल करें)
* [symbol_exist](./symbol_exist.md) - जाँचें कि कोई खास symbol मौजूद है या नहीं
* [symbol_select](./symbol_select.md) - Market Watch में symbols जोड़ें या हटाएँ
