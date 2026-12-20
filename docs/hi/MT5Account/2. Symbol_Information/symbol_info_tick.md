# symbol का मौजूदा tick प्राप्त करें

> **Request:** symbol का मौजूदा tick data (bid, ask, last, volume, time) प्राप्त करें।

**API जानकारी:**

* **Low-level API:** `MT5Account.symbol_info_tick(...)` (`package/MetaRpcMT5/mt5_account.py` में परिभाषित)
* **gRPC सेवा:** `mt5_term_api.MarketInfo`
* **Proto परिभाषा:** `SymbolInfoTick` (`mt5-term-api-market-info.proto` में परिभाषित)

### RPC

* **सेवा:** `mt5_term_api.MarketInfo`
* **विधि:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **जनरेट किया गया Low-level client:** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 ज़रूरी बातें

* **यह क्या करता है।** symbol का सबसे नया tick snapshot देता है, जिसमें bid/ask prices, volume और timestamps होते हैं।
* **इसकी ज़रूरत क्यों पड़ती है।** quotes के लिए real-time price data पाने, spread की गणना करने और trade से पहले data की ताज़गी जाँचने के लिए।
* **कब इस्तेमाल करें।** एक tick query करने के लिए इसका उपयोग करें। लगातार updates के लिए streaming method `on_symbol_tick()` इस्तेमाल करें।

---

## 🎯 उद्देश्य

मौजूदा market data पाने के लिए इसका उपयोग करें:

* UI में live bid/ask prices दिखाएँ
* मौजूदा spread की गणना करें
* quote की ताज़गी (tick की उम्र) जाँचें
* आखिरी trade price और volumes प्राप्त करें
* order देने से पहले market data की पुष्टि करें
* latency जानने के लिए tick timestamps पर नज़र रखें

