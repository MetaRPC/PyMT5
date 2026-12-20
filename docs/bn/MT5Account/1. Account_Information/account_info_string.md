# অ্যাকাউন্টের string property-এর মান সংগ্রহ

> **Request:** property identifier ব্যবহার করে **MT5** terminal থেকে নির্দিষ্ট string type-এর account property-এর মান সংগ্রহ।

**API সম্পর্কিত তথ্য:**

* **low-level API:** `MT5Account.account_info_string(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC service:** `mt5_term_api.AccountInformation`
* **Proto সংজ্ঞা:** `AccountInfoString` (`mt5-term-api-account-information.proto`-এ সংজ্ঞায়িত)

### RPC

* **Service:** `mt5_term_api.AccountInformation`
* **Method:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **জেনারেট করা low-level client:** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 শুধু প্রয়োজনীয় তথ্য

* **এটি কী।** ID ব্যবহার করে নির্দিষ্ট string type-এর account property-এর মান নেওয়া (নাম, server, currency, company)।
* **কেন এটি প্রয়োজন।** সব data সংগ্রহ না করেই অ্যাকাউন্টের পৃথক string property-এর মান পাওয়া যায়। Logging এবং configuration-এর জন্য উপযোগী।
* **কখন ব্যবহার করবেন।** একাধিক property-এর জন্য `account_summary()` ব্যবহার করুন। একটি নির্দিষ্ট property-এর মান পেতে এই method ব্যবহার করুন।

---

## 🎯 উদ্দেশ্য

অ্যাকাউন্টের নির্দিষ্ট string property-এর মান পেতে এটি ব্যবহার করুন:

* অ্যাকাউন্টের মালিকের নাম পাওয়া
* ট্রেডিং সার্ভারের নাম পাওয়া
* অ্যাকাউন্টের কারেন্সি পাওয়া (USD, EUR ইত্যাদি)
* ব্রোকার/কোম্পানির নাম পাওয়া
* সার্ভারের সংযোগ যাচাই করা
* অ্যাকাউন্টের বিস্তারিত তথ্য লগ করা

---

## 📚 টিউটোরিয়াল

উদাহরণসহ প্রতিটি লাইনের বিস্তারিত ব্যাখ্যার জন্য দেখুন:

**-> [account_info_string - এটি কীভাবে কাজ করে](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## Method signature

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

## 🔽 ইনপুট

| Parameter | Type | বিবরণ |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | কোন property সংগ্রহ করতে হবে তা নির্ধারণকারী property identifier |
| `deadline` | `datetime` (ঐচ্ছিক) | gRPC কলের সময়সীমা (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ঐচ্ছিক) | অপারেশন বাতিল করার জন্য ইভেন্ট |

**Deadline-এর বিকল্পসমূহ:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. deadline সহ (প্রস্তাবিত)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. cancellation event সহ
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. deadline ছাড়া (কনফিগার করা থাকলে ডিফল্ট timeout ব্যবহার করে)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ আউটপুট

| Field | Type | Python type | বিবরণ |
| ----------------- | -------- | ----------- | ------------------------------------------------ |
| `requested_value` | `string` | `str` | request-এ নির্দিষ্ট করা account property-এর মান |

**Return value:** method সরাসরি `str` ফেরত দেয় (`AccountInfoStringData.requested_value` থেকে নেওয়া হয়)।

---

## 🧱 সংশ্লিষ্ট enum-সমূহ (proto থেকে)

> **নোট:** type safety এবং স্পষ্টতার জন্য Python কোডে enum class-এর সম্পূর্ণ path ব্যবহার করা উচিত:
>
> **প্রস্তাবিত:** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **এটিও বৈধ:** `account_info_pb2.ACCOUNT_CURRENCY` (সরাসরি অ্যাক্সেস)
>
> উন্নত IDE support এবং বিভিন্ন property type-এর মধ্যে বিভ্রান্তি এড়ানোর জন্য আমরা **পূর্ণ format** ব্যবহার করার পরামর্শ দিই।

### `AccountInfoStringPropertyType`

`mt5-term-api-account-information.proto`-এ সংজ্ঞায়িত।

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `ACCOUNT_NAME` | 0 | client-এর নাম |
| `ACCOUNT_SERVER` | 1 | trading server-এর নাম |
| `ACCOUNT_CURRENCY` | 2 | অ্যাকাউন্টের currency (USD, EUR ইত্যাদি) |
| `ACCOUNT_COMPANY` | 3 | অ্যাকাউন্টটি পরিচালনাকারী কোম্পানির নাম |

**Python-এ ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# প্রস্তাবিত: enum ক্লাসের সম্পূর্ণ পাথ ব্যবহার করুন
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# এটিও বৈধ: সরাসরি অ্যাক্সেস (তবে কম স্পষ্ট)
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 নোট ও পরামর্শ

* **account_summary-কে অগ্রাধিকার দিন:** একাধিক property-এর জন্য `account_summary()` ব্যবহার করুন, যাতে একাধিকবার request পাঠানো এবং response পাওয়ার প্রয়োজন না হয়।
* **সংযোগ আবশ্যক:** এই method ব্যবহার করার আগে আপনাকে `connect_by_host_port()` অথবা `connect_by_server_name()` কল করতে হবে।
* **কারেন্সির ফরম্যাট:** কারেন্সি তিন অক্ষরের কোড হিসেবে ফেরত দেওয়া হয় (USD, EUR, GBP ইত্যাদি)।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) অ্যাকাউন্টের কারেন্সি পান

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # অ্যাকাউন্ট ইনস্ট্যান্স তৈরি করুন
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # প্রথমে সংযোগ স্থাপন করুন
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # deadline নির্ধারণ করুন
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # কারেন্সি পান
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"অ্যাকাউন্টের কারেন্সি: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) অ্যাকাউন্টের মালিকের নাম পান

```python
async def get_account_name(account: MT5Account) -> str:
    """অ্যাকাউন্টের মালিকের নাম পান"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# ব্যবহার:
name = await get_account_name(account)
print(f"অ্যাকাউন্টের নাম: {name}")
```

### 3) ট্রেডিং সার্ভারের নাম পান

```python
async def get_server_name(account: MT5Account) -> str:
    """ট্রেডিং সার্ভারের নাম পান"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# ব্যবহার:
