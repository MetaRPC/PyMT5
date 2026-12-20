# symbol की integer प्रॉपर्टी प्राप्त करें

> **अनुरोध:** symbol की किसी integer property का मान प्राप्त करें।

**API जानकारी:**

* **Low-level API:** `MT5Account.symbol_info_integer(...)` (`package/MetaRpcMT5/mt5_account.py` में परिभाषित)
* **gRPC सेवा:** `mt5_term_api.MarketInfo`
* **Proto परिभाषा:** `SymbolInfoInteger` (`mt5-term-api-market-info.proto` में परिभाषित)

### RPC

* **सेवा:** `mt5_term_api.MarketInfo`
* **विधि:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **जनरेट किया गया Low-level client:** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 ज़रूरी बातें

* **यह क्या करता है।** symbol की कोई एक integer property (DIGITS, SPREAD, TRADE_MODE आदि) प्राप्त करता है।
* **इसकी ज़रूरत क्यों पड़ती है।** symbol की पूरी जानकारी लिए बिना कोई खास integer property प्राप्त करें।
* **कब इस्तेमाल करें।** कई properties चाहिए हों तो `symbol_params_many()` इस्तेमाल करें; सिर्फ एक चाहिए तो यह method चुनें।

---

## 🎯 उद्देश्य

symbol की कोई खास integer property पाने के लिए इसका इस्तेमाल करें:

* symbol के digits (दशमलव स्थान) प्राप्त करें
* मौजूदा spread को points में जाँचें
* trading और execution modes देखें
* timestamps (शुरू होने का समय, expiration) प्राप्त करें
* volume parameters जाँचें
* trade stops और freeze levels प्राप्त करें
* swap rollover settings देखें
* order और filling modes पर नज़र रखें

---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**-> [symbol_info_integer - यह कैसे काम करता है](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## Method signature

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**अनुरोध का message:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**उत्तर का message:**

```protobuf
message SymbolInfoIntegerReply {
  oneof response {
    SymbolInfoIntegerData data = 1;
    Error error = 2;
  }
}

message SymbolInfoIntegerData {
  int64 value = 1;
}
```

---

## 🔽 इनपुट

| पैरामीटर   | प्रकार                              | विवरण                               |
| ----------- | --------------------------------- | ----------------------------------------- |
| `symbol`    | `str` (required)                  | symbol का नाम                               |
| `property`  | `SymbolInfoIntegerProperty` (enum) | प्राप्त की जाने वाली प्रॉपर्टी (DIGITS, SPREAD आदि) |
| `deadline`    | `datetime` (optional)             | gRPC call की समय-सीमा (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | operation रद्द करने के लिए event |

---

## ⬆️ आउटपुट

| फ़ील्ड   | प्रकार    | Python Type | विवरण                        |
| ------- | ------- | ----------- | ---------------------------------- |
| `value` | `int64` | `int`       | प्रॉपर्टी का integer मान  |

**लौटाया गया मान:** method `value` field वाला `SymbolInfoIntegerData` object लौटाता है, जिसमें अनुरोधित प्रॉपर्टी का मान होता है।

---

## 🧱 संबंधित enum (proto से)

> **ध्यान दें:** Python code में market_info module से enum का पूरा path इस्तेमाल करें।

### `SymbolInfoIntegerProperty`

`mt5-term-api-market-info.proto` में परिभाषित।

### symbol की स्थिति और प्रदर्शन

| Constant | Value | विवरण |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | symbol के मौजूद होने का flag |
| `SYMBOL_SELECT` | 7 | Market Watch में चुना गया symbol |
| `SYMBOL_VISIBLE` | 8 | Market Watch में दिखाई देने वाला symbol |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | subscription में देरी |
| `SYMBOL_CUSTOM` | 3 | custom symbol का flag |
| `SYMBOL_BACKGROUND_COLOR` | 4 | background का रंग |
| `SYMBOL_CHART_MODE` | 5 | chart mode |

### वर्गीकरण

| Constant | Value | विवरण |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | sector |
| `SYMBOL_INDUSTRY` | 2 | industry |

### समय और precision

| Constant | Value | विवरण |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | आखिरी quote का समय |
| `SYMBOL_TIME_MSC` | 16 | आखिरी quote का समय, milliseconds में |
| `SYMBOL_DIGITS` | 17 | दशमलव के बाद के digits |
| `SYMBOL_START_TIME` | 23 | symbol शुरू होने का समय |
| `SYMBOL_EXPIRATION_TIME` | 24 | symbol की expiration का समय |

### spread और volume

| Constant | Value | विवरण |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | points में spread का मान |
| `SYMBOL_SPREAD_FLOAT` | 18 | floating spread का flag |
| `SYMBOL_VOLUME` | 12 | आखिरी deal का volume |
| `SYMBOL_VOLUMEHIGH` | 13 | दिन का अधिकतम volume |
| `SYMBOL_VOLUMELOW` | 14 | दिन का न्यूनतम volume |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | DOM में दिखने वाली requests की अधिकतम संख्या |

### session का data

| Constant | Value | विवरण |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | मौजूदा session में deals की संख्या |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | buy orders की संख्या |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | sell orders की संख्या |

### trading संबंधी properties

| Constant | Value | विवरण |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | contract price की गणना का mode |
| `SYMBOL_TRADE_MODE` | 22 | symbol के लिए अनुमत trading mode |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | stops की न्यूनतम दूरी |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | trading operations को freeze करने की दूरी |
| `SYMBOL_TRADE_EXEMODE` | 27 | deal के execution का mode |

### order और expiration modes

| Constant | Value | विवरण |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | अनुमत expiration modes के flags |
| `SYMBOL_FILLING_MODE` | 32 | अनुमत filling modes के flags |
| `SYMBOL_ORDER_MODE` | 33 | अनुमत order types के flags |
| `SYMBOL_ORDER_GTC_MODE` | 34 | GTC mode में pending orders की expiration |

### swap और margin

| Constant | Value | विवरण |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | swap calculate करने का तरीका |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | वह weekday जिस दिन 3 दिन का swap लिया जाता है |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | बड़े leg के आधार पर hedged margin की गणना |

### विकल्प

| Constant | Value | विवरण |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | option का type |
| `SYMBOL_OPTION_RIGHT` | 36 | option का प्रकार (Call/Put) |

**Python में इस्तेमाल:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# symbol के digits प्राप्त करें
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"digits: {digits_data.value}")

# spread जाँचें
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"spread: {spread_data.value} points")
```

---

## 🧩 ध्यान रखने योग्य बातें और सुझाव

* **Automatic reconnection:** अस्थायी gRPC error आने पर method `execute_with_reconnect` के ज़रिए अपने आप फिर से connect करने की कोशिश करता है।
* **Default timeout:** अगर `deadline` की value `None` है, तो method response आने तक या server timeout होने तक प्रतीक्षा करेगा।
* **मान प्राप्त करना:** लौटाए गए `SymbolInfoIntegerData` object के `.value` field में integer मान होता है।
* **Trading modes:** mode से जुड़ी properties integer flags लौटाती हैं। इन flags का अर्थ जानने के लिए MT5 documentation देखें।
* **Timestamps:** TIME और TIME_MSC प्रॉपर्टी Unix timestamps (seconds या milliseconds) लौटाती हैं।
* **Spread units:** SYMBOL_SPREAD spread को points में लौटाता है, pips में नहीं।
* **Boolean flags:** SYMBOL_EXIST, SYMBOL_SELECT और SYMBOL_VISIBLE जैसी प्रॉपर्टी 0 या 1 लौटाती हैं।

---

## 🔗 इस्तेमाल के उदाहरण

### 1) symbol के digits और spread प्राप्त करें

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# प्राप्त करें: digits (decimal places)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"digits: {result.value}")  # Output: digits: 5

# प्राप्त करें: spread in points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"spread: {spread_result.value} points")  # Output: spread: 10 points
```

