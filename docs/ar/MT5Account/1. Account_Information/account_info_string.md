# الحصول على خصائص الحساب النصية (`account_info_string`)

> **الطلب:** استرجاع خاصية نصية محددة من محطة **MT5** باستخدام معرّف الخاصية.

**معلومات API:**

- **واجهة المستوى المنخفض:** `MT5Account.account_info_string(...)` (معرّفة في `package/MetaRpcMT5/mt5_account.py`)
- **خدمة gRPC:** `mt5_term_api.AccountInformation`
- **تعريف Proto:** `AccountInfoString` (في `mt5-term-api-account-information.proto`)

### RPC

- **الخدمة:** `mt5_term_api.AccountInformation`
- **الطريقة:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
- **عميل المستوى المنخفض (مولّد):** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## الأساسيات

- **ما هي؟** تسترجع خاصية نصية محددة حسب المعرّف، مثل الاسم أو الخادم أو العملة أو الشركة.
- **لماذا تُستخدم؟** للحصول على خصائص نصية منفردة دون جلب كل البيانات، مثل التسجيل والإعداد.
- **متى تُستخدم؟** استخدم `account_summary()` عند الحاجة إلى خصائص متعددة، وهذه الطريقة عند طلب خاصية واحدة.

---

## الغرض

تُستخدم للاستعلام عن خصائص الحساب النصية، مثل:

- الحصول على اسم مالك الحساب.
- معرفة اسم خادم التداول.
- الحصول على عملة الحساب (USD أو EUR وغيرها).
- معرفة اسم الوسيط أو الشركة.
- التحقق من الاتصال بالخادم.
- تسجيل تفاصيل الحساب.

---

## شرح تفصيلي

لشرح خطوة بخطوة مع أمثلة، راجع:
**[account_info_string — آلية العمل](../HOW_IT_WORK/1.%20Account_information_HOW/account_info_string_HOW.md)**

---

## توقيع الطريقة

```python
async def account_info_string(
    self,
    property_id: account_info_pb2.AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**رسالة الطلب:**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**رسالة الرد:**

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

## معاملات الإدخال

| المعامل | النوع | الوصف |
|---|---|---|
| `property_id` | `AccountInfoStringPropertyType` (تعداد) | معرّف الخاصية المطلوب استرجاعها |
| `deadline` | `datetime` (اختياري) | الموعد النهائي لاستدعاء gRPC، بتوقيت UTC |
| `cancellation_event` | `asyncio.Event` (اختياري) | حدث لإلغاء العملية |

### خيارات الموعد النهائي

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. مع تحديد موعد نهائي (موصى به)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. باستخدام حدث الإلغاء
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. دون موعد نهائي (تُستخدم المهلة الافتراضية إن كانت مضبوطة)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## القيمة المعادة

| الحقل | النوع في Proto | النوع في Python | الوصف |
|---|---|---|---|
| `requested_value` | `string` | `str` | قيمة خاصية الحساب المطلوبة |

**القيمة المعادة:** تعيد الطريقة مباشرةً قيمة `str` مستخرجة من `AccountInfoStringData.requested_value`.

---

## التعدادات ذات الصلة (من Proto)

> في Python، يُفضّل استخدام المسار الكامل لفئة التعداد لزيادة وضوح النوع. الصيغة الموصى بها: `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`. كما يصح الوصول المباشر `account_info_pb2.ACCOUNT_CURRENCY`؛ لكن الصيغة الكاملة أفضل لدعم IDE وتجنب الالتباس بين أنواع الخصائص.

### `AccountInfoStringPropertyType`

مُعرّف في `mt5-term-api-account-information.proto`.

| الثابت | القيمة | الوصف |
|---|---:|---|
| `ACCOUNT_NAME` | 0 | اسم العميل |
| `ACCOUNT_SERVER` | 1 | اسم خادم التداول |
| `ACCOUNT_CURRENCY` | 2 | عملة الحساب (USD أو EUR وغيرها) |
| `ACCOUNT_COMPANY` | 3 | اسم الشركة التي تقدم خدمة الحساب |

**الاستخدام في Python:**

```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# موصى به: استخدام المسار الكامل لفئة التعداد
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# كما يصح الوصول المباشر، لكنه أقل وضوحًا
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## ملاحظات ونصائح

