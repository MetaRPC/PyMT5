# الحصول على ملخص الحساب الكامل (`account_summary`)

> **الطلب:** جلب لقطة كاملة للحساب تتضمن جميع الخصائص الأساسية في استدعاء واحد، مثل الرصيد وحقوق الملكية والرافعة المالية والعملة ووقت الخادم.

**معلومات API:**

- **واجهة المستوى المنخفض:** `MT5Account.account_summary(...)` (معرّفة في `package/MetaRpcMT5/mt5_account.py`)
- **خدمة gRPC:** `mt5_term_api.AccountHelper`
- **تعريف Proto:** `AccountSummary` (في `mt5-term-api-account-helper.proto`)

### RPC

- **الخدمة:** `mt5_term_api.AccountHelper`
- **الطريقة:** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
- **عميل المستوى المنخفض (مولّد):** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## الأساسيات

- **ما هي؟** تسترجع لقطة كاملة للحساب تشمل الخصائص الأساسية في استدعاء واحد.
- **لماذا تُستخدم؟** الطريقة الأكثر كفاءة لجلب عدة خصائص، مثل الرصيد وحقوق الملكية والرافعة المالية.
- **متى تُستخدم؟** استخدمها للحصول على معلومات الحساب العامة. استخدم طرق `account_info_*` عند الحاجة إلى خاصية منفردة فقط.

---

## الغرض

تُستخدم للحصول على معلومات شاملة عن الحساب:

- **موصى بها** للحصول على نظرة عامة على الحساب.
- جلب الرصيد وحقوق الملكية والائتمان في استدعاء واحد.
- التحقق من رقم الحساب والاسم والخادم والشركة.
- معرفة الرافعة المالية ونمط التداول (تجريبي أو حقيقي).
- معرفة عملة الحساب.
- جلب وقت الخادم مع إزاحة UTC.
- تقليل الاتصالات: رحلة واحدة إلى الخادم بدلًا من عدة استدعاءات.

---

## شرح تفصيلي

لشرح خطوة بخطوة مع أمثلة، راجع:
**[account_summary — آلية العمل](../HOW_IT_WORK/1.%20Account_information_HOW/account_summary_HOW.md)**

---

## توقيع الطريقة

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**رسالة الطلب:**

```protobuf
message AccountSummaryRequest {
  // Empty - no parameters needed
}
```

**رسالة الرد:**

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

## معاملات الإدخال

| المعامل | النوع | الوصف |
|---|---|---|
| `deadline` | `datetime` (اختياري) | الموعد النهائي لاستدعاء gRPC، بتوقيت UTC |
| `cancellation_event` | `asyncio.Event` (اختياري) | حدث لإلغاء العملية |

لا يلزم `property_id`؛ إذ تعيد هذه الطريقة جميع الخصائص المتاحة.

### خيارات الموعد النهائي

```python
from datetime import datetime, timedelta, timezone

# 1. مع تحديد موعد نهائي (موصى به)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. باستخدام حدث الإلغاء
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. دون موعد نهائي (تُستخدم المهلة الافتراضية إن كانت مضبوطة)
summary = await account.account_summary()
```

---

## المخرجات — `AccountSummaryData`

| الحقل | النوع | نوع Python | الوصف |
|---|---|---|---|
| `account_login` | `int64` | `int` | رقم الحساب |
| `account_balance` | `double` | `float` | رصيد الحساب بعملة الإيداع |
| `account_equity` | `double` | `float` | حقوق الملكية (الرصيد مع الربح أو الخسارة العائمة) |
| `account_user_name` | `string` | `str` | اسم مالك الحساب |
| `account_leverage` | `int64` | `int` | الرافعة المالية، مثل 100 للنسبة 1:100 |
| `account_trade_mode` | `MrpcEnumAccountTradeMode` | `int` | نمط التداول: 0 تجريبي، 1 منافسة، 2 حقيقي |
| `account_company_name` | `string` | `str` | اسم الوسيط أو الشركة |
| `account_currency` | `string` | `str` | عملة الحساب، مثل USD أو EUR |
| `server_time` | `google.protobuf.Timestamp` | `Timestamp` | وقت الخادم الحالي |
| `utc_timezone_server_time_shift_minutes` | `int64` | `int` | إزاحة المنطقة الزمنية للخادم عن UTC بالدقائق |
| `account_credit` | `double` | `float` | ائتمان الحساب بعملة الإيداع |
| `account_margin` | `double` | `float` | الهامش المستخدم حاليًا بعملة الإيداع |
| `server_utc_offset_seconds` | `int32` | `int` | إزاحة المنطقة الزمنية للخادم عن UTC بالثواني |
| `server_time_utc` | `google.protobuf.Timestamp` | `Timestamp` | وقت الخادم الحالي بتوقيت UTC |
| `account_margin_free` | `double` | `float` | الهامش الحر المتاح بعملة الإيداع |
| `account_margin_level` | `double` | `float` | مستوى الهامش بالنسبة المئوية |
| `account_margin_mode` | `MrpcEnumAccountMarginMode` | `int` | نمط حساب الهامش |
| `account_trade_allowed` | `bool` | `bool` | هل التداول مسموح على الحساب |
| `account_trade_expert` | `bool` | `bool` | هل التداول عبر Expert Advisor مسموح |
| `terminal_connected` | `bool` | `bool` | هل المحطة متصلة بالخادم |
| `terminal_trade_allowed` | `bool` | `bool` | هل التداول مسموح في المحطة |

