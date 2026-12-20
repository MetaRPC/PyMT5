# Account-இன் String வகை பண்புகளைப் பெறுதல்

> பண்பின் அடையாளங்காட்டியைக் கொடுத்து, MT5 terminal-இலிருந்து உரை வகைக் கணக்குப் பண்பின் மதிப்பைப் பெறலாம்.

**API விவரங்கள்:**

* **கீழ்நிலை API:** `MT5Account.account_info_string(...)` (இங்கு வரையறுக்கப்பட்டுள்ளது: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC சேவை:** `mt5_term_api.AccountInformation`
* **Protobuf வரையறை:** `AccountInfoString` (இங்கு வரையறுக்கப்பட்டுள்ளது: `mt5-term-api-account-information.proto`)

### RPC

* **Service:** `mt5_term_api.AccountInformation`
* **Method:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **உருவாக்கப்பட்ட low-level client:** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 சுருக்கமாக

* **இது என்ன?** பண்பின் ID-ஐக் கொடுத்து, பெயர், சேவையகம், நாணயம், நிறுவனம் போன்றவற்றில் ஒரு உரை மதிப்பைப் பெறலாம்.
* **எதற்குப் பயன்படும்?** எல்லா data-வையும் பெறாமல் குறிப்பிட்ட account text property-களைப் பெறலாம். Log பதிவு மற்றும் configuration-க்கு இது உதவும்.
* **எப்போது பயன்படுத்த வேண்டும்?** பல கணக்குப் பண்புகள் தேவைப்பட்டால் `account_summary()` பயன்படுத்துங்கள். ஒரே பண்பு மட்டும் தேவைப்பட்டால் இந்தச் செயல்முறையைப் பயன்படுத்துங்கள்.

---

## 🎯 நோக்கம்

குறிப்பிட்ட string account property-களைப் பெற இதைப் பயன்படுத்துங்கள்:

* account உரிமையாளரின் பெயரைப் பெற
* trading server பெயரைப் பெற
* account நாணயத்தைப் பெற (USD, EUR போன்றவை)
* broker/நிறுவனப் பெயரைப் பெற
* server connection-ஐ உறுதிப்படுத்த
* account விவரங்களைப் பதிவு செய்ய

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியும் எடுத்துக்காட்டுகளுடன் விளக்கப்பட்டுள்ள வழிகாட்டியைப் பார்க்கவும்:
**-> [account_info_string - செயல்படும் விதம்](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## செயல்முறையின் கையொப்பம்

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

## 🔽 உள்ளீடு

| அளவுரு     | வகை                              | விளக்கம்                                               |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | பெற வேண்டிய property-ஐக் குறிப்பிடும் identifier |
| `deadline`    | `datetime` (optional)             | gRPC call-க்கான deadline (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | செயல்பாட்டை ரத்து செய்யும் event                    |

**Deadline அமைக்கும் வழிகள்:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. deadline உடன் (பரிந்துரைக்கப்படுகிறது)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. cancellation event உடன்
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. deadline இல்லாமல் (அமைக்கப்பட்டிருந்தால் இயல்புநிலை timeout பயன்படுத்தப்படும்)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ வெளியீடு

| புலம்             | வகை     | Python Type | விளக்கம்                                         |
| ----------------- | -------- | ----------- | ------------------------------------------------ |
| `requested_value` | `string` | `str`       | கோரப்பட்ட account property-யின் மதிப்பு          |

**திரும்பும் மதிப்பு:** `AccountInfoStringData.requested_value`-இலிருந்து எடுக்கப்பட்ட `str` மதிப்பை method நேரடியாகத் திருப்பும்.

---

## 🧱 தொடர்புடைய enum-கள் (proto-விலிருந்து)

> **குறிப்பு:** type safety மற்றும் தெளிவுக்காக Python code-இல் முழு enum class path-ஐப் பயன்படுத்துங்கள்:
>
> **பரிந்துரை:** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **இதுவும் செல்லும்:** `account_info_pb2.ACCOUNT_CURRENCY` (direct access)
>
> IDE ஆதரவு மேம்படவும் வெவ்வேறு property வகைகளுக்கிடையே குழப்பம் தவிர்க்கவும் **முழு வடிவத்தை**ப் பரிந்துரைக்கிறோம்.

### `AccountInfoStringPropertyType`

`mt5-term-api-account-information.proto`-இல் வரையறுக்கப்பட்டுள்ளது.

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `ACCOUNT_NAME` | 0 | வாடிக்கையாளர் பெயர் |
| `ACCOUNT_SERVER` | 1 | வர்த்தக server பெயர் |
| `ACCOUNT_CURRENCY` | 2 | account நாணயம் (USD, EUR போன்றவை) |
| `ACCOUNT_COMPANY` | 3 | account-க்கு சேவை வழங்கும் நிறுவனத்தின் பெயர் |

**Python-இல் பயன்படுத்துவது:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# பரிந்துரை: முழு enum class path-ஐப் பயன்படுத்துங்கள்
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# இதுவும் செல்லும்: நேரடி அணுகல் (ஆனால் தெளிவு குறைவு)
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **account_summary-ஐ விரும்புங்கள்:** பல property-களைப் பெற ஒவ்வொன்றாக request அனுப்புவதைத் தவிர்க்க `account_summary()` பயன்படுத்துங்கள்.
* **Connection அவசியம்:** இந்த method-ஐப் பயன்படுத்தும் முன் `connect_by_host_port()` அல்லது `connect_by_server_name()`-ஐ அழைக்க வேண்டும்.
* **நாணய வடிவம்:** நாணயம் 3 எழுத்துக் குறியீடாகத் திரும்பும் (USD, EUR, GBP போன்றவை).

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) Account நாணயத்தைப் பெறுதல்

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # account instance-ஐ உருவாக்குதல்
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # முதலில் இணைக்கவும்
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # deadline அமைக்கவும்
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # நாணயத்தைப் பெறுதல்
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"Account நாணயம்: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Account உரிமையாளரின் பெயரைப் பெறுதல்

```python
async def get_account_name(account: MT5Account) -> str:
    """account உரிமையாளரின் பெயரைப் பெறுகிறது."""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# பயன்பாடு:
name = await get_account_name(account)
print(f"Account பெயர்: {name}")
```

### 3) Trading server பெயரைப் பெறுதல்

```python
async def get_server_name(account: MT5Account) -> str:
    """trading server பெயரைப் பெறுகிறது."""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# பயன்பாடு:
server = await get_server_name(account)
print(f"Trading server: {server}")
```

### 4) Broker நிறுவனப் பெயரைப் பெறுதல்

```python
async def get_broker_name(account: MT5Account) -> str:
    """broker/நிறுவனப் பெயரைப் பெறுகிறது."""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# பயன்பாடு:
broker = await get_broker_name(account)
print(f"தரகர்: {broker}")
```

### 5) Account விவரங்களைப் பதிவு செய்தல்

```python
async def log_account_details(account: MT5Account):
    """account-இன் string property-கள் அனைத்தையும் பதிவு செய்கிறது."""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # string property-கள் அனைத்தையும் பெறுதல்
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

    # விவரங்களைப் பதிவு செய்தல்
    print(f"=" * 50)
    print(f"Account விவரங்கள்:")
    print(f"  உரிமையாளர்: {name}")
    print(f"  Server: {server}")
    print(f"  நாணயம்: {currency}")
    print(f"  தரகர்: {company}")
    print(f"=" * 50)

# பயன்பாடு:
await log_account_details(account)
```

### 6) Server connection-ஐ உறுதிப்படுத்துதல்

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    எதிர்பார்த்த server-உடன் இணைந்துள்ளோமா எனச் சரிபார்க்கிறது.

    வாதங்கள்:
        account: MT5Account instance
        expected_server: எதிர்பார்க்கப்படும் server பெயர்

    திருப்பும் மதிப்பு:
        எதிர்பார்த்த சேவையகத்துடன் இணைந்திருந்தால் True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[எச்சரிக்கை] {server}-உடன் இணைந்துள்ளது; எதிர்பார்த்தது {expected_server}")
        return False

    print(f"[OK] உறுதிப்படுத்தப்பட்டது: {server}-உடன் இணைந்துள்ளது")
    return True

# பயன்பாடு:
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("தவறான server!")
```

### 7) நாணயத்தைப் பொறுத்து தொகையை வடிவமைத்தல்

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    account நாணயச் சின்னத்துடன் balance-ஐ வடிவமைக்கிறது.

    வாதங்கள்:
        account: MT5Account instance
        balance: balance தொகை

    திருப்பும் மதிப்பு:
        வடிவமைக்கப்பட்ட balance string
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # நாணயக் குறியீடுகளைச் சின்னங்களுடன் பொருத்துதல்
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

    # நாணயத்தைப் பொறுத்து வடிவமைத்தல்
    if currency == "JPY":
        # JPY-க்கு தசம இலக்கங்கள் பயன்படுத்தப்படுவதில்லை
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# பயன்பாடு:
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"இருப்பு: {formatted}")  # வெளியீடு: Balance: $10000.50
```

### 8) Session தலைப்புத் தகவலை உருவாக்குதல்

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
    """பதிவுக்கான session தகவல்களை முழுமையாகப் பெறுகிறது."""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # string property-கள் அனைத்தையும் பெறுதல்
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

# பயன்பாடு:
session = await get_session_info(account)
print(f"Session தொடங்கியது: {session.timestamp}")
print(f"கணக்கு: {session.account_name}")
print(f"தரகர்: {session.broker} ({session.server})")
print(f"நாணயம்: {session.currency}")
```

---

## பொதுவான நடைமுறைகள்

### Account-ஐ அடையாளம் காணுதல்

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    பதிவுக்குப் பயன்படும் தனித்துவமான account identifier-ஐ உருவாக்குகிறது.

    திருப்பும் மதிப்பு:
        Identifier string: "name@server (broker)" என்ற வடிவில் இருக்கும்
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

# பயன்பாடு:
account_id = await get_account_identifier(account)
print(f"இந்த account-ஆக trading செய்கிறது: {account_id}")
# வெளியீடு: வர்த்தகக் கணக்கு John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### Account நாணயத்தைச் சரிபார்த்தல்

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    account நாணயம் அனுமதிக்கப்பட்ட பட்டியலில் உள்ளதா எனச் சரிபார்க்கிறது.

    வாதங்கள்:
        account: MT5Account instance
        allowed_currencies: அனுமதிக்கப்பட்ட நாணயக் குறியீடுகளின் பட்டியல் (எ.கா., ["USD", "EUR"])

    திருப்பும் மதிப்பு:
        கணக்கின் நாணயம் அனுமதிக்கப்பட்டிருந்தால் True
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[பிழை] {currency} நாணயம் அனுமதிக்கப்படவில்லை. அனுமதிக்கப்பட்டவை: {allowed_currencies}")
        return False

    print(f"[OK] {currency} நாணயம் செல்லுபடியாகும்")
    return True

# பயன்பாடு:
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("இந்த account நாணயம் ஆதரிக்கப்படவில்லை")
```

### Server சூழலைச் சரிபார்த்தல்

```python
async def get_environment(account: MT5Account) -> str:
    """
    server பெயரை வைத்து சூழல் (production/demo) எது எனக் கண்டறிகிறது.

    திருப்பும் மதிப்பு:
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

# பயன்பாடு:
env = await get_environment(account)
print(f"சூழல்: {env}")

if env == "PRODUCTION":
    print("[எச்சரிக்கை] PRODUCTION server-இல் trading செய்கிறீர்கள்!")
```

---

## 📚 மேலும் பார்க்க

* [account_summary](./account_summary.md) - எல்லா account property-களையும் ஒரே அழைப்பில் பெற (பரிந்துரைக்கப்படுகிறது)
* [account_info_double](./account_info_double.md) - குறிப்பிட்ட double account property-களைப் பெற
* [account_info_integer](./account_info_integer.md) - குறிப்பிட்ட integer account property-களைப் பெற
