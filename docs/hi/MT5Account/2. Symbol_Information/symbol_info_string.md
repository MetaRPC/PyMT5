# symbol की string प्रॉपर्टी प्राप्त करें

> **Request:** symbol की string property का मान प्राप्त करें।

**API जानकारी:**

* **Low-level API:** `MT5Account.symbol_info_string(...)` (`package/MetaRpcMT5/mt5_account.py` में परिभाषित)
* **gRPC सेवा:** `mt5_term_api.MarketInfo`
* **Proto परिभाषा:** `SymbolInfoString` (`mt5-term-api-market-info.proto` में परिभाषित)

### RPC

* **सेवा:** `mt5_term_api.MarketInfo`
* **विधि:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **जनरेट किया गया Low-level client:** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 ज़रूरी बातें

* **यह क्या करता है।** symbol की कोई एक string प्रकार की प्रॉपर्टी (DESCRIPTION, CURRENCY_BASE, PATH आदि) प्राप्त करता है।
* **इसकी ज़रूरत क्यों पड़ती है।** currency codes, descriptions और metadata जैसी text प्रॉपर्टी पाने के लिए।
* **कब इस्तेमाल करें।** कई प्रॉपर्टी के लिए `symbol_params_many()` इस्तेमाल करें। किसी एक प्रॉपर्टी के लिए यह method चुनें।

---

## 🎯 उद्देश्य

symbol की string properties पाने के लिए इसका उपयोग करें:

* symbol का description और display name प्राप्त करें
* base, profit और margin currencies के codes प्राप्त करें
* symbol का path और category जाँचें
* exchange और ISIN की जानकारी प्राप्त करें
* symbol का formula और metadata देखें
* bank और country की जानकारी जाँचें

---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**-> [symbol_info_string - यह कैसे काम करता है](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## Method signature

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**Request का message:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**Reply का message:**

```protobuf
message SymbolInfoStringReply {
  oneof response {
    SymbolInfoStringData data = 1;
    Error error = 2;
  }
}

message SymbolInfoStringData {
  string value = 1;
}
```

---

## 🔽 इनपुट

| पैरामीटर   | प्रकार                             | विवरण                                    |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol`    | `str` (required)                 | symbol का नाम                                    |
| `property`  | `SymbolInfoStringProperty` (enum) | प्राप्त की जाने वाली प्रॉपर्टी (DESCRIPTION, PATH आदि) |
| `deadline`    | `datetime` (optional)             | gRPC call की समय-सीमा (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | operation रद्द करने के लिए event |

---

## ⬆️ आउटपुट

| फ़ील्ड   | प्रकार     | Python Type | विवरण                        |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str`       | प्रॉपर्टी का string मान   |

**Return value:** method `value` field में अनुरोधित प्रॉपर्टी रखने वाला `SymbolInfoStringData` object लौटाता है।

---

## 🧱 संबंधित enum (proto से)

> **Note:** Python code में market_info module से enum का पूरा path इस्तेमाल करें।

### `SymbolInfoStringProperty`

`mt5-term-api-market-info.proto`.

| Constant | Value | विवरण |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | symbol का आधार |
| `SYMBOL_CATEGORY` | 1 | symbol की category |
| `SYMBOL_COUNTRY` | 2 | symbol का देश |
| `SYMBOL_SECTOR_NAME` | 3 | sector का नाम |
| `SYMBOL_INDUSTRY_NAME` | 4 | industry का नाम |
| `SYMBOL_CURRENCY_BASE` | 5 | base currency |
| `SYMBOL_CURRENCY_PROFIT` | 6 | profit currency |
| `SYMBOL_CURRENCY_MARGIN` | 7 | margin currency |
| `SYMBOL_BANK` | 8 | feeder bank |
| `SYMBOL_DESCRIPTION` | 9 | symbol का विवरण |
| `SYMBOL_EXCHANGE` | 10 | exchange का नाम |
| `SYMBOL_FORMULA` | 11 | custom symbols का formula |
| `SYMBOL_ISIN` | 12 | ISIN code |
| `SYMBOL_PAGE` | 13 | webpage का URL |
| `SYMBOL_PATH` | 14 | symbol tree में symbol का path |

**Python में इस्तेमाल:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# प्राप्त करें: symbol description
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"विवरण: {desc.value}")

