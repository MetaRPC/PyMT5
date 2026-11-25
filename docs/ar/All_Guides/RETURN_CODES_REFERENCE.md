# مرجع رموز الإرجاع (RetCodes) في MT5 - Python

## 🛡️ ما رمز الإرجاع (RetCode)؟

**RetCode** (رمز الإرجاع) هو رمز حالة تعيده منصة MT5 بعد تنفيذ عملية تداول. يشير الرمز إلى النجاح أو إلى سبب الفشل.

تظهر رموز RetCode **في طرائق التداول فقط**، لأن عمليات التداول وحدها هي التي تمرّ عبر الوسيط ويمكن رفضها لأسباب متنوعة (هامش غير كافٍ، سعر غير صالح، السوق مغلق، إلخ).

### مثال سريع: المعالجة الصحيحة لرمز RetCode

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# إرسال الأمر
result = await service.place_order(request)

# ✅ تحقّق دائمًا من returned_code صراحةً
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ تمّ التداول بنجاح! الأمر #{result.order}")
else:
    print(f"✗ فشل التداول: {get_retcode_message(result.returned_code)}")
    # مثال: "أموال غير كافية" (10019) أو "السوق مغلق" (10018)
```

**النقطة الأساسية:** عدم وجود استثناء = عمل API بنجاح، لكن **تحقّق من RetCode** لمعرفة ما إذا **نجح التداول**.

---

## مصدر RetCode

رموز RetCode هي **رموز MQL5 القياسية** المعرّفة في وثائق MetaQuotes الرسمية:

**وثائق MQL5**: [رموز نتائج التداول (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

هذه الرموز:

- **موحّدة عبر جميع اللغات** (C#، Python، Java، Node.js، Go، PHP)
- **موحّدة مع منصة MT5** - تُعاد مباشرةً من خادم التداول
- **معرّفة في protobuf** - تُعاد كحقل `uint32` باسم `returned_code` ضمن هياكل نتائج التداول
- **متاحة كثوابت في Python** - معرّفة في `package/MetaRpcMT5/helpers/errors.py`

---

## 📥 أين يُستخدم RetCode في API؟

يُعاد RetCode في **جميع عمليات التداول** التي تعدّل المراكز أو الأوامر:

### 1. OrderSend (فتح الأوامر)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# باستخدام Sugar API
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] تمّ فتح الأمر: #{ticket}")
except ApiError as e:
    # تحقّق إن كان خطأ تداول يحمل RetCode
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"الوصف: {e.mql_error_trade_description()}")

# باستخدام Service API (المستوى المتوسط)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] تمّ فتح الأمر! التذكرة: {result.order}")
else:
    print(f"[X] فشل الأمر: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (تعديل SL/TP)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# باستخدام Sugar API
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] تمّ تعديل SL/TP بنجاح")
except ApiError as e:
    print(f"[X] فشل التعديل: {e.mql_error_trade_description()}")

# باستخدام Service API
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] تمّ تعديل SL/TP بنجاح")
else:
    print(f"[X] فشل التعديل: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose (إغلاق المراكز)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# باستخدام Sugar API
try:
    await sugar.close_position(ticket)
    print("[OK] تمّ إغلاق المركز")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] المركز مغلق مسبقًا")
    else:
        print(f"[X] فشل الإغلاق: {e}")

# باستخدام Service API
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] تمّ إغلاق المركز")
```

---

## 👁️ لماذا يظهر RetCode في طرائق التداول فقط؟

**الطرائق المعلوماتية** (جلب الأسعار والرموز والرصيد) **لا تعيد RetCode** لأنها:

- لا تمرّ عبر الوسيط
- لا يمكن "رفضها" - فإمّا أن تتوفّر البيانات أو يحدث خطأ gRPC
- تعمل على بيانات المنصة المحلية

**طرائق التداول** تعيد RetCode لأن:

