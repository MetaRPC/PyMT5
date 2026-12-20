# खाते की string प्रॉपर्टी प्राप्त करना

> **अनुरोध:** property ID के ज़रिए **MT5** terminal से खाते की कोई खास string प्रॉपर्टी प्राप्त करें।

**API जानकारी:**

* **Low-level API:** `MT5Account.account_info_string(...)` (`package/MetaRpcMT5/mt5_account.py` में परिभाषित)
* **gRPC सेवा:** `mt5_term_api.AccountInformation`
* **Proto परिभाषा:** `AccountInfoString` (`mt5-term-api-account-information.proto` में परिभाषित)

### RPC

* **सेवा:** `mt5_term_api.AccountInformation`
* **विधि:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **जनरेट किया गया Low-level client:** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 ज़रूरी बातें

* **यह क्या करता है।** ID के ज़रिए खाते की खास string प्रॉपर्टी (name, server, currency, company) प्राप्त करता है।
* **इसकी ज़रूरत क्यों पड़ती है।** पूरी जानकारी लिए बिना खाते की text properties प्राप्त करें। यह logging और configuration में काम आता है।
* **कब इस्तेमाल करें।** कई प्रॉपर्टी चाहिए हों तो `account_summary()` इस्तेमाल करें; सिर्फ एक चाहिए तो यह method इस्तेमाल करें।

---

## 🎯 उद्देश्य

खाते की कोई खास string प्रॉपर्टी चाहिए हो तो इसका इस्तेमाल करें:

* खाते के मालिक का नाम प्राप्त करें
* ट्रेडिंग server का नाम प्राप्त करें
* खाते की मुद्रा प्राप्त करें (USD, EUR आदि)
* broker/company का नाम प्राप्त करें
* server connection की पुष्टि करें
* खाते की जानकारी log करें

---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**-> [account_info_string - यह कैसे काम करता है](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## मेथड सिग्नेचर

```python
async def account_info_string(
    self,
    property_id: account_info_pb2.AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**Request message:**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**Reply message:**

```protobuf
message AccountInfoStringReply {
  oneof response {
    AccountInfoStringData data = 1;
    Error error = 2;
  }
}

message AccountInfoStringData {
  string requested_value = 1;
}
```

---

## 🔽 इनपुट

| पैरामीटर     | प्रकार                              | विवरण                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | कौन-सी property प्राप्त करनी है, यह बताने वाला ID |
| `deadline`    | `datetime` (optional)             | gRPC call की समय-सीमा (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | operation cancel करने के लिए event                           |

**Deadline के विकल्प:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Deadline के साथ (अनुशंसित)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. cancellation event के साथ
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. बिना deadline के (कॉन्फ़िगर होने पर default timeout इस्तेमाल होगा)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ आउटपुट

| फ़ील्ड             | प्रकार     | Python प्रकार | विवरण                                      |
| ----------------- | -------- | ----------- | ------------------------------------------------ |
| `requested_value` | `string` | `str`       | अनुरोधित account property का मान      |

**लौटाया गया मान:** method `AccountInfoStringData.requested_value` से प्राप्त `str` लौटाता है।

---

## 🧱 संबंधित enum (proto से)

> **ध्यान दें:** Python code में type safety और स्पष्टता के लिए enum class का पूरा path इस्तेमाल करें:
>
> **अनुशंसित:** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **यह भी मान्य है:** `account_info_pb2.ACCOUNT_CURRENCY` (direct access)
>
> बेहतर IDE support और अलग-अलग property types के बीच भ्रम से बचने के लिए **पूरा रूप** इस्तेमाल करने की सलाह देते हैं।

### `AccountInfoStringPropertyType`

`mt5-term-api-account-information.proto` में परिभाषित।

| Constant | Value | विवरण |
|----------|-------|-------------|
| `ACCOUNT_NAME` | 0 | ग्राहक का नाम |
| `ACCOUNT_SERVER` | 1 | ट्रेडिंग server का नाम |
| `ACCOUNT_CURRENCY` | 2 | खाते की मुद्रा (USD, EUR आदि) |
| `ACCOUNT_COMPANY` | 3 | खाते की सेवा देने वाली कंपनी का नाम |

**Python में इस्तेमाल:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# अनुशंसित: enum class का पूरा path इस्तेमाल करें
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# यह भी मान्य है: सीधे access करें (हालाँकि कम स्पष्ट है)
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 ध्यान रखने योग्य बातें और सुझाव

* **account_summary को प्राथमिकता दें:** कई प्रॉपर्टी चाहिए हों तो बार-बार round-trip से बचने के लिए `account_summary()` इस्तेमाल करें।
* **Connection ज़रूरी है:** इस method को इस्तेमाल करने से पहले `connect_by_host_port()` या `connect_by_server_name()` call करना ज़रूरी है।
* **Currency का format:** मुद्रा 3-अक्षरों वाले code (USD, EUR, GBP आदि) के रूप में लौटती है।

---

## 🔗 इस्तेमाल के उदाहरण

### 1) खाते की currency प्राप्त करें

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # account instance बनाएँ
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # पहले connect करें
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # deadline तय करें
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # प्राप्त करें: currency
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"खाते की मुद्रा: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) खाते के मालिक का नाम प्राप्त करें

```python
async def get_account_name(account: MT5Account) -> str:
    """खाते के मालिक का नाम प्राप्त करें"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# इस्तेमाल:
name = await get_account_name(account)
print(f"खाते का नाम: {name}")
```

### 3) ट्रेडिंग server का नाम प्राप्त करें

```python
async def get_server_name(account: MT5Account) -> str:
    """ट्रेडिंग server का नाम प्राप्त करें"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# इस्तेमाल:
server = await get_server_name(account)
print(f"ट्रेडिंग server: {server}")
```

### 4) broker/company का नाम प्राप्त करें

```python
async def get_broker_name(account: MT5Account) -> str:
    """broker/company का नाम प्राप्त करें"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# इस्तेमाल:
broker = await get_broker_name(account)
print(f"Broker का नाम: {broker}")
```

### 5) खाते की जानकारी log करें

```python
async def log_account_details(account: MT5Account):
    """खाते की सभी string प्रॉपर्टी log करें"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # खाते की सभी string प्रॉपर्टी प्राप्त करें
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    # जानकारी log करें
    print(f"=" * 50)
    print(f"खाते की जानकारी:")
    print(f"  मालिक: {name}")
    print(f"  server: {server}")
    print(f"  मुद्रा: {currency}")
    print(f"  broker: {company}")
    print(f"=" * 50)

# इस्तेमाल:
await log_account_details(account)
```

### 6) server connection की पुष्टि करें

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    पुष्टि करें कि expected server से connection है।

    Args:
        account: MT5Account instance
        expected_server: अपेक्षित server का नाम

    Returns:
        सही server से connection होने पर True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] {server} से connection है, जबकि {expected_server} अपेक्षित था")
        return False

    print(f"[OK] पुष्टि हुई: {server} से connection है")
    return True

# इस्तेमाल:
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("गलत server!")
```

### 7) मुद्रा के अनुसार राशि format करें

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    खाते की मुद्रा के symbol के साथ balance format करें।

    Args:
        account: MT5Account instance
        balance: balance की राशि

    Returns:
        format की गई balance string
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # currency codes को symbols में बदलें
    currency_symbols = {
        "USD": "$",
        "EUR": "EUR",
        "GBP": "GBP",
        "JPY": "JPY",
        "CHF": "CHF",
        "AUD": "A$",
        "CAD": "C$"
    }

    symbol = currency_symbols.get(currency, currency + " ")

    # currency के अनुसार format करें
    if currency == "JPY":
        # JPY में दशमलव के अंक नहीं होते
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# इस्तेमाल:
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"खाते का balance: {formatted}")  # Output: balance: $10000.50
```

### 8) session header बनाएँ

```python
from dataclasses import dataclass
from datetime import datetime, timezone

