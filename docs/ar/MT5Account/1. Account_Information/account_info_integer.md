# الحصول على خصائص الحساب الصحيحة (`account_info_integer`)

> **الطلب:** استرجاع خاصية محددة من نوع عدد صحيح من محطة **MT5** باستخدام معرّف الخاصية.

**معلومات API:**

- **واجهة المستوى المنخفض:** `MT5Account.account_info_integer(...)` (معرّفة في `package/MetaRpcMT5/mt5_account.py`)
- **خدمة gRPC:** `mt5_term_api.AccountInformation`
- **تعريف Proto:** `AccountInfoInteger` (في `mt5-term-api-account-information.proto`)

### RPC

- **الخدمة:** `mt5_term_api.AccountInformation`
- **الطريقة:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
- **عميل المستوى المنخفض (مولّد):** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## الأساسيات

- **ما هي؟** تسترجع خاصية حساب صحيحة محددة حسب المعرّف، مثل رقم الدخول أو الرافعة المالية أو نمط التداول.
- **لماذا تُستخدم؟** للحصول على إعداد حساب بعينه دون جلب جميع البيانات، مثل فحوصات الإعدادات.
- **متى تُستخدم؟** استخدم `account_summary()` عند الحاجة إلى خصائص متعددة، وهذه الطريقة عند طلب خاصية واحدة.

---

## الغرض

تُستخدم للاستعلام عن خصائص الحساب الصحيحة، مثل:

- الحصول على رقم تسجيل الدخول للحساب.
- التحقق من الرافعة المالية.
- التحقق من أذونات التداول (السماح بالتداول أو التداول عبر Expert Advisor).
- التحقق من نمط الحساب (تجريبي أو حقيقي أو منافسة).
- معرفة الحد الأقصى للأوامر المعلقة.
- التحقق من طريقة حساب الهامش.
- التحقق من إعدادات الإغلاق حسب FIFO والتحوط.

---

## شرح تفصيلي

لشرح خطوة بخطوة مع أمثلة، راجع:
**[account_info_integer — آلية العمل](../HOW_IT_WORK/1.%20Account_information_HOW/account_info_integer_HOW.md)**

---

## توقيع الطريقة

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**رسالة الطلب:**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**رسالة الرد:**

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

## معاملات الإدخال

| المعامل | النوع | الوصف |
|---|---|---|
| `property_id` | `AccountInfoIntegerPropertyType` (تعداد) | معرّف الخاصية المطلوب استرجاعها |
| `deadline` | `datetime` (اختياري) | الموعد النهائي لاستدعاء gRPC، بتوقيت UTC |
| `cancellation_event` | `asyncio.Event` (اختياري) | حدث لإلغاء العملية |

### خيارات الموعد النهائي

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. مع تحديد موعد نهائي (موصى به)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. باستخدام حدث الإلغاء
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. دون موعد نهائي (تُستخدم المهلة الافتراضية إن كانت مضبوطة)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## القيمة المعادة

| الحقل | النوع في Proto | النوع في Python | الوصف |
|---|---|---|---|
| `requested_value` | `int64` | `int` | قيمة خاصية الحساب المطلوبة |

**القيمة المعادة:** تعيد الطريقة مباشرةً قيمة `int` مستخرجة من `AccountInfoIntegerData.requested_value`.

---

## التعدادات ذات الصلة (من Proto)

> تعرض الجداول أسماء مختصرة للثوابت لتسهيل القراءة. في Python يمكنك استخدام الصيغة الكاملة `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE` أو الصيغة المختصرة `account_info_pb2.ACCOUNT_LEVERAGE`. كلتاهما صالحة في protobuf؛ ونوصي بالصيغة المختصرة.

### `AccountInfoIntegerPropertyType`

مُعرّف في `mt5-term-api-account-information.proto`.

| الثابت | القيمة | الوصف |
|---|---:|---|
| `ACCOUNT_LOGIN` | 0 | رقم الحساب |
| `ACCOUNT_TRADE_MODE` | 1 | نمط تداول الحساب (تجريبي أو حقيقي أو منافسة) |
| `ACCOUNT_LEVERAGE` | 2 | الرافعة المالية للحساب |
| `ACCOUNT_LIMIT_ORDERS` | 3 | الحد الأقصى المسموح به لعدد الأوامر المعلقة النشطة |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | نمط تحديد الحد الأدنى المسموح به للهامش |
| `ACCOUNT_TRADE_ALLOWED` | 5 | هل التداول مسموح للحساب الحالي |
| `ACCOUNT_TRADE_EXPERT` | 6 | هل التداول مسموح لمستشار خبير |
| `ACCOUNT_MARGIN_MODE` | 7 | نمط حساب الهامش |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | عدد المنازل بعد الفاصلة العشرية لعملة الحساب |
| `ACCOUNT_FIFO_CLOSE` | 9 | يشير إلى أن إغلاق المراكز لا يتم إلا وفق قاعدة FIFO |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | يشير إلى السماح بالتحوط |

**الاستخدام في Python:**