- الطلب يُرسل إلى الوسيط عبر خادم التداول
- الوسيط يتحقّق من: الهامش وقواعد الرمز وساعات التداول والحدود
- يمكن للوسيط رفض الطلب لعشرات الأسباب
- لكل سبب رمزه الفريد

---

## قائمة RetCode الكاملة

### رموز النجاح

| الرمز | ثابت Python | الوصف | متى يُعاد |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **اكتمل الطلب بنجاح** | فتح/إغلاق أمر سوقي |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **تنفيذ جزئي** | نُفّذ جزء من الحجم فقط |
| **10008** | `TRADE_RETCODE_PLACED` | **تمّ وضع الأمر المعلّق** | وُضع أمر Limit/Stop |

### رموز إعادة التسعير (يُنصح بإعادة المحاولة)

| الرمز | ثابت Python | الوصف | الإجراء |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **إعادة تسعير** | تغيّر السعر، أعد إرسال الطلب |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **تغيّر السعر** | مشابه لإعادة التسعير، أعد المحاولة |

**دالة مساعدة:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # أعد المحاولة بسعر محدّث
    pass
```

### ⚠️ أخطاء التحقّق من الطلب

| الرمز | ثابت Python | الوصف | السبب الشائع |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **طلب غير صالح** | معاملات غير صحيحة |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **حجم غير صالح** | الحجم < MinVolume أو > MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **سعر غير صالح** | السعر لا يطابق قواعد الرمز |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **مستويات وقف غير صالحة** | SL/TP قريبة جدًا من السعر (تحقّق من StopLevel) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **انتهاء صلاحية غير صالح** | وقت انتهاء الصلاحية غير صحيح |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **نوع تعبئة الأمر غير صالح** | نوع التعبئة غير مسموح |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **نوع الأمر غير صالح** | نوع الأمر محظور لهذا الرمز |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **حجم إغلاق غير صالح** | حجم الإغلاق يتجاوز حجم المركز |

### 🚫 قيود التداول

| الرمز | ثابت Python | الوصف | السبب |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **التداول معطّل** | التداول معطّل لهذا الرمز |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **السوق مغلق** | خارج ساعات التداول |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **التداول الآلي معطّل من الخادم** | عطّل الخادم التداول الآلي |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **التداول الآلي معطّل من العميل** | عطّلت المنصة التداول الآلي |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **الحسابات الحقيقية فقط** | الإجراء غير متاح على الحساب التجريبي |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **المراكز الطويلة فقط مسموحة** | المراكز القصيرة محظورة |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **المراكز القصيرة فقط مسموحة** | المراكز الطويلة محظورة |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **إغلاق المراكز فقط مسموح** | فتح مراكز جديدة محظور |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **إغلاق المركز وفق قاعدة FIFO فقط** | قاعدة FIFO مطبّقة |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **المراكز المتعاكسة محظورة** | التحوّط معطّل |

### 💰 حدود الموارد

| الرمز | ثابت Python | الوصف | الحل |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **أموال غير كافية** | تحقّق من الهامش الحر |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **تجاوز حدّ الأوامر المعلّقة** | أغلق بعض الأوامر المعلّقة |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **تجاوز حدّ الحجم** | قلّل حجم المركز |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **تجاوز حدّ المراكز** | أغلق بعض المراكز |

### 🔄 مشكلات تقنية (قابلة لإعادة المحاولة)

| الرمز | ثابت Python | الوصف | قابل لإعادة المحاولة |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **خطأ في المعالجة** | لا |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **انتهاء مهلة الطلب** | نعم |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **لا توجد عروض أسعار** | نعم |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **تقييد المعدّل** | نعم (مع تأخير) |
| **10028** | `TRADE_RETCODE_LOCKED` | **الطلب مقفل للمعالجة** | نعم |
| **10029** | `TRADE_RETCODE_FROZEN` | **الأمر أو المركز مجمّد** | نعم |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **لا يوجد اتصال** | نعم |

**دالة مساعدة:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # من الآمن إعادة المحاولة مع زيادة أُسّية لزمن الانتظار
    await asyncio.sleep(2)
    # إعادة العملية...
```