server = await get_server_name(account)
print(f"ট্রেডিং সার্ভার: {server}")
```

### 4) ব্রোকার কোম্পানির নাম পান

```python
async def get_broker_name(account: MT5Account) -> str:
    """ব্রোকার/কোম্পানির নাম পান"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# ব্যবহার:
broker = await get_broker_name(account)
print(f"ব্রোকার: {broker}")
```

### 5) অ্যাকাউন্টের বিস্তারিত তথ্য লগ করুন

```python
async def log_account_details(account: MT5Account):
    """অ্যাকাউন্টের সব string property লগ করুন"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # সব string property পান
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

    # বিস্তারিত তথ্য লগ করুন
    print(f"=" * 50)
    print(f"অ্যাকাউন্টের বিস্তারিত তথ্য:")
    print(f"  মালিক: {name}")
    print(f"  সার্ভার: {server}")
    print(f"  কারেন্সি: {currency}")
    print(f"  ব্রোকার: {company}")
    print(f"=" * 50)

# ব্যবহার:
await log_account_details(account)
```

### 6) সার্ভারের সংযোগ যাচাই করুন

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    প্রত্যাশিত সার্ভারের সঙ্গে সংযুক্ত আছি কি না যাচাই করুন।

    Args:
        account: MT5Account ইনস্ট্যান্স
        expected_server: প্রত্যাশিত সার্ভারের নাম

    ফেরত দেয়:
        সঠিক সার্ভারের সঙ্গে সংযুক্ত থাকলে True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] {server}-এর সঙ্গে সংযুক্ত, প্রত্যাশিত সার্ভার {expected_server}")
        return False

    print(f"[OK] নিশ্চিত করা হয়েছে: {server}-এর সঙ্গে সংযুক্ত")
    return True

# ব্যবহার:
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("ভুল সার্ভার!")
```