```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# الوصول مباشرةً إلى الثوابت
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# أو استخدم اسم التعداد الكامل
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## ملاحظات ونصائح

- **إعادة الاتصال تلقائيًا:** تتمتع جميع طرق `MT5Account` بحماية مدمجة من أخطاء gRPC العابرة، مع إعادة اتصال تلقائية عبر `execute_with_reconnect`.
- **المهلة الافتراضية:** إذا كانت `deadline` تساوي `None`، فستنتظر الطريقة إلى أجل غير محدد أو حتى انتهاء مهلة الخادم.
- **استخدم `account_summary`:** عند الحاجة إلى خصائص متعددة، استخدم `account_summary()` لتجنب عدة رحلات ذهاب وإياب إلى الخادم.
- **يلزم الاتصال:** استدعِ `connect_by_host_port()` أو `connect_by_server_name()` قبل استخدام هذه الطريقة.
- **القيم المنطقية:** تعيد خصائص مثل `TRADE_ALLOWED` و`TRADE_EXPERT` و`FIFO_CLOSE` و`HEDGE_ALLOWED` القيمة 1 (صحيح) أو 0 (خطأ).
- **سلامة التزامن:** يمكن استدعاء الطرق غير المتزامنة بأمان وبالتوازي من مهام `asyncio` متعددة.
- **معرّف UUID:** ينشئ الخادم UUID لمثيل المحطة تلقائيًا إذا لم تُمرر قيمة. للتحكم الصريح، مثل سيناريوهات البث، مرّر `id_=uuid4()` إلى المُنشئ.

---

## أمثلة الاستخدام

### 1) الحصول على الرافعة المالية للحساب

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

        # جلب الرافعة المالية
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"رافعة الحساب: 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) الحصول على رقم تسجيل الدخول للحساب

```python
async def get_account_login(account: MT5Account) -> int:
    """الحصول على رقم تسجيل الدخول للحساب"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# مثال الاستخدام:
login = await get_account_login(account)
print(f"تسجيل دخول الحساب: {login}")
```

### 3) التحقق مما إذا كان التداول مسموحًا

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    Check if trading is allowed for this account.

    Returns:
        True if trading is allowed, False otherwise
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # تعاد القيمة 1 (صحيح) أو 0 (خطأ)
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] التداول مسموح")
    else:
        print("[ERROR] التداول معطل")

    return is_allowed

# مثال الاستخدام:
if await is_trading_allowed(account):
    # إرسال الأوامر
    pass
else:
    print("لا يمكن التداول على هذا الحساب")
```

### 4) التحقق من أذونات Expert Advisor

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """التحقق مما إذا كان التداول عبر Expert Advisor مسموحًا"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# مثال الاستخدام:
if await is_ea_allowed(account):
    print("[OK] يمكن للمستشارين الخبراء التداول")
else:
    print("[ERROR] المستشارون الخبراء معطلون")
```

### 5) الحصول على الحد الأقصى للأوامر المعلقة

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """الحصول على الحد الأقصى المسموح به للأوامر المعلقة"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# مثال الاستخدام:
max_orders = await get_max_pending_orders(account)
print(f"الحد الأقصى للأوامر المعلقة: {max_orders}")

if max_orders == 0:
    print("[WARNING] لا حد للأوامر المعلقة (أو غير محدود)")
```

### 6) التحقق من نوع الحساب (تجريبي أو حقيقي أو منافسة)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    Get account trade mode.

    Returns:
        "DEMO", "CONTEST", or "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # تحويل القيم إلى أسماء مقروءة
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"نوع الحساب: {mode_name}")

    return mode_name

# مثال الاستخدام:
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[WARNING] يعمل على حساب تجريبي")
elif account_type == "REAL":
    print("[CRITICAL] يعمل على حساب حقيقي - كن حذرًا!")
```

### 7) التحقق من إعدادات التحوط

```python
async def check_hedging_settings(account: MT5Account):
    """التحقق من تفعيل التحوط وقاعدة الإغلاق FIFO"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # التحقق مما إذا كان التحوط مسموحًا
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # التحقق من قاعدة الإغلاق FIFO
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"إعدادات التحوط:")
    print(f"  التحوط مسموح: {'Yes' if hedge_allowed else 'No'}")
    print(f"  إغلاق FIFO: {'Enabled' if fifo_close else 'Disabled'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# مثال الاستخدام:
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] يمكن فتح مراكز معاكسة على الرمز نفسه")
else:
    print("[INFO] لا يمكن التحوط - وضع التصافي فقط")
```

---

## أنماط شائعة

### التحقق قبل التداول

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    Validate account is ready for trading.

    Returns:
        True if account is ready to trade
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # التحقق من السماح بالتداول
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] التداول معطل على هذا الحساب")
        return False

    # التحقق من أن الرافعة المالية ضمن نطاق معقول
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] إعداد رافعة غير صالح")
        return False

    print(f"[OK] الحساب جاهز للتداول (الرافعة: 1:{leverage})")
    return True
```

### التحقق من نوع الحساب

```python
async def require_demo_account(account: MT5Account):
    """التأكد من تشغيل الحساب التجريبي كإجراء أمان"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] This script requires DEMO account! Current mode: {trade_mode}"
        )

    print("[OK] تم التأكيد: يعمل على حساب DEMO")
```

---

## انظر أيضًا

- [account_summary](./account_summary.md) — الحصول على خصائص الحساب كلها في استدعاء واحد (**موصى به**)
- [account_info_double](./account_info_double.md) — استرجاع خصائص الحساب العددية
- [account_info_string](./account_info_string.md) — استرجاع خصائص الحساب النصية