### إدارة الحالة

| الرمز | ثابت Python | الوصف | المعنى |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **تغيّرت حالة الأمر** | عُدّل الأمر أو أُغلق مسبقًا |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **لا توجد تغييرات** | المعاملات الجديدة = المعاملات الحالية |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **المركز مغلق** | المركز غير موجود |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **يوجد أمر إغلاق** | لا يمكن إغلاق أكثر من حجم المركز |

### ❌ رموز الرفض

| الرمز | ثابت Python | الوصف | السبب |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **رُفض الطلب** | رفضه الوسيط |
| **10007** | `TRADE_RETCODE_CANCEL` | **أُلغي الطلب** | ألغاه المتداول |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **رُفض تفعيل الأمر المعلّق** | رُفض التفعيل وأُلغي |

---

## المعالج المركزي للأخطاء (`package/MetaRpcMT5/helpers/errors.py`)

**يوفّر PyMT5 وحدة مركزية لمعالجة الأخطاء** تبسّط التعامل مع رموز RetCode.

بدلًا من التحقّق يدويًا من رموز الإرجاع وكتابة رسائل الأخطاء الخاصة بك، يمكنك استخدام الدوال المساعدة المدمجة في `package/MetaRpcMT5/helpers/errors.py`:

### ما بداخلها

تحتوي الوحدة على:

- **جميع ثوابت RetCode** (مثل `TRADE_RETCODE_DONE` و`TRADE_RETCODE_NO_MONEY`)

- **دوال مساعدة** للتحقّق من رموز الإرجاع (`is_retcode_success` و`is_retcode_requote` إلخ)

- **رسائل أخطاء مقروءة للبشر** لجميع رموز RetCode

- **منطق جاهز لمعالجة الأخطاء** للسيناريوهات الشائعة

### لماذا تستخدمها؟

✅ **لا أرقام سحرية** - استخدم ثوابت مسمّاة بدلًا من `10009` و`10019`

✅ **أوصاف أخطاء تلقائية** - احصل على رسائل مقروءة للبشر لأي RetCode

✅ **تصنيف ذكي** - ميّز بسهولة بين إعادة التسعير والأخطاء القابلة لإعادة المحاولة وغيرها

✅ **معالجة أخطاء متّسقة** - استخدم المنطق نفسه عبر مشروعك بأكمله

### متى تتحقّق من RetCode صراحةً

**حرج:** **يجب عليك التحقّق صراحةً** من `returned_code` بعد كل عملية تداول:

```python
# ❌ خطأ - التقاط الاستثناءات وحده غير كافٍ!
try:
    result = await service.place_order(request)
    print(f"تمّ إرسال الأمر: {result.order}")  # ← هذا لا يعني النجاح!
except ApiError as e:
    print(f"خطأ: {e}")

# ✅ صحيح - تحقّق دائمًا من returned_code
try:
    result = await service.place_order(request)

    # يجب التحقّق من RetCode صراحةً
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ تمّ إرسال الأمر: {result.order}")
    else:
        print(f"✗ فشل الأمر: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"خطأ API: {e}")
```

**لماذا؟** لأن:

- عدم وجود استثناء يعني أن **استدعاء API نجح** (الاتصال سليم، واستجابت المنصة)

- لكنه **لا** يعني أن **التداول نجح** (قد يكون الوسيط قد رفضه)

- عليك التحقّق من `returned_code` لمعرفة **نتيجة التداول الفعلية**

---

## الدوال المساعدة في Python

توفّر الوحدة `package/MetaRpcMT5/helpers/errors.py` دوالّ مساعدة للتعامل مع رموز RetCode:

### is_retcode_success()

تتحقّق إن كان RetCode يشير إلى تنفيذ تداول ناجح.

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# الاستخدام
if is_retcode_success(result.returned_code):
    print("تمّ التداول بنجاح!")

