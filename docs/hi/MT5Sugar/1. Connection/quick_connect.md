# MT5 cluster से तुरंत connect करें (`quick_connect`)

> **Sugar method:** cluster name से MT5 server से connect करने का सबसे आसान तरीका।

**API जानकारी:**

* **Method:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **Returns:** कोई मान नहीं (विफल होने पर exception उठाता है)
* **Layer:** HIGH (MT5Sugar)

---

## Method signature

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 इनपुट पैरामीटर

| पैरामीटर | प्रकार | आवश्यक | डिफ़ॉल्ट | विवरण |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | Yes | - | MT5 cluster का identifier (जैसे, "FxPro-MT5 Demo") |
| `timeout_seconds` | `int` | No | `30` | terminal के ready होने की प्रतीक्षा, सेकंड में |
| `**kwargs` | - | No | - | आगे के versions में connection options के लिए सुरक्षित |

---

## रिटर्न वैल्यू

| Type | विवरण |
|------|-------------|
| `None` | सफल होने पर कुछ नहीं लौटाता, विफल होने पर exception उठाता है |

**ये exceptions उठ सकते हैं:**

- MT5Account में credentials उपलब्ध न होने पर `RuntimeError`
- cluster से connection विफल होने पर `Exception`

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- cluster name का उपयोग करके MT5 server से connect करता है
- MT5Account के credentials का उपयोग करता है
- terminal के साथ connection की पुष्टि करता है
- terminal के ready होने के लिए 30 सेकंड तक प्रतीक्षा करता है
- server से session GUID अपडेट करता है

**मुख्य व्यवहार:**

- connection का सबसे सरल तरीका (केवल cluster name चाहिए)
- अंदरूनी तौर पर connect_by_server_name का उपयोग करता है
- terminal ready होने या timeout होने तक प्रतीक्षा करता है
- दोबारा connect करने या account बदलने के लिए उपयोगी

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.quick_connect()
    ↓ validates credentials
    ↓ calls
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ MT5 Terminal
    ↓ waits for terminal ready (30s timeout)
    ↓ updates session GUID
```

**Call chain:**

1. Sugar underlying MT5Account तक पहुँचता है
2. जाँचता है कि user और password attributes मौजूद हैं
3. cluster name के साथ Account.connect_by_server_name() call करता है
4. Account terminal को ConnectEx gRPC request भेजता है
5. terminal credentials की पुष्टि करके connect करता है
6. 30 सेकंड के timeout के साथ terminal_is_alive की प्रतीक्षा करता है
7. server के response से session GUID अपडेट करता है
8. सफल होने पर लौटता है, अन्यथा exception उठाता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## कब उपयोग करें

**`quick_connect()` का उपयोग करें, जब:**

- MT5 server से पहली बार connect करना हो
- connection टूटने के बाद फिर से connect करना हो
- demo और live cluster के बीच switch करना हो
- बिना जटिल configuration के सरल connection चाहिए

**इन स्थितियों में उपयोग न करें:**

- custom connection parameters चाहिए
- cluster name मालूम न हो
- non-blocking connection चाहिए

---

## 🔗 उदाहरण

### उदाहरण 1: बुनियादी connection

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # credentials के साथ account बनाएँ
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # FxPro demo cluster से connect करें
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("सफलतापूर्वक connect हो गया")

    # connection जाँचें
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"बैलेंस: ${balance}")
```

### उदाहरण 2: custom timeout के साथ connect करें

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # terminal के ready होने के लिए 60 सेकंड तक प्रतीक्षा करें
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("Connect हो गया")
```

### उदाहरण 3: विफलता पर अपने-आप फिर से connect करें

```python
import asyncio

async def connect_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    max_retries = 3
    cluster = "FxPro-MT5 Demo"

    for attempt in range(1, max_retries + 1):
        try:
            print(f"Connection का प्रयास {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("सफलतापूर्वक connect हो गया")
            break

        except Exception as e:
            print(f"प्रयास {attempt} विफल हुआ: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2, 4, 6 seconds
                print(f"{wait_time} सेकंड में फिर से प्रयास करेंगे...")
                await asyncio.sleep(wait_time)
            else:
                print("Connection के सभी प्रयास विफल हुए")
                raise

    # connection की पुष्टि करें
    if await sugar.ping():
        print("Server जवाब दे रहा है")
```

---

## आम गलतियाँ

**गलती 1: cluster name गलत होना**
```python
# ERROR: cluster name मौजूद नहीं है या उसमें typo है
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # hyphen गलत है
except Exception as e:
    print(e)  # Connection विफल हुआ
```

**समाधान:** broker द्वारा दिया गया cluster name ज्यों का त्यों इस्तेमाल करें
```python
# अपने broker के documentation से cluster name लें
await sugar.quick_connect("FxPro-MT5 Demo")  # सही
```

**गलती 2: credentials सेट न होना**
```python
# ERROR: MT5Account बिना credentials के बनाया गया
account = MT5Account(id_=uuid4())  # user/password नहीं है
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "Connect नहीं कर सकते: credentials उपलब्ध नहीं हैं"
```

**समाधान:** credentials के साथ हमेशा create() का उपयोग करें
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**गलती 3: connection विफलता को संभालना भूलना**

```python
# error-handling नहीं है
await sugar.quick_connect("FxPro-MT5 Demo")
# विफल होने पर program crash हो जाएगा
```

**समाधान:** try-except के भीतर रखें
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("Connect हो गया")
except Exception as e:
    print(f"Connection विफल हुआ: {e}")
    # त्रुटि को ठीक से संभालें
```

---

## उपयोगी सुझाव

**सुझाव 1: config में cluster name रखें**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**सुझाव 2: connect करने के बाद connection की पुष्टि करें**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# channel और server दोनों की पुष्टि करें
assert sugar.is_connected(), "Channel not connected"
assert await sugar.ping(), "Server not responding"

print("Connection पूरी तरह स्थापित है और पुष्टि हो गई है")
```

**सुझाव 3: demo और live के बीच switch करें**
```python
# demo से connect करें
await sugar.quick_connect("FxPro-MT5 Demo")
print("DEMO पर trading चल रही है")

# बाद में live पर switch करें (यदि अलग account इस्तेमाल कर रहे हों)
# ध्यान दें: live credentials के साथ नया MT5Account बनाना होगा
# quick_connect() मौजूदा credentials का उपयोग करता है
```

**सुझाव 4: automatic cleanup के लिए context का उपयोग करें**

```python
async def trade_session():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    try:
        await sugar.quick_connect("FxPro-MT5 Demo")

        # trading operations करें
        balance = await sugar.get_balance()
        print(f"बैलेंस: ${balance}")

    finally:
        # ज़रूरत पड़ने पर cleanup करें
        print("Session समाप्त हुआ")
```

---

## 📚 यह भी देखें

- [is_connected](is_connected.md) - connection की स्थिति जाँचें
- [ping](ping.md) - server की responsiveness जाँचें
