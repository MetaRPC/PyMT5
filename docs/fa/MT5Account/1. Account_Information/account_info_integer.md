# دریافت ویژگی‌های Integer حساب

> **درخواست:** یک ویژگی حساب از نوع integer مشخص از ترمینال **MT5** با استفاده از شناسه ویژگی.

**اطلاعات API:**

* **API سطح پایین:** `MT5Account.account_info_integer(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.AccountInformation`
* **تعریف Proto:** `AccountInfoInteger` (تعریف‌شده در `mt5-term-api-account-information.proto`)

### RPC

* **سرویس:** `mt5_term_api.AccountInformation`
* **متد:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **کلاینت سطح پایین (تولیدشده):** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 فقط ملزومات

* **چیست.** یک ویژگی حساب از نوع integer مشخص را بر اساس شناسه بازیابی می‌کند (login، اهرم، حالت معامله و غیره).
* **چرا به آن نیاز دارید.** تنظیمات تک‌تک حساب را بدون واکشی همه داده‌ها می‌گیرید. برای بررسی‌های پیکربندی مفید است.
* **چه وقت استفاده کنید.** برای چند ویژگی از `account_summary()` استفاده کنید. برای پرس‌وجوی تک‌ویژگی از این متد استفاده کنید.

---

## 🎯 هدف

از آن برای پرس‌وجوی ویژگی‌های integer مشخص حساب استفاده کنید:

* دریافت شماره login حساب
* بررسی اهرم حساب
* تأیید مجوزهای معاملاتی (مجاز بودن معامله، مجاز بودن expert)
* بررسی حالت معامله حساب (demo/real/contest)
* دریافت حداکثر محدودیت سفارش‌های معلق
* تأیید حالت محاسبه مارجین
* بررسی تنظیمات FIFO close و hedge

---

## 📚 آموزش

برای توضیح مفصل خط‌به‌خط همراه با نمونه‌ها، ببینید:
**-> [account_info_integer - چطور کار می‌کند](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**

---

## امضای متد

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**پیام درخواست:**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**پیام پاسخ:**

```protobuf
message AccountInfoIntegerReply {
  oneof response {
    AccountInfoIntegerData data = 1;
    Error error = 2;
  }
}

message AccountInfoIntegerData {
  int64 requested_value = 1;
}
```

---

## 🔽 ورودی

| پارامتر       | نوع                               | توضیحات                                                  |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | شناسه ویژگی که مشخص می‌کند کدام ویژگی بازیابی شود |
| `deadline`    | `datetime` (اختیاری)             | deadline برای فراخوانی gRPC (datetime از نوع UTC)       |
| `cancellation_event` | `asyncio.Event` (اختیاری) | رویدادی برای لغو عملیات                                   |

**گزینه‌های deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. با deadline (توصیه‌شده)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. با رویداد لغو
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. بدون deadline (در صورت پیکربندی از تایم‌اوت پیش‌فرض استفاده می‌کند)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ خروجی

| فیلد              | نوع     | نوع Python  | توضیحات                                          |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `requested_value` | `int64` | `int`       | مقدار ویژگی حساب درخواست‌شده                      |

**مقدار بازگشتی:** این متد مستقیماً `int` بازمی‌گرداند (استخراج‌شده از `AccountInfoIntegerData.requested_value`).

---

## 🧱 enumهای مرتبط (از proto)

> **نکته:** جدول‌ها برای خوانایی نام‌های ثابت ساده‌شده را نشان می‌دهند.
> در کد Python می‌توانید از فرم کامل یا کوتاه استفاده کنید:
>
> **فرمت کامل:** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **فرمت کوتاه:** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> هر دو فرم در protobuf پایتون معتبرند. ما **فرمت کوتاه** را برای سادگی توصیه می‌کنیم.

### `AccountInfoIntegerPropertyType`

تعریف‌شده در `mt5-term-api-account-information.proto`.

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `ACCOUNT_LOGIN` | 0 | شماره حساب |
| `ACCOUNT_TRADE_MODE` | 1 | حالت معامله حساب (demo/real/contest) |
| `ACCOUNT_LEVERAGE` | 2 | اهرم حساب |
| `ACCOUNT_LIMIT_ORDERS` | 3 | حداکثر تعداد مجاز سفارش‌های معلق فعال |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | حالت تعیین حداقل مارجین مجاز |
| `ACCOUNT_TRADE_ALLOWED` | 5 | معامله مجاز برای حساب جاری |
| `ACCOUNT_TRADE_EXPERT` | 6 | معامله مجاز برای یک Expert Advisor |
| `ACCOUNT_MARGIN_MODE` | 7 | حالت محاسبه مارجین |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | تعداد ارقام پس از نقطه اعشار برای ارز حساب |
| `ACCOUNT_FIFO_CLOSE` | 9 | پرچمی که نشان می‌دهد یک موقعیت فقط با قانون FIFO بسته می‌شود |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | hedging مجاز است |

**استفاده در Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# دسترسی مستقیم به ثابت‌ها
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# یا استفاده از نام کامل enum
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 نکات و ترفندها

* **اتصال مجدد خودکار:** همه متدهای `MT5Account` در برابر errorهای گذرای gRPC محافظت توکار دارند با اتصال مجدد خودکار از طریق `execute_with_reconnect`.
* **تایم‌اوت پیش‌فرض:** اگر `deadline` برابر `None` باشد، متد به‌طور نامحدود (یا تا تایم‌اوت سرور) منتظر می‌ماند.
* **account_summary را ترجیح دهید:** برای چند ویژگی، به‌جای آن از `account_summary()` استفاده کنید تا از چند رفت‌وبرگشت جلوگیری شود.
* **اتصال لازم است:** پیش از استفاده از این متد باید `connect_by_host_port()` یا `connect_by_server_name()` را فراخوانی کنید.
* **مقادیر بولی:** ویژگی‌هایی مانند `TRADE_ALLOWED`، `TRADE_EXPERT`، `FIFO_CLOSE`، `HEDGE_ALLOWED` مقدار 1 (true) یا 0 (false) بازمی‌گردانند.
* **ایمنی ریسه (Thread safety):** همه متدهای async را می‌توان به‌طور همزمان از چند تسک asyncio فراخوانی کرد.
* **مدیریت UUID:** در صورت ارائه‌نشدن، UUID نمونه ترمینال به‌طور خودکار توسط سرور تولید می‌شود. 
  برای کنترل صریح (مثلاً در سناریوهای استریم)، `id_=uuid4()` را به سازنده پاس دهید.

---

## 🔗 نمونه‌های استفاده

### 1) دریافت اهرم حساب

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

        # دریافت اهرم
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"اهرم حساب: 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) دریافت شماره login حساب

```python
async def get_account_login(account: MT5Account) -> int:
    """دریافت شماره login حساب"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# استفاده:
login = await get_account_login(account)
print(f"Login حساب: {login}")
```

### 3) بررسی مجاز بودن معامله

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    بررسی اینکه معامله برای این حساب مجاز است.

    Returns:
        True اگر معامله مجاز باشد، در غیر این صورت False
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # مقدار 1 (true) یا 0 (false) بازمی‌گرداند
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] معامله مجاز است")
    else:
        print("[ERROR] معامله غیرفعال است")

    return is_allowed

