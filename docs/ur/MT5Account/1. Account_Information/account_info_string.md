# اکاؤنٹ string پراپرٹیز (`account_info_string`)

> **درخواست:** پراپرٹی ID سے **MT5** ٹرمینل سے مخصوص string قسم کی اکاؤنٹ پراپرٹی۔

**API کی معلومات:**

* **کم سطح کا API:** `MT5Account.account_info_string(...)` (`package/MetaRpcMT5/mt5_account.py` میں)
* **gRPC سروس:** `mt5_term_api.AccountInformation`
* **Proto تعریف:** `AccountInfoString` (`mt5-term-api-account-information.proto` میں)

### RPC

* **سروس:** `mt5_term_api.AccountInformation`
* **میتھڈ:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **کم سطح کا کلائنٹ (جنریٹڈ):** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 اہم نکات

* **یہ کیا ہے۔** ID سے مخصوص string اکاؤنٹ پراپرٹی (name، server، currency، company)۔
* **آپ کو کیوں چاہیے۔** مکمل خلاصہ لیے بغیر متنی فیلڈز — لاگنگ اور کنفیگ کے لیے۔
* **کب استعمال کریں۔** متعدد پراپرٹیز کے لیے `account_summary()`؛ ایک پراپرٹی کے لیے یہ میتھڈ۔

---

## 🎯 مقصد

مخصوص string اکاؤنٹ پراپرٹیز:

* اکاؤنٹ مالک کا نام
* ٹریڈنگ سرور کا نام
* اکاؤنٹ currency (USD، EUR، وغیرہ)
* بروکر/کمپنی کا نام
* سرور کنکشن کی تصدیق
* اکاؤنٹ تفصیلات لاگ کرنا

---

## 📚 ٹیوٹوریل