- **استخدم `account_summary`:** إذا كنت تحتاج إلى خصائص متعددة، فاستخدم `account_summary()` لتجنب عدة رحلات ذهاب وإياب إلى الخادم.
- **يلزم الاتصال:** استدعِ `connect_by_host_port()` أو `connect_by_server_name()` قبل استخدام هذه الطريقة.
- **تنسيق العملة:** تُعاد العملة على شكل رمز من ثلاثة أحرف، مثل USD أو EUR أو GBP.

---

## أمثلة الاستخدام

### 1) الحصول على عملة الحساب

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # إنشاء مثيل الحساب
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # الاتصال أولًا
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # تحديد الموعد النهائي
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # جلب العملة
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"عملة الحساب: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) الحصول على اسم مالك الحساب

```python
async def get_account_name(account: MT5Account) -> str:
    """الحصول على اسم مالك الحساب"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# مثال الاستخدام:
name = await get_account_name(account)
print(f"اسم الحساب: {name}")
```

### 3) الحصول على اسم خادم التداول

```python
async def get_server_name(account: MT5Account) -> str:
    """الحصول على اسم خادم التداول"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# مثال الاستخدام:
server = await get_server_name(account)
print(f"خادم التداول: {server}")
```

### 4) الحصول على اسم شركة الوساطة

```python
async def get_broker_name(account: MT5Account) -> str:
    """الحصول على اسم الوسيط أو الشركة"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# مثال الاستخدام:
broker = await get_broker_name(account)
print(f"الوسيط: {broker}")
```

### 5) تسجيل تفاصيل الحساب

```python
async def log_account_details(account: MT5Account):
    """تسجيل جميع خصائص الحساب النصية"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # جلب جميع الخصائص النصية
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

    # تسجيل التفاصيل
    print(f"=" * 50)
    print(f"تفاصيل الحساب:")
    print(f"  المالك: {name}")
    print(f"  الخادم: {server}")
    print(f"  العملة: {currency}")
    print(f"  الوسيط: {company}")
    print(f"=" * 50)

# مثال الاستخدام:
await log_account_details(account)
```

### 6) التحقق من الاتصال بالخادم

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
        print(f"[WARNING] متصل بـ {server}، المتوقع {expected_server}")
        return False

    print(f"[OK] تم التأكيد: متصل بـ {server}")
    return True

# مثال الاستخدام:
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("Wrong server!")
```

### 7) تنسيق القيم حسب العملة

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

    # تحويل رموز العملات إلى رموز عرض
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

    # تنسيق القيمة حسب العملة
    if currency == "JPY":
        # لا تستخدم JPY منازل عشرية
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# مثال الاستخدام:
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"الرصيد: {formatted}")  # Output: Balance: $10000.50
```

### 8) إنشاء ترويسة للجلسة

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
    """الحصول على معلومات الجلسة الشاملة لتسجيلها"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # جلب جميع الخصائص النصية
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

# مثال الاستخدام:
session = await get_session_info(account)
print(f"بدأت الجلسة: {session.timestamp}")
print(f"الحساب: {session.account_name}")
print(f"الوسيط: {session.broker} ({session.server})")
print(f"العملة: {session.currency}")
```

---

## أنماط شائعة

### تحديد الحساب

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

# مثال الاستخدام:
account_id = await get_account_identifier(account)
print(f"التداول باسم: {account_id}")
# الناتج: التداول باسم John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### التحقق من العملة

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
        print(f"[ERROR] العملة {currency} غير مسموحة. المسموح: {allowed_currencies}")
        return False

    print(f"[OK] العملة {currency} صالحة")
    return True

# مثال الاستخدام:
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("Account currency not supported")
```

### التحقق من بيئة الخادم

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

# مثال الاستخدام:
env = await get_environment(account)
print(f"البيئة: {env}")

if env == "PRODUCTION":
    print("[WARNING] التداول على خادم PRODUCTION!")
```

---

## انظر أيضًا

- [account_summary](./account_summary.md) — الحصول على خصائص الحساب كلها في استدعاء واحد (**موصى به**)
- [account_info_double](./account_info_double.md) — استرجاع خصائص الحساب العددية
- [account_info_integer](./account_info_integer.md) — استرجاع خصائص الحساب الصحيحة




