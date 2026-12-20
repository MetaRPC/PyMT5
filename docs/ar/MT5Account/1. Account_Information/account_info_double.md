# الحصول على خصائص الحساب العددية (`account_info_double`)

> **الطلب:** استرجاع خاصية محددة من نوع `double` من محطة **MT5** باستخدام معرّف الخاصية.

**معلومات API:**

- **واجهة المستوى المنخفض:** `MT5Account.account_info_double(...)` (معرّفة في `package/MetaRpcMT5/mt5_account.py`)
- **خدمة gRPC:** `mt5_term_api.AccountInformation`
- **تعريف Proto:** `AccountInfoDouble` (في `mt5-term-api-account-information.proto`)

### RPC

- **الخدمة:** `mt5_term_api.AccountInformation`
- **الطريقة:** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
- **عميل المستوى المنخفض (مولّد):** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## الأساسيات

- **ما هي؟** تسترجع خاصية حساب رقمية محددة حسب المعرّف، مثل الرصيد أو حقوق الملكية أو الهامش.
- **لماذا تُستخدم؟** للحصول على مقياس واحد من الحساب دون جلب جميع البيانات، مثل إجراء فحص محدد.
- **متى تُستخدم؟** استخدم `account_summary()` عند الحاجة إلى عدة خصائص، وهذه الطريقة عند طلب خاصية واحدة.

---

## الغرض

تُستخدم للاستعلام عن خصائص الحساب الرقمية، مثل:

- التحقق من رصيد الحساب قبل التداول.
- مراقبة استخدام الهامش ومستوى الهامش.
- التحقق من الهامش الحر المتاح.
- متابعة الربح أو الخسارة العائمة.
- مراقبة مستويات نداء الهامش والإيقاف الإجباري.

---

## شرح تفصيلي

لشرح خطوة بخطوة مع أمثلة، راجع:
**[account_info_double — آلية العمل](../HOW_IT_WORK/1.%20Account_information_HOW/account_info_double_HOW.md)**

---

## توقيع الطريقة

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**رسالة الطلب:**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**رسالة الرد:**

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

## معاملات الإدخال

| المعامل | النوع | الوصف |
|---|---|---|
| `property_id` | `AccountInfoDoublePropertyType` (تعداد) | معرّف الخاصية المطلوب استرجاعها |
| `deadline` | `datetime` (اختياري) | الموعد النهائي لاستدعاء gRPC، بتوقيت UTC |
| `cancellation_event` | `asyncio.Event` (اختياري) | حدث لإلغاء العملية |

### خيارات الموعد النهائي

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. مع تحديد موعد نهائي (موصى به)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. باستخدام حدث الإلغاء
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# لاحقًا: cancel_event.set()

# 3. دون موعد نهائي (تُستخدم المهلة الافتراضية إن كانت مضبوطة)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## القيمة المعادة

| الحقل | النوع في Proto | النوع في Python | الوصف |
|---|---|---|---|
| `requested_value` | `double` | `float` | قيمة خاصية الحساب المطلوبة |

**القيمة المعادة:** تعيد الطريقة مباشرةً قيمة `float` مستخرجة من `AccountInfoDoubleData.requested_value`.

---

## التعدادات ذات الصلة (من Proto)

> **ملاحظة:** تعرض الجداول أسماء مختصرة للثوابت لتسهيل القراءة. في Python يمكنك استخدام الصيغة الكاملة `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE` أو الصيغة المختصرة `account_info_pb2.ACCOUNT_BALANCE`. كلتاهما صالحة في protobuf؛ ونوصي بالصيغة المختصرة.

### `AccountInfoDoublePropertyType`

مُعرّف في `mt5-term-api-account-information.proto`.

| الثابت | القيمة | الوصف |
|---|---:|---|
| `ACCOUNT_BALANCE` | 0 | رصيد الحساب بعملة الإيداع |
| `ACCOUNT_CREDIT` | 1 | ائتمان الحساب بعملة الإيداع |
| `ACCOUNT_PROFIT` | 2 | الربح الحالي للحساب بعملة الإيداع |
| `ACCOUNT_EQUITY` | 3 | حقوق ملكية الحساب بعملة الإيداع |
| `ACCOUNT_MARGIN` | 4 | الهامش المستخدم بعملة الإيداع |
| `ACCOUNT_MARGIN_FREE` | 5 | الهامش الحر للحساب بعملة الإيداع |
| `ACCOUNT_MARGIN_LEVEL` | 6 | مستوى هامش الحساب بالنسبة المئوية |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | مستوى نداء الهامش (بالنسبة المئوية أو بعملة الإيداع) |
| `ACCOUNT_MARGIN_SO_SO` | 8 | مستوى الإيقاف الإجباري (بالنسبة المئوية أو بعملة الإيداع) |
| `ACCOUNT_MARGIN_INITIAL` | 9 | الهامش الأولي المحجوز للأوامر المعلقة |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | هامش الصيانة؛ الحد الأدنى من حقوق الملكية المحجوزة |
| `ACCOUNT_ASSETS` | 11 | الأصول الحالية للحساب |
| `ACCOUNT_LIABILITIES` | 12 | الالتزامات الحالية على الحساب |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | قيمة العمولة المحجوزة حاليًا |

**الاستخدام في Python:**