---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**-> [symbol_info_tick - यह कैसे काम करता है](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## Method Signature

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**Request का message:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**Reply का message:**

```protobuf
message SymbolInfoTickRequestReply {
  oneof response {
    MrpcMqlTick data = 1;
    Error error = 2;
  }
}

message MrpcMqlTick {
  int64 time = 1;
  double bid = 2;
  double ask = 3;
  double last = 4;
  uint64 volume = 5;
  int64 time_msc = 6;
  uint32 flags = 7;
  double volume_real = 8;
}
```

---

## 🔽 इनपुट

| पैरामीटर   | प्रकार                    | विवरण          |
| ----------- | ----------------------- | -------------------- |
| `symbol`    | `str` (required)        | symbol का नाम          |
| `deadline`    | `datetime` (optional)             | gRPC call की समय-सीमा (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | operation रद्द करने के लिए event |

---

## ⬆️ आउटपुट

| फ़ील्ड         | प्रकार     | Python Type | विवरण                                      |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time`        | `int64`  | `int`       | broker server के timezone में tick का समय, Unix timestamp (सेकंड)           |
| `time_utc`    | `int64`  | `int`       | उसी समय को UTC में दर्शाता `time`    |
| `bid`         | `double` | `float`     | मौजूदा सर्वोत्तम bid price                           |
| `ask`         | `double` | `float`     | मौजूदा सर्वोत्तम ask price                           |
| `last`        | `double` | `float`     | आखिरी deal price (अगर उपलब्ध हो)                  |
| `volume`      | `uint64` | `int`       | tick volume (ticks की संख्या)                    |
| `time_msc`    | `int64`  | `int`       | broker server के timezone में tick का समय (milliseconds)      |
| `time_msc_utc`| `int64`  | `int`       | उसी समय को UTC में दर्शाता `time_msc`|
| `flags`       | `uint32` | `int`       | tick flags का bitmask (MT5 tick flags)              |
| `volume_real` | `double` | `float`     | वास्तविक volume (broker उपलब्ध कराए तो)              |

**Return value:** method सभी tick data fields वाला `MrpcMqlTick` object लौटाता है।

---

## 🧩 ध्यान रखने योग्य बातें और सुझाव

* **Automatic reconnection:** `execute_with_reconnect` के ज़रिए अस्थायी gRPC errors से बचाव की built-in सुविधा।
* **Default timeout:** अगर `deadline` की value `None` है, तो method अनिश्चित समय तक (या server timeout होने तक) प्रतीक्षा करेगा।
* **Symbol synchronization:** सही data के लिए symbol का चुना हुआ और synchronized होना ज़रूरी है। bid/ask शून्य हों तो पहले `symbol_select()` और `symbol_is_synchronized()` call करें।
* **Time fields:** `time` (seconds) और `time_msc` (milliseconds), broker server के timezone के Unix timestamps हैं। उसी समय को UTC में पाने के लिए `time_utc` / `time_msc_utc` इस्तेमाल करें।
* **Spread calculation:** Spread = `ask - bid`। Mid price = `(ask + bid) / 2`।
* **Volume fields:** `volume` ticks की संख्या (uint64) है; `volume_real` वास्तविक traded volume (double) है।
* **Flags field:** यह bitmask tick में हुए बदलाव बताता है (bid, ask, last या volume में बदलाव)।
* **Freshness check:** पुराना data पहचानने के लिए `time` की तुलना मौजूदा timestamp से करें।
* **Zero values:** tick data शून्य हो तो symbol शायद synchronized या selected नहीं है।

---

## 🔗 इस्तेमाल के उदाहरण

### 1) मौजूदा Bid/Ask और spread प्राप्त करें

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# प्राप्त करें: current tick
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"symbol: EURUSD")
print(f"  Bid: {tick.bid}")
print(f"  Ask: {tick.ask}")
print(f"  Spread: {tick.ask - tick.bid}")
print(f"  मध्य मूल्य: {(tick.bid + tick.ask) / 2}")
```

### 2) जाँचें कि tick नया है या नहीं

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# प्राप्त करें: tick and check age
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"Tick की उम्र: {age_seconds} सेकंड")

    if age_seconds > 5:
        print("चेतावनी: tick data पुराना हो सकता है!")
    else:
        print("tick data ताज़ा है")
else:
    print("tick का समय उपलब्ध नहीं है")
```

### 3) tick लेने से पहले जाँचें कि symbol synchronized है

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# जाँचें: if symbol is synchronized
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"symbol {symbol} synchronized नहीं है, select कर रहे हैं...")

    # symbol को select करें
    await account.symbol_select(symbol, True)

    # प्रतीक्षा करें: for synchronization
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"सिंक की स्थिति: {sync_status.is_synchronized}")

# अब get tick
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - Bid: {tick.bid}, Ask: {tick.ask}")
```

### 4) volume की जानकारी दिखाएँ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# प्राप्त करें: tick with volume data
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"volume की जानकारी:")
print(f"  Tick volume (गिनती): {tick.volume}")
print(f"  वास्तविक volume: {tick.volume_real}")
print(f"  आखिरी trade price: {tick.last}")
```

### 5) timestamps को पढ़ने योग्य format में बदलें

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# प्राप्त करें: tick
tick = await account.symbol_info_tick(symbol="GBPUSD")

# timestamps को convert करें
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"Tick का समय: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"Tick का समय (ms): {time_msc_dt.isoformat()}")
    print(f"Milliseconds की precision: {tick.time_msc_utc % 1000}ms")
```

### 6) timeout के साथ tick प्राप्त करें

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# बनाएँ: cancellation event
cancel_event = asyncio.Event()

# deadline तय करें
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"Tick मिल गया: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"Timeout या error: {e}")
```

### 7) trading से पहले tick data की पुष्टि करें

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """जाँचें कि tick data trading के लिए ताज़ा और सही है"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # जाँचें: bid/ask are non-zero
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"कीमतें अमान्य हैं: bid={tick.bid}, ask={tick.ask}")
            return False

        # जाँचें: spread is reasonable (not zero, not too wide)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Spread अमान्य है: {spread}")
            return False

        # जाँचें: tick freshness (less than 10 seconds old)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick बहुत पुराना है: {age} सेकंड")
                return False

        print(f"Tick की जाँच सफल रही")
        return True

    except Exception as e:
        print(f"जाँच के दौरान error: {e}")
        return False

# इस्तेमाल:
if await validate_tick(account, "EURUSD"):
    print("order देने के लिए तैयार")
else:
    print("Tick की जाँच विफल रही, trade नहीं कर सकते")
```

---

## 📚 यह भी देखें

* [symbol_is_synchronized](./symbol_is_synchronized.md) - symbol synchronization status जाँचें
* [symbol_select](./symbol_select.md) - Market Watch में symbol चुनें/हटाएँ
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) - real-time tick updates subscribe करें
* [symbol_info_double](./symbol_info_double.md) - symbol की double प्रॉपर्टी प्राप्त करें