### 7) কারেন্সিভিত্তিক ফরম্যাটিং

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    অ্যাকাউন্টের কারেন্সি প্রতীকসহ ব্যালেন্স ফরম্যাট করুন।

    Args:
        account: MT5Account ইনস্ট্যান্স
        balance: ব্যালেন্সের পরিমাণ

    ফেরত দেয়:
        ফরম্যাট করা ব্যালেন্স string
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # কারেন্সি কোডগুলোকে প্রতীকের সঙ্গে ম্যাপ করুন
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

    # কারেন্সির ভিত্তিতে ফরম্যাট করুন
    if currency == "JPY":
        # JPY-তে দশমিক স্থান ব্যবহার করা হয় না
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# ব্যবহার:
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"ব্যালেন্স: {formatted}")  # আউটপুট: Balance: $10000.50
```

### 8) সেশন হেডার তৈরি করুন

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
    """লগিংয়ের জন্য সেশনের বিস্তারিত তথ্য পান"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # সব string property পান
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

# ব্যবহার:
session = await get_session_info(account)
print(f"সেশন শুরু হয়েছে: {session.timestamp}")
print(f"অ্যাকাউন্ট: {session.account_name}")
print(f"ব্রোকার: {session.broker} ({session.server})")
print(f"কারেন্সি: {session.currency}")
```

---

## প্রচলিত প্যাটার্নসমূহ

### অ্যাকাউন্ট শনাক্তকরণ

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    লগিংয়ের জন্য একটি অনন্য অ্যাকাউন্ট আইডেন্টিফায়ার তৈরি করুন।

    ফেরত দেয়:
        আইডেন্টিফায়ার string: "name@server (broker)"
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

# ব্যবহার:
account_id = await get_account_identifier(account)
print(f"যে অ্যাকাউন্টে ট্রেড করা হচ্ছে: {account_id}")
# আউটপুট: Trading as: John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### কারেন্সি যাচাইকারী

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    অ্যাকাউন্টের কারেন্সি অনুমোদিত তালিকায় রয়েছে কি না যাচাই করুন।

    Args:
        account: MT5Account ইনস্ট্যান্স
        allowed_currencies: অনুমোদিত কারেন্সি কোডের তালিকা (যেমন ["USD", "EUR"])

    ফেরত দেয়:
        কারেন্সি অনুমোদিত হলে True
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[ERROR] {currency} কারেন্সি অনুমোদিত নয়। অনুমোদিত: {allowed_currencies}")
        return False

    print(f"[OK] {currency} কারেন্সি বৈধ")
    return True

# ব্যবহার:
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("অ্যাকাউন্টের কারেন্সি সমর্থিত নয়")
```

### সার্ভারের এনভায়রনমেন্ট যাচাইকারী

```python
async def get_environment(account: MT5Account) -> str:
    """
    সার্ভারের নামের ভিত্তিতে এনভায়রনমেন্ট (production/demo) নির্ধারণ করুন।

    ফেরত দেয়:
        "PRODUCTION", "DEMO", অথবা "UNKNOWN"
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

# ব্যবহার:
env = await get_environment(account)
print(f"এনভায়রনমেন্ট: {env}")

if env == "PRODUCTION":
    print("[WARNING] PRODUCTION সার্ভারে ট্রেড করা হচ্ছে!")
```

---

## 📚 আরও দেখুন

* [account_summary](./account_summary.md) - একটি call-এই অ্যাকাউন্টের সব property পান (প্রস্তাবিত)
* [account_info_double](./account_info_double.md) - অ্যাকাউন্টের নির্দিষ্ট double type-এর property-এর মান পান
* [account_info_integer](./account_info_integer.md) - অ্যাকাউন্টের নির্দিষ্ট integer type-এর property-এর মান পান
