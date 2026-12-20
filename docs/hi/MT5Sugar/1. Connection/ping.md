# MT5 server को ping करें (`ping`)

> **Sugar method:** हल्की request भेजकर server की responsiveness जाँचता है।

**API जानकारी:**

* **Method:** `sugar.ping(timeout: float = 5.0)`
* **Returns:** server जवाब दे तो `True`, अन्यथा `False`
* **Layer:** HIGH (MT5Sugar)

---

## Method signature

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 इनपुट पैरामीटर

| पैरामीटर | प्रकार | आवश्यक | डिफ़ॉल्ट | विवरण |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | No | `5.0` | ping प्रयास के लिए timeout, सेकंड में |

---

## रिटर्न वैल्यू

| Type | विवरण |
|------|-------------|
| `bool` | timeout के भीतर server जवाब दे तो `True`, अन्यथा `False` |

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- MT5 server को हल्की request भेजता है
- तय timeout अवधि तक जवाब की प्रतीक्षा करता है
- केवल channel state नहीं, server की वास्तविक health जाँचता है
- timeout या किसी error पर False लौटाता है

**मुख्य व्यवहार:**

- ping request के रूप में get_symbols_total() का उपयोग करता है
- default timeout 5 सेकंड है
- TimeoutError और सभी exceptions को संभालता है
- किसी state में बदलाव नहीं करता

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.ping()
    ↓ wraps with asyncio.timeout
MT5Service.get_symbols_total(selected_only=True)
    ↓ calls
MT5Account.symbols_total()
    ↓ gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ MT5 Terminal
```

**Call chain:**

1. Sugar request को asyncio.timeout context में wrap करता है
2. selected_only=True के साथ Service.get_symbols_total() call करता है
3. Service request को Account.symbols_total() तक पहुँचाता है
4. Account terminal को gRPC request भेजता है
5. timeout के भीतर जवाब मिलने पर True लौटाता है
6. timeout या exception होने पर False लौटाता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## कब उपयोग करें

**`ping()` का उपयोग करें, जब:**

- server की वास्तविक responsiveness जाँचनी हो
- timeout के बाद connection की पुष्टि करनी हो
- monitoring systems में health check करना हो
- महत्वपूर्ण operations से पहले जाँच करनी हो

**इन स्थितियों में उपयोग न करें:**

- केवल channel state चाहिए (`is_connected()` का उपयोग करें)
- सीधे operations करने हों (पहले ping करना ज़रूरी नहीं)
- बहुत बार जाँच करनी हो (इससे अतिरिक्त overhead होगा)

---

## 🔗 उदाहरण

### उदाहरण 1: server को बुनियादी ping

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def test_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # server को ping करें
    responsive = await sugar.ping()

    if responsive:
        print("Server जवाब दे रहा है")
    else:
        print("Server जवाब नहीं दे रहा है")

# Output:
# Server is responsive
```

### उदाहरण 2: custom timeout के साथ ping

```python
async def quick_ping():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 2 सेकंड के timeout के साथ तेज़ ping
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("Server ने 2 सेकंड के भीतर जवाब दिया")
    else:
        print("Server धीमा है या जवाब नहीं दे रहा है")
```

### उदाहरण 3: connection health monitor

```python
import asyncio

async def health_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    consecutive_failures = 0
    max_failures = 3

    while True:
        # channel और server दोनों जाँचें
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("Health: ठीक है")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"Health: विफल ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("फिर से connect कर रहे हैं...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## आम गलतियाँ

**गलती 1: हर operation से पहले ping करना**
```python
# BAD: हर operation से पहले ping करना
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # इससे बहुत overhead बढ़ता है!
```

**समाधान:** हर operation से पहले नहीं, समय-समय पर ping करें
```python
# शुरुआत में एक बार ping करें
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# इसके बाद ping किए बिना operations करें
for _ in range(100):
    balance = await sugar.get_balance()
```

**गलती 2: बहुत छोटा timeout रखना**
```python
# ERROR: 0.1 सेकंड का timeout बहुत छोटा है
responsive = await sugar.ping(timeout=0.1)
# अच्छा connection होने पर भी विफल हो सकता है
```

**समाधान:** उचित timeout (2–5 सेकंड) रखें
```python
# network round-trip के लिए पर्याप्त समय दें
responsive = await sugar.ping(timeout=3.0)
```

**गलती 3: False नतीजे को संभालना भूलना**
```python
# ping विफल होने पर कोई कार्रवाई नहीं
if not await sugar.ping():
    pass  # अब क्या करें?
```

**समाधान:** recovery logic लागू करें
```python
if not await sugar.ping():
    print("Ping विफल — फिर से connect करने की कोशिश")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"फिर से connection विफल: {e}")
```

---

## उपयोगी सुझाव

**सुझाव 1: पूरी जाँच के लिए is_connected के साथ इस्तेमाल करें**

```python
# connection की पूरी जाँच
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # channel की तेज़ जाँच
    server_ok = await sugar.ping()     # server की वास्तविक जाँच

    return channel_ok and server_ok

# महत्वपूर्ण operations से पहले उपयोग करें
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**सुझाव 2: timeout को क्रमशः बढ़ाकर आज़माएँ**
```python
# पहले छोटा, फिर बड़ा timeout आज़माएँ
async def smart_ping(sugar):
    # पहला तेज़ प्रयास (1 सेकंड)
    if await sugar.ping(timeout=1.0):
        return True

    # दूसरा, धीमा प्रयास (5 सेकंड)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**सुझाव 3: ping latency log करें**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # मिलीसेकंड

    if responsive:
        print(f"Ping: {latency:.1f} मिलीसेकंड")
    else:
        print("Ping: समय समाप्त")

    return responsive
```

---

## 📚 यह भी देखें

- [is_connected](is_connected.md) - channel state जाँचें
- [quick_connect](quick_connect.md) - MT5 cluster से connect करें
