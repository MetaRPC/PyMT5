# دریافت ویژگی‌های String حساب

> **درخواست:** یک ویژگی حساب از نوع string مشخص از ترمینال **MT5** با استفاده از شناسه ویژگی.

**اطلاعات API:**

* **API سطح پایین:** `MT5Account.account_info_string(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.AccountInformation`
* **تعریف Proto:** `AccountInfoString` (تعریف‌شده در `mt5-term-api-account-information.proto`)

### RPC

* **سرویس:** `mt5_term_api.AccountInformation`
* **متد:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **کلاینت سطح پایین (تولیدشده):** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 فقط ملزومات

* **چیست.** یک ویژگی حساب از نوع string مشخص را بر اساس شناسه بازیابی می‌کند (نام، سرور، ارز، شرکت).
* **چرا به آن نیاز دارید.** ویژگی‌های متنی تک‌تک حساب را بدون واکشی همه داده‌ها می‌گیرید. برای ثبت گزارش و پیکربندی مفید است.
* **چه وقت استفاده کنید.** برای چند ویژگی از `account_summary()` استفاده کنید. برای پرس‌وجوی تک‌ویژگی از این متد استفاده کنید.

---

## 🎯 هدف

از آن برای پرس‌وجوی ویژگی‌های string مشخص حساب استفاده کنید:

* دریافت نام مالک حساب
* دریافت نام سرور معاملاتی
* دریافت ارز حساب (USD، EUR و غیره)
* دریافت نام کارگزار/شرکت
* تأیید اتصال سرور
* ثبت گزارش جزئیات حساب

---

## 📚 آموزش

برای توضیح مفصل خط‌به‌خط همراه با نمونه‌ها، ببینید:
**-> [account_info_string - چطور کار می‌کند](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## امضای متد

```python
async def account_info_string(
    self,
    property_id: account_info_pb2.AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**پیام درخواست:**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**پیام پاسخ:**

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

## 🔽 ورودی

| پارامتر       | نوع                               | توضیحات                                                  |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | شناسه ویژگی که مشخص می‌کند کدام ویژگی بازیابی شود |
| `deadline`    | `datetime` (اختیاری)             | deadline برای فراخوانی gRPC (datetime از نوع UTC)       |
| `cancellation_event` | `asyncio.Event` (اختیاری) | رویدادی برای لغو عملیات                                   |

**گزینه‌های deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. با deadline (توصیه‌شده)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. با رویداد لغو
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. بدون deadline (در صورت پیکربندی از تایم‌اوت پیش‌فرض استفاده می‌کند)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ خروجی

| فیلد              | نوع      | نوع Python  | توضیحات                                          |
| ----------------- | -------- | ----------- | ------------------------------------------------ |
| `requested_value` | `string` | `str`       | مقدار ویژگی حساب درخواست‌شده                      |

**مقدار بازگشتی:** این متد مستقیماً `str` بازمی‌گرداند (استخراج‌شده از `AccountInfoStringData.requested_value`).

---

## 🧱 enumهای مرتبط (از proto)

> **نکته:** در کد Python، برای ایمنی نوع و وضوح باید از مسیر کامل کلاس enum استفاده کنید:
>
> **توصیه‌شده:** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **همچنین معتبر:** `account_info_pb2.ACCOUNT_CURRENCY` (دسترسی مستقیم)
>
> ما **فرمت کامل** را برای پشتیبانی بهتر IDE و اجتناب از سردرگمی بین انواع مختلف ویژگی توصیه می‌کنیم.

### `AccountInfoStringPropertyType`

تعریف‌شده در `mt5-term-api-account-information.proto`.

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `ACCOUNT_NAME` | 0 | نام مشتری |
| `ACCOUNT_SERVER` | 1 | نام سرور معاملاتی |
| `ACCOUNT_CURRENCY` | 2 | ارز حساب (USD، EUR و غیره) |
| `ACCOUNT_COMPANY` | 3 | نام شرکتی که به حساب خدمت می‌دهد |

**استفاده در Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# توصیه‌شده: استفاده از مسیر کامل کلاس enum
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# همچنین معتبر: دسترسی مستقیم (اما کم‌وضوح‌تر)
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 نکات و ترفندها

* **account_summary را ترجیح دهید:** برای چند ویژگی، به‌جای آن از `account_summary()` استفاده کنید تا از چند رفت‌وبرگشت جلوگیری شود.
* **اتصال لازم است:** پیش از استفاده از این متد باید `connect_by_host_port()` یا `connect_by_server_name()` را فراخوانی کنید.
* **فرمت ارز:** ارز به‌صورت کد 3 حرفی بازگردانده می‌شود (USD، EUR، GBP و غیره).

---

## 🔗 نمونه‌های استفاده

### 1) دریافت ارز حساب

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # ساخت نمونه حساب
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # ابتدا اتصال برقرار کنید
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # تنظیم deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # دریافت ارز
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"ارز حساب: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) دریافت نام مالک حساب

```python
async def get_account_name(account: MT5Account) -> str:
    """دریافت نام مالک حساب"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# استفاده:
name = await get_account_name(account)
print(f"نام حساب: {name}")
```

### 3) دریافت نام سرور معاملاتی

```python
async def get_server_name(account: MT5Account) -> str:
    """دریافت نام سرور معاملاتی"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# استفاده:
server = await get_server_name(account)
print(f"سرور معاملاتی: {server}")
```

### 4) دریافت نام شرکت کارگزار

```python
async def get_broker_name(account: MT5Account) -> str:
    """دریافت نام کارگزار/شرکت"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# استفاده:
broker = await get_broker_name(account)
print(f"کارگزار: {broker}")
```

### 5) ثبت گزارش جزئیات حساب

```python
async def log_account_details(account: MT5Account):
    """ثبت همه ویژگی‌های string حساب"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # دریافت همه ویژگی‌های string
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

    # ثبت جزئیات
    print(f"=" * 50)
    print(f"جزئیات حساب:")
    print(f"  مالک: {name}")
    print(f"  سرور: {server}")
    print(f"  ارز: {currency}")
    print(f"  کارگزار: {company}")
    print(f"=" * 50)

# استفاده:
await log_account_details(account)
```

### 6) تأیید اتصال سرور

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    تأیید اینکه به سرور مورد انتظار متصل هستیم.

    Args:
        account: نمونه MT5Account
        expected_server: نام سرور مورد انتظار

    Returns:
        True اگر به سرور درست متصل باشیم
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] به {server} متصل شد، {expected_server} مورد انتظار بود")
        return False

    print(f"[OK] تأیید شد: به {server} متصل است")
    return True

# استفاده:
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("سرور اشتباه!")
```

### 7) قالب‌بندی بر اساس ارز

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    قالب‌بندی موجودی با نماد ارز حساب.

    Args:
        account: نمونه MT5Account
        balance: مبلغ موجودی

    Returns:
        رشته موجودی قالب‌بندی‌شده
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # نگاشت کدهای ارز به نمادها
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

    # قالب‌بندی بر اساس ارز
    if currency == "JPY":
        # JPY از ارقام اعشاری استفاده نمی‌کند
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# استفاده:
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"موجودی: {formatted}")  # خروجی: موجودی: $10000.50
```

### 8) تولید سرآیند جلسه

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
    """دریافت اطلاعات جامع جلسه برای ثبت گزارش"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # دریافت همه ویژگی‌های string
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

# استفاده:
session = await get_session_info(account)
print(f"جلسه شروع شد: {session.timestamp}")
print(f"حساب: {session.account_name}")
print(f"کارگزار: {session.broker} ({session.server})")
print(f"ارز: {session.currency}")
```