```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# الوصول مباشرةً إلى الثوابت
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# أو استخدم اسم التعداد الكامل
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## ملاحظات ونصائح

- **إعادة الاتصال تلقائيًا:** تتمتع جميع طرق `MT5Account` بحماية مدمجة من أخطاء gRPC العابرة، مع إعادة اتصال تلقائية عبر `execute_with_reconnect`.
- **المهلة الافتراضية:** إذا كانت `deadline` تساوي `None`، فستنتظر الطريقة إلى أجل غير محدد أو حتى انتهاء مهلة الخادم.
- **أنواع الخصائص:** قد تكون مستويات نداء الهامش والإيقاف الإجباري معبّرًا عنها بالنسبة المئوية أو بعملة الإيداع، حسب إعدادات الحساب.
- **سلامة التزامن:** يمكن استدعاء جميع الطرق غير المتزامنة بأمان وبالتوازي من مهام `asyncio` متعددة.

---

## أمثلة الاستخدام

### 1) الحصول على رصيد الحساب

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

        # جلب الرصيد
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"رصيد الحساب: ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) الحصول على حقوق الملكية الحالية

```python
async def get_equity(account: MT5Account) -> float:
    """الحصول على حقوق الملكية الحالية للحساب"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# مثال الاستخدام:
equity = await get_equity(account)
print(f"حقوق الملكية الحالية: ${equity:.2f}")
```

### 3) التحقق من مستوى الهامش قبل التداول

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    Check if margin level is above minimum threshold.

    Args:
        account: MT5Account instance
        min_level: Minimum required margin level (%)

    Returns:
        True if margin level is sufficient

    Raises:
        ValueError: If margin level is below minimum
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"مستوى الهامش: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Margin level {margin_level:.2f}% is below minimum {min_level:.2f}%"
        )

    return True

# مثال الاستخدام:
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] التداول آمن")
except ValueError as e:
    print(f"[ERROR] لا يمكن التداول: {e}")
```

### 4) الحصول على الهامش الحر

```python
async def get_free_margin(account: MT5Account) -> float:
    """الحصول على الهامش الحر المتاح"""
    # دون موعد نهائي — تُستخدم المهلة الافتراضية
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# مثال الاستخدام:
free_margin = await get_free_margin(account)
print(f"الهامش الحر: ${free_margin:.2f}")
```

### 5) مراقبة الربح أو الخسارة العائمة

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """مراقبة الربح أو الخسارة العائمة كل N ثانية"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] الربح/الخسارة العائمة: {sign}${profit:.2f}")

        except Exception as e:
            print(f"خطأ: {e}")

        await asyncio.sleep(interval)

# مثال الاستخدام:
# لتشغيل مراقبة الربح: await monitor_profit(account, interval=5.0)  # تحديث كل 5 ثوانٍ
```

### 6) التحقق من خصائص متعددة بالتتابع

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """الحصول على معلومات شاملة عن الهامش"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # جلب الهامش المستخدم
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # جلب الهامش الحر
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # جلب مستوى الهامش
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# مثال الاستخدام:
info = await get_margin_info(account)
print(f"معلومات الهامش:")
print(f"  المستخدم: ${info.used_margin:.2f}")
print(f"  الحر: ${info.free_margin:.2f}")
print(f"  المستوى: {info.margin_level:.2f}%")

# ملاحظة: لأداء أفضل، استخدم account_summary() بدلًا من ذلك
# لجلب جميع الخصائص في استدعاء واحد
```

### 7) استخدام حدث الإلغاء

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """الحصول على الرصيد مع دعم الإلغاء"""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("أُلغيت العملية")
        raise

# مثال الاستخدام:
cancel_event = asyncio.Event()

# بدء العملية
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# الإلغاء بعد ثانية واحدة
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("أُلغي من قبل المستخدم")
```

---

## أنماط شائعة

### التحقق الآمن قبل التداول

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    Check if account has enough free margin to trade.

    Args:
        account: MT5Account instance
        required_margin: Required margin for the trade

    Returns:
        True if sufficient margin available
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[ERROR] هامش غير كافٍ: مطلوب ${required_margin:.2f}، المتاح ${free_margin:.2f}")
        return False

    print(f"[OK] هامش كافٍ: ${free_margin:.2f} متاح")
    return True
```

### نظام التحذير من مستوى الهامش

```python
async def check_margin_warning(account: MT5Account):
    """التحقق من مستوى الهامش وإظهار تحذير عند انخفاضه"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] مستوى الهامش {level:.2f}% - الإغلاق الإجباري وشيك!")
    elif level < 200:
        print(f"[WARNING] مستوى الهامش {level:.2f}% - منطقة طلب تغطية الهامش")
    elif level < 500:
        print(f"[CAUTION] مستوى الهامش {level:.2f}% - راقب عن كثب")
    else:
        print(f"[OK] مستوى الهامش {level:.2f}%")
```

### فحص سلامة الحساب

```python
async def check_account_health(account: MT5Account):
    """إجراء فحص شامل لحالة الحساب"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # جلب جميع المقاييس المهمة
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

    print(f"تقرير حالة الحساب:")
    print(f"  الرصيد: ${balance:.2f}")
    print(f"  حقوق الملكية: ${equity:.2f}")
    print(f"  الربح/الخسارة العائمة: ${profit:+.2f}")
    print(f"  مستوى الهامش: {margin_level:.2f}%")

    # تقييم الحالة
    if margin_level > 500 and equity >= balance:
        print("  الحالة: [HEALTHY]")
    elif margin_level > 200:
        print("  الحالة: [MODERATE]")
    else:
        print("  الحالة: [RISKY]")
```

---

## انظر أيضًا

- [account_summary](./account_summary.md) — الحصول على خصائص الحساب كلها في استدعاء واحد (**موصى به**)
- [account_info_integer](./account_info_integer.md) — استرجاع خصائص الحساب الصحيحة
- [account_info_string](./account_info_string.md) — استرجاع خصائص الحساب النصية





