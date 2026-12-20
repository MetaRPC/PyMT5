# دریافت خلاصه کامل حساب

> **درخواست:** عکس فوری کامل حساب با **تمام ویژگی‌های ضروری** در یک فراخوانی واحد (موجودی، Equity، اهرم، ارز، زمان سرور، و غیره).

**اطلاعات API:**

* **API سطح‌پایین:** `MT5Account.account_summary(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.AccountHelper`
* **تعریف Proto:** `AccountSummary` (تعریف‌شده در `mt5-term-api-account-helper.proto`)

### RPC

* **سرویس:** `mt5_term_api.AccountHelper`
* **متد:** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
* **کلاینت سطح‌پایین (تولیدشده):** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 فقط نکات ضروری

* **چیست.** دریافت عکس فوری کامل حساب با تمام ویژگی‌های ضروری در یک فراخوانی.
* **چرا به آن نیاز دارید.** کارآمدترین روش برای دریافت چند ویژگی حساب (موجودی، Equity، اهرم، و غیره).
* **چه زمانی استفاده کنید.** از این برای اطلاعات کلی حساب استفاده کنید. متدهای `account_info_*` را فقط برای ویژگی‌های خاص تکی به کار ببرید.

---

## 🎯 هدف

از آن برای دریافت اطلاعات جامع حساب استفاده کنید:

* متد **توصیه‌شده** برای دریافت مرور کلی حساب
* دریافت موجودی، Equity، اعتبار در یک فراخوانی
* بررسی لاگین حساب، نام، سرور، شرکت
* دریافت اهرم و حالت معاملاتی (demo/real)
* دریافت ارز حساب
* دریافت زمان سرور همراه با آفست UTC
* کارآمد - یک رفت‌وبرگشت به جای چند فراخوانی

---

## 📚 آموزش