---

## الگوهای رایج

### شناسایی حساب

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    تولید شناسه یکتای حساب برای ثبت گزارش.

    Returns:
        رشته شناسه: "name@server (broker)"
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

# استفاده:
account_id = await get_account_identifier(account)
print(f"معامله به نام: {account_id}")
# خروجی: معامله به نام: John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### اعتبارسنج ارز

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    اعتبارسنجی اینکه ارز حساب در فهرست مجاز است.

    Args:
        account: نمونه MT5Account
        allowed_currencies: فهرست کدهای ارز مجاز (مثلاً ["USD", "EUR"])

    Returns:
        True اگر ارز مجاز باشد
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[ERROR] ارز {currency} مجاز نیست. مجاز: {allowed_currencies}")
        return False

    print(f"[OK] ارز {currency} معتبر است")
    return True

# استفاده:
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("ارز حساب پشتیبانی نمی‌شود")
```

### بررسی‌کننده محیط سرور

```python
async def get_environment(account: MT5Account) -> str:
    """
    تعیین محیط (production/demo) بر اساس نام سرور.

    Returns:
        "PRODUCTION"، "DEMO" یا "UNKNOWN"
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

# استفاده:
env = await get_environment(account)
print(f"محیط: {env}")

if env == "PRODUCTION":
    print("[WARNING] در حال معامله روی سرور PRODUCTION!")
```

---

## 📚 همچنین ببینید

* [account_summary](./account_summary.md) - دریافت همه ویژگی‌های حساب در یک فراخوانی (توصیه‌شده)
* [account_info_double](./account_info_double.md) - دریافت ویژگی‌های double مشخص حساب
* [account_info_integer](./account_info_integer.md) - دریافت ویژگی‌های integer مشخص حساب
