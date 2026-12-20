# कनेक्शन की स्थिति जाँचें (`is_connected`)

> **Sugar method:** जाँचता है कि MT5 server से gRPC connection सक्रिय है या नहीं।

**API जानकारी:**

* **Method:** `sugar.is_connected()`
* **Returns:** connection होने पर `True`, अन्यथा `False`
* **Layer:** HIGH (MT5Sugar)
* **Type:** synchronous method (इसमें async/await नहीं होता)

---

## Method signature

```python
def is_connected(self) -> bool
```

---

## 🔽 इनपुट पैरामीटर

कोई नहीं

---

## रिटर्न वैल्यू

| Type | विवरण |
|------|-------------|
| `bool` | gRPC channel READY या IDLE होने पर `True`, अन्यथा `False` |

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- gRPC channel की connectivity state जाँचता है
- READY या IDLE state होने पर True लौटाता है
- channel उपलब्ध न होने या error state में होने पर False लौटाता है
- connection स्थापित करने की कोशिश नहीं करता (non-blocking जाँच)

**मुख्य व्यवहार:**

- Synchronous method (await की ज़रूरत नहीं)
- कभी भी सुरक्षित रूप से call किया जा सकता है (exceptions को संभालता है)
- connection state में बदलाव नहीं करता
- किसी भी exception पर False लौटाता है

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.is_connected()
    ↓ accesses
MT5Service.get_account()
    ↓ checks channel state
grpc.Channel.get_state(try_to_connect=False)
    ↓ returns
ChannelConnectivity enum (READY/IDLE/...)
```

**Call chain:**

1. Sugar, service से underlying MT5Account तक पहुँचता है
2. जाँचता है कि account में channel attribute है या नहीं
3. try_to_connect=False के साथ channel.get_state() call करता है
4. state की तुलना READY या IDLE से करता है
5. connection होने पर True, अन्यथा False लौटाता है
6. सभी exceptions संभालकर False लौटाता है

**संबंधित फ़ाइलें:**
- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## कब उपयोग करें

**`is_connected()` का उपयोग करें, जब:**

- किसी operation से पहले connection जाँचना हो
- connection health monitoring लागू करनी हो
- महत्वपूर्ण operations से पहले state की पुष्टि करनी हो
- connection retry logic बनानी हो

**इन स्थितियों में उपयोग न करें:**

- server को ping करना हो (`ping()` का उपयोग करें)
- server की वास्तविक responsiveness जाँचनी हो
- connection स्थापित करना हो (`quick_connect()` का उपयोग करें)

---

## 🔗 उदाहरण

### उदाहरण 1: बुनियादी connection जाँच

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# MT5Sugar instance बनाएँ
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# connection जाँचें (await की ज़रूरत नहीं — यह synchronous है)
if sugar.is_connected():
    print("MT5 server से connection स्थापित है")
else:
    print("Connection नहीं है")

# Output:
# Connected to MT5 server
```

### उदाहरण 2: शर्त के आधार पर operations

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # पहले connection स्थापित करें
    await sugar.quick_connect("FxPro-MT5 Demo")

    # operation से पहले जाँचें
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"बैलेंस: ${balance}")
    else:
        print("Balance नहीं मिल सकता — connection नहीं है")
```

### उदाहरण 3: connection monitoring loop

```python
import asyncio

async def monitor_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # हर 10 सेकंड में connection monitor करें
    while True:
        if sugar.is_connected():
            print("Connection ठीक है")
        else:
            print("Connection टूट गया — फिर से connect कर रहे हैं...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## आम गलतियाँ

**गलती 1: इसे ping समझ लेना**
```python
# is_connected() केवल channel state जाँचता है, server की health नहीं
if sugar.is_connected():
    # channel खुला है, लेकिन server जवाब न भी दे
    pass
```

**समाधान:** server की वास्तविक health जाँचने के लिए ping() का उपयोग करें
```python
# channel state जाँचें
channel_ok = sugar.is_connected()

# server की responsiveness जाँचें
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("Connection पूरी तरह स्थापित है और server जवाब दे रहा है")
```

**गलती 2: await का उपयोग करना (यह synchronous है)**
```python
# ERROR: is_connected() async नहीं है
connected = await sugar.is_connected()  # SyntaxError
```

**समाधान:** इसे await के बिना call करें
```python
# सही तरीका: synchronous call
connected = sugar.is_connected()
```

**गलती 3: False को स्थायी विफलता मान लेना**
```python
if not sugar.is_connected():
    print("Connection स्थायी रूप से टूट गया")
    # यह ज़रूरी नहीं कि ऐसा ही हो — connection अभी initialize हो रहा हो सकता है
```

**समाधान:** इसे retry logic के साथ इस्तेमाल करें
```python
if not sugar.is_connected():
    print("Connection नहीं है — connect करने की कोशिश कर रहे हैं")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## उपयोगी सुझाव

**सुझाव 1: operation से पहले तुरंत जाँच**
```python
# महत्वपूर्ण operations से पहले जाँचें
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# अब operations करें
balance = await sugar.get_balance()
```

**सुझाव 2: debugging के लिए assertion में उपयोग करें**
```python
# tests में connection सुनिश्चित करें
assert sugar.is_connected(), "Must be connected before test"

# test operations चलाएँ
await sugar.buy_market(volume=0.01)
```

**सुझाव 3: connection state में बदलाव log करें**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("Connection फिर से स्थापित हो गया")
        else:
            print("Connection टूट गया")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 यह भी देखें

- [ping](ping.md) - server की responsiveness जाँचें
- [quick_connect](quick_connect.md) - MT5 cluster से connect करें