# يعيد True فقط عندما يكون retcode == 10009 (TRADE_RETCODE_DONE)
```

### is_retcode_requote()

تتحقّق إن كان RetCode يشير إلى تغيّر في السعر (إعادة تسعير) - من الآمن إعادة المحاولة فورًا.

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# الاستخدام
if is_retcode_requote(result.returned_code):
    print("تغيّر السعر، جارٍ إعادة المحاولة...")
    # أعد المحاولة بسعر محدّث

# يعيد True للرمزين 10004 أو 10020
```

### is_retcode_retryable()

تتحقّق إن كان RetCode يشير إلى خطأ مؤقت - من الآمن إعادة المحاولة بعد تأخير.

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# الاستخدام
if is_retcode_retryable(result.returned_code):
    # هذه الأخطاء مؤقتة، أعد المحاولة بعد تأخير
    await asyncio.sleep(2)
    # إعادة العملية

# يعيد True لـ: Timeout وNoConnection وFrozen وLocked وTooManyRequests وNoQuotes
```

### get_retcode_message()

تعيد وصفًا مقروءًا للبشر لأي RetCode.

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# الاستخدام
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"خطأ: {get_retcode_message(result.returned_code)}")

# تعيد وصفًا مقروءًا للبشر لأي RetCode
```

### check_retcode()

تطبع رسالة منسّقة مع تلميحات وتعيد `True` عند النجاح.

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# الاستخدام
result = await service.place_order(request)
if check_retcode(result.returned_code, "Order placement"):
    print(f"تذكرة الأمر: {result.order}")

# تطبع رسالة منسّقة وتلميحات مفيدة للأخطاء الشائعة
```

---

## أمثلة الاستخدام

### المثال 1: إرسال أمر أساسي مع التحقّق من RetCode

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

async def main():
    # إنشاء كائن MT5Account
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # الاتصال بخادم MT5
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # إنشاء service وsugar
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # إرسال أمر شراء سوقي
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # أمر سوقي
        )

        result = await service.place_order(request)

        # التحقّق من RetCode
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] تمّ فتح الأمر بنجاح!")
            print(f"   التذكرة: #{result.order}")
            print(f"   الحجم: {result.volume:.2f} لوت")
            print(f"   السعر: {result.price:.5f}")
        else:
            print(f"[X] فشل الأمر!")
            print(f"   RetCode: {result.returned_code}")
            print(f"   الوصف: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### المثال 2: معالجة الأخطاء الشائعة (عبارة if/elif)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_NO_MONEY,
    TRADE_RETCODE_MARKET_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    TRADE_RETCODE_INVALID_VOLUME,
    TRADE_RETCODE_REQUOTE,
    TRADE_RETCODE_PRICE_CHANGED
)
import asyncio

try:
    ticket = await sugar.buy_market("GBPUSD", 0.5)
    print(f"[OK] تمّ فتح الأمر #{ticket}")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] أموال غير كافية!")
        print("   الحل: قلّل الحجم أو أضف هامشًا")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] السوق مغلق")
        print("   الحل: حاول خلال ساعات التداول")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP قريبة جدًا من سعر السوق")
        print("   الحل: زد المسافة (تحقّق من StopLevel)")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] حجم غير صالح")
        # جلب حدود الرمز
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   الأدنى: {symbol_info.volume_min:.2f}, "
              f"الأقصى: {symbol_info.volume_max:.2f}, "
              f"الخطوة: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] تغيّر السعر، جارٍ إعادة المحاولة...")
        await asyncio.sleep(0.1)
        # إعادة إرسال الأمر

    else:
        print(f"[X] خطأ: {e.mql_error_trade_description()}")
```

### المثال 3: منطق إعادة المحاولة للأخطاء المؤقتة

