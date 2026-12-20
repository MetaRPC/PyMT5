# دریافت ویژگی‌های Double حساب

> **درخواست:** یک ویژگی حساب از نوع double مشخص از ترمینال **MT5** با استفاده از شناسه ویژگی.

**اطلاعات API:**

* **API سطح پایین:** `MT5Account.account_info_double(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.AccountInformation`
* **تعریف Proto:** `AccountInfoDouble` (تعریف‌شده در `mt5-term-api-account-information.proto`)

### RPC

* **سرویس:** `mt5_term_api.AccountInformation`
* **متد:** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **کلاینت سطح پایین (تولیدشده):** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 فقط ملزومات

* **چیست.** یک ویژگی حساب از نوع double مشخص را بر اساس شناسه بازیابی می‌کند (موجودی، Equity، مارجین و غیره).
* **چرا به آن نیاز دارید.** معیارهای تک‌تک حساب را بدون واکشی همه داده‌ها می‌گیرید. برای بررسی‌های متمرکز مفید است.
* **چه وقت استفاده کنید.** برای چند ویژگی از `account_summary()` استفاده کنید. برای پرس‌وجوی تک‌ویژگی از این متد استفاده کنید.

---

## 🎯 هدف

از آن برای پرس‌وجوی ویژگی‌های عددی مشخص حساب استفاده کنید:

* بررسی موجودی حساب پیش از معامله
* پایش میزان استفاده از مارجین و سطح مارجین
* تأیید در دسترس بودن مارجین آزاد
* دنبال کردن سود/زیان شناور
* پایش سطوح margin call و stop out

---

## 📚 آموزش

برای توضیح مفصل خط‌به‌خط همراه با نمونه‌ها، ببینید:
**-> [account_info_double - چطور کار می‌کند](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**

---

## امضای متد

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**پیام درخواست:**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**پیام پاسخ:**

```protobuf
message AccountInfoDoubleReply {
  oneof response {
    AccountInfoDoubleData data = 1;
    Error error = 2;
  }
}

message AccountInfoDoubleData {
  double requested_value = 1;
}
```

---

## 🔽 ورودی

| پارامتر       | نوع                               | توضیحات                                                  |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoDoublePropertyType` (enum) | شناسه ویژگی که مشخص می‌کند کدام ویژگی بازیابی شود |
| `deadline`    | `datetime` (اختیاری)             | deadline برای فراخوانی gRPC (datetime از نوع UTC)       |
| `cancellation_event` | `asyncio.Event` (اختیاری) | رویدادی برای لغو عملیات                                   |

**گزینه‌های deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. با deadline (توصیه‌شده)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. با رویداد لغو
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# بعداً: cancel_event.set()

# 3. بدون deadline (در صورت پیکربندی از تایم‌اوت پیش‌فرض استفاده می‌کند)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ خروجی

| فیلد              | نوع       | نوع Python  | توضیحات                                          |
| ----------------- | --------- | ----------- | ------------------------------------------------ |
| `requested_value` | `double`  | `float`     | مقدار ویژگی حساب درخواست‌شده                      |

**مقدار بازگشتی:** این متد مستقیماً `float` بازمی‌گرداند (استخراج‌شده از `AccountInfoDoubleData.requested_value`).

---

## 🧱 enumهای مرتبط (از proto)

> **💡 نکته:** جدول‌ها برای خوانایی نام‌های ثابت ساده‌شده را نشان می‌دهند.
> در کد Python می‌توانید از فرم کامل یا کوتاه استفاده کنید:
>
> **فرمت کامل:** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **فرمت کوتاه:** `account_info_pb2.ACCOUNT_BALANCE`
>
> هر دو فرم در protobuf پایتون معتبرند. ما **فرمت کوتاه** را برای سادگی توصیه می‌کنیم.

### `AccountInfoDoublePropertyType`

تعریف‌شده در `mt5-term-api-account-information.proto`.

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `ACCOUNT_BALANCE` | 0 | موجودی حساب به ارز سپرده |
| `ACCOUNT_CREDIT` | 1 | اعتبار حساب به ارز سپرده |
| `ACCOUNT_PROFIT` | 2 | سود جاری یک حساب به ارز سپرده |
| `ACCOUNT_EQUITY` | 3 | Equity حساب به ارز سپرده |
| `ACCOUNT_MARGIN` | 4 | مارجین استفاده‌شده حساب به ارز سپرده |
| `ACCOUNT_MARGIN_FREE` | 5 | مارجین آزاد یک حساب به ارز سپرده |
| `ACCOUNT_MARGIN_LEVEL` | 6 | سطح مارجین حساب به درصد |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | سطح margin call (به درصد یا ارز سپرده) |
| `ACCOUNT_MARGIN_SO_SO` | 8 | سطح margin stop out (به درصد یا ارز سپرده) |
| `ACCOUNT_MARGIN_INITIAL` | 9 | مارجین اولیه (رزروشده برای سفارش‌های معلق) |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | مارجین نگهداری (حداقل Equity رزروشده) |
| `ACCOUNT_ASSETS` | 11 | دارایی‌های جاری یک حساب |
| `ACCOUNT_LIABILITIES` | 12 | بدهی‌های جاری روی یک حساب |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | مبلغ کمیسیون مسدودشده جاری |

**استفاده در Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# دسترسی مستقیم به ثابت‌ها
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# یا استفاده از نام کامل enum
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 نکات و ترفندها

* **اتصال مجدد خودکار:** همه متدهای `MT5Account` در برابر errorهای گذرای gRPC محافظت توکار دارند با اتصال مجدد خودکار از طریق `execute_with_reconnect`.
* **تایم‌اوت پیش‌فرض:** اگر `deadline` برابر `None` باشد، متد به‌طور نامحدود (یا تا تایم‌اوت سرور) منتظر می‌ماند.
* **انواع ویژگی:** سطوح margin call و stop out بسته به تنظیمات حساب می‌توانند به درصد یا ارز سپرده باشند.
* **ایمنی ریسه (Thread safety):** همه متدهای async را می‌توان به‌طور همزمان از چند تسک asyncio فراخوانی کرد.

---

## 🔗 نمونه‌های استفاده

### 1) دریافت موجودی حساب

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

        # دریافت موجودی
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"موجودی حساب: ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) دریافت Equity جاری

```python
async def get_equity(account: MT5Account) -> float:
    """دریافت Equity جاری حساب"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# استفاده:
equity = await get_equity(account)
print(f"Equity جاری: ${equity:.2f}")
```

### 3) بررسی سطح مارجین پیش از معامله

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    بررسی اینکه سطح مارجین بالاتر از آستانه حداقل است.

    Args:
        account: نمونه MT5Account
        min_level: حداقل سطح مارجین لازم (%)

    Returns:
        True اگر سطح مارجین کافی باشد

    Raises:
        ValueError: اگر سطح مارجین زیر حداقل باشد
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"سطح مارجین: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"سطح مارجین {margin_level:.2f}% زیر حداقل {min_level:.2f}% است"
        )

    return True

# استفاده:
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] معامله امن است")
except ValueError as e:
    print(f"[ERROR] نمی‌توان معامله کرد: {e}")
```

### 4) دریافت مارجین آزاد

```python
async def get_free_margin(account: MT5Account) -> float:
    """دریافت مارجین آزاد در دسترس"""
    # بدون deadline - از تایم‌اوت پیش‌فرض استفاده می‌کند
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# استفاده:
free_margin = await get_free_margin(account)
print(f"مارجین آزاد: ${free_margin:.2f}")
```

### 5) پایش سود/زیان شناور

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """پایش P/L شناور هر N ثانیه"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] P/L شناور: {sign}${profit:.2f}")

        except Exception as e:
            print(f"خطا: {e}")

        await asyncio.sleep(interval)

