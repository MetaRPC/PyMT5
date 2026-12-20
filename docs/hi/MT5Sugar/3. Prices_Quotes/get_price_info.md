# कीमत की पूरी जानकारी लें (`get_price_info`)

> **Sugar method:** एक call में कीमत की पूरी जानकारी (BID, ASK, spread, timestamp) लौटाता है।

**API जानकारी:**

* **विधि:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **रिटर्न:** bid, ask, spread, time और symbol वाली `PriceInfo` dataclass
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 इनपुट पैरामीटर

| पैरामीटर | प्रकार | आवश्यक | डिफ़ॉल्ट | विवरण |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | नहीं | `None` | symbol का नाम (न देने पर default इस्तेमाल होता है) |

---

## रिटर्न वैल्यू

| Field | Type | विवरण |
|-------|------|-------------|
| `symbol` | `str` | symbol का नाम |
| `bid` | `float` | मौजूदा BID price (बेचने की कीमत) |
| `ask` | `float` | मौजूदा ASK price (खरीदने की कीमत) |
| `spread` | `float` | मौजूदा spread (ask - bid) |
| `time` | `datetime` | कीमत का timestamp |

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- MT5 terminal से tick का पूरा data प्राप्त करता है
- spread की अपने-आप गणना करता है
- structured PriceInfo dataclass लौटाता है
- symbol न देने पर default symbol का उपयोग करता है

**मुख्य व्यवहार:**

- symbol न दिया हो और default भी सेट न हो तो `ValueError` उठाता है
- real-time market data लौटाता है
- spread की गणना की जाती है (terminal के spread field से नहीं लिया जाता)

---

## ⚡ अंदरूनी कार्यप्रणाली

```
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

1. Sugar symbol की पुष्टि करता है (default लेता है या error उठाता है)
2. Service, Account layer के ज़रिए tick प्राप्त करता है
3. Account terminal को gRPC request भेजता है
4. Sugar गणना किए गए spread समेत result को PriceInfo dataclass में रखता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## कब उपयोग करें

**`get_price_info()` का उपयोग करें, जब:**

- timestamp के साथ कीमत का पूरा snapshot चाहिए
- price monitoring system बना रहे हों
- कीमत के data को सटीक समय के साथ log करना हो
- अलग-अलग calls की जगह structured data चाहिए

**इन स्थितियों में उपयोग न करें:**

- केवल BID या ASK चाहिए (`get_bid()` या `get_ask()` लें)
- केवल spread चाहिए (`get_spread()` लें)
- streaming updates चाहिए (इसके बजाय position profit streaming लें)

---

## 🔗 Examples

### उदाहरण 1: कीमत की बुनियादी जानकारी

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # कीमत की पूरी जानकारी लें
    price = await sugar.get_price_info()

    print(f"symbol: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"Time: {price.time}")

    await sugar.disconnect()

# Output:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# Time: 2026-02-03 14:23:15
```

### उदाहरण 2: किसी खास symbol की कीमत

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # कई symbols की कीमतें लें
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"EURUSD का spread: {eurusd.spread:.5f}")
    print(f"GBPUSD का spread: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### उदाहरण 3: कीमत log करने का system

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # हर 5 सेकंड में कीमतें log करें
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"BID: {price.bid} | "
            f"ASK: {price.ask} | "
            f"Spread: {price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```

---

## आम गलतियाँ

**गलती 1: default symbol सेट न करना**
```python
# त्रुटि: कोई symbol नहीं दिया गया
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # Raises ValueError
```

**समाधान:** symbol साफ़ तौर पर दें या default सेट करें
```python
# विकल्प 1: default सेट करें
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# विकल्प 2: symbol साफ़ तौर पर दें
price = await sugar.get_price_info("EURUSD")
```

**गलती 2: पुरानी price data इस्तेमाल करना**
```python
# Price snapshot है, अपने-आप live update नहीं होता
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # 60 सेकंड पहले की कीमत दिखाता है
```

**समाधान:** उपयोग से पहले हमेशा ताज़ा data लें
```python
# ज़रूरत पड़ने पर नया snapshot लें
price = await sugar.get_price_info()
print(price.bid)  # मौजूदा कीमत
```

---

## उपयोगी सुझाव

**सुझाव 1: Structured data for easy access**

```python
price = await sugar.get_price_info()

# सभी fields तक आसान पहुँच
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**सुझाव 2: Use for price validation**

```python
price = await sugar.get_price_info()

# जाँचें कि spread बहुत ज़्यादा तो नहीं
if price.spread > 0.0005:  # 5 pips for EURUSD
    print(f"चेतावनी: बड़ा spread मिला ({price.spread})")
```

**सुझाव 3: Combine with symbol info**

```python
# कीमत लें और account currency में गणना करें
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# सही formatting के लिए symbol के digits इस्तेमाल करें
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 यह भी देखें

- [get_bid](get_bid.md) - केवल BID price प्राप्त करें
- [get_ask](get_ask.md) - केवल ASK price प्राप्त करें
- [get_spread](get_spread.md) - केवल spread प्राप्त करें
- [wait_for_price](wait_for_price.md) — timeout तक कीमत update होने का इंतज़ार करें