# استفاده:
if await is_trading_allowed(account):
    # ثبت سفارش‌ها
    pass
else:
    print("نمی‌توان روی این حساب معامله کرد")
```

### 4) بررسی مجوزهای Expert Advisor

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """بررسی اینکه Expert Advisorها مجاز به معامله هستند"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# استفاده:
if await is_ea_allowed(account):
    print("[OK] Expert Advisorها می‌توانند معامله کنند")
else:
    print("[ERROR] Expert Advisorها غیرفعال هستند")
```

### 5) دریافت حداکثر محدودیت سفارش‌های معلق

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """دریافت حداکثر تعداد مجاز سفارش‌های معلق"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# استفاده:
max_orders = await get_max_pending_orders(account)
print(f"حداکثر سفارش‌های معلق: {max_orders}")

if max_orders == 0:
    print("[WARNING] بدون محدودیت روی سفارش‌های معلق (یا نامحدود)")
```

### 6) بررسی نوع حساب (demo/real/contest)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    دریافت حالت معامله حساب.

    Returns:
        "DEMO"، "CONTEST" یا "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # نگاشت به نام‌های خوانا
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"نوع حساب: {mode_name}")

    return mode_name

# استفاده:
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[WARNING] در حال اجرا روی حساب demo")
elif account_type == "REAL":
    print("[CRITICAL] در حال اجرا روی حساب real - مراقب باشید!")
```

### 7) بررسی تنظیمات hedging

```python
async def check_hedging_settings(account: MT5Account):
    """بررسی اینکه hedging و FIFO close فعال هستند"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # بررسی مجاز بودن hedging
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # بررسی قانون FIFO close
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"تنظیمات hedging:")
    print(f"  hedging مجاز: {'بله' if hedge_allowed else 'خیر'}")
    print(f"  FIFO close: {'فعال' if fifo_close else 'غیرفعال'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# استفاده:
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] می‌توان موقعیت‌های متضاد روی یک نماد باز کرد")
else:
    print("[INFO] نمی‌توان hedge کرد - فقط حالت netting")
```

---

## الگوهای رایج

### اعتبارسنجی پیش از معامله

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    اعتبارسنجی آماده بودن حساب برای معامله.

    Returns:
        True اگر حساب آماده معامله باشد
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # بررسی مجاز بودن معامله
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] معامله روی این حساب غیرفعال است")
        return False

    # بررسی معقول بودن اهرم
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] تنظیم اهرم نامعتبر است")
        return False

    print(f"[OK] حساب آماده معامله است (اهرم: 1:{leverage})")
    return True
```

### بررسی‌کننده نوع حساب

```python
async def require_demo_account(account: MT5Account):
    """اطمینان از اجرا روی حساب demo (بررسی ایمنی)"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] این اسکریپت به حساب DEMO نیاز دارد! حالت فعلی: {trade_mode}"
        )

    print("[OK] تأیید شد: در حال اجرا روی حساب DEMO")
```

---

## 📚 همچنین ببینید

* [account_summary](./account_summary.md) - دریافت همه ویژگی‌های حساب در یک فراخوانی (توصیه‌شده)
* [account_info_double](./account_info_double.md) - دریافت ویژگی‌های double مشخص حساب
* [account_info_string](./account_info_string.md) - دریافت ویژگی‌های string مشخص حساب