**القيمة المعادة:** كائن `AccountSummaryData`، ويمكن الوصول إلى جميع حقوله كخصائص للكائن.

---

## التعدادات ذات الصلة (من Proto)

> تعرض الجداول أسماء مختصرة للثوابت. في Python استخدم المسار الكامل للتعداد من وحدة `account_helper`.

### `MrpcEnumAccountTradeMode`

مُعرّف في `mt5-term-api-account-helper.proto`.

| الثابت | القيمة | الوصف |
|---|---:|---|
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | حساب تجريبي |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | حساب منافسة |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | حساب حقيقي |

**الاستخدام في Python:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# الوصول إلى الثوابت
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# التحقق من نمط الحساب
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("حساب حقيقي - كن حذرًا!")
```

---

## ملاحظات ونصائح

- **الطريقة الموصى بها:** هذه الطريقة الأكثر كفاءة للحصول على معلومات الحساب؛ استخدمها بدلًا من إجراء عدة استدعاءات `account_info_*`.
- **إعادة الاتصال تلقائيًا:** تتمتع جميع طرق `MT5Account` بحماية مدمجة من أخطاء gRPC العابرة، مع إعادة اتصال عبر `execute_with_reconnect`.
- **المهلة الافتراضية:** إذا كانت `deadline` تساوي `None`، فستنتظر الطريقة إلى أجل غير محدد أو حتى انتهاء مهلة الخادم.
- **يلزم الاتصال:** استدعِ `connect_by_host_port()` أو `connect_by_server_name()` قبل استخدام هذه الطريقة.
- **بيانات الهامش مشمولة:** تعيد الطريقة `account_margin` و`account_margin_free` و`account_margin_level` وكذلك `account_margin_mode`؛ فلا حاجة إلى استدعاءات منفصلة لـ`account_info_double()` لهذه القيم.
- **وقت الخادم:** الحقل `server_time` من نوع protobuf `Timestamp`؛ حوّله باستخدام `.ToDatetime()` أو اقرأ `.seconds`.

---

## أمثلة الاستخدام

### 1) الحصول على ملخص الحساب الكامل

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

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

        # جلب الملخص
        summary = await account.account_summary(deadline=deadline)

        # الوصول إلى الحقول
        print(f"ملخص الحساب:")
        print(f"  تسجيل الدخول: {summary.account_login}")
        print(f"  الاسم: {summary.account_user_name}")
        print(f"  الرصيد: ${summary.account_balance:.2f}")
        print(f"  حقوق الملكية: ${summary.account_equity:.2f}")
        print(f"  الائتمان: ${summary.account_credit:.2f}")
        print(f"  العملة: {summary.account_currency}")
        print(f"  الرافعة: 1:{summary.account_leverage}")
        print(f"  الوسيط: {summary.account_company_name}")

        # نمط التداول
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  الوضع: {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) طباعة معلومات الحساب بتنسيق واضح

```python
async def print_account_info(account: MT5Account):
    """طباعة معلومات الحساب بتنسيق واضح"""
    summary = await account.account_summary()

    # تحديد نوع الحساب
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # حساب الربح أو الخسارة العائمة
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"ACCOUNT INFORMATION")
    print(f"{'='*60}")
    print(f"الحساب:     #{summary.account_login} ({summary.account_user_name})")
    print(f"النوع:        {mode}")
    print(f"الوسيط:      {summary.account_company_name}")
    print(f"العملة:    {summary.account_currency}")
    print(f"الرافعة:    1:{summary.account_leverage}")
    print(f"")
    print(f"الرصيد:     ${summary.account_balance:,.2f}")
    print(f"الائتمان:      ${summary.account_credit:,.2f}")
    print(f"حقوق الملكية:      ${summary.account_equity:,.2f}")
    print(f"العائم:    ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# مثال الاستخدام:
await print_account_info(account)
```

### 3) التحقق من سلامة الحساب

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    Comprehensive account health check.

    Returns:
        Dictionary with health metrics and status
    """
    summary = await account.account_summary()

    # حساب المقاييس
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # تحديد حالة الحساب
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # تقييم الحالة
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

    print(f"حالة الحساب: {status}")
    print(f"  الرصيد: ${balance:,.2f}")
    print(f"  حقوق الملكية: ${equity:,.2f}")
    print(f"  الربح/الخسارة: ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# مثال الاستخدام:
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[WARNING] الحساب يحتاج إلى انتباه!")
```

### 4) الحصول على وقت الخادم

```python
async def get_server_time(account: MT5Account):
    """الحصول على وقت الخادم ومعلومات المنطقة الزمنية"""
    summary = await account.account_summary()

    # وقت الخادم الحالي بتوقيت UTC، مع منطقة زمنية واضحة
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # إزاحة المنطقة الزمنية للخادم عن UTC
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # وقت الخادم المحلي = وقت UTC للخادم + الإزاحة
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"وقت الخادم (UTC): {server_utc}")
    print(f"إزاحة UTC: {tz_offset_hours:+.1f} ساعة")
    print(f"التوقيت المحلي للخادم: {server_local}")

    return server_utc

# مثال الاستخدام:
server_time = await get_server_time(account)
```

### 5) التحقق من الحساب قبل التداول

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    Validate account is ready for trading.

    Returns:
        True if account passes all checks
    """
    summary = await account.account_summary()

    # الفحص 1: الحد الأدنى للرصيد
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[ERROR] الرصيد منخفض جدًا: ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # الفحص 2: حقوق الملكية أكبر من الرصيد (لا توجد خسائر كبيرة)
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[ERROR] خسائر فادحة: ${pnl:.2f}")
        return False

    # الفحص 3: الرافعة المالية ضمن نطاق معقول
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[WARNING] رافعة غير معتادة: 1:{summary.account_leverage}")

    # الفحص 4: عملة مدعومة
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[WARNING] عملة غير مدعومة: {summary.account_currency}")

    print(f"[OK] نجح التحقق من الحساب:")
    print(f"   الرصيد: ${summary.account_balance:.2f}")
    print(f"   حقوق الملكية: ${summary.account_equity:.2f}")
    print(f"   الرافعة: 1:{summary.account_leverage}")

    return True

# مثال الاستخدام:
if await validate_for_trading(account):
    # بدء التداول
    pass
else:
    print("لا يمكن التداول على هذا الحساب")
```

### 6) تسجيل بداية الجلسة

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """تسجيل بدء الجلسة مع تفاصيل الحساب الكاملة"""
    summary = await account.account_summary()

    # إعداد التسجيل
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # الحصول على اسم النمط
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # تسجيل معلومات الجلسة
    logging.info("=" * 60)
    logging.info("TRADING SESSION STARTED")
    logging.info(f"Account: #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"Broker: {summary.account_company_name}")
    logging.info(f"Mode: {mode}")
    logging.info(f"Balance: {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"Leverage: 1:{summary.account_leverage}")

    # وقت الخادم
    server_time = summary.server_time.ToDatetime()
    logging.info(f"Server Time: {server_time}")
    logging.info("=" * 60)

# مثال الاستخدام:
await log_session_start(account)
```

### 7) مراقبة حقوق ملكية الحساب

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    Monitor account equity changes.

    Args:
        account: MT5Account instance
        interval: Update interval in seconds
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # حساب التغير
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Floating: ${floating:+,.2f} | "
                      f"Change: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Floating: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"خطأ: {e}")

        await asyncio.sleep(interval)

# مثال الاستخدام:
# لتشغيل مراقبة حقوق الملكية: await monitor_equity(account, interval=10.0)  # تحديث كل 10 ثوانٍ
```

### 8) مقارنة عدة حسابات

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
    Get summaries for multiple accounts.

    Args:
        accounts: List of MT5Account instances

    Returns:
        List of AccountSummary objects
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

    # طباعة المقارنة
    print("\nمقارنة الحسابات:")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# مثال الاستخدام:
# إنشاء الحساب الأول: account1 = MT5Account(...)
# إنشاء الحساب الثاني: account2 = MT5Account(...)
# مقارنة الحسابين: summaries = await compare_accounts([account1, account2])
```

---

## أنماط شائعة

### التحقق من تهيئة الحساب

```python
async def initialize_account(account: MT5Account):
    """تهيئة اتصال الحساب والتحقق منه"""
    # الاتصال
    await account.connect_by_server_name("MetaQuotes-Demo")

    # جلب الملخص للتحقق من الاتصال
    summary = await account.account_summary()

    print(f"[OK] متصل بالحساب #{summary.account_login}")
    print(f"   الرصيد: ${summary.account_balance:.2f} {summary.account_currency}")

    # إرجاع الملخص لاستخدامه لاحقًا
    return summary
```

### تقييم المخاطر

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """تقييم مستوى مخاطر التداول"""
    summary = await account.account_summary()

    # حساب عوامل المخاطر
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # درجة المخاطر
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # التحقق من الخسائر الحالية
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"تقييم المخاطر: {risk}")
    print(f"  الرافعة: 1:{leverage}")
    print(f"  الرصيد: ${balance:.2f}")
    print(f"  حقوق الملكية: ${equity:.2f}")

    return risk
```

---

## انظر أيضًا

- [account_info_double](./account_info_double.md) — استرجاع خصائص رقمية محددة، مثل الهامش
- [account_info_integer](./account_info_integer.md) — استرجاع خصائص صحيحة محددة
- [account_info_string](./account_info_string.md) — استرجاع خصائص نصية محددة




