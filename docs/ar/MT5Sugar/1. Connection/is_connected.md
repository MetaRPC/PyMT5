# التحقق من حالة الاتصال (`is_connected`)

> **طريقة MT5Sugar:** تتحقق مما إذا كان اتصال gRPC بخادم MT5 نشطًا.

**معلومات API:**

* **الطريقة:** `sugar.is_connected()`
* **القيمة المُعادة:** `True` عند الاتصال و`False` خلاف ذلك
* **الطبقة:** عالية (MT5Sugar)
* **النوع:** طريقة متزامنة (لا تحتاج إلى async/await)

---

## توقيع الطريقة

```python
def is_connected(self) -> bool
```

---

## 🔽 معلمات الإدخال

لا شيء

---

## القيمة المُعادة

| النوع | الوصف |
|------|-------------|
| `bool` | `True` إذا كانت قناة gRPC في حالة READY أو IDLE، و`False` خلاف ذلك |

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- تفحص حالة اتصال قناة gRPC
- تعيد True للحالتين READY أو IDLE
- تعيد False إذا كانت القناة غير متاحة أو في حالة خطأ
- لا تحاول إنشاء اتصال (فحص غير حاجب)

**السلوكيات الرئيسية:**

- طريقة متزامنة (لا تحتاج إلى await)
- يمكن استدعاؤها بأمان في أي وقت (تعالج الاستثناءات)
- لا تغيّر حالة الاتصال
- تعيد False عند وقوع أي استثناء

---

## ⚡ آلية العمل الداخلية

```
MT5Sugar.is_connected()
    ↓ accesses
MT5Service.get_account()
    ↓ checks channel state
grpc.Channel.get_state(try_to_connect=False)
    ↓ returns
ChannelConnectivity enum (READY/IDLE/...)
```

**تسلسل الاستدعاءات:**

1. تصل Sugar إلى MT5Account الأساسي عبر service
2. تتحقق من أن account يحتوي على الخاصية channel
3. تستدعي channel.get_state() مع try_to_connect=False
4. تقارن الحالة مع READY أو IDLE
5. تعيد True عند الاتصال وFalse خلاف ذلك
6. تعالج جميع الاستثناءات وتعيد False

**الملفات ذات الصلة:**
- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## متى تستخدمها

**استخدم `is_connected()` في الحالات التالية:**

- التحقق من الاتصال قبل تنفيذ العمليات
- تنفيذ مراقبة لصحة الاتصال
- التحقق من الحالة قبل العمليات المهمة
- إنشاء منطق لإعادة محاولة الاتصال

**لا تستخدمها في الحالات التالية:**

- تريد اختبار استجابة الخادم (استخدم `ping()`)
- تحتاج إلى اختبار استجابة الخادم فعليًا
- تريد إنشاء اتصال (استخدم `quick_connect()`)

---

## 🔗 أمثلة

### المثال 1: فحص الاتصال الأساسي

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# أنشئ نسخة MT5Sugar
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# تحقق من الاتصال (no await needed - synchronous)
if sugar.is_connected():
    print("متصل بخادم MT5")
else:
    print("غير متصل")

# الناتج:
# متصل بخادم MT5
```

### مثال 2: تنفيذ العمليات بصورة مشروطة

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # اتصل أولًا
    await sugar.quick_connect("FxPro-MT5 Demo")

    # تحقق قبل تنفيذ العملية
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"الرصيد: ${balance}")
    else:
        print("تعذر جلب الرصيد: لا يوجد اتصال")
```

### مثال 3: حلقة مراقبة الاتصال

```python
import asyncio

async def monitor_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # راقب الاتصال كل 10 ثوانٍ
    while True:
        if sugar.is_connected():
            print("الاتصال سليم")
        else:
            print("انقطع الاتصال، جارٍ إعادة الاتصال...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## أخطاء شائعة

**الخطأ 1: الخلط بينها وبين ping**
```python
# تتحقق is_connected() من حالة القناة فقط، وليس من سلامة الخادم
if sugar.is_connected():
    # القناة مفتوحة، لكن الخادم قد لا يستجيب
    pass
```

**الحل:** استخدم `ping()` للتحقق من صحة الخادم فعليًا
```python
# تحقق من حالة القناة
channel_ok = sugar.is_connected()

# تحقق من استجابة الخادم
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("الاتصال كامل والخادم يستجيب")
```

**الخطأ 2: استخدام await معها رغم أنها متزامنة**
```python
# خطأ: الطريقة is_connected() ليست غير متزامنة
connected = await sugar.is_connected()  # SyntaxError
```

**الحل:** استدعها دون `await`
```python
# الصحيح: استدعاء متزامن
connected = sugar.is_connected()
```

**الخطأ 3: افتراض أن False تعني وجود عطل دائم**
```python
if not sugar.is_connected():
    print("فُقد الاتصال نهائيًا")
    # ليس بالضرورة؛ فقد يكون الاتصال قيد التهيئة
```

**الحل:** ادمجها مع منطق إعادة المحاولة
```python
if not sugar.is_connected():
    print("غير متصل - جارٍ محاولة الاتصال")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## نصائح مفيدة

**النصيحة 1: فحص سريع قبل التنفيذ**
```python
# تحقق قبل العمليات المهمة
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# تابع تنفيذ العمليات
balance = await sugar.get_balance()
```

**النصيحة 2: استخدامها في assertion لأغراض التصحيح**
```python
# تأكد من الاتصال في الاختبارات
assert sugar.is_connected(), "يجب الاتصال قبل الاختبار"

# نفّذ عمليات الاختبار
await sugar.buy_market(volume=0.01)
```

**النصيحة 3: تسجيل تغيّرات حالة الاتصال**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("تم استعادة الاتصال")
        else:
            print("انقطع الاتصال")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 انظر أيضًا

- [ping](ping.md) - اختبار استجابة الخادم
- [quick_connect](quick_connect.md) - الاتصال بمجموعة MT5
