# कीमत update होने की प्रतीक्षा करें (`wait_for_price`)

> **Sugar method:** तय किए जा सकने वाले timeout तक कीमत के valid update की प्रतीक्षा करता है।

**API जानकारी:**

* **विधि:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **रिटर्न:** कीमत मिलने पर `PriceInfo` dataclass
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 इनपुट पैरामीटर

| पैरामीटर | प्रकार | आवश्यक | डिफ़ॉल्ट | विवरण |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | No | `None` | symbol का नाम (न देने पर default उपयोग होता है) |
| `timeout` | `float` | No | `5.0` | अधिकतम प्रतीक्षा समय, सेकंड में |

---

## रिटर्न वैल्यू

| Field | Type | विवरण |
|-------|------|-------------|
| `symbol` | `str` | Symbol name |
| `bid` | `float` | मौजूदा BID price (बेचने की कीमत) |
| `ask` | `float` | मौजूदा ASK price (खरीदने की कीमत) |
| `spread` | `float` | मौजूदा spread (ask - bid) |
| `time` | `datetime` | Price timestamp |

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- timeout अवधि के भीतर कीमत पाने की कोशिश करता है
- समय-सीमा लागू करने के लिए asyncio.timeout का उपयोग करता है
- समय पर कीमत न मिलने पर TimeoutError उठाता है
- सफल होने पर PriceInfo लौटाता है

**मुख्य व्यवहार:**

- symbol न दिया हो और default भी सेट न हो तो `ValueError` उठाता है
- कीमत मिलने से पहले timeout पूरा हो जाए तो `TimeoutError` उठाता है
- default timeout 5 सेकंड है
- अंदरूनी तौर पर `get_price_info()` call करता है

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.wait_for_price()
    ↓ wraps with timeout
MT5Sugar.get_price_info()
    ↓ calls
MT5Service.get_symbol_tick()
    ↓ calls
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Call chain:**

1. Sugar, get_price_info() को asyncio.timeout context में wrap करता है
2. timeout के भीतर कीमत मिल जाए तो PriceInfo लौटाता है
3. timeout पूरा होने पर कारण बताने वाले message के साथ TimeoutError उठाता है
4. timeout mechanism अनिश्चित समय तक अटकने से रोकता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- `get_price_info()` को अंदरूनी call: `src/pymt5/mt5_sugar.py:530`

---

## कब उपयोग करें

**`wait_for_price()` का उपयोग करें, जब:**

- startup के समय market connection की पुष्टि करनी हो
- जाँचना हो कि symbol के live quotes आ रहे हैं
- तय timeout के भीतर कीमत चाहिए
- भरोसेमंद startup sequence बना रहे हों

**इन स्थितियों में उपयोग न करें:**

- market खुला है और सिर्फ कीमत चाहिए (`get_price_info()` लें)
- streaming updates चाहिए (position profit streaming लें)
- timeout ज़रूरी नहीं है (`get_price_info()` लें)

---

## 🔗 Examples

### उदाहरण 1: सुरक्षित connection startup

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # valid price के लिए 10 सेकंड तक प्रतीक्षा करें
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"Connection की पुष्टि हुई! BID: {price.bid}")

    except TimeoutError as e:
        print(f"कीमत नहीं मिली: {e}")
        await sugar.disconnect()
        return

    # trading logic जारी रखें
    await sugar.disconnect()
```

### उदाहरण 2: कई symbols की पुष्टि

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}: ठीक (BID: {price.bid})")

        except TimeoutError:
            print(f"{symbol}: कोई quote उपलब्ध नहीं")

    await sugar.disconnect()
```

### उदाहरण 3: बढ़ते अंतराल के साथ retry

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"इस प्रयास में सफलता: {attempt + 1}")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"प्रयास {attempt + 1} विफल, फिर कोशिश करेंगे...")
            timeout *= 2  # Exponential backoff

            if attempt == max_attempts - 1:
                print("सभी प्रयास विफल हुए")

    await sugar.disconnect()
```

---

## आम गलतियाँ

**गलती 1: बहुत छोटा timeout रखना**
```python
# त्रुटि: धीमे connections के लिए timeout बहुत छोटा है
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # सही connection होने पर भी विफल हो सकता है
    pass
```

**समाधान:** उचित timeout (5–10 सेकंड) रखें
```python
# network और terminal को पर्याप्त समय दें
price = await sugar.wait_for_price(timeout=10.0)
```

**गलती 2: market बंद होने पर उपयोग करना**
```python
# Market बंद है, इसलिए हर बार timeout होगा
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # weekend या छुट्टियों में यह अपेक्षित है
    pass
```

**समाधान:** पहले market hours जाँचें या timeout को ठीक से संभालें
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("Market बंद हो सकता है या symbol उपलब्ध नहीं है")
```

**गलती 3: TimeoutError न संभालना**
```python
# त्रुटि: exception न संभालने पर program crash हो जाएगा
price = await sugar.wait_for_price(timeout=3.0)  # May raise!
```

**समाधान:** हमेशा try-except में रखें
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # timeout को ठीक से संभालें
    logger.error(f"Price timeout: {e}")
```

---

## उपयोगी सुझाव

**सुझाव 1: Validate connection after connect**
```python
await sugar.quick_connect("YourBroker-Demo")

# पुष्टि करें कि connection पूरी तरह काम कर रहा है
try:
    await sugar.wait_for_price(timeout=10.0)
    print("Connection तैयार है")
except TimeoutError:
    print("Connection स्थापित है, लेकिन market data नहीं मिल रहा")
```

**सुझाव 2: Use for market hours detection**
```python
# Market उपलब्ध है या नहीं, जल्दी जाँचें
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"बाज़ार {'खुला' if market_खुला else 'बंद'}")
```

**सुझाव 3: Combine with symbol selection**
```python
# पुष्टि करें कि symbol चुना गया है और उसके quotes आ रहे हैं
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# पुष्टि के लिए कीमत का इंतज़ार करें कि selection सफल हुआ
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol} चुना गया है और quotes मिल रहे हैं")
except TimeoutError:
    print(f"{symbol} selection विफल हुआ या quotes नहीं हैं")
```

---

## 📚 यह भी देखें

- [get_price_info](get_price_info.md) — timeout के बिना कीमत लें
- [get_bid](get_bid.md) - केवल BID price प्राप्त करें
- [get_ask](get_ask.md) - केवल ASK price प्राप्त करें
- [get_spread](get_spread.md) - केवल spread प्राप्त करें