```python
import asyncio
from MetaRpcMT5.helpers.errors import (
    ApiError,
    is_retcode_requote,
    is_retcode_retryable
)

async def place_order_with_retry(
    sugar,
    symbol: str,
    volume: float,
    max_retries: int = 3
):
    """إرسال أمر مع منطق إعادة محاولة تلقائي."""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # نجاح
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # إعادة تسعير - أعد المحاولة فورًا
            if is_retcode_requote(retcode):
                print(f"إعادة تسعير في المحاولة {attempt}، جارٍ إعادة المحاولة...")
                await asyncio.sleep(0.1)
                continue

            # خطأ قابل لإعادة المحاولة - زيادة أُسّية لزمن الانتظار
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s, 2s, 3s
                print(f"خطأ مؤقت في المحاولة {attempt}، "
                      f"الانتظار {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue

            # خطأ دائم - أوقف إعادة المحاولة
            raise RuntimeError(
                f"خطأ دائم: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # خطأ آخر (شبكة، إلخ)
            raise

    raise RuntimeError(f"فشل بعد {max_retries} محاولات")

# الاستخدام
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"تمّ إرسال الأمر: #{ticket}")
except Exception as e:
    print(f"فشل إرسال الأمر: {e}")
```

### المثال 4: استخدام check_retcode()

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# تطبع check_retcode رسالة منسّقة وتعيد True عند النجاح
if check_retcode(result.returned_code, "Order placement"):
    print(f"تذكرة الأمر: {result.order}")

# الإخراج عند النجاح:
#   [OK] Order placement successful (RetCode: 10009)

# الإخراج عند الفشل (مثلًا، السوق مغلق):
#   [FAIL] Order placement failed (RetCode: 10018)
#      Market is closed
#      Hint: Market is closed - check trading hours
```

### المثال 5: تعديل SL/TP مع التحقّق

```python
from MetaRpcMT5.helpers.errors import (
    TRADE_RETCODE_DONE,
    TRADE_RETCODE_NO_CHANGES,
    TRADE_RETCODE_POSITION_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    get_retcode_message
)

try:
    await sugar.modify_position_sltp(123456, sl=1.0850, tp=1.0950)
    print("[OK] تمّ تحديث SL/TP بنجاح")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] SL/TP الجديدة مطابقة للحالية - لم يُتّخذ أي إجراء")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] المركز مغلق مسبقًا عبر SL/TP أو يدويًا")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] مسافة SL/TP غير صالحة")
        # جلب مستوى الوقف للرمز
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   الحد الأدنى للمسافة: {symbol_info.spread} points")

    else:
        print(f"[X] فشل التعديل: {get_retcode_message(retcode)}")
```

---

## أفضل الممارسات

### افعل:

1. **تحقّق دائمًا من returned_code** بعد عمليات التداول
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # نجاح
       pass
   ```

2. **استخدم الدوال المساعدة** للحصول على كود أنظف
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **أعد محاولة حالات إعادة التسعير** (10004، 10020)
   ```python
   if is_retcode_requote(retcode):
       # أعد المحاولة بسعر محدّث
       pass
   ```