### 2) जाँचें कि symbol Market Watch में चुना गया है या नहीं

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("symbol Market Watch में मौजूद है")
else:
    print("symbol Market Watch में मौजूद नहीं है")
```

### 3) trade mode प्राप्त करें

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# trade mode के मानों को उनके नामों से जोड़ें
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"trade mode: {mode_name} (मान: {result.value})")
```

### 4) आखिरी quote का timestamp प्राप्त करें

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# seconds में timestamp प्राप्त करें
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# datetime में बदलें
quote_time = datetime.utcfromtimestamp(result.value)
print(f"आखिरी quote का समय: {quote_time}")

# या milliseconds वाला timestamp प्राप्त करें
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"आखिरी quote का समय (ms precision): {quote_time_msc}")
```

### 5) order भेजने से पहले stops level जाँचें

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"न्यूनतम stops level: {stops_level} points")
print(f"SL/TP मौजूदा कीमत से कम-से-कम {stops_level} points दूर होने चाहिए")
```

### 6) freeze level प्राप्त करें

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"freeze level: {freeze_level} points")
    print(f"कीमत {freeze_level} points की सीमा में हो तो orders modify नहीं किए जा सकते")
else:
    print("कोई freeze level तय नहीं है")
```

### 7) अनुमत order types जाँचें

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE एक bitfield है
order_flags = result.value

# खास order types जाँचें (उदाहरण के लिए flag values)
if order_flags & 1:
    print("market orders की अनुमति है")
if order_flags & 2:
    print("limit orders की अनुमति है")
if order_flags & 4:
    print("stop orders की अनुमति है")
if order_flags & 8:
    print("Stop limit orders की अनुमति है")
```

---

## 📚 यह भी देखें

* [symbol_info_double](./symbol_info_double.md) - double properties प्राप्त करें
* [symbol_info_string](./symbol_info_string.md) - string properties प्राप्त करें
* [symbol_params_many](./symbol_params_many.md) - symbol के सभी parameters एक साथ प्राप्त करें