@dataclass
class SessionInfo:
    timestamp: str
    account_name: str
    broker: str
    server: str
    currency: str

async def get_session_info(account: MT5Account) -> SessionInfo:
    """logging के लिए session की पूरी जानकारी प्राप्त करें"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # खाते की सभी string प्रॉपर्टी प्राप्त करें
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    return SessionInfo(
        timestamp=datetime.now().isoformat(),
        account_name=name,
        broker=company,
        server=server,
        currency=currency
    )

# इस्तेमाल:
session = await get_session_info(account)
print(f"session शुरू हुआ: {session.timestamp}")
print(f"खाता: {session.account_name}")
print(f"broker: {session.broker} ({session.server})")
print(f"मुद्रा: {session.currency}")
```

---

## आम इस्तेमाल के तरीके

### खाते की पहचान

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    logging के लिए खाते का unique identifier बनाएँ।

    Returns:
        Identifier string: "name@server (broker)"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    identifier = f"{name}@{server} ({company})"
    return identifier

# इस्तेमाल:
account_id = await get_account_identifier(account)
print(f"इस खाते से trading हो रही है: {account_id}")
# Output: Trading as: John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### खाते की मुद्रा की जाँच

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    जाँचें कि खाते की मुद्रा अनुमत सूची में है या नहीं।

    Args:
        account: MT5Account instance
        allowed_currencies: अनुमत currency codes की सूची (जैसे ["USD", "EUR"])

    Returns:
        मुद्रा अनुमत होने पर True
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[ERROR] {currency} मुद्रा की अनुमति नहीं है। अनुमत मुद्राएँ: {allowed_currencies}")
        return False

    print(f"[OK] {currency} मुद्रा मान्य है")
    return True

# इस्तेमाल:
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("खाते की मुद्रा समर्थित नहीं है")
```

### server environment की जाँच

```python
async def get_environment(account: MT5Account) -> str:
    """
    server के नाम के आधार पर environment (production/demo) पता करें।

    Returns:
        "PRODUCTION", "DEMO", or "UNKNOWN"
    """
    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER
    )

    server_lower = server.lower()

    if "demo" in server_lower:
        return "DEMO"
    elif "real" in server_lower or "live" in server_lower:
        return "PRODUCTION"
    else:
        return "UNKNOWN"

# इस्तेमाल:
env = await get_environment(account)
print(f"environment: {env}")

if env == "PRODUCTION":
    print("[WARNING] PRODUCTION server पर trading हो रही है!")
```

---

## 📚 यह भी देखें

* [account_summary](./account_summary.md) - खाते की सभी प्रॉपर्टी एक call में प्राप्त करें (अनुशंसित)
* [account_info_double](./account_info_double.md) - खाते की खास double प्रॉपर्टी प्राप्त करें
* [account_info_integer](./account_info_integer.md) - खाते की खास integer प्रॉपर्टी प्राप्त करें