4. **تحقّق من الهامش قبل التداول** لتجنّب الرمز 10019
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("هامش غير كافٍ!")
   ```

### ❌ لا تفعل:

1. **لا تتجاهل returned_code** - التقاط الاستثناءات وحده غير كافٍ!
   ```python
   # ❌ خطأ - خطير! يبدو هذا كالنجاح لكن التداول ربما فشل!
   try:
       result = await service.place_order(request)
       print(f"الأمر: {result.order}")  # ← لا! قد تكون القيمة 0 إذا فشل التداول
       # غياب التحقّق من RetCode = إخفاقات صامتة!
   except ApiError:
       pass

   # ✅ صحيح - تحقّق دائمًا من returned_code
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # الآن نحن نعرف أن التداول نجح
           print(f"الأمر: {result.order}")
       else:
           # فشل التداول - عالج الخطأ
           print(f"فشل: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # عالج خطأ API/الاتصال
       print(f"خطأ API: {e}")
   ```

2. **لا تستخدم الأرقام السحرية** - استخدم الثوابت
   ```python
   # خطأ:
   if retcode == 10009: ...

   # صحيح:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **لا تعد محاولة الأخطاء الدائمة** (هامش غير كافٍ، السوق مغلق)
   ```python
   # استخدم is_retcode_retryable() للتحقّق
   if is_retcode_retryable(retcode):
       # من الآمن إعادة المحاولة
       pass
   ```

4. **لا تفترض أن عدم وجود استثناء = نجاح**
   ```python
   # عليك التحقّق من الاستثناء ومن RetCode معًا
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"فشل التداول: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # عالج الخطأ
       pass
   ```

---

## ℹ️ جدول مرجعي سريع

| الفئة | رموز RetCode | الإجراء |
|----------|----------|--------|
| **نجاح** | 10008، 10009، 10010 | تابِع بشكل طبيعي |
| **إعادة تسعير** | 10004، 10020 | أعد المحاولة فورًا |
| **مؤقت** | 10012، 10021، 10024، 10028، 10029، 10031 | أعد المحاولة بعد تأخير |
| **تحقّق** | 10013-10016، 10022، 10030، 10035، 10038 | صحّح المعاملات |
| **قيود** | 10017، 10018، 10026، 10027، 10032، 10042-10046 | تحقّق من شروط التداول |
| **حدود** | 10019، 10033، 10034، 10040 | قلّل الحجم/المراكز |
| **حالة** | 10023، 10025، 10036، 10039 | تحقّق من الحالة الراهنة |
| **رفض** | 10006، 10007، 10041 | تحقّق من الطلب |
| **تقني** | 10011 | تواصل مع الدعم |

---

## مرجع الثوابت

جميع ثوابت RetCode معرّفة في `package/MetaRpcMT5/helpers/errors.py`:

```python
# رموز النجاح
TRADE_RETCODE_SUCCESS = 0           # نجاح (عام، نادر الاستخدام - يُفضّل DONE)
TRADE_RETCODE_DONE = 10009          # اكتمل الطلب بنجاح
TRADE_RETCODE_DONE_PARTIAL = 10010  # اكتمل جزء من الطلب فقط
TRADE_RETCODE_PLACED = 10008        # تمّ وضع الأمر (فُعّل الأمر المعلّق)

# رموز إعادة التسعير
TRADE_RETCODE_REQUOTE = 10004       # إعادة تسعير (تغيّر السعر، يلزم إعادة المحاولة)
TRADE_RETCODE_PRICE_CHANGED = 10020 # تغيّرت الأسعار (مثل إعادة التسعير)

# رموز رفض الطلب
TRADE_RETCODE_REJECT = 10006        # رفض الخادم الطلب
TRADE_RETCODE_CANCEL = 10007        # ألغى المتداول الطلب
TRADE_RETCODE_INVALID_REQUEST = 10013       # طلب غير صالح
TRADE_RETCODE_INVALID_VOLUME = 10014        # حجم غير صالح في الطلب
TRADE_RETCODE_INVALID_PRICE = 10015         # سعر غير صالح في الطلب
TRADE_RETCODE_INVALID_STOPS = 10016         # مستويات وقف غير صالحة (SL/TP قريبة جدًا من السعر)
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # تاريخ انتهاء صلاحية الأمر غير صالح
TRADE_RETCODE_INVALID_FILL = 10030          # نوع تعبئة الأمر غير صالح
TRADE_RETCODE_INVALID_ORDER = 10035         # نوع أمر غير صحيح أو محظور
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # حجم إغلاق غير صالح

# اسم بديل للتوافق مع الإصدارات السابقة
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# رموز قيود التداول
TRADE_RETCODE_TRADE_DISABLED = 10017    # التداول معطّل
TRADE_RETCODE_MARKET_CLOSED = 10018     # السوق مغلق
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # التداول الآلي معطّل من الخادم
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # التداول الآلي معطّل من منصة العميل
TRADE_RETCODE_ONLY_REAL = 10032         # العملية مسموحة للحسابات الحقيقية فقط
TRADE_RETCODE_LONG_ONLY = 10042         # المراكز الطويلة فقط مسموحة
TRADE_RETCODE_SHORT_ONLY = 10043        # المراكز القصيرة فقط مسموحة
TRADE_RETCODE_CLOSE_ONLY = 10044        # عمليات إغلاق المراكز فقط مسموحة
TRADE_RETCODE_FIFO_CLOSE = 10045        # إغلاق المركز وفق قاعدة FIFO فقط
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # المراكز المتعاكسة محظورة (التحوّط معطّل)

# رموز حدود الموارد
TRADE_RETCODE_NO_MONEY = 10019          # أموال غير كافية (هامش غير كافٍ)
TRADE_RETCODE_LIMIT_ORDERS = 10033      # بلغ عدد الأوامر المعلّقة الحد الأقصى
TRADE_RETCODE_LIMIT_VOLUME = 10034      # بلغ حجم الأوامر والمراكز الحد الأقصى
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # بلغ عدد المراكز المفتوحة الحد الأقصى

# رموز المشكلات التقنية
TRADE_RETCODE_ERROR = 10011             # خطأ في معالجة الطلب
TRADE_RETCODE_TIMEOUT = 10012           # أُلغي الطلب بسبب انتهاء المهلة
TRADE_RETCODE_NO_QUOTES = 10021         # لا توجد عروض أسعار لمعالجة الطلب
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # طلبات متكرّرة جدًا
TRADE_RETCODE_LOCKED = 10028            # الطلب مقفل للمعالجة
TRADE_RETCODE_FROZEN = 10029            # الأمر أو المركز مجمّد
TRADE_RETCODE_NO_CONNECTION = 10031     # لا يوجد اتصال بخادم التداول

# أسماء بديلة للتوافق مع الإصدارات السابقة
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# رموز إدارة الحالة
TRADE_RETCODE_ORDER_CHANGED = 10023     # تغيّرت حالة الأمر أثناء الطلب
TRADE_RETCODE_NO_CHANGES = 10025        # لا توجد تغييرات في الطلب
TRADE_RETCODE_POSITION_CLOSED = 10036   # المركز ذو المعرّف المحدّد مغلق مسبقًا
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # يوجد أمر إغلاق للمركز مسبقًا
TRADE_RETCODE_REJECT_CANCEL = 10041     # رُفض تفعيل الأمر المعلّق وأُلغي
```


## نتيجة تداول غير معروفة (فشل في النقل)

يمكن أن يفشل استدعاء تداول — `order_send` أو `order_modify` أو `order_close` — على مستوى **النقل** (gRPC `UNAVAILABLE` أو `DEADLINE_EXCEEDED` أو `UNKNOWN` أو `INTERNAL`) **بعد أن يكون الطلب قد وصل إلى المنصة بالفعل**. إعادة إرساله قد تضع صفقة **مكرّرة**، لذلك **لا** يعيد SDK محاولته تلقائيًا — بل يرفع `TradeOutcomeUnknownError` بدلًا من ذلك. أما الاستدعاءات غير التداولية (للقراءة فقط) فتُعاد محاولتها/إعادة اتصالها بشفافية.

إن `TradeOutcomeUnknownError` هو في آنٍ واحد `ApiError` (رمز خطئه `error_code` هو `"TRADE_OUTCOME_UNKNOWN"`) و`grpc.aio.AioRpcError` تحمل دالّتاه `code()` / `details()` حالة النقل الأصلية، لذا يلتقطه كلٌّ من `except ApiError` و`except grpc.RpcError`. وتسمّي سمته `operation` الاستدعاء الذي فشل.

**لا تعد الإرسال بشكل أعمى.** فقد يكون الأمر قد نُفّذ وقد لا يكون. وفّق أولًا مع الحالة الفعلية (`order_history`، `opened_orders`) وأعد الإرسال فقط إذا أكّدت أن التداول لم يتم.

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # فشل النقل بعد أن يكون الطلب قد وصل إلى المنصة - لا تعد الإرسال.
    # وفّق مع order_history / opened_orders قبل أي إعادة محاولة.
    print(f"نتيجة غير معروفة لـ {e.operation}: {e.code()} {e.details()}")
```