برای توضیح جزئی خط‌به‌خط همراه با مثال‌ها، ببینید:
**-> [account_summary - نحوه کار](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**

---

## امضای متد

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**پیام درخواست:**

```protobuf
message AccountSummaryRequest {
  // Empty - no parameters needed
}
```

**پیام پاسخ:**

```protobuf
message AccountSummaryReply {
  oneof response {
    AccountSummaryData data = 1;
    Error error = 2;
  }
}

message AccountSummaryData {
  int64 account_login = 1;
  double account_balance = 2;
  double account_equity = 3;
  string account_user_name = 4;
  int64 account_leverage = 5;
  MrpcEnumAccountTradeMode account_trade_mode = 6;
  string account_company_name = 7;
  string account_currency = 8;
  google.protobuf.Timestamp server_time = 9;
  int64 utc_timezone_server_time_shift_minutes = 10;
  double account_credit = 11;
  double account_margin = 12;
  int32 server_utc_offset_seconds = 13;
  google.protobuf.Timestamp server_time_utc = 14;
  double account_margin_free = 15;
  double account_margin_level = 16;
  MrpcEnumAccountMarginMode account_margin_mode = 17;
  bool account_trade_allowed = 18;
  bool account_trade_expert = 19;
  bool terminal_connected = 20;
  bool terminal_trade_allowed = 21;
}
```

---

## 🔽 ورودی

| پارامتر     | نوع                    | توضیحات                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (اختیاری)   | مهلت زمانی برای فراخوانی gRPC (datetime به‌صورت UTC)    |
| `cancellation_event` | `asyncio.Event` (اختیاری) | رویداد برای لغو عملیات                    |

**نیازی به property_id نیست** - این متد تمام ویژگی‌های موجود را برمی‌گرداند.

**گزینه‌های مهلت زمانی:**

```python
from datetime import datetime, timedelta, timezone

# 1. با مهلت زمانی (توصیه‌شده)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. با رویداد لغو
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. بدون مهلت زمانی (در صورت پیکربندی، از timeout پیش‌فرض استفاده می‌کند)
summary = await account.account_summary()
```

---

## ⬆️ خروجی - `AccountSummaryData`

| فیلد                                  | نوع                        | نوع پایتون | توضیحات                                          |
| -------------------------------------- | --------------------------- | ----------- | ---------------------------------------------------- |
| `account_login`                        | `int64`                     | `int`       | شماره حساب                                       |
| `account_balance`                      | `double`                    | `float`     | موجودی حساب به ارز واریز                  |
| `account_equity`                       | `double`                    | `float`     | Equity حساب (موجودی + سود/زیان شناور)      |
| `account_user_name`                    | `string`                    | `str`       | نام صاحب حساب                                   |
| `account_leverage`                     | `int64`                     | `int`       | اهرم حساب (مثلاً 100 برای 1:100)              |
| `account_trade_mode`                   | `MrpcEnumAccountTradeMode`  | `int`       | حالت معاملاتی: 0=DEMO، 1=CONTEST، 2=REAL               |
| `account_company_name`                 | `string`                    | `str`       | نام کارگزار/شرکت                                  |
| `account_currency`                     | `string`                    | `str`       | ارز حساب (USD، EUR، و غیره)                    |
| `server_time`                          | `google.protobuf.Timestamp` | `Timestamp` | زمان فعلی سرور                                  |
| `utc_timezone_server_time_shift_minutes` | `int64`                   | `int`       | آفست منطقه زمانی سرور از UTC (به دقیقه)         |
| `account_credit`                       | `double`                    | `float`     | اعتبار حساب به ارز واریز                   |
| `account_margin`                       | `double`                    | `float`     | مارجین استفاده‌شده فعلی (ارز واریز)             |
| `server_utc_offset_seconds`            | `int32`                     | `int`       | آفست منطقه زمانی سرور از UTC (به ثانیه)         |
| `server_time_utc`                      | `google.protobuf.Timestamp` | `Timestamp` | زمان فعلی سرور به UTC                            |
| `account_margin_free`                  | `double`                    | `float`     | مارجین آزاد موجود (ارز واریز)             |
| `account_margin_level`                 | `double`                    | `float`     | سطح مارجین به درصد                              |
| `account_margin_mode`                  | `MrpcEnumAccountMarginMode` | `int`       | حالت محاسبه مارجین                              |
| `account_trade_allowed`                | `bool`                      | `bool`      | اینکه آیا معامله در حساب مجاز است            |
| `account_trade_expert`                 | `bool`                      | `bool`      | اینکه آیا معامله با Expert Advisor مجاز است            |
| `terminal_connected`                   | `bool`                      | `bool`      | اینکه آیا ترمینال به سرور متصل است      |
| `terminal_trade_allowed`               | `bool`                      | `bool`      | اینکه آیا معامله در ترمینال مجاز است           |

**مقدار بازگشتی:** این متد شیء `AccountSummaryData` را برمی‌گرداند که تمام فیلدهای آن به‌صورت attribute قابل دسترسی‌اند.

---

## 🧱 enum های مرتبط (از proto)

> **نکته:** جدول‌ها نام‌های ثابت ساده‌شده را برای خوانایی نشان می‌دهند.
> در کد پایتون، از مسیر کامل enum از ماژول account_helper استفاده کنید.

### `MrpcEnumAccountTradeMode`

تعریف‌شده در `mt5-term-api-account-helper.proto`.

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | حساب دمو |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | حساب مسابقه |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | حساب واقعی |

**استفاده در پایتون:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# دسترسی به ثابت‌ها
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# بررسی حالت حساب
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("حساب واقعی - مراقب باشید!")
```

---

## 🧩 نکات و توصیه‌ها

* **متد توصیه‌شده:** این کارآمدترین روش برای دریافت اطلاعات حساب است - به جای چند فراخوانی `account_info_*` از آن استفاده کنید.
* **اتصال مجدد خودکار:** تمام متدهای `MT5Account` محافظت داخلی در برابر خطاهای گذرای gRPC با اتصال مجدد خودکار از طریق `execute_with_reconnect` دارند.
* **timeout پیش‌فرض:** اگر `deadline` برابر `None` باشد، متد به‌طور نامحدود (یا تا timeout سرور) منتظر می‌ماند.
* **نیاز به اتصال:** باید پیش از استفاده از این متد، `connect_by_host_port()` یا `connect_by_server_name()` را فراخوانی کنید.
* **اطلاعات مارجین گنجانده‌شده:** این متد از قبل `account_margin`، `account_margin_free` و `account_margin_level` (به‌علاوه `account_margin_mode`) را برمی‌گرداند — برای آن‌ها نیازی به فراخوانی‌های جداگانه `account_info_double()` نیست.
* **زمان سرور:** فیلد `server_time` یک Timestamp پروتوباف است - با `.ToDatetime()` یا `.seconds` تبدیل کنید.

---

## 🔗 نمونه‌های استفاده

### 1) دریافت خلاصه کامل حساب

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    # ایجاد نمونه حساب
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # ابتدا اتصال
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # تنظیم مهلت زمانی
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # دریافت خلاصه
        summary = await account.account_summary(deadline=deadline)

        # دسترسی به فیلدها
        print(f"خلاصه حساب:")
        print(f"  شناسه ورود: {summary.account_login}")
        print(f"  نام: {summary.account_user_name}")
        print(f"  موجودی: ${summary.account_balance:.2f}")
        print(f"  Equity: ${summary.account_equity:.2f}")
        print(f"  اعتبار: ${summary.account_credit:.2f}")
        print(f"  ارز: {summary.account_currency}")
        print(f"  اهرم: 1:{summary.account_leverage}")
        print(f"  کارگزار: {summary.account_company_name}")

        # حالت معاملاتی
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  حالت: {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) چاپ اطلاعات قالب‌بندی‌شده حساب

```python
async def print_account_info(account: MT5Account):
    """چاپ اطلاعات حساب به‌صورت زیبا قالب‌بندی‌شده"""
    summary = await account.account_summary()

    # تعیین نوع حساب
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # محاسبه P/L شناور
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"اطلاعات حساب")
    print(f"{'='*60}")
    print(f"حساب:     #{summary.account_login} ({summary.account_user_name})")
    print(f"نوع:        {mode}")
    print(f"کارگزار:      {summary.account_company_name}")
    print(f"ارز:    {summary.account_currency}")
    print(f"اهرم:    1:{summary.account_leverage}")
    print(f"")
    print(f"موجودی:     ${summary.account_balance:,.2f}")
    print(f"اعتبار:      ${summary.account_credit:,.2f}")
    print(f"Equity:      ${summary.account_equity:,.2f}")
    print(f"شناور:    ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# استفاده:
await print_account_info(account)
```

### 3) بررسی سلامت حساب

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    بررسی جامع سلامت حساب.

    مقدار بازگشتی:
        دیکشنری شامل معیارهای سلامت و وضعیت
    """
    summary = await account.account_summary()

    # محاسبه معیارها
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # تعیین وضعیت سلامت
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # ارزیابی سلامت
    if equity > balance and pnl_percent > 5:
        status = "EXCELLENT"
    elif equity > balance:
        status = "HEALTHY"
    elif abs(pnl_percent) < 5:
        status = "NEUTRAL"
    elif pnl_percent < -10:
        status = "CRITICAL"
    else:
        status = "WARNING"

    health = {
        "status": status,
        "account_type": account_type,
        "balance": balance,
        "equity": equity,
        "floating_pnl": floating_pnl,
        "pnl_percent": pnl_percent,
        "leverage": summary.account_leverage,
        "currency": summary.account_currency
    }

    print(f"سلامت حساب: {status}")
    print(f"  موجودی: ${balance:,.2f}")
    print(f"  Equity: ${equity:,.2f}")
    print(f"  P/L: ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# استفاده:
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[WARNING] حساب نیاز به توجه دارد!")
```

### 4) دریافت زمان سرور

```python
async def get_server_time(account: MT5Account):
    """دریافت زمان سرور و اطلاعات منطقه زمانی"""
    summary = await account.account_summary()

    # زمان فعلی سرور به UTC (بدون ابهام، آگاه از منطقه زمانی)
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # آفست منطقه زمانی سرور از UTC
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # زمان محلی ساعت‌دیواری سرور = UTC سرور + آفست
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"زمان سرور (UTC): {server_utc}")
    print(f"آفست UTC: {tz_offset_hours:+.1f} ساعت")
    print(f"زمان محلی سرور: {server_local}")

    return server_utc

# استفاده:
server_time = await get_server_time(account)
```

### 5) اعتبارسنجی حساب پیش از معامله

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    اعتبارسنجی اینکه حساب برای معامله آماده است.

    مقدار بازگشتی:
        True اگر حساب تمام بررسی‌ها را پشت سر بگذارد
    """
    summary = await account.account_summary()

    # بررسی 1: حداقل موجودی
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[ERROR] موجودی بسیار کم: ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # بررسی 2: Equity > موجودی (بدون زیان سنگین)
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[ERROR] زیان سنگین: ${pnl:.2f}")
        return False

    # بررسی 3: اهرم معقول
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[WARNING] اهرم غیرعادی: 1:{summary.account_leverage}")

    # بررسی 4: ارز پشتیبانی‌شده
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[WARNING] ارز پشتیبانی‌نشده: {summary.account_currency}")

    print(f"[OK] اعتبارسنجی حساب موفق بود:")
    print(f"   موجودی: ${summary.account_balance:.2f}")
    print(f"   Equity: ${summary.account_equity:.2f}")
    print(f"   اهرم: 1:{summary.account_leverage}")

    return True

# استفاده:
if await validate_for_trading(account):
    # شروع معامله
    pass
else:
    print("نمی‌توان در این حساب معامله کرد")
```

### 6) ثبت لاگ شروع نشست

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """ثبت لاگ شروع نشست با جزئیات کامل حساب"""
    summary = await account.account_summary()

    # راه‌اندازی لاگ‌گیری
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # دریافت نام حالت
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # ثبت لاگ اطلاعات نشست
    logging.info("=" * 60)
    logging.info("نشست معاملاتی آغاز شد")
    logging.info(f"حساب: #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"کارگزار: {summary.account_company_name}")
    logging.info(f"حالت: {mode}")
    logging.info(f"موجودی: {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"اهرم: 1:{summary.account_leverage}")

    # زمان سرور
    server_time = summary.server_time.ToDatetime()
    logging.info(f"زمان سرور: {server_time}")
    logging.info("=" * 60)

# استفاده:
await log_session_start(account)
```

### 7) پایش Equity حساب

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    پایش تغییرات Equity حساب.

    آرگومان‌ها:
        account: نمونه MT5Account
        interval: بازه به‌روزرسانی به ثانیه
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # محاسبه تغییر
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"شناور: ${floating:+,.2f} | "
                      f"تغییر: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"شناور: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"خطا: {e}")

        await asyncio.sleep(interval)

# استفاده:
# await monitor_equity(account, interval=10.0)  # به‌روزرسانی هر 10 ثانیه
```

### 8) مقایسه چند حساب

```python
from dataclasses import dataclass

@dataclass
class AccountSummary:
    login: int
    name: str
    balance: float
    equity: float
    leverage: int
    currency: str
    mode: str

async def compare_accounts(accounts: list[MT5Account]) -> list[AccountSummary]:
    """
    دریافت خلاصه‌ها برای چند حساب.

    آرگومان‌ها:
        accounts: فهرستی از نمونه‌های MT5Account

    مقدار بازگشتی:
        فهرستی از اشیاء AccountSummary
    """
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    summaries = []

    for account in accounts:
        summary = await account.account_summary()

        summaries.append(AccountSummary(
            login=summary.account_login,
            name=summary.account_user_name,
            balance=summary.account_balance,
            equity=summary.account_equity,
            leverage=summary.account_leverage,
            currency=summary.account_currency,
            mode=mode_names.get(summary.account_trade_mode, "UNKNOWN")
        ))

    # چاپ مقایسه
    print("\nمقایسه حساب:")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# استفاده:
# account1 = MT5Account(...)
# account2 = MT5Account(...)
# summaries = await compare_accounts([account1, account2])
```

---

## الگوهای رایج

### بررسی مقداردهی اولیه حساب

```python
async def initialize_account(account: MT5Account):
    """مقداردهی اولیه و اعتبارسنجی اتصال حساب"""
    # اتصال
    await account.connect_by_server_name("MetaQuotes-Demo")

    # دریافت خلاصه برای تأیید اتصال
    summary = await account.account_summary()

    print(f"[OK] به حساب #{summary.account_login} متصل شد")
    print(f"   موجودی: ${summary.account_balance:.2f} {summary.account_currency}")

    # بازگرداندن خلاصه برای استفاده بعدی
    return summary
```

### ارزیابی ریسک

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """ارزیابی سطح ریسک معامله"""
    summary = await account.account_summary()

    # محاسبه عوامل ریسک
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # امتیاز ریسک
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # بررسی زیان‌های فعلی
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"ارزیابی ریسک: {risk}")
    print(f"  اهرم: 1:{leverage}")
    print(f"  موجودی: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

---

## 📚 همچنین ببینید

* [account_info_double](./account_info_double.md) - دریافت ویژگی‌های double خاص حساب (مارجین، و غیره)
* [account_info_integer](./account_info_integer.md) - دریافت ویژگی‌های integer خاص حساب
* [account_info_string](./account_info_string.md) - دریافت ویژگی‌های string خاص حساب