# استفاده:
# await monitor_profit(account, interval=5.0)  # به‌روزرسانی هر 5 ثانیه
```

### 6) بررسی چند ویژگی به‌صورت متوالی

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """دریافت اطلاعات جامع مارجین"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # دریافت مارجین استفاده‌شده
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # دریافت مارجین آزاد
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # دریافت سطح مارجین
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# استفاده:
info = await get_margin_info(account)
print(f"اطلاعات مارجین:")
print(f"  استفاده‌شده: ${info.used_margin:.2f}")
print(f"  آزاد: ${info.free_margin:.2f}")
print(f"  سطح: {info.margin_level:.2f}%")

# نکته: برای کارایی بهتر، به‌جای آن از account_summary() استفاده کنید
# تا همه ویژگی‌ها را در یک فراخوانی بگیرید
```

### 7) با رویداد لغو

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """دریافت موجودی با پشتیبانی از لغو"""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("عملیات لغو شد")
        raise

# استفاده:
cancel_event = asyncio.Event()

# شروع عملیات
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# لغو پس از 1 ثانیه
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("توسط کاربر لغو شد")
```

---

## 🔧 الگوهای رایج

### بررسی معامله امن

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    بررسی اینکه حساب مارجین آزاد کافی برای معامله دارد.

    Args:
        account: نمونه MT5Account
        required_margin: مارجین لازم برای معامله

    Returns:
        True اگر مارجین کافی در دسترس باشد
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[ERROR] مارجین ناکافی: نیاز ${required_margin:.2f}، موجود ${free_margin:.2f}")
        return False

    print(f"[OK] مارجین کافی: ${free_margin:.2f} در دسترس")
    return True
```

### سیستم هشدار سطح مارجین

```python
async def check_margin_warning(account: MT5Account):
    """بررسی سطح مارجین و هشدار در صورت پایین بودن بیش از حد"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] سطح مارجین {level:.2f}% - stop out قریب‌الوقوع!")
    elif level < 200:
        print(f"[WARNING] سطح مارجین {level:.2f}% - منطقه margin call")
    elif level < 500:
        print(f"[CAUTION] سطح مارجین {level:.2f}% - از نزدیک پایش کنید")
    else:
        print(f"[OK] سطح مارجین {level:.2f}%")
```

### بررسی سلامت حساب

```python
async def check_account_health(account: MT5Account):
    """بررسی جامع سلامت حساب"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # دریافت همه معیارهای بحرانی
    balance = await account.account_info_double(
        account_info_pb2.ACCOUNT_BALANCE,
        deadline
    )

    equity = await account.account_info_double(
        account_info_pb2.ACCOUNT_EQUITY,
        deadline
    )

    profit = await account.account_info_double(
        account_info_pb2.ACCOUNT_PROFIT,
        deadline
    )

    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline
    )

    print(f"گزارش سلامت حساب:")
    print(f"  موجودی: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")
    print(f"  P/L شناور: ${profit:+.2f}")
    print(f"  سطح مارجین: {margin_level:.2f}%")

    # امتیاز سلامت
    if margin_level > 500 and equity >= balance:
        print("  وضعیت: [HEALTHY]")
    elif margin_level > 200:
        print("  وضعیت: [MODERATE]")
    else:
        print("  وضعیت: [RISKY]")
```

---

## 📚 همچنین ببینید

* [account_summary](./account_summary.md) - دریافت همه ویژگی‌های حساب در یک فراخوانی (توصیه‌شده)
* [account_info_integer](./account_info_integer.md) - دریافت ویژگی‌های integer مشخص حساب
* [account_info_string](./account_info_string.md) - دریافت ویژگی‌های string مشخص حساب