# प्राप्त करें: currency pair
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"currency pair: {base.value}/{profit.value}")
```

---

## 🧩 ध्यान रखने योग्य बातें और सुझाव

* **Automatic reconnection:** `execute_with_reconnect` के ज़रिए अस्थायी gRPC errors से बचाव की built-in सुविधा।
* **Default timeout:** अगर `deadline` की value `None` है, तो method अनिश्चित समय तक (या server timeout होने तक) प्रतीक्षा करेगा।
* **मान प्राप्त करना:** लौटाए गए `SymbolInfoStringData` object के `.value` field में string होती है।
* **Currency properties:** CURRENCY_BASE, CURRENCY_PROFIT और CURRENCY_MARGIN, margin और profit की गणना के लिए ज़रूरी हैं।
* **Path format:** SYMBOL_PATH में path के हिस्से backslash से अलग किए जाते हैं (उदाहरण: "Forex\\Majors\\EURUSD").
* **खाली values:** broker ने value सेट न की हो तो कुछ प्रॉपर्टी empty strings लौटा सकती हैं।
* **ISIN codes:** केवल stocks और bonds जैसी securities के लिए उपलब्ध हैं।

---

## 🔗 इस्तेमाल के उदाहरण

### 1) symbol का description प्राप्त करें

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# प्राप्त करें: symbol description
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"विवरण: {result.value}")  # Output: Description: Euro vs US Dollar
```

### 2) तीन currency codes प्राप्त करें (base, profit, margin)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# प्राप्त करें: all three currency codes
base = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_BASE
)

profit = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
)

margin = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_MARGIN
)

print(f"XAUUSD की currencies:")
print(f"  base currency: {base.value}")      # XAU (Gold)
print(f"  profit currency: {profit.value}")  # USD
print(f"  margin: {margin.value}")  # USD
```

### 3) symbol का path प्राप्त करके hierarchy parse करें

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# path की hierarchy को parse करें
path = result.value
folders = path.split("\\")

print(f"symbol का path: {path}")
print(f"hierarchy: {' > '.join(folders)}")
# Output: Hierarchy: Forex > Majors > EURUSD
```

### 4) stocks का ISIN code प्राप्त करें

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"AAPL का ISIN: {result.value}")
else:
    print("ISIN उपलब्ध नहीं है")
```

### 5) प्राप्त करें: exchange name

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"exchange: {result.value}")
```

### 6) symbol का metadata दिखाएँ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """symbol का पूरा string metadata दिखाएँ।"""

    # प्राप्त करें: description
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # प्राप्त करें: path
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # प्राप्त करें: currencies
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"symbol का metadata: {symbol}")
    print(f"  विवरण: {desc.value}")
    print(f"  path: {path.value}")
    print(f"  base currency: {base_curr.value}")
    print(f"  profit currency: {profit_curr.value}")

# इस्तेमाल:
await display_symbol_metadata(account, "EURUSD")
```

### 7) प्राप्त करें: symbol with timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_info_string(
        symbol="GBPUSD",
        property=market_info_pb2.SYMBOL_DESCRIPTION,
        deadline=deadline
    )
    print(f"विवरण: {result.value}")
except Exception as e:
    print(f"timeout या error: {e}")
```

---

## 📚 यह भी देखें

* [symbol_info_double](./symbol_info_double.md) - double properties प्राप्त करें
* [symbol_info_integer](./symbol_info_integer.md) - integer properties प्राप्त करें
* [symbol_params_many](./symbol_params_many.md) - symbol के सभी parameters एक साथ प्राप्त करें