قطار بہ قطار تفصیل اور مثالوں کے لیے دیکھیں:
**-> [account_info_string — یہ کیسے کام کرتا ہے](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## میتھڈ کا دستخط

```python
async def account_info_string(
    self,
    property_id: account_info_pb2.AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**درخواست کا پیغام:**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**جواب کا پیغام:**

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

## 🔽 ان پُٹ

| پیرامیٹر | قسم                              | وضاحت                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | کون سی پراپرٹی لوٹانی ہے (enum) |
| `deadline`    | `datetime` (optional)             | gRPC کال کی آخری تاریخ (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | آپریشن منسوخ کرنے کا event                           |

**Deadline کے اختیارات:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. With deadline (recommended)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. With cancellation event
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. No deadline (uses default timeout if configured)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ آؤٹ پُٹ

| فیلڈ             | Type     | Python Type | وضاحت                                      |
| ----------------- | -------- | ----------- | ------------------------------------------------ |
| `requested_value` | `string` | `str`       | درخواست کردہ اکاؤنٹ پراپرٹی کی ویلیو      |

**واپسی کی قدر:** براہِ راست `str` (`AccountInfoStringData.requested_value` سے)۔

---

## 🧱 متعلقہ enums (proto سے)

> **نوٹ:** type safety کے لیے Python میں مکمل enum class path استعمال کریں:
>
> **Recommended:** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **Also valid:** `account_info_pb2.ACCOUNT_CURRENCY` (direct access)
>
> IDE سپورٹ اور پراپرٹی اقسام میں الجھن سے بچنے کے لیے **مکمل** فارم بہتر ہے۔

### `AccountInfoStringPropertyType`

بیان کردہ: `mt5-term-api-account-information.proto`.

| Constant | Value | وضاحت |
|----------|-------|-------------|
| `ACCOUNT_NAME` | 0 | کلائنٹ کا نام |
| `ACCOUNT_SERVER` | 1 | ٹریڈ سرور کا نام |
| `ACCOUNT_CURRENCY` | 2 | currency (USD، EUR، وغیرہ) |
| `ACCOUNT_COMPANY` | 3 | اکاؤنٹ فراہم کنندہ کمپنی |

**Python میں استعمال:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Recommended: use full enum class path
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# Also valid: direct access (but less clear)
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 نوٹس اور تجاویز

* **account_summary ترجیح دیں:** متعدد پراپرٹیز کے لیے ایک ہی round-trip — `account_summary()`۔
* **کنکشن ضروری:** پہلے `connect_by_host_port()` یا `connect_by_server_name()` کال کریں۔
* **currency فارمیٹ:** تین حرفی کوڈ (USD، EUR، GBP، وغیرہ)۔

---

## 🔗 استعمال کی مثالیں

### 1) currency حاصل کریں

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Create account instance
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Connect first
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Set deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Get currency
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"Account Currency: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) مالک کا نام

```python
async def get_account_name(account: MT5Account) -> str:
    """Get account owner name"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# Usage:
name = await get_account_name(account)
print(f"Account Name: {name}")
```

### 3) ٹریڈ سرور کا نام

```python
async def get_server_name(account: MT5Account) -> str:
    """Get trading server name"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# Usage:
server = await get_server_name(account)
print(f"Trading Server: {server}")
```

### 4) بروکر کا نام

```python
async def get_broker_name(account: MT5Account) -> str:
    """Get broker/company name"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# Usage:
broker = await get_broker_name(account)
print(f"Broker: {broker}")
```

### 5) اکاؤنٹ تفصیلات لاگ

```python
async def log_account_details(account: MT5Account):
    """Log all string account properties"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Get all string properties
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

    # Log details
    print(f"=" * 50)
    print(f"Account Details:")
    print(f"  Owner: {name}")
    print(f"  Server: {server}")
    print(f"  Currency: {currency}")
    print(f"  Broker: {company}")
    print(f"=" * 50)

# Usage:
await log_account_details(account)
```

### 6) سرور کنکشن verify

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    Verify we're connected to the expected server.

    Args:
        account: MT5Account instance
        expected_server: Expected server name

    Returns:
        True if connected to correct server
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Connected to {server}, expected {expected_server}")
        return False

    print(f"[OK] Confirmed: Connected to {server}")
    return True

# Usage:
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("Wrong server!")
```

### 7) currency کے مطابق format

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    Format balance with account currency symbol.

    Args:
        account: MT5Account instance
        balance: Balance amount

    Returns:
        Formatted balance string
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # Map currency codes to symbols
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

    # Format based on currency
    if currency == "JPY":
        # JPY doesn't use decimal places
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# Usage:
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"Balance: {formatted}")  # Output: Balance: $10000.50
```

### 8) سیشن ہیڈر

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
    """Get comprehensive session information for logging"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Get all string properties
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

# Usage:
session = await get_session_info(account)
print(f"Session started: {session.timestamp}")
print(f"Account: {session.account_name}")
print(f"Broker: {session.broker} ({session.server})")
print(f"Currency: {session.currency}")
```

---

## عام پیٹرن

### Account identification

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    Generate unique account identifier for logging.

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

# Usage:
account_id = await get_account_identifier(account)
print(f"Trading as: {account_id}")
# Output: Trading as: John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### Currency validator

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    Validate account currency is in allowed list.

    Args:
        account: MT5Account instance
        allowed_currencies: List of allowed currency codes (e.g., ["USD", "EUR"])

    Returns:
        True if currency is allowed
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[ERROR] Currency {currency} not allowed. Allowed: {allowed_currencies}")
        return False

    print(f"[OK] Currency {currency} is valid")
    return True

# Usage:
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("Account currency not supported")
```

### Server environment checker

```python
async def get_environment(account: MT5Account) -> str:
    """
    Determine environment (production/demo) based on server name.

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

# Usage:
env = await get_environment(account)
print(f"Environment: {env}")

if env == "PRODUCTION":
    print("[WARNING] Trading on PRODUCTION server!")
```

---

## 📚 مزید دیکھیں

* [account_summary](./account_summary.md) — ایک کال میں تمام پراپرٹیز (**تجویز کردہ**)
* [account_info_double](./account_info_double.md) — مخصوص double پراپرٹیز
* [account_info_integer](./account_info_integer.md) — مخصوص integer پراپرٹیز
